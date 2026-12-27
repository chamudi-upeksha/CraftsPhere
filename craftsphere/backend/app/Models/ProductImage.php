<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class ProductImage extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'image_url',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Normalize stored image_url values so relative storage paths, full URLs,
     * and even local disk paths manually entered in phpMyAdmin/seeders resolve
     * to a valid browser-accessible URL.
     */
    public function getImageUrlAttribute($value)
    {
        return self::normalizeImageUrl($value, 'products');
    }

    public static function normalizeImageUrl(?string $value, string $folder = 'products'): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value, " \t\n\r\0\x0B\"'");
        if ($trimmed === '') {
            return null;
        }

        // Already a web URL or data URI
        if (preg_match('/^(https?:\/\/|data:image\/)/i', $trimmed)) {
            return $trimmed;
        }

        // Handle file:/// URLs or local Windows paths (e.g. D:\Project\CraftSphere\Images\bag.jpg)
        $localCandidate = null;
        if (stripos($trimmed, 'file:///') === 0) {
            $localCandidate = rawurldecode(substr($trimmed, 8));
        } elseif (preg_match('/^[A-Za-z]:[\\\\\/]/', $trimmed)) {
            $localCandidate = $trimmed;
        }

        if ($localCandidate !== null) {
            if (is_file($localCandidate)) {
                $ext = strtolower(pathinfo($localCandidate, PATHINFO_EXTENSION));
                $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
                if (in_array($ext, $allowed, true)) {
                    $relativeTarget = $folder.'/manual_'.md5($localCandidate).'.'.$ext;
                    if (! Storage::disk('public')->exists($relativeTarget)) {
                        Storage::disk('public')->put($relativeTarget, file_get_contents($localCandidate));
                    }

                    return asset('storage/'.$relativeTarget);
                }
            }

            return $trimmed;
        }

        // Relative storage paths entered manually in DB (e.g. "products/a.jpg", "storage/products/a.jpg", "/storage/products/a.jpg")
        $normalized = str_replace('\\', '/', $trimmed);
        $normalized = ltrim($normalized, '/');

        if (strpos($normalized, 'storage/') === 0) {
            return asset($normalized);
        }

        if (
            strpos($normalized, 'products/') === 0 ||
            strpos($normalized, 'profiles/') === 0 ||
            strpos($normalized, 'gallery/') === 0
        ) {
            return asset('storage/'.$normalized);
        }

        // Bare filename stored manually (e.g. "my_craft.jpg") that exists inside storage/app/public/{folder}/
        if (strpos($normalized, '/') === false && Storage::disk('public')->exists($folder.'/'.$normalized)) {
            return asset('storage/'.$folder.'/'.$normalized);
        }

        return $trimmed;
    }
}
