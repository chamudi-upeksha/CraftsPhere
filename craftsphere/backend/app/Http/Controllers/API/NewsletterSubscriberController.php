<?php

/**
 * NewsletterSubscriberController.php
 *
 * Handles the registration of user emails for the newsletter subscription.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

/**
 * Class NewsletterSubscriberController
 *
 * Controller responsible for managing newsletter subscriptions.
 */
class NewsletterSubscriberController extends Controller
{
    /**
     * Subscribe a user to the newsletter.
     *
     * Validates the provided email address to ensure it is unique and properly formatted,
     * then saves it to the database.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function store(Request $request)
    {
        // Validate that the email field is required, is a valid email, and doesn't already exist.
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|max:255|unique:newsletter_subscribers,email',
        ]);

        // Return a validation error response if the validation rules are not met.
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'You are already subscribed or invalid email.',
                'data' => $validator->errors(),
            ], 422);
        }

        // Create a new subscriber record using the validated email.
        $subscriber = NewsletterSubscriber::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Successfully subscribed to the newsletter!',
            'data' => $subscriber,
        ], 201);
    }
}
