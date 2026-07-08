<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\SellerProfile;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\LoginRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    /**
     * Register a new user.
     * This creates the user, adds a seller profile if needed,
     * and returns a token.
     */
    public function register(RegisterRequest $request)
    {
        // Validate all registration fields.
        $validated = $request->validated();

        DB::beginTransaction();
        try {
            // Create the user record in the database.
            $user = User::create([
                'full_name' => $validated['full_name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => $validated['role'] ?? 'buyer',
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => 'active',
            ]);

            // If the user is a seller, create a seller profile as well.
            if ($user->role === 'seller') {
                SellerProfile::create([
                    'user_id' => $user->id,
                    'shop_name' => $validated['shop_name'],
                    'experience_years' => $validated['experience_years'] ?? 0,
                    'seller_rating' => 0.0,
                    'verified_status' => 'pending',
                    'description' => $validated['description'] ?? null,
                    'location' => $validated['location'] ?? null,
                ]);
            }

            DB::commit();

            // Create a new API token for the user.
            $token = $user->createToken('auth_token')->plainTextToken;

            // Load the seller profile so it is returned in the response.
            $user->load('sellerProfile');

            return response()->json([
                'success' => true,
                'message' => 'User registered successfully',
                'data' => [
                    'token' => $token,
                    'user' => $user
                ]
            ], 201);

        } catch (\Exception $e) {
            // If something fails, undo the database changes.
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Registration failed: ' . $e->getMessage(),
                'data' => null
            ], 500);
        }
    }

    /**
     * Login a user and return their token.
     */
    public function login(LoginRequest $request)
    {
        $validated = $request->validated();

        // Find user by email.
        $user = User::where('email', $validated['email'])->first();

        // Check user exists and password is correct.
        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid login credentials',
                'data' => null
            ], 401);
        }

        // Block suspended users from logging in.
        if ($user->status === 'inactive') {
            return response()->json([
                'success' => false,
                'message' => 'Your account is suspended. Please contact admin.',
                'data' => null
            ], 403);
        }

        // Create a new access token for this login.
        $token = $user->createToken('auth_token')->plainTextToken;

        $user->load('sellerProfile');

        return response()->json([
            'success' => true,
            'message' => 'Logged in successfully',
            'data' => [
                'token' => $token,
                'user' => $user
            ]
        ]);
    }

    /**
     * Logout the current user by deleting the active token.
     */
    public function logout(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
                'data' => null
            ], 401);
        }

        $token = $user->currentAccessToken();
        if ($token) {
            $token->delete();
        } else {
            // Fallback: revoke all tokens (covers cases where currentAccessToken() is null)
            $user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
            'data' => null
        ]);
    }

    /**
     * Delete the current authenticated user account.
     */
    public function destroy(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
                'data' => null
            ], 401);
        }

        // Revoke all active tokens before deleting the account.
        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User account deleted successfully',
            'data' => null
        ]);
    }

    /**
     * Return the current authenticated user details.
     */
    public function user(Request $request)
    {
        $user = $request->user();
        $user->load('sellerProfile');

        return response()->json([
            'success' => true,
            'message' => 'User details retrieved',
            'data' => $user
        ]);
    }
}
