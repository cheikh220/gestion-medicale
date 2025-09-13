<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Justificatif extends Model
{
    use HasFactory;

    protected $fillable = [
        'rendez_vous_id',
        'numero_reference',
        'chemin_fichier',
        'qr_code',
        'date_generation'
    ];

    protected $casts = [
        'date_generation' => 'datetime'
    ];

    public function rendezVous()
    {
        return $this->belongsTo(RendezVous::class);
    }
}
