<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\API\ApiController;
use App\Models\Justificatif;
use App\Models\RendezVous;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;

class JustificatifController extends ApiController
{
    public function show($rendezVousId): JsonResponse
    {
        try {
            $rendezVous = RendezVous::with(['patient', 'medecin.user', 'medecin.specialite'])->findOrFail($rendezVousId);
            $user = Auth::user();

            // Vérifier les permissions
            if ($rendezVous->patient_id !== $user->id &&
                (!$user->isMedecin() || $rendezVous->medecin->user_id !== $user->id) &&
                !$user->isAdmin()) {
                return $this->sendError('Accès non autorisé', [], 403);
            }

            $justificatif = Justificatif::where('rendez_vous_id', $rendezVousId)->first();

            if (!$justificatif) {
                return $this->sendError('Justificatif non trouvé', [], 404);
            }

            return $this->sendResponse([
                'justificatif' => $justificatif,
                'download_url' => url("api/rendez-vous/{$rendezVousId}/justificatif/download")
            ], 'Justificatif récupéré avec succès');
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Rendez-vous non trouvé', [], 404);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération', [$e->getMessage()], 500);
        }
    }

    public function generate($rendezVousId): JsonResponse
    {
        try {
            $rendezVous = RendezVous::with(['patient', 'medecin.user', 'medecin.specialite'])->findOrFail($rendezVousId);

            if ($rendezVous->statut !== 'confirme') {
                return $this->sendError('Le rendez-vous doit être confirmé', [], 422);
            }

            // Vérifier si un justificatif existe déjà
            $existingJustificatif = Justificatif::where('rendez_vous_id', $rendezVousId)->first();
            if ($existingJustificatif) {
                return $this->sendResponse($existingJustificatif, 'Justificatif déjà existant');
            }

            // Générer le PDF
            $pdf = PDF::loadView('pdf.justificatif', [
                'rendezVous' => $rendezVous
            ]);

            $fileName = "justificatif-{$rendezVousId}-" . time() . '.pdf';
            $filePath = "justificatifs/{$fileName}";

            // Sauvegarder le PDF
            Storage::disk('public')->put($filePath, $pdf->output());

            // Créer l'entrée en base
            $justificatif = Justificatif::create([
                'rendez_vous_id' => $rendezVousId,
                'numero_reference' => 'JUST-' . time() . '-' . $rendezVousId,
                'chemin_fichier' => $filePath,
                'qr_code' => $this->generateQrCode($rendezVous),
                'date_generation' => now()
            ]);

            return $this->sendResponse($justificatif, 'Justificatif généré avec succès', 201);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Rendez-vous non trouvé', [], 404);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la génération', [$e->getMessage()], 500);
        }
    }

    public function download($rendezVousId)
    {
        try {
            $justificatif = Justificatif::where('rendez_vous_id', $rendezVousId)->firstOrFail();
            $user = Auth::user();

            // Vérifier les permissions
            $rendezVous = RendezVous::findOrFail($rendezVousId);
            if ($rendezVous->patient_id !== $user->id &&
                (!$user->isMedecin() || $rendezVous->medecin->user_id !== $user->id) &&
                !$user->isAdmin()) {
                return $this->sendError('Accès non autorisé', [], 403);
            }

            $filePath = Storage::disk('public')->path($justificatif->chemin_fichier);

            if (!file_exists($filePath)) {
                return $this->sendError('Fichier non trouvé', [], 404);
            }

            return response()->download($filePath, "justificatif-{$rendezVousId}.pdf");
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Justificatif non trouvé', [], 404);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors du téléchargement', [$e->getMessage()], 500);
        }
    }

    private function generateQrCode($rendezVous): string
    {
        // Simuler un QR code (en production, utiliser une librairie QR code)
        $data = [
            'ref' => $rendezVous->id,
            'patient' => $rendezVous->patient->nom . ' ' . $rendezVous->patient->prenom,
            'medecin' => $rendezVous->medecin->user->nom,
            'date' => $rendezVous->date_rdv,
            'heure' => $rendezVous->heure_rdv
        ];

        return base64_encode(json_encode($data));
    }
}
