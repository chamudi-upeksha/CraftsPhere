<?php

namespace App\Http\Controllers\API\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\File;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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

    public function show(Request $request, $id)
    {
        $product = Product::where('seller_id', $request->user()->id)
            ->with(['category', 'images'])
            ->find($id);

        if (! $product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found or unauthorized',
                'data' => null,
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Seller product retrieved successfully',
            'data' => $product,
        ]);
    }

    public function store(ProductRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        // Resolve and validate all uploaded files and manual URLs/paths before writing DB records
        $imageUrls = $this->collectImageUrls($request, $validated);

        if (empty($imageUrls)) {
            $imageUrls[] = 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800';
        }

        $product = DB::transaction(function () use ($user, $validated, $imageUrls) {
            $created = Product::create([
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

            foreach ($imageUrls as $imageUrl) {
                ProductImage::create([
                    'product_id' => $created->id,
                    'image_url' => $imageUrl,
                ]);
            }

            return $created;
        });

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
        $imageUrls = $this->collectImageUrls($request, $validated);

        DB::transaction(function () use ($product, $validated, $imageUrls) {
            $product->update([
                'category_id' => $validated['category_id'],
                'product_name' => $validated['product_name'],
                'description' => $validated['description'],
                'price' => $validated['price'],
                'stock_qty' => $validated['stock_qty'],
                'material' => $validated['material'] ?? $product->material,
                'handmade_time' => $validated['handmade_time'] ?? $product->handmade_time,
            ]);

            if (! empty($imageUrls)) {
                ProductImage::where('product_id', $product->id)->delete();
                foreach ($imageUrls as $imageUrl) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_url' => $imageUrl,
                    ]);
                }
            }
        });

        $product->load(['category', 'images']);

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => $product,
        ]);
    }

    /**
     * Collects image URLs from both uploaded files and manual URL/path inputs.
     * Supports:
     *  - Multipart file uploads (images[] or image)
     *  - Public web URLs (https://... or http://...)
     *  - Relative storage paths (products/foo.jpg, storage/products/foo.jpg)
     *  - Local Windows file paths on the host machine (e.g. D:\Project\CraftSphere\Images\bag.jpg),
     *    copying them into storage/app/public/products/ so browsers can display them.
     */
    private function collectImageUrls(Request $request, array $validated): array
    {
        $imageUrls = [];

        // 1. Manual URLs / Paths (from image_urls[] or image_url)
        $rawManualEntries = [];
        if (! empty($validated['image_urls']) && is_array($validated['image_urls'])) {
            $rawManualEntries = array_merge($rawManualEntries, $validated['image_urls']);
        }
        if (! empty($validated['image_url'])) {
            $rawManualEntries[] = $validated['image_url'];
        }

        foreach ($rawManualEntries as $entry) {
            if (! is_string($entry)) {
                continue;
            }
            // Split newline- or comma-separated URLs/paths without breaking commas inside a single URL (e.g. Cloudinary transforms)
            $parts = preg_split('/\r?\n|,\s+|,(?=(?:https?:\/\/|file:\/\/\/|[A-Za-z]:[\\\\\/]|\/|storage\/|products\/))/i', $entry) ?: [$entry];
            foreach ($parts as $part) {
                $cleaned = trim($part, " \t\n\r\0\x0B\"'");
                if ($cleaned === '') {
                    continue;
                }
                $imageUrls[] = $this->resolveManualImageEntry($cleaned);
            }
        }

        // 2. Uploaded image files (images[] or image)
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $uploadedImage) {
                $path = $uploadedImage->store('products', 'public');
                $imageUrls[] = asset('storage/'.$path);
            }
        }

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $imageUrls[] = asset('storage/'.$path);
        }

        return array_values(array_unique(array_filter($imageUrls)));
    }

    private function resolveManualImageEntry(string $entry): string
    {
        // Standard web URL or data URI
        if (preg_match('/^(https?:\/\/|data:image\/)/i', $entry)) {
            return $entry;
        }

        // Check for file:/// URI or Windows local drive path (e.g. D:\Project\CraftSphere\Images\bag.jpg)
        $localPath = null;
        if (stripos($entry, 'file:///') === 0) {
            $localPath = rawurldecode(substr($entry, 8));
        } elseif (preg_match('/^[A-Za-z]:[\\\\\/]/', $entry)) {
            $localPath = $entry;
        }

        if ($localPath !== null) {
            if (! is_file($localPath)) {
                throw new HttpResponseException(response()->json([
                    'success' => false,
                    'message' => "Local image file not found at '{$localPath}'. Please check the file path or use the Product Images file upload button.",
                    'data' => ['image_urls' => ["File does not exist: {$localPath}"]],
                ], 422));
            }

            $ext = strtolower(pathinfo($localPath, PATHINFO_EXTENSION));
            $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
            if (! in_array($ext, $allowed, true)) {
                throw new HttpResponseException(response()->json([
                    'success' => false,
                    'message' => "Unsupported image file type '.{$ext}'. Allowed types: jpg, jpeg, png, gif, webp, svg.",
                    'data' => ['image_urls' => ["Unsupported image format: .{$ext}"]],
                ], 422));
            }

            $storedPath = Storage::disk('public')->putFile('products', new File($localPath));

            return asset('storage/'.$storedPath);
        }

        // Relative storage paths (e.g. "products/abc.jpg", "storage/products/abc.jpg", "/storage/products/abc.jpg")
        return ProductImage::normalizeImageUrl($entry, 'products') ?? $entry;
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
