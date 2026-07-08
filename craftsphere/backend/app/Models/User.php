<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * User model for the application.
 * This model holds user details and user relationships.
 * It also defines helper methods for role checks.
 */
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // These fields can be filled by mass assignment.
    protected $fillable = [
        'full_name',
        'email',
        'password',
        'role',
        'phone',
        'address',
        'status',
    ];

    // Hide sensitive fields from JSON output.
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Cast values to proper data types.
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'registered_date' => 'datetime',
    ];

    // A user may have one seller profile.
    public function sellerProfile()
    {
        return $this->hasOne(SellerProfile::class);
    }

    // A seller may have many products.
    public function products()
    {
        return $this->hasMany(Product::class, 'seller_id');
    }

    // A user may have a cart.
    public function cart()
    {
        return $this->hasOne(Cart::class);
    }

    // A buyer may have many orders.
    public function orders()
    {
        return $this->hasMany(Order::class, 'buyer_id');
    }

    // A buyer may write many reviews.
    public function reviews()
    {
        return $this->hasMany(Review::class, 'buyer_id');
    }

    // A user may save many product comparisons.
    public function comparisons()
    {
        return $this->hasMany(Comparison::class);
    }

    // A user may have many chatbot logs.
    public function chatbotLogs()
    {
        return $this->hasMany(ChatbotLog::class);
    }

    // Check if this user is an admin.
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    // Check if this user is a seller.
    public function isSeller(): bool
    {
        return $this->role === 'seller';
    }

    // Check if this user is a buyer.
    public function isBuyer(): bool
    {
        return $this->role === 'buyer';
    }
}
