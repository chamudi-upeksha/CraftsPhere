<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Product;
use App\Models\Order;
use App\Models\Category;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'users' => User::count(),
            'products' => Product::count(),
            'orders' => Order::count(),
            'categories' => Category::count(),
        ];

        return response()->json([
            'success' => true,
            'message' => 'Admin stats retrieved successfully',
            'data' => $stats,
        ]);
    }
}
