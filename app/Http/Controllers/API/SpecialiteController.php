<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\API\ApiController;
use App\Models\Specialite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SpecialiteController extends ApiController
{
    public function index(): JsonResponse
    {
        try {
            $specialites = Specialite::all();
            return $this->sendResponse($specialites, 'Liste des spécialités récupérée avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération des spécialités', [$e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nom' => 'required|string|max:255|unique:specialites',
                'description' => 'nullable|string'
            ]);

            $specialite = Specialite::create($validated);
            return $this->sendResponse($specialite, 'Spécialité créée avec succès', 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->sendError('Erreur de validation', $e->errors(), 422);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la création', [$e->getMessage()], 500);
        }
    }

    public function show($id): JsonResponse
    {
        try {
            $specialite = Specialite::findOrFail($id);
            return $this->sendResponse($specialite, 'Spécialité récupérée avec succès');
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Spécialité non trouvée', [], 404);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération', [$e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id): JsonResponse
    {
        try {
            $specialite = Specialite::findOrFail($id);

            $validated = $request->validate([
                'nom' => 'required|string|max:255|unique:specialites,nom,' . $id,
                'description' => 'nullable|string'
            ]);

            $specialite->update($validated);
            return $this->sendResponse($specialite, 'Spécialité mise à jour avec succès');
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->sendError('Erreur de validation', $e->errors(), 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Spécialité non trouvée', [], 404);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la mise à jour', [$e->getMessage()], 500);
        }
    }

    public function destroy($id): JsonResponse
    {
        try {
            $specialite = Specialite::findOrFail($id);
            $specialite->delete();

            return $this->sendResponse([], 'Spécialité supprimée avec succès');
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->sendError('Spécialité non trouvée', [], 404);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la suppression', [$e->getMessage()], 500);
        }
    }
}
