<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SellerProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'shop_name',
        'experience_years',
        'seller_rating',
        'verified_status',
        'description',
        'location',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
