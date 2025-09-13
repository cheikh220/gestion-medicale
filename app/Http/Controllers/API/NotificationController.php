<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\RendezVous;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\AppointmentConfirmation;
use App\Mail\AppointmentReminder;
use App\Mail\PaymentConfirmation;

class NotificationController extends Controller
{
    public function sendAppointmentConfirmation(Request $request)
    {
        $request->validate([
            'appointment_id' => 'required|exists:rendez_vous,id'
        ]);

        $rendezVous = RendezVous::with(['patient', 'medecin.user'])->find($request->appointment_id);

        // Envoyer l'email de confirmation
        Mail::to($rendezVous->patient->email)->send(new AppointmentConfirmation($rendezVous));

        return response()->json([
            'message' => 'Email de confirmation envoyé avec succès'
        ]);
    }

    public function sendAppointmentReminder(Request $request)
    {
        $request->validate([
            'appointment_id' => 'required|exists:rendez_vous,id'
        ]);

        $rendezVous = RendezVous::with(['patient', 'medecin.user'])->find($request->appointment_id);

        // Envoyer le rappel
        Mail::to($rendezVous->patient->email)->send(new AppointmentReminder($rendezVous));

        return response()->json([
            'message' => 'Rappel de rendez-vous envoyé avec succès'
        ]);
    }

    public function sendPaymentConfirmation(Request $request)
    {
        $request->validate([
            'appointment_id' => 'required|exists:rendez_vous,id'
        ]);

        $rendezVous = RendezVous::with(['patient', 'medecin.user'])->find($request->appointment_id);

        // Envoyer la confirmation de paiement
        Mail::to($rendezVous->patient->email)->send(new PaymentConfirmation($rendezVous));

        return response()->json([
            'message' => 'Confirmation de paiement envoyée avec succès'
        ]);
    }
}
