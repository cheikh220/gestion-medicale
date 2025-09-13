<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Paiement extends Model
{
    use HasFactory;

    protected $fillable = [
        'rendez_vous_id',
        'reference',
        'montant',
        'methode',
        'statut',
        'details_paiement',
        'date_paiement'
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'details_paiement' => 'array',
        'date_paiement' => 'datetime'
    ];

    public function rendezVous()
    {
        return $this->belongsTo(RendezVous::class);
    }
}
