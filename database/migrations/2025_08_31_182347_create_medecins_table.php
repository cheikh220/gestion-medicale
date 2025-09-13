<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medecins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('specialite_id')->constrained();
            $table->string('numero_ordre')->unique();
            $table->text('adresse_cabinet');
            $table->string('ville');
            $table->string('code_postal');
            $table->decimal('tarif_consultation', 8, 2);
            $table->text('horaires_travail')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medecins');
    }
};
