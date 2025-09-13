<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Date;

class PlageHoraireMedecin1Seeder extends Seeder
{
    public function run(): void
    {
        $medecinId = 1;

        // Dates des 15 prochains jours (à partir de demain)
        $dates = [];
        for ($i = 1; $i <= 15; $i++) {
            $dates[] = now()->addDays($i)->format('Y-m-d');
        }

        $plagesHoraires = [];

        foreach ($dates as $date) {
            // Plages du matin (9h-12h)
            for ($hour = 9; $hour < 12; $hour++) {
                $plagesHoraires[] = [
                    'medecin_id' => $medecinId,
                    'date' => $date,
                    'heure_debut' => sprintf('%02d:00:00', $hour),
                    'heure_fin' => sprintf('%02d:00:00', $hour + 1),
                    'disponible' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            // Plages de l'après-midi (14h-18h)
            for ($hour = 14; $hour < 18; $hour++) {
                $plagesHoraires[] = [
                    'medecin_id' => $medecinId,
                    'date' => $date,
                    'heure_debut' => sprintf('%02d:00:00', $hour),
                    'heure_fin' => sprintf('%02d:00:00', $hour + 1),
                    'disponible' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        // Insérer toutes les plages horaires en une seule requête
        DB::table('plages_horaires')->insert($plagesHoraires);

        $this->command->info('✅ ' . count($plagesHoraires) . ' plages horaires créées pour le médecin ID 1');
        $this->command->info('📅 Dates: du ' . $dates[0] . ' au ' . end($dates));
        $this->command->info('⏰ Créneaux: 9h-12h et 14h-18h');
    }
}
