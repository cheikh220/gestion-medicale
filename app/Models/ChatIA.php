<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChatIA extends Model
{
    use HasFactory;

    protected $table = 'chat_ia';

    protected $fillable = [
        'user_id',
        'question',
        'reponse',
        'categorie'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
