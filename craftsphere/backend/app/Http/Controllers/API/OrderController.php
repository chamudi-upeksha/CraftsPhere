<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Http\Requests\OrderRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function store(OrderRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        // 1. Get user cart
        $cart = Cart::where('user_id', $user->id)->first();
        if (!$cart) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
                'data' => null
            ], 400);
        }

        $cartItems = CartItem::where('cart_id', $cart->id)->with('product')->get();
        if ($cartItems->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
                'data' => null
            ], 400);
        }

        DB::beginTransaction();
        try {
            $totalAmount = 0;

            // First check stock and calculate total
            foreach ($cartItems as $item) {
                $product = $item->product;
                if ($product->status !== 'active') {
                    throw new \Exception("Product '{$product->product_name}' is no longer active.");
                }
                if ($item->quantity > $product->stock_qty) {
                    throw new \Exception("Insufficient stock for '{$product->product_name}'. Only {$product->stock_qty} left.");
                }
                $totalAmount += $product->price * $item->quantity;
            }

            // 2. Create Order
            $order = Order::create([
                'buyer_id' => $user->id,
                'total_amount' => $totalAmount,
                'payment_method' => $validated['payment_method'] ?? 'COD',
                'status' => 'pending',
                'delivery_address' => $validated['delivery_address']
            ]);

            // 3. Create Order Items & Decrement Stock
            foreach ($cartItems as $item) {
                $product = $item->product;

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $item->quantity,
                    'unit_price' => $product->price
                ]);

                // Decrement stock
                $product->stock_qty -= $item->quantity;
                $product->save();
            }

            // 4. Clear Cart Items
            CartItem::where('cart_id', $cart->id)->delete();

            DB::commit();

            $order->load('items.product');

            return response()->json([
                'success' => true,
                'message' => 'Order placed successfully',
                'data' => $order
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Order failed: ' . $e->getMessage(),
                'data' => null
            ], 400);
        }
    }

    public function index(Request $request)
    {
        $orders = Order::where('buyer_id', $request->user()->id)
            ->with(['items.product.images'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Order history retrieved successfully',
            'data' => $orders
        ]);
    }
}
