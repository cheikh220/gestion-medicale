<?php

use App\Http\Controllers\API\AdminController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\MedecinController;
use App\Http\Controllers\API\RendezVousController;
use App\Http\Controllers\API\PaiementController;
use App\Http\Controllers\API\SpecialiteController;
use App\Http\Controllers\API\PlageHoraireController;
use App\Http\Controllers\API\JustificatifController;
use App\Http\Controllers\API\ChatIAController;
use App\Http\Controllers\API\NotificationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/check-email/{email}', [AuthController::class, 'checkEmail']);




// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Medecins
    Route::get('/medecins', [MedecinController::class, 'index']);
    Route::get('/medecins/search', [MedecinController::class, 'search']);
    Route::get('/medecins/{id}', [MedecinController::class, 'show']);
    Route::post('/medecins', [MedecinController::class, 'store']);
    Route::put('/medecins/{id}', [MedecinController::class, 'update']);
    Route::delete('/medecins/{id}', [MedecinController::class, 'destroy']);

    // Specialites
    Route::get('/specialites', [SpecialiteController::class, 'index']);
    Route::post('/specialites', [SpecialiteController::class, 'store']);
    Route::put('/specialites/{id}', [SpecialiteController::class, 'update']);
    Route::delete('/specialites/{id}', [SpecialiteController::class, 'destroy']);

    // Rendez-vous
    Route::get('/rendez-vous', [RendezVousController::class, 'index']);
    Route::post('/rendez-vous', [RendezVousController::class, 'store']);
    Route::get('rendez-vous/{id}', [RendezVousController::class, 'show']);
    Route::put('/rendez-vous/{id}/status', [RendezVousController::class, 'updateStatus']);
    Route::get('/medecins/{id}/rendez-vous', [RendezVousController::class, 'getByMedecin']);
    Route::get('/patients/{id}/rendez-vous', [RendezVousController::class, 'getByPatient']);

    // Paiements
    Route::post('/rendez-vous/{id}/paiement', [PaiementController::class, 'processPayment']);
    Route::get('/rendez-vous/{id}/paiement', [PaiementController::class, 'getPaymentStatus']);

    // Plages horaires
    Route::get('/plages-horaires', [PlageHoraireController::class, 'index']);
    Route::post('/plages-horaires', [PlageHoraireController::class, 'store']);
    Route::put('/plages-horaires/{id}', [PlageHoraireController::class, 'update']);
    Route::delete('/plages-horaires/{id}', [PlageHoraireController::class, 'destroy']);

    // Justificatifs
    Route::get('/rendez-vous/{id}/justificatif', [JustificatifController::class, 'show']);
    Route::post('/rendez-vous/{id}/justificatif', [JustificatifController::class, 'generate']);
    Route::get('/rendez-vous/{id}/justificatif/download', [JustificatifController::class, 'download']);

    // Chat IA
    Route::post('/chat-ia', [ChatIAController::class, 'askQuestion']);
    Route::get('/chat-ia/history', [ChatIAController::class, 'getHistory']);

    // Notifications
    Route::post('/notifications/appointment-confirmation', [NotificationController::class, 'sendAppointmentConfirmation']);
    Route::post('/notifications/appointment-reminder', [NotificationController::class, 'sendAppointmentReminder']);
    Route::post('/notifications/payment-confirmation', [NotificationController::class, 'sendPaymentConfirmation']);

    // Admin routes
   // Route::middleware('admin')->group(function () {
        Route::get('/admin/stats', [AdminController::class, 'stats']);
        Route::get('/admin/rendez-vous', [AdminController::class, 'rendezVous']);
        Route::get('/admin/paiements', [AdminController::class, 'paiements']);
        Route::get('/admin/specialites-stats', [AdminController::class, 'specialitesStats']);
        Route::get('/admin/users', [AdminController::class, 'users']);
        Route::get('/admin/users-stats', [AdminController::class, 'usersStats']);
        Route::get('/admin/revenue-by-month', [AdminController::class, 'revenueByMonth']);
        Route::post('/admin/users', [AdminController::class, 'createUser']);
        Route::put('/admin/users/{id}', [AdminController::class, 'updateUser']);
        Route::delete('/admin/users/{id}', [AdminController::class, 'deleteUser']);
        Route::post('/admin/specialites', [AdminController::class, 'createSpeciality']);
        Route::post('/admin/medecins', [AdminController::class, 'createDoctor']);
        Route::post('/admin/specialites', [AdminController::class, 'createSpeciality']);
  //  });
});

// Route pour CSRF Cookie
Route::get('/sanctum/csrf-cookie', function (Request $request) {
    return response()->json(['message' => 'CSRF cookie set']);
});

// Health check
Route::get('/health', function () {
    return response()->json(['status' => 'OK', 'timestamp' => now()]);
});
