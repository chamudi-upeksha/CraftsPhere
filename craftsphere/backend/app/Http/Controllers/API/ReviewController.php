<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Product;
use App\Http\Requests\ReviewRequest;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($productId)
    {
        $reviews = Review::where('product_id', $productId)
            ->with('buyer')
            ->orderBy('review_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Reviews retrieved successfully',
            'data' => $reviews
        ]);
    }

    public function store(ReviewRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        // Optional check: Did the user buy the product?
        // We can skip or keep it simple. Let's allow any buyer to write a review for now, as standard.
        
        $review = Review::create([
            'product_id' => $validated['product_id'],
            'buyer_id' => $user->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'],
            'review_date' => now()
        ]);

        // Re-calculate seller rating based on all reviews of seller's products
        $product = Product::find($validated['product_id']);
        $seller = $product->seller;
        
        if ($seller) {
            $avgRating = Review::whereHas('product', function($q) use ($seller) {
                $q->where('seller_id', $seller->id);
            })->avg('rating');

            $profile = $seller->sellerProfile;
            if ($profile) {
                $profile->seller_rating = round($avgRating, 1);
                $profile->save();
            }
        }

        $review->load('buyer');

        return response()->json([
            'success' => true,
            'message' => 'Review submitted successfully',
            'data' => $review
        ], 201);
    }

    public function featured()
    {
        $reviews = Review::with(['buyer', 'product'])
            ->where('rating', '>=', 4)
            ->orderBy('rating', 'desc')
            ->orderBy('review_date', 'desc')
            ->take(3)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Featured reviews retrieved successfully',
            'data' => $reviews
        ]);
    }
}
