<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\RendezVous;
use App\Models\PlageHoraire;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class RendezVousController extends Controller
{
    public function show($id)
    {
        $rendezVous = RendezVous::with([
            'patient',
            'medecin.user',
            'medecin.specialite',
            'plageHoraire'
        ])->findOrFail($id);

        return response()->json([
            'rendez_vous' => $rendezVous
        ]);
    }
    public function index(Request $request)
    {
        $user = $request->user();
        $query = RendezVous::with(['patient', 'medecin.user', 'medecin.specialite', 'plageHoraire']);

        if ($user->isPatient()) {
            $query->where('patient_id', $user->id);
        } elseif ($user->isMedecin()) {
            $query->whereHas('medecin', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        }

        $rendezVous = $query->orderBy('date_rdv', 'desc')->paginate(10);

        return response()->json([
            'rendez_vous' => $rendezVous
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'medecin_id' => 'required|exists:medecins,id',
            'plage_horaire_id' => 'required|exists:plages_horaires,id',
            'date_rdv' => 'required|date',
            'motif' => 'nullable|string',
            'mode_paiement' => 'required|in:en_ligne,au_cabinet'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        // Vérifier la disponibilité
        $plageHoraire = PlageHoraire::find($request->plage_horaire_id);
        if (!$plageHoraire->disponible) {
            return response()->json([
                'message' => 'Cette plage horaire n\'est plus disponible'
            ], 422);
        }

        // Utiliser une transaction pour garantir l'intégrité des données
        return DB::transaction(function () use ($request, $plageHoraire) {
            $rendezVous = RendezVous::create([
                'patient_id' => $request->user()->id,
                'medecin_id' => $request->medecin_id,
                'plage_horaire_id' => $request->plage_horaire_id,
                'date_rdv' => $request->date_rdv,
                'heure_rdv' => $plageHoraire->heure_debut, // Utiliser l'heure de début de la plage
                'motif' => $request->motif,
                'mode_paiement' => $request->mode_paiement,
                'statut' => 'en_attente',
                'statut_paiement' => $request->mode_paiement === 'en_ligne' ? 'en_attente' : 'paye',
                'montant' => $plageHoraire->medecin->tarif_consultation
            ]);

            // Marquer la plage horaire comme indisponible
            $plageHoraire->update(['disponible' => false]);

            return response()->json([
                'message' => 'Rendez-vous créé avec succès',
                'rendez_vous' => $rendezVous->load('medecin.user', 'medecin.specialite')
            ], 201);
        });
    }

    public function updateStatus(Request $request, $id)
    {
        $rendezVous = RendezVous::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'statut' => 'nullable|in:confirme,annule,termine',
            'statut_paiement' => 'nullable|in:en_attente,paye'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        if ($request->filled('statut')) {
            $rendezVous->statut = $request->statut;
        }

        if ($request->filled('statut_paiement')) {
            $rendezVous->statut_paiement = $request->statut_paiement;
        }

        $rendezVous->save();

        return response()->json([
            'message' => 'Statut du rendez-vous mis à jour',
            'rendez_vous' => $rendezVous
        ]);
    }


    public function getByMedecin($medecinId)
    {
        $rendezVous = RendezVous::with(['patient', 'medecin.user'])
            ->where('medecin_id', $medecinId)
            ->orderBy('date_rdv', 'desc')
            ->orderBy('heure_rdv', 'desc')
            ->get();

        return response()->json($rendezVous);
    }

    public function getByPatient($patientId)
    {
        $rendezVous = RendezVous::with(['medecin.user', 'medecin.specialite'])
            ->where('patient_id', $patientId)
            ->orderBy('date_rdv', 'desc')
            ->orderBy('heure_rdv', 'desc')
            ->get();

        return response()->json($rendezVous);
    }
}
