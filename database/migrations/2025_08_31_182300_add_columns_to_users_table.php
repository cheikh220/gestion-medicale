<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('type', ['patient', 'medecin', 'admin'])->default('patient');
            $table->string('prenom')->after('name');
            $table->string('telephone')->nullable();
            $table->text('adresse')->nullable();
            $table->date('date_naissance')->nullable();

            // Renommer name en nom pour cohérence
            $table->renameColumn('name', 'nom');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['type', 'prenom', 'telephone', 'adresse', 'date_naissance']);
            $table->renameColumn('nom', 'name');
        });
    }
};
