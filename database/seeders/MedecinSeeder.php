<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Medecin;

class MedecinSeeder extends Seeder
{
    public function run(): void
    {
        // Vérifier si le médecin existe déjà pour éviter les doublons
        if (Medecin::where('user_id', 1)->exists()) {
            $this->command->info('Médecin avec user_id 1 existe déjà.');
            return;
        }

        // Créer le médecin
        Medecin::create([
            'user_id' => 1,
            'specialite_id' => 1, // Associer à la spécialité avec id 1
            'numero_ordre' => '12345',
            'adresse_cabinet' => '123 Rue de la Santé',
            'ville' => 'Dakar',
            'code_postal' => '20000',
            'tarif_consultation' => 15000,
            'horaires_travail' => json_encode([
                'lundi' => ['08:00', '16:00'],
                'mardi' => ['08:00', '16:00'],
                'mercredi' => ['08:00', '16:00']
            ])
        ]);

        $this->command->info('Médecin créé avec user_id 1.');
    }
}
