<?php

use App\Http\Controllers\API\Admin\CategoryController as AdminCategoryController;
// Import Controllers
use App\Http\Controllers\API\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\API\Admin\ProductController as AdminProductController;
use App\Http\Controllers\API\Admin\UserController as AdminUserController;
use App\Http\Controllers\API\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\CartController;
use App\Http\Controllers\API\ChatbotController;
use App\Http\Controllers\API\ComparisonController;
use App\Http\Controllers\API\ContactMessageController;
use App\Http\Controllers\API\GalleryImageController;
use App\Http\Controllers\API\NewsletterSubscriberController;
use App\Http\Controllers\API\OrderController;
// Import Admin Controllers
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\ProfileController;
use App\Http\Controllers\API\ReviewController;
use App\Http\Controllers\API\Seller\OrderController as SellerOrderController;
// Import Seller Controllers
use App\Http\Controllers\API\Seller\ProductController as SellerProductController;
use App\Http\Controllers\API\Seller\DashboardController as SellerDashboardController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| This file defines all API endpoints for the project.
| Public routes can be used by any visitor.
| Authenticated routes require a valid Sanctum token.
| Buyer, seller, and admin groups only allow users with the correct role.
*/

// Public routes: no login required.
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/categories', [AdminCategoryController::class, 'index']);
Route::get('/products/compare', [ComparisonController::class, 'compare']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::get('/products/{id}/reviews', [ReviewController::class, 'index']);
Route::get('/reviews/featured', [ReviewController::class, 'featured']);
Route::post('/chatbot', [ChatbotController::class, 'respond']);

// Home Page Sections
Route::post('/contact', [ContactMessageController::class, 'store']);
Route::post('/newsletter/subscribe', [NewsletterSubscriberController::class, 'store']);
Route::get('/gallery', [GalleryImageController::class, 'index']);

// Authenticated routes: user must be logged in with Sanctum.
Route::middleware('auth:sanctum')->group(function () {
    // Basic authenticated actions
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/user/profile', [ProfileController::class, 'update']);
    Route::delete('/user', [AuthController::class, 'destroy']);

    // Buyer-only actions: only buyers can use these routes.
    Route::middleware('role:buyer')->group(function () {
        Route::get('/cart', [CartController::class, 'index']);
        Route::post('/cart', [CartController::class, 'add']);
        Route::patch('/cart/{id}', [CartController::class, 'update']);
        Route::delete('/cart/{id}', [CartController::class, 'remove']);

        Route::get('/orders', [OrderController::class, 'index']);
        Route::post('/orders', [OrderController::class, 'store']);

        Route::post('/reviews', [ReviewController::class, 'store']);
    });

    // Seller-only actions: only sellers can use these routes.
    Route::middleware('role:seller')->group(function () {
        Route::get('/seller/stats', [SellerDashboardController::class, 'index']);

        Route::get('/seller/products', [SellerProductController::class, 'index']);
        Route::get('/seller/products/{id}', [SellerProductController::class, 'show']);
        Route::post('/seller/products', [SellerProductController::class, 'store']);
        Route::put('/seller/products/{id}', [SellerProductController::class, 'update']);
        Route::delete('/seller/products/{id}', [SellerProductController::class, 'destroy']);
        Route::patch('/seller/products/{id}/status', [SellerProductController::class, 'updateStatus']);

        Route::get('/seller/orders', [SellerOrderController::class, 'index']);
        Route::patch('/seller/orders/{id}/status', [SellerOrderController::class, 'updateStatus']);
    });

    // Admin-only actions: only admins can use these routes.
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/stats', [AdminDashboardController::class, 'index']);

        Route::get('/admin/users', [AdminUserController::class, 'index']);
        Route::patch('/admin/users/{id}/status', [AdminUserController::class, 'updateStatus']);

        Route::get('/admin/products', [AdminProductController::class, 'index']);
        Route::patch('/admin/products/{id}/status', [AdminProductController::class, 'updateStatus']);
        Route::delete('/admin/products/{id}', [AdminProductController::class, 'destroy']);

        Route::get('/admin/categories', [AdminCategoryController::class, 'index']);
        Route::post('/admin/categories', [AdminCategoryController::class, 'store']);
        Route::put('/admin/categories/{id}', [AdminCategoryController::class, 'update']);
        Route::delete('/admin/categories/{id}', [AdminCategoryController::class, 'destroy']);

        Route::get('/admin/orders', [AdminOrderController::class, 'index']);
    });
});
