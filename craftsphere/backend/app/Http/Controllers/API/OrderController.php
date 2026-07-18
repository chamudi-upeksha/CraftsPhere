<?php

/**
 * OrderController.php
 *
 * Handles the processing of customer orders from the cart, stock deduction,
 * and retrieving a buyer's order history.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\OrderRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Class OrderController
 *
 * Controller responsible for managing orders and order history.
 */
class OrderController extends Controller
{
    /**
     * Place a new order.
     *
     * Validates the request, checks cart contents and product availability,
     * calculates the total amount, creates the order and order items,
     * updates product stock, and then empties the cart.
     *
     * @param  OrderRequest  $request  The validated incoming order request.
     * @return JsonResponse
     */
    public function store(OrderRequest $request)
    {
        // Retrieve validated request data and the current authenticated user.
        $validated = $request->validated();
        $user = $request->user();

        // Step 1: Retrieve the user's active cart.
        $cart = Cart::where('user_id', $user->id)->first();
        if (! $cart) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
                'data' => null,
            ], 400);
        }

        // Fetch all items currently in the cart.
        $cartItems = CartItem::where('cart_id', $cart->id)->with('product')->get();
        if ($cartItems->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
                'data' => null,
            ], 400);
        }

        // Start a database transaction to ensure order placement is atomic.
        DB::beginTransaction();
        try {
            $totalAmount = 0;

            // Step 2: Validate product status and stock availability, and calculate the total amount.
            foreach ($cartItems as $item) {
                $product = $item->product;

                // Ensure the product is still active for purchase.
                if ($product->status !== 'active') {
                    throw new \Exception("Product '{$product->product_name}' is no longer active.");
                }

                // Ensure there is enough stock to fulfill the order quantity.
                if ($item->quantity > $product->stock_qty) {
                    throw new \Exception("Insufficient stock for '{$product->product_name}'. Only {$product->stock_qty} left.");
                }

                // Add the item cost to the total order amount.
                $totalAmount += $product->price * $item->quantity;
            }

            // Step 3: Create the main order record.
            $order = Order::create([
                'buyer_id' => $user->id,
                'total_amount' => $totalAmount,
                'payment_method' => $validated['payment_method'] ?? 'COD',
                'status' => 'pending',
                'delivery_address' => $validated['delivery_address'],
            ]);

            // Step 4: Create specific order items and decrement product stock.
            foreach ($cartItems as $item) {
                $product = $item->product;

                // Create the individual order item record.
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $item->quantity,
                    'unit_price' => $product->price,
                ]);

                // Reduce the available stock of the product.
                $product->stock_qty -= $item->quantity;
                $product->save();
            }

            // Step 5: Clear the cart now that the order has been successfully placed.
            CartItem::where('cart_id', $cart->id)->delete();

            // Commit the transaction to apply all changes to the database.
            DB::commit();

            // Load related order items and their products for the response.
            $order->load('items.product');

            return response()->json([
                'success' => true,
                'message' => 'Order placed successfully',
                'data' => $order,
            ], 201);

        } catch (\Exception $e) {
            // Rollback the transaction if any error occurred during order processing.
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Order failed: '.$e->getMessage(),
                'data' => null,
            ], 400);
        }
    }

    /**
     * Retrieve the current user's order history.
     *
     * Fetches all orders placed by the user, including details of the products ordered,
     * ordered from most recent to oldest.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function index(Request $request)
    {
        // Query the orders belonging to the authenticated user.
        $orders = Order::where('buyer_id', $request->user()->id)
            ->with(['items.product.images'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Order history retrieved successfully',
            'data' => $orders,
        ]);
    }
}
