<?php

namespace App\Http\Controllers\API\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Models\Product;
use App\Models\ProductImage;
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
            'data' => $products,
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

        $imageUrls = [];

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $uploadedImage) {
                $path = $uploadedImage->store('products', 'public');
                $imageUrls[] = asset('storage/'.$path);
            }
        } elseif ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $imageUrls[] = asset('storage/'.$path);
        } elseif (! empty($validated['image_urls'])) {
            $imageUrls = array_values(array_filter($validated['image_urls']));
        } elseif (! empty($validated['image_url'])) {
            $imageUrls[] = $validated['image_url'];
        }

        if (empty($imageUrls)) {
            $imageUrls[] = 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800';
        }

        foreach ($imageUrls as $imageUrl) {
            ProductImage::create([
                'product_id' => $product->id,
                'image_url' => $imageUrl,
            ]);
        }

        $product->load(['category', 'images']);

        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data' => $product,
        ], 201);
    }

    public function update(ProductRequest $request, $id)
    {
        $product = Product::where('seller_id', $request->user()->id)->find($id);

        if (! $product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null,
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
        if ($request->hasFile('images')) {
            ProductImage::where('product_id', $product->id)->delete();
            foreach ($request->file('images') as $uploadedImage) {
                $path = $uploadedImage->store('products', 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_url' => asset('storage/'.$path),
                ]);
            }
        } elseif ($request->hasFile('image')) {
            ProductImage::where('product_id', $product->id)->delete();
            $path = $request->file('image')->store('products', 'public');
            ProductImage::create([
                'product_id' => $product->id,
                'image_url' => asset('storage/'.$path),
            ]);
        } elseif (! empty($validated['image_urls'])) {
            ProductImage::where('product_id', $product->id)->delete();
            foreach (array_values(array_filter($validated['image_urls'])) as $imageUrl) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_url' => $imageUrl,
                ]);
            }
        } elseif (! empty($validated['image_url'])) {
            ProductImage::where('product_id', $product->id)->delete();
            ProductImage::create([
                'product_id' => $product->id,
                'image_url' => $validated['image_url'],
            ]);
        }

        $product->load(['category', 'images']);

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => $product,
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:active,inactive',
        ]);

        $product = Product::where('seller_id', $request->user()->id)->find($id);

        if (! $product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null,
            ], 404);
        }

        $product->status = $request->status;
        $product->save();

        return response()->json([
            'success' => true,
            'message' => "Product status updated to {$request->status} successfully",
            'data' => $product,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $product = Product::where('seller_id', $request->user()->id)->find($id);

        if (! $product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null,
            ], 404);
        }

        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully',
            'data' => null,
        ]);
    }
}
