<?php

/**
 * ContactMessageController.php
 *
 * Handles submission of messages from the website's contact form.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

/**
 * Class ContactMessageController
 *
 * Controller responsible for storing customer contact inquiries.
 */
class ContactMessageController extends Controller
{
    /**
     * Store a newly created contact message.
     *
     * Validates incoming form data and saves the contact message to the database.
     *
     * @param  Request  $request  The incoming HTTP request.
     * @return JsonResponse
     */
    public function store(Request $request)
    {
        // Define validation rules for the contact message fields.
        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'message' => 'required|string',
        ]);

        // Return a validation error response if the rules are not met.
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'data' => $validator->errors(),
            ], 422);
        }

        // Create and save the new contact message in the database.
        $contactMessage = ContactMessage::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Your message has been sent successfully.',
            'data' => $contactMessage,
        ], 201);
    }
}
