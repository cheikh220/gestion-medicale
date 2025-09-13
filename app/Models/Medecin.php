<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medecin extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'specialite_id',
        'numero_ordre',
        'adresse_cabinet',
        'ville',
        'code_postal',
        'tarif_consultation',
        'horaires_travail'
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function specialite()
    {
        return $this->belongsTo(Specialite::class, 'specialite_id', 'id');
    }

    public function plagesHoraires()
    {
        return $this->hasMany(PlageHoraire::class, 'medecin_id', 'id');
    }

    public function rendezVous()
    {
        return $this->hasMany(RendezVous::class, 'medecin_id', 'id');
    }
}
