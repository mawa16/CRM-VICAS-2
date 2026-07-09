<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Avenant extends Model
{
    use HasFactory;

    protected $fillable = [
        'contrat_id',
        'motif',
        'ancienne_date_fin',
        'nouvelle_date_fin',
        'montant_additionnel'
    ];

    public function contrat()
    {
        return $this->belongsTo(Contrat::class);
    }
}
