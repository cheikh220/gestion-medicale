<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\API\ApiController;
use App\Models\RendezVous;
use App\Models\User;
use App\Models\Paiement;
use App\Models\Specialite;
use App\Models\Medecin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminController extends ApiController
{
    public function stats(): JsonResponse
    {
        try {
            $stats = [
                'total_users' => User::count(),
                'total_medecins' => User::where('type', 'medecin')->count(),
                'total_patients' => User::where('type', 'patient')->count(),
                'total_rendez_vous' => RendezVous::count(),
                'rendez_vous_confirmes' => RendezVous::where('statut', 'confirme')->count(),
                'rendez_vous_annules' => RendezVous::where('statut', 'annule')->count(),
                'revenu_total' => Paiement::where('statut', 'succes')->sum('montant'),
                'paiements_en_ligne' => Paiement::where('statut', 'succes')->count(),
                'generated_certificates' => 0,
                'specialites_count' => Specialite::count()
            ];

            return $this->sendResponse($stats, 'Statistiques récupérées avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des statistiques', [$e->getMessage()], 500);
        }
    }

    public function rendezVous(Request $request): JsonResponse
    {
        try {
            $query = RendezVous::with(['patient', 'medecin.user', 'medecin.specialite', 'paiement']);

            if ($request->has('statut')) {
                $query->where('statut', $request->statut);
            }

            if ($request->has('date_debut')) {
                $query->where('date_rdv', '>=', $request->date_debut);
            }

            if ($request->has('date_fin')) {
                $query->where('date_rdv', '<=', $request->date_fin);
            }

            $rendezVous = $query->orderBy('date_rdv', 'desc')->paginate(20);

            return $this->sendResponse($rendezVous, 'Rendez-vous récupérés avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des rendez-vous', [$e->getMessage()], 500);
        }
    }

    public function paiements(Request $request): JsonResponse
    {
        try {
            $query = Paiement::with('rendezVous.patient', 'rendezVous.medecin.user');

            if ($request->has('statut')) {
                $query->where('statut', $request->statut);
            }

            if ($request->has('date_debut')) {
                $query->where('created_at', '>=', $request->date_debut);
            }

            if ($request->has('date_fin')) {
                $query->where('created_at', '<=', $request->date_fin);
            }

            $paiements = $query->orderBy('created_at', 'desc')->paginate(20);
            $total = $paiements->sum('montant');

            return $this->sendResponse([
                'paiements' => $paiements,
                'total' => $total
            ], 'Paiements récupérés avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des paiements', [$e->getMessage()], 500);
        }
    }

    public function specialitesStats(): JsonResponse
    {
        try {
            $stats = Specialite::withCount(['medecins', 'rendezVous' => function($query) {
                $query->where('statut', 'confirme');
            }])->get();

            return $this->sendResponse($stats, 'Statistiques par spécialité récupérées avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des statistiques spécialités', [$e->getMessage()], 500);
        }
    }

    public function users(): JsonResponse
    {
        try {
            $users = User::with(['medecin.specialite'])
                ->orderBy('created_at', 'desc')
                ->get();

            return $this->sendResponse($users, 'Utilisateurs récupérés avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des utilisateurs', [$e->getMessage()], 500);
        }
    }

    public function usersStats(): JsonResponse
    {
        try {
            $stats = [
                'total' => User::count(),
                'patients' => User::where('type', 'patient')->count(),
                'medecins' => User::where('type', 'medecin')->count(),
                'admins' => User::where('type', 'admin')->count(),
                'new_this_month' => User::whereMonth('created_at', now()->month)->count()
            ];

            return $this->sendResponse($stats, 'Statistiques utilisateurs récupérées avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des statistiques utilisateurs', [$e->getMessage()], 500);
        }
    }

    public function revenueByMonth(): JsonResponse
    {
        try {
            $revenue = Paiement::select(
                DB::raw('YEAR(created_at) as year'),
                DB::raw('MONTH(created_at) as month'),
                DB::raw('SUM(montant) as total')
            )
                ->where('statut', 'succes')
                ->groupBy('year', 'month')
                ->orderBy('year', 'desc')
                ->orderBy('month', 'desc')
                ->get();

            return $this->sendResponse($revenue, 'Revenus par mois récupérés avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des revenus', [$e->getMessage()], 500);
        }
    }

    public function createUser(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nom' => 'required|string|max:255',
                'prenom' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
                'type' => 'required|in:patient,medecin,admin',
                'telephone' => 'nullable|string|max:20',
                'date_naissance' => 'nullable|date'
            ]);

            $user = User::create([
                'nom' => $validated['nom'],
                'prenom' => $validated['prenom'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'type' => $validated['type'],
                'telephone' => $validated['telephone'],
                'date_naissance' => $validated['date_naissance']
            ]);

            return $this->sendResponse($user, 'Utilisateur créé avec succès', 201);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la création de l\'utilisateur', [$e->getMessage()], 500);
        }
    }

    public function updateUser(Request $request, $id): JsonResponse
    {
        try {
            $user = User::findOrFail($id);

            $validated = $request->validate([
                'nom' => 'sometimes|string|max:255',
                'prenom' => 'sometimes|string|max:255',
                'email' => 'sometimes|string|email|max:255|unique:users,email,' . $id,
                'type' => 'sometimes|in:patient,medecin,admin',
                'telephone' => 'nullable|string|max:20',
                'date_naissance' => 'nullable|date'
            ]);

            $user->update($validated);

            return $this->sendResponse($user, 'Utilisateur mis à jour avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la mise à jour de l\'utilisateur', [$e->getMessage()], 500);
        }
    }

    public function deleteUser($id): JsonResponse
    {
        try {
            $user = User::findOrFail($id);
            $user->delete();

            return $this->sendResponse([], 'Utilisateur supprimé avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la suppression de l\'utilisateur', [$e->getMessage()], 500);
        }
    }

    // Méthode de test pour debug
    public function test(): JsonResponse
    {
        try {
            return $this->sendResponse([
                'test' => 'ok',
                'medecins_count' => Medecin::count(),
                'users_count' => User::count(),
                'paiements_count' => Paiement::count()
            ], 'Test réussi');
        } catch (\Exception $e) {
            return $this->sendError('Erreur test', [$e->getMessage()], 500);
        }
    }
    public function createSpeciality(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nom' => 'required|string|max:255|unique:specialites,nom',
                'description' => 'nullable|string'
            ]);

            $specialite = Specialite::create($validated);

            return $this->sendResponse($specialite, 'Spécialité créée avec succès', 201);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la création de la spécialité', [$e->getMessage()], 500);
        }
    }
    public function createDoctor(Request $request)
    {
        $validated = $request->validate([
            // infos utilisateur
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'telephone' => 'nullable|string|max:20',
            // infos médecin
            'specialite_id' => 'required|exists:specialites,id',
            'tarif_consultation' => 'required|numeric|min:0',
            'adresse_cabinet' => 'required|string|max:255',
            'ville' => 'required|string|max:255',
        ]);

        try {
            $result = DB::transaction(function () use ($validated) {

                // 1️⃣ Créer l'utilisateur
                $user = User::create([
                    'nom' => $validated['nom'],
                    'prenom' => $validated['prenom'],
                    'email' => $validated['email'],
                    'telephone' => $validated['telephone'] ?? null,
                    'type' => 'medecin',
                    'password' => Hash::make('Password123!'),
                ]);

                // 2️⃣ Créer le médecin lié à cet utilisateur
                $medecin = Medecin::create([
                    'user_id' => $user->id,
                    'specialite_id' => $validated['specialite_id'],
                    'tarif_consultation' => $validated['tarif_consultation'],
                    'adresse_cabinet' => $validated['adresse_cabinet'],
                    'ville' => $validated['ville'],
                ]);

                return ['user' => $user, 'medecin' => $medecin];
            });

            return response()->json([
                'success' => true,
                'data' => $result,
                'message' => 'Médecin et utilisateur créés avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du médecin',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}
