<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use PhpParser\Builder\Class_;
use Spatie\Permission\Models\Role;

class roleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Role::create(["name"=>"administrateurs",'guard_name'=>'api']);
        Role::create(["name"=>"doctor",'guard_name'=>'api']);
        Role::create(["name"=>"patient",'guard_name'=>'api']);
    }
}
