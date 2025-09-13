<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\API\ApiController;
use App\Models\PlageHoraire;
use App\Models\Medecin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class PlageHoraireController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        try {
            // Valider les paramètres de requête
            $validator = Validator::make($request->all(), [
                'medecin_id' => 'required|exists:medecins,id',
                'date' => 'required|date'
            ]);

            if ($validator->fails()) {
                return $this->sendError('Erreur de validation', $validator->errors(), 422);
            }

            // Récupérer les plages horaires
            $plagesHoraires = PlageHoraire::where('medecin_id', $request->medecin_id)
                ->where('date', $request->date)
                ->where('disponible', true)
                ->orderBy('heure_debut')
                ->get();

            // 🔥 CORRECTION: Formater les données pour éviter les problèmes de sérialisation
            $formattedPlages = $plagesHoraires->map(function ($plage) {
                return [
                    'id' => $plage->id, // L'ID de la plage horaire (auto-incrémenté)
                    'medecin_id' => $plage->medecin_id, // L'ID du médecin
                    'date' => $plage->date,
                    'heure_debut' => $plage->heure_debut,
                    'heure_fin' => $plage->heure_fin,
                    'disponible' => (bool)$plage->disponible,
                    'created_at' => $plage->created_at,
                    'updated_at' => $plage->updated_at
                ];
            });

            return $this->sendResponse($formattedPlages, 'Plages horaires récupérées avec succès');

        } catch (\Exception $e) {
            Log::error('Erreur dans PlageHoraireController@index: ' . $e->getMessage());
            return $this->sendError('Erreur interne du serveur', ['details' => env('APP_DEBUG') ? $e->getMessage() : 'Erreur de traitement'], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();

            if (!$user->isMedecin()) {
                return $this->sendError('Accès non autorisé', [], 403);
            }

            $medecin = Medecin::where('user_id', $user->id)->first();

            if (!$medecin) {
                return $this->sendError('Médecin non trouvé', [], 404);
            }

            $validated = $request->validate([
                'date' => 'required|date|after_or_equal:today',
                'heure_debut' => 'required|date_format:H:i',
                'heure_fin' => 'required|date_format:H:i|after:heure_debut',
                'disponible' => 'boolean'
            ]);

            $validated['medecin_id'] = $medecin->id;
            $validated['disponible'] = $validated['disponible'] ?? true;

            // Vérifier les conflits
            $conflit = PlageHoraire::where('medecin_id', $medecin->id)
                ->where('date', $validated['date'])
                ->where(function($query) use ($validated) {
                    $query->whereBetween('heure_debut', [$validated['heure_debut'], $validated['heure_fin']])
                        ->orWhereBetween('heure_fin', [$validated['heure_debut'], $validated['heure_fin']])
                        ->orWhere(function($q) use ($validated) {
                            $q->where('heure_debut', '<=', $validated['heure_debut'])
                                ->where('heure_fin', '>=', $validated['heure_fin']);
                        });
                })->exists();

            if ($conflit) {
                return $this->sendError('Conflit de plage horaire', [], 422);
            }

            $plageHoraire = PlageHoraire::create($validated);
            return $this->sendResponse($plageHoraire, 'Plage horaire créée avec succès', 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->sendError('Erreur de validation', $e->errors(), 422);
        } catch (\Exception $e) {
            Log::error('Erreur dans PlageHoraireController@store: ' . $e->getMessage());
            return $this->sendError('Erreur lors de la création', [$e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id): JsonResponse
    {
        try {
            $plageHoraire = PlageHoraire::with('medecin')->findOrFail($id);
            $user = Auth::user();

            if ($plageHoraire->medecin->user_id !== $user->id && !$user->isAdmin()) {
                return $this->sendError('Accès non autorisé', [], 403);
            }

            $validated = $request->validate([
                'disponible' => 'boolean'
            ]);

            $plageHoraire->update($validated);
            return $this->sendResponse($plageHoraire, 'Plage horaire mise à jour avec succès');
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->sendError('Erreur de validation', $e->errors(), 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Plage horaire non trouvée', [], 404);
        } catch (\Exception $e) {
            Log::error('Erreur dans PlageHoraireController@update: ' . $e->getMessage());
            return $this->sendError('Erreur lors de la mise à jour', [$e->getMessage()], 500);
        }
    }

    public function destroy($id): JsonResponse
    {
        try {
            $plageHoraire = PlageHoraire::with('medecin')->findOrFail($id);
            $user = Auth::user();

            if ($plageHoraire->medecin->user_id !== $user->id && !$user->isAdmin()) {
                return $this->sendError('Accès non autorisé', [], 403);
            }

            if ($plageHoraire->rendezVous()->exists()) {
                return $this->sendError('Impossible de supprimer - des rendez-vous sont associés', [], 422);
            }

            $plageHoraire->delete();
            return $this->sendResponse([], 'Plage horaire supprimée avec succès');
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Plage horaire non trouvée', [], 404);
        } catch (\Exception $e) {
            Log::error('Erreur dans PlageHoraireController@destroy: ' . $e->getMessage());
            return $this->sendError('Erreur lors de la suppression', [$e->getMessage()], 500);
        }
    }
}
