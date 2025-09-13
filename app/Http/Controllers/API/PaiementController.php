<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Paiement;
use App\Models\RendezVous;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaiementController extends Controller
{
    public function processPayment(Request $request, $rendezVousId)
    {
        $rendezVous = RendezVous::findOrFail($rendezVousId);

        if ($rendezVous->statut_paiement === 'paye') {
            return response()->json([
                'message' => 'Ce rendez-vous est déjà payé'
            ], 422);
        }

        $validator = Validator::make($request->all(), [
            'methode' => 'required|in:carte,especes',
            'details_paiement' => 'nullable|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        // Simuler le paiement
        $paiement = Paiement::create([
            'rendez_vous_id' => $rendezVous->id,
            'reference' => 'PAY-' . time() . '-' . $rendezVous->id,
            'montant' => $rendezVous->montant,
            'methode' => $request->methode,
            'statut' => 'succes',
            'details_paiement' => $request->details_paiement,
            'date_paiement' => now()
        ]);

        $rendezVous->update([
            'statut_paiement' => 'paye',
            'reference_paiement' => $paiement->reference
        ]);

        return response()->json([
            'message' => 'Paiement effectué avec succès',
            'paiement' => $paiement
        ]);
    }

    public function getPaymentStatus($rendezVousId)
    {
        $paiement = Paiement::where('rendez_vous_id', $rendezVousId)->first();

        if (!$paiement) {
            return response()->json([
                'message' => 'Aucun paiement trouvé'
            ], 404);
        }

        return response()->json([
            'paiement' => $paiement
        ]);
    }
}
