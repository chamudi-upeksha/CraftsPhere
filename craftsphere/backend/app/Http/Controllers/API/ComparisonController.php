<?php

/**
 * ComparisonController.php
 *
 * Handles fetching products for side-by-side comparison.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Class ComparisonController
 *
 * Controller responsible for retrieving product comparison data.
 */
class ComparisonController extends Controller
{
    /**
     * Retrieve products for comparison.
     *
     * Accepts a comma-separated list of product IDs and returns up to 3 products
     * with their associated images, categories, and seller details.
     *
     * @param  Request  $request  The incoming HTTP request containing the 'ids' query parameter.
     * @return JsonResponse
     */
    public function compare(Request $request)
    {
        // Get the comma-separated IDs from the query string.
        $idsStr = $request->query('ids');

        // If no IDs are provided, return an error response.
        if (! $idsStr) {
            return response()->json([
                'success' => false,
                'message' => 'No product IDs provided',
                'data' => [],
            ]);
        }

        // Convert the comma-separated string into an array.
        $ids = explode(',', $idsStr);

        // Cap the comparison at a maximum of 3 products as per specifications.
        $ids = array_slice($ids, 0, 3);

        // Fetch the active products matching the IDs along with required relationships.
        $products = Product::whereIn('id', $ids)
            ->where('status', 'active')
            ->with(['images', 'category', 'seller.sellerProfile'])
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Comparison products retrieved successfully',
            'data' => $products,
        ]);
    }
}
