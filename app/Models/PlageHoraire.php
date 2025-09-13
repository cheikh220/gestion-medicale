<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PlageHoraire extends Model
{
    use HasFactory;
    protected $table = 'plages_horaires';
    protected $fillable = [
        'medecin_id',
        'date',
        'heure_debut',
        'heure_fin',
        'disponible'
    ];

    protected $casts = [
        'date' => 'date',
        'disponible' => 'boolean'
    ];
    protected $primaryKey = 'id';
    public $incrementing = true;
    protected $keyType = 'int';
    public function medecin()
    {
        return $this->belongsTo(Medecin::class);
    }

    public function rendezVous()
    {
        return $this->hasOne(RendezVous::class);
    }
}
