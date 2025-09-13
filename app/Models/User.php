<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'type',
        'nom',
        'prenom',
        'email',
        'password',
        'telephone',
        'adresse',
        'date_naissance'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'date_naissance' => 'date'
    ];

    public function medecin()
    {
        return $this->hasOne(Medecin::class);
    }

    public function rendezVousPatient()
    {
        return $this->hasMany(RendezVous::class, 'patient_id');
    }

    public function isMedecin()
    {
        return $this->type === 'medecin';
    }

    public function isPatient()
    {
        return $this->type === 'patient';
    }

    public function isAdmin()
    {
        return $this->type === 'admin';
    }
}
