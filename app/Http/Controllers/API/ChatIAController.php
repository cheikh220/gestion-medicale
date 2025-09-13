<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\API\ApiController;
use App\Models\ChatIA;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChatIAController extends ApiController
{
    public function askQuestion(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'question' => 'required|string|max:1000',
                'categorie' => 'nullable|in:sante_generale,medecins,rendez_vous,autre'
            ]);

            $user = Auth::user();
            $question = $validated['question'];
            $categorie = $validated['categorie'] ?? 'sante_generale';

            // Simuler une réponse IA (en production, intégrer une vraie API IA)
            $reponse = $this->generateAIResponse($question, $categorie);

            // Sauvegarder la conversation
            $chat = ChatIA::create([
                'user_id' => $user->id,
                'question' => $question,
                'reponse' => $reponse,
                'categorie' => $categorie
            ]);

            return $this->sendResponse([
                'question' => $question,
                'reponse' => $reponse,
                'categorie' => $categorie,
                'timestamp' => now()
            ], 'Réponse générée avec succès');
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->sendError('Erreur de validation', $e->errors(), 422);
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors du traitement', [$e->getMessage()], 500);
        }
    }

    public function getHistory(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $conversations = ChatIA::where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->take(20)
                ->get();

            return $this->sendResponse($conversations, 'Historique récupéré avec succès');
        } catch (\Exception $e) {
            return $this->sendError('Erreur lors de la récupération', [$e->getMessage()], 500);
        }
    }

    private function generateAIResponse(string $question, string $categorie): string
    {
        // Réponses simulées basées sur la catégorie
        $responses = [
            'sante_generale' => [
                "Pour les questions de santé générale, je vous recommande de consulter un professionnel de santé pour un avis personnalisé.",
                "Votre santé est importante. Je vous suggère de prendre rendez-vous avec un médecin pour discuter de cela.",
                "C'est une question intéressante. Pour une réponse précise, il serait préférable de consulter un médecin."
            ],
            'medecins' => [
                "Vous pouvez rechercher des médecins par spécialité et lieu dans notre annuaire en ligne.",
                "Pour trouver le médecin adapté à vos besoins, utilisez notre système de recherche avancée.",
                "Nos médecins sont triés sur le volet. Vous pouvez filtrer par spécialité, localisation et disponibilités."
            ],
            'rendez_vous' => [
                "Pour prendre rendez-vous, sélectionnez un médecin, choisissez une plage horaire et confirmez.",
                "La prise de rendez-vous en ligne est simple et rapide. Vous recevrez un confirmation par email.",
                "Vous pouvez gérer tous vos rendez-vous depuis votre espace personnel."
            ],
            'autre' => [
                "Je suis là pour vous aider avec votre plateforme médicale. Comment puis-je vous assister ?",
                "N'hésitez pas à me poser des questions sur nos services médicaux.",
                "Je suis votre assistant virtuel pour la plateforme de rendez-vous médicaux."
            ]
        ];

        $categoryResponses = $responses[$categorie] ?? $responses['autre'];
        return $categoryResponses[array_rand($categoryResponses)];
    }
}
