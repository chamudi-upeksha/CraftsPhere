<?php

/**
 * AuthController.php
 *
 * Handles user authentication including registration, login, logout,
 * account deletion, and retrieving current user details.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

/**
 * Class AuthController
 *
 * Controller responsible for managing user authentication and profile creation.
 */
class AuthController extends Controller
{
    /**
     * Register a new user.
     *
     * This creates the user, adds a seller profile if the role is 'seller',
     * and returns an authentication token along with the user data.
     *
     * @param  RegisterRequest  $request  The validated registration request.
     * @return JsonResponse
     */
    public function register(RegisterRequest $request)
    {
        // Validate all incoming registration fields.
        $validated = $request->validated();

        // Start a database transaction to ensure both user and profile are created safely.
        DB::beginTransaction();
        try {
            // Create the new user record in the database.
            $user = User::create([
                'full_name' => $validated['full_name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => $validated['role'] ?? 'buyer',
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => 'active',
            ]);

            if ($request->hasFile('profile_picture')) {
                $path = $request->file('profile_picture')->store('profiles', 'public');
                $user->profile_picture = $path;
                $user->save();
            }

            // If the registered user is a seller, create a related seller profile.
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

            // Commit the transaction to save changes to the database.
            DB::commit();

            // Create a new API authentication token for the user.
            $token = $user->createToken('auth_token')->plainTextToken;

            // Load the seller profile relationship so it is included in the response.
            $user->load('sellerProfile');
            $user->profile_picture = $user->profile_picture ? asset('storage/'.$user->profile_picture) : null;

            return response()->json([
                'success' => true,
                'message' => 'User registered successfully',
                'data' => [
                    'token' => $token,
                    'user' => $user,
                ],
            ], 201);

        } catch (\Exception $e) {
            // If something fails, undo the database changes.
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Registration failed: '.$e->getMessage(),
                'data' => null,
            ], 500);
        }
    }

    /**
     * Login a user.
     *
     * Checks the user's credentials, ensures their account is active,
     * and returns a new authentication token along with user details.
     *
     * @param  LoginRequest  $request  The validated login request.
     * @return JsonResponse
     */
    public function login(LoginRequest $request)
    {
        // Validate incoming login fields.
        $validated = $request->validated();
        $validated['email'] = trim($validated['email']);

        // Find the user by their email address.
        $user = User::where('email', $validated['email'])->first();

        // Check if the user exists and the provided password is correct.
        if (! $user || ! $this->verifyPassword($user, $validated['password'])) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid login credentials',
                'data' => null,
            ], 401);
        }

        // Block suspended or inactive users from logging in.
        if ($user->status === 'inactive') {
            return response()->json([
                'success' => false,
                'message' => 'Your account is suspended. Please contact admin.',
                'data' => null,
            ], 403);
        }

        // Create a new access token for this login session.
        $token = $user->createToken('auth_token')->plainTextToken;

        // Load the seller profile relationship to include in the response.
        $user->load('sellerProfile');
        $user->profile_picture = $user->profile_picture ? asset('storage/'.$user->profile_picture) : null;

        return response()->json([
            'success' => true,
            'message' => 'Logged in successfully',
            'data' => [
                'token' => $token,
                'user' => $user,
            ],
        ]);
    }

    /**
     * Verify the provided password against the stored user password.
     *
     * Supports current hashed passwords and legacy plain-text or common hash formats.
     * If a legacy password is successfully verified, it will be rehashed using the current standard.
     *
     * @param User $user
     * @param string $password
     * @return bool
     */
    protected function verifyPassword(User $user, string $password): bool
    {
        if (Hash::check($password, $user->password)) {
            if (Hash::needsRehash($user->password)) {
                $user->password = Hash::make($password);
                $user->save();
            }
            return true;
        }

        if ($this->verifyLegacyPassword($user->password, $password)) {
            $user->password = Hash::make($password);
            $user->save();
            return true;
        }

        return false;
    }

    /**
     * Check legacy password formats such as plain text, MD5, or SHA1.
     *
     * @param string $storedPassword
     * @param string $password
     * @return bool
     */
    protected function verifyLegacyPassword(string $storedPassword, string $password): bool
    {
        if ($storedPassword === $password) {
            return true;
        }

        if (hash('md5', $password) === $storedPassword) {
            return true;
        }

        if (hash('sha1', $password) === $storedPassword) {
            return true;
        }

        return false;
    }

    /**
     * Logout the current user.
     *
     * Deletes the currently active token for the user, ending their session.
     *
     * @param  Request  $request  The incoming HTTP request containing the user's token.
     * @return JsonResponse
     */
    public function logout(Request $request)
    {
        // Get the currently authenticated user.
        $user = $request->user();

        // If no user is authenticated, return an unauthorized response.
        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
                'data' => null,
            ], 401);
        }

        // Get the token currently used for authentication.
        $token = $user->currentAccessToken();
        if ($token) {
            // Delete the current active token.
            $token->delete();
        } else {
            // Fallback: revoke all tokens if the current access token is not identifiable.
            $user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
            'data' => null,
        ]);
    }

    /**
     * Delete the current authenticated user account.
     *
     * Revokes all active tokens and removes the user from the database.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function destroy(Request $request)
    {
        // Get the currently authenticated user.
        $user = $request->user();

        // If no user is authenticated, return an unauthorized response.
        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
                'data' => null,
            ], 401);
        }

        // Revoke all active tokens before deleting the user account.
        $user->tokens()->delete();

        // Delete the user record from the database.
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User account deleted successfully',
            'data' => null,
        ]);
    }

    /**
     * Get the current authenticated user details.
     *
     * Returns the user's information along with their seller profile, if any.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function user(Request $request)
    {
        // Get the currently authenticated user.
        $user = $request->user();

        // Load the seller profile to include it in the response.
        $user->load('sellerProfile');
        $user->profile_picture = $user->profile_picture ? asset('storage/'.$user->profile_picture) : null;

        return response()->json([
            'success' => true,
            'message' => 'User details retrieved',
            'data' => $user,
        ]);
    }
}
