<?php

namespace App\Http\Controllers\API\Seller;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $sellerId = $request->user()->id;

        // Retrieve orders that contain items belonging to this seller's products
        $orders = Order::whereHas('items.product', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->with(['buyer', 'items' => function ($q) use ($sellerId) {
                // Only load the order items that belong to this seller's products
                $q->whereHas('product', function ($subQuery) use ($sellerId) {
                    $subQuery->where('seller_id', $sellerId);
                })->with('product.images');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Seller orders retrieved successfully',
            'data' => $orders,
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,delivered,cancelled',
        ]);

        $sellerId = $request->user()->id;

        // Verify that the order has at least one item belonging to this seller
        $order = Order::whereHas('items.product', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })->find($id);

        if (! $order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found or unauthorized',
                'data' => null,
            ], 404);
        }

        $order->status = $request->status;
        $order->save();

        return response()->json([
            'success' => true,
            'message' => "Order status updated to {$request->status} successfully",
            'data' => $order,
        ]);
    }
}
