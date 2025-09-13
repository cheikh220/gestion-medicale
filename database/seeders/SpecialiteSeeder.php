<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Specialite;
use App\Models\Medecin;

class SpecialiteSeeder extends Seeder
{
    public function run(): void
    {
        // Supprimer les anciennes spécialités pour éviter doublons
        Specialite::truncate();

        // Créer des spécialités
        $specialites = [
            ['nom' => 'Cardiologie', 'description' => 'Médecine du cœur et des vaisseaux.'],
            ['nom' => 'Dermatologie', 'description' => 'Médecine de la peau.'],
            ['nom' => 'Pédiatrie', 'description' => 'Médecine des enfants.'],
            ['nom' => 'Neurologie', 'description' => 'Médecine du cerveau et du système nerveux.'],
            ['nom' => 'Gynécologie', 'description' => 'Médecine féminine et obstétrique.']
        ];

        foreach ($specialites as $s) {
            Specialite::create($s);
        }

        $allSpecialites = Specialite::all();

        // Associer le médecin existant (id = 1) à une spécialité aléatoire
        $medecin = Medecin::find(1);
        if ($medecin) {
            $medecin->specialite_id = $allSpecialites->random()->id;
            $medecin->save();
        }

        $this->command->info('Spécialités créées et médecin ID 1 associé à une spécialité.');
    }
}
