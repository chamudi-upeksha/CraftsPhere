<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    private function getOrCreateCart($user)
    {
        return Cart::firstOrCreate(['user_id' => $user->id]);
    }

    public function index(Request $request)
    {
        $cart = $this->getOrCreateCart($request->user());
        $items = CartItem::where('cart_id', $cart->id)
            ->with(['product.images', 'product.category'])
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Cart retrieved successfully',
            'data' => $items
        ]);
    }

    public function add(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1'
        ]);

        $product = Product::find($request->product_id);
        if ($product->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Product is not available',
                'data' => null
            ], 400);
        }

        $cart = $this->getOrCreateCart($request->user());

        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->first();

        $newQty = $request->quantity;
        if ($cartItem) {
            $newQty += $cartItem->quantity;
        }

        if ($newQty > $product->stock_qty) {
            return response()->json([
                'success' => false,
                'message' => "Only {$product->stock_qty} items left in stock.",
                'data' => null
            ], 400);
        }

        if ($cartItem) {
            $cartItem->quantity = $newQty;
            $cartItem->save();
        } else {
            $cartItem = CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $product->id,
                'quantity' => $request->quantity
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully',
            'data' => $cartItem
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1'
        ]);

        $cartItem = CartItem::find($id);
        if (!$cartItem) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found',
                'data' => null
            ], 404);
        }

        // Verify ownership
        $cart = $this->getOrCreateCart($request->user());
        if ($cartItem->cart_id !== $cart->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action',
                'data' => null
            ], 403);
        }

        $product = Product::find($cartItem->product_id);
        if ($request->quantity > $product->stock_qty) {
            return response()->json([
                'success' => false,
                'message' => "Only {$product->stock_qty} items left in stock.",
                'data' => null
            ], 400);
        }

        $cartItem->quantity = $request->quantity;
        $cartItem->save();

        return response()->json([
            'success' => true,
            'message' => 'Cart item updated successfully',
            'data' => $cartItem
        ]);
    }

    public function remove(Request $request, $id)
    {
        $cartItem = CartItem::find($id);
        if (!$cartItem) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found',
                'data' => null
            ], 404);
        }

        $cart = $this->getOrCreateCart($request->user());
        if ($cartItem->cart_id !== $cart->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action',
                'data' => null
            ], 403);
        }

        $cartItem->delete();

        return response()->json([
            'success' => true,
            'message' => 'Cart item removed successfully',
            'data' => null
        ]);
    }
}
