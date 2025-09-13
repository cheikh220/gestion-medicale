<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rendez_vous', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('medecin_id')->constrained()->onDelete('cascade');
            $table->foreignId('plage_horaire_id')->constrained('plages_horaires')->onDelete('cascade'); // Spécifiez le nom de la table
            $table->date('date_rdv');
            $table->time('heure_rdv');
            $table->enum('statut', ['en_attente', 'confirme', 'annule', 'termine'])->default('en_attente');
            $table->enum('mode_paiement', ['en_ligne', 'au_cabinet'])->default('au_cabinet');
            $table->enum('statut_paiement', ['en_attente', 'paye', 'rembourse'])->default('en_attente');
            $table->decimal('montant', 8, 2);
            $table->string('reference_paiement')->nullable()->unique();
            $table->text('motif')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rendez_vous');
    }
};
