<?php

/**
 * GalleryImageController.php
 *
 * Handles fetching active gallery images to display on the frontend.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\GalleryImage;
use Illuminate\Http\JsonResponse;

/**
 * Class GalleryImageController
 *
 * Controller responsible for retrieving public gallery images.
 */
class GalleryImageController extends Controller
{
    /**
     * Retrieve all active gallery images.
     *
     * Fetches images marked as active and orders them from newest to oldest.
     *
     * @return JsonResponse
     */
    public function index()
    {
        // Query the database for active gallery images and sort them by the latest.
        $images = GalleryImage::where('is_active', true)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Gallery images retrieved successfully',
            'data' => $images,
        ]);
    }
}
