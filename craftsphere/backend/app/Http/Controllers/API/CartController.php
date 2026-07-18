<?php

/**
 * CartController.php
 *
 * Handles shopping cart operations including retrieving the cart,
 * adding items, updating quantities, and removing items.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Class CartController
 *
 * Controller responsible for managing the user's shopping cart.
 */
class CartController extends Controller
{
    /**
     * Retrieve or create a cart for the given user.
     *
     * @param  User  $user  The authenticated user.
     * @return Cart
     */
    private function getOrCreateCart($user)
    {
        // Find an existing cart for the user or create a new one.
        return Cart::firstOrCreate(['user_id' => $user->id]);
    }

    /**
     * Get the user's cart items.
     *
     * Retrieves all items currently in the user's cart along with product details.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function index(Request $request)
    {
        // Get or create the user's cart.
        $cart = $this->getOrCreateCart($request->user());

        // Fetch cart items with associated product images and categories.
        $items = CartItem::where('cart_id', $cart->id)
            ->with(['product.images', 'product.category', 'product.seller.sellerProfile'])
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Cart retrieved successfully',
            'data' => $items,
        ]);
    }

    /**
     * Add a product to the cart.
     *
     * Validates the product and stock, then adds it to the cart or updates the quantity
     * if the item is already present.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function add(Request $request)
    {
        // Validate the request payload.
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        // Find the product being added to the cart.
        $product = Product::find($request->product_id);

        // Ensure the product is currently active and available.
        if ($product->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Product is not available',
                'data' => null,
            ], 400);
        }

        // Get or create the user's cart.
        $cart = $this->getOrCreateCart($request->user());

        // Check if the product is already in the cart.
        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->first();

        // Calculate the new quantity.
        $newQty = $request->quantity;
        if ($cartItem) {
            $newQty += $cartItem->quantity;
        }

        // Verify that the requested quantity does not exceed available stock.
        if ($newQty > $product->stock_qty) {
            return response()->json([
                'success' => false,
                'message' => "Only {$product->stock_qty} items left in stock.",
                'data' => null,
            ], 400);
        }

        // If the item already exists in the cart, update its quantity.
        if ($cartItem) {
            $cartItem->quantity = $newQty;
            $cartItem->save();
        } else {
            // Otherwise, create a new cart item entry.
            $cartItem = CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $product->id,
                'quantity' => $request->quantity,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully',
            'data' => $cartItem,
        ], 201);
    }

    /**
     * Update the quantity of a cart item.
     *
     * Validates stock and updates the specific cart item.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @param  int  $id  The ID of the cart item.
     * @return JsonResponse
     */
    public function update(Request $request, $id)
    {
        // Validate the new quantity.
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        // Find the cart item.
        $cartItem = CartItem::find($id);
        if (! $cartItem) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found',
                'data' => null,
            ], 404);
        }

        // Verify that the cart item belongs to the authenticated user's cart.
        $cart = $this->getOrCreateCart($request->user());
        if ($cartItem->cart_id !== $cart->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action',
                'data' => null,
            ], 403);
        }

        // Verify the product has enough stock for the updated quantity.
        $product = Product::find($cartItem->product_id);
        if ($request->quantity > $product->stock_qty) {
            return response()->json([
                'success' => false,
                'message' => "Only {$product->stock_qty} items left in stock.",
                'data' => null,
            ], 400);
        }

        // Update the cart item quantity.
        $cartItem->quantity = $request->quantity;
        $cartItem->save();

        return response()->json([
            'success' => true,
            'message' => 'Cart item updated successfully',
            'data' => $cartItem,
        ]);
    }

    /**
     * Remove an item from the cart.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @param  int  $id  The ID of the cart item to remove.
     * @return JsonResponse
     */
    public function remove(Request $request, $id)
    {
        // Find the cart item.
        $cartItem = CartItem::find($id);
        if (! $cartItem) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found',
                'data' => null,
            ], 404);
        }

        // Verify that the cart item belongs to the authenticated user's cart.
        $cart = $this->getOrCreateCart($request->user());
        if ($cartItem->cart_id !== $cart->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action',
                'data' => null,
            ], 403);
        }

        // Delete the cart item from the database.
        $cartItem->delete();

        return response()->json([
            'success' => true,
            'message' => 'Cart item removed successfully',
            'data' => null,
        ]);
    }
}
