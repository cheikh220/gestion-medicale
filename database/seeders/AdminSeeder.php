<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('users')->insert([
            'type' => 'admin',
            'nom' => 'Ndiaye',
            'prenom' => 'Cheickh Tidiane',
            'email' => 'cheikhtidianeisikm@groupeisi.com',
            'password' => Hash::make('ndiaye12345'),
            'telephone' => '777360361',
            'adresse' => 'Zac Nbao',
            'date_naissance' => '1995-01-01',
            'email_verified_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
