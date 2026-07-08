<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class NewsletterSubscriberController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|max:255|unique:newsletter_subscribers,email'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'You are already subscribed or invalid email.',
                'data' => $validator->errors()
            ], 422);
        }

        $subscriber = NewsletterSubscriber::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Successfully subscribed to the newsletter!',
            'data' => $subscriber
        ], 201);
    }
}
