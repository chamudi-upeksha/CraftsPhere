<?php

namespace App\Http\Controllers\API\Seller;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Http\Requests\ProductRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $products = Product::where('seller_id', $request->user()->id)
            ->with(['category', 'images'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Seller products retrieved successfully',
            'data' => $products
        ]);
    }

    public function store(ProductRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        $product = Product::create([
            'seller_id' => $user->id,
            'category_id' => $validated['category_id'],
            'product_name' => $validated['product_name'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'stock_qty' => $validated['stock_qty'],
            'material' => $validated['material'] ?? null,
            'handmade_time' => $validated['handmade_time'] ?? null,
            'status' => 'active',
        ]);

        // Handle Image Upload or URL
        $imageUrl = 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800'; // Default placeholder

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $imageUrl = asset('storage/' . $path);
        } elseif (!empty($validated['image_url'])) {
            $imageUrl = $validated['image_url'];
        }

        ProductImage::create([
            'product_id' => $product->id,
            'image_url' => $imageUrl
        ]);

        $product->load(['category', 'images']);

        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data' => $product
        ], 201);
    }

    public function update(ProductRequest $request, $id)
    {
        $product = Product::where('seller_id', $request->user()->id)->find($id);

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null
            ], 404);
        }

        $validated = $request->validated();

        $product->update([
            'category_id' => $validated['category_id'],
            'product_name' => $validated['product_name'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'stock_qty' => $validated['stock_qty'],
            'material' => $validated['material'] ?? null,
            'handmade_time' => $validated['handmade_time'] ?? null,
        ]);

        // Handle image updates
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $imageUrl = asset('storage/' . $path);

            // Delete old images and create a new one
            ProductImage::where('product_id', $product->id)->delete();
            ProductImage::create([
                'product_id' => $product->id,
                'image_url' => $imageUrl
            ]);
        } elseif (!empty($validated['image_url'])) {
            ProductImage::where('product_id', $product->id)->delete();
            ProductImage::create([
                'product_id' => $product->id,
                'image_url' => $validated['image_url']
            ]);
        }

        $product->load(['category', 'images']);

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => $product
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:active,inactive'
        ]);

        $product = Product::where('seller_id', $request->user()->id)->find($id);

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null
            ], 404);
        }

        $product->status = $request->status;
        $product->save();

        return response()->json([
            'success' => true,
            'message' => "Product status updated to {$request->status} successfully",
            'data' => $product
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $product = Product::where('seller_id', $request->user()->id)->find($id);

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null
            ], 404);
        }

        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully',
            'data' => null
        ]);
    }
}
