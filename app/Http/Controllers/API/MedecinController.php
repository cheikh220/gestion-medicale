<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Medecin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MedecinController extends Controller
{
    public function index(Request $request)
    {
        $query = Medecin::with(['user', 'specialite']);

        if ($request->has('specialite_id')) {
            $query->where('specialite_id', $request->specialite_id);
        }

        if ($request->has('ville')) {
            $query->where('ville', 'like', '%' . $request->ville . '%');
        }

        $medecins = $query->paginate(10);

        return response()->json([
            'medecins' => $medecins
        ]);
    }

    public function show($id)
    {
        try {
            // Chargez d'abord sans la relation problématique
            $medecin = Medecin::with(['user', 'specialite'])->find($id);

            if (!$medecin) {
                return response()->json([
                    'message' => 'Médecin non trouvé'
                ], 404);
            }

            return response()->json([
                'medecin' => $medecin
            ]);

        } catch (\Exception $e) {
            \Log::error('Erreur dans MedecinController@show: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur serveur interne',
                'error' => env('APP_DEBUG') ? $e->getMessage() : 'Erreur de traitement'
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'specialite_id' => 'required|exists:specialites,id',
            'numero_ordre' => 'required|unique:medecins',
            'adresse_cabinet' => 'required',
            'ville' => 'required',
            'code_postal' => 'required',
            'tarif_consultation' => 'required|numeric|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $medecin = Medecin::create($request->all());

        return response()->json([
            'message' => 'Medecin created successfully',
            'medecin' => $medecin->load('user', 'specialite')
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $medecin = Medecin::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'specialite_id' => 'exists:specialites,id',
            'numero_ordre' => 'unique:medecins,numero_ordre,' . $id,
            'tarif_consultation' => 'numeric|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $medecin->update($request->all());

        return response()->json([
            'message' => 'Medecin updated successfully',
            'medecin' => $medecin->load('user', 'specialite')
        ]);
    }

    public function destroy($id)
    {
        $medecin = Medecin::findOrFail($id);
        $medecin->delete();

        return response()->json([
            'message' => 'Medecin deleted successfully'
        ]);
    }

    public function search(Request $request)
    {
        try {
            $query = Medecin::with(['user', 'specialite']);

            if ($request->has('specialite_id') && $request->specialite_id) {
                $query->where('specialite_id', $request->specialite_id);
            }

            if ($request->has('ville') && $request->ville) {
                $query->where('ville', 'like', '%' . $request->ville . '%');
            }

            if ($request->has('nom') && $request->nom) {
                $query->whereHas('user', function ($q) use ($request) {
                    $q->where('nom', 'like', '%' . $request->nom . '%')
                        ->orWhere('prenom', 'like', '%' . $request->nom . '%');
                });
            }

            $medecins = $query->get();

            return response()->json([
                'success' => true,
                'data' => $medecins,
                'count' => $medecins->count()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la recherche: ' . $e->getMessage()
            ], 500);
        }
    }
}
