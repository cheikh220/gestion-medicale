<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rendez_vous_id')->constrained('rendez_vous')->onDelete('cascade'); // Spécifiez le nom de la table
            $table->string('reference')->unique();
            $table->decimal('montant', 8, 2);
            $table->string('methode')->default('carte');
            $table->enum('statut', ['en_attente', 'succes', 'echec', 'rembourse'])->default('en_attente');
            $table->json('details_paiement')->nullable();
            $table->timestamp('date_paiement')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
