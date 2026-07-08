<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ComparisonController extends Controller
{
    public function compare(Request $request)
    {
        $idsStr = $request->query('ids');
        if (!$idsStr) {
            return response()->json([
                'success' => false,
                'message' => 'No product IDs provided',
                'data' => []
            ]);
        }

        $ids = explode(',', $idsStr);
        
        // Cap comparison at max 3 products as per spec
        $ids = array_slice($ids, 0, 3);

        $products = Product::whereIn('id', $ids)
            ->where('status', 'active')
            ->with(['images', 'category', 'seller.sellerProfile'])
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Comparison products retrieved successfully',
            'data' => $products
        ]);
    }
}
