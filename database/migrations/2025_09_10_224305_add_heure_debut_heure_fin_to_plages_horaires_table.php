<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('plages_horaires', function (Blueprint $table) {
            $table->time('heure_debut')->after('jour_semaine');
            $table->time('heure_fin')->after('heure_debut');
        });
    }

    public function down(): void
    {
        Schema::table('plages_horaires', function (Blueprint $table) {
            $table->dropColumn(['heure_debut', 'heure_fin']);
        });
    }
};
