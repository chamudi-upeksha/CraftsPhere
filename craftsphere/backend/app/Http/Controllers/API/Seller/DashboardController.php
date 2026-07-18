<?php

namespace App\Http\Controllers\API\Seller;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Order;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $sellerId = $request->user()->id;

        // Total active products by seller
        $activeProducts = Product::where('seller_id', $sellerId)
            ->where('status', 'active')
            ->count();

        // Total orders containing the seller's products
        $orders = Order::whereHas('items.product', function ($query) use ($sellerId) {
            $query->where('seller_id', $sellerId);
        })->get();

        $totalOrders = $orders->count();
        
        // Total sales revenue for this seller
        $totalSales = 0;
        foreach ($orders as $order) {
            foreach ($order->items as $item) {
                if ($item->product->seller_id == $sellerId) {
                    $totalSales += ($item->price * $item->quantity);
                }
            }
        }

        $stats = [
            'totalSales' => $totalSales,
            'totalOrders' => $totalOrders,
            'activeProducts' => $activeProducts,
        ];

        return response()->json([
            'success' => true,
            'message' => 'Seller stats retrieved successfully',
            'data' => $stats,
        ]);
    }
}
