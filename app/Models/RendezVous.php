<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RendezVous extends Model
{
    use HasFactory;

    protected $table = 'rendez_vous';

    protected $fillable = [
        'patient_id',
        'medecin_id',
        'plage_horaire_id',
        'date_rdv',
        'heure_rdv',
        'statut',
        'mode_paiement',
        'statut_paiement',
        'montant',
        'reference_paiement',
        'motif',
        'notes'
    ];

    protected $casts = [
        'date_rdv' => 'date',
        'montant' => 'decimal:2'
    ];

    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function medecin()
    {
        return $this->belongsTo(Medecin::class);
    }

    public function plageHoraire()
    {
        return $this->belongsTo(PlageHoraire::class);
    }

    public function paiement()
    {
        return $this->hasOne(Paiement::class);
    }

    public function justificatif()
    {
        return $this->hasOne(Justificatif::class);
    }
}
