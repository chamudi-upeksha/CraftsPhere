<?php

/**
 * ChatbotController.php
 *
 * Handles automated chatbot responses to user messages
 * and logs the conversation.
 */

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ChatbotLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Class ChatbotController
 *
 * Controller responsible for providing automated assistance to users.
 */
class ChatbotController extends Controller
{
    /**
     * Respond to a user's chatbot message.
     *
     * Parses the user message for keywords to provide relevant information
     * about delivery, ordering, returns, or seller registration. Logs the interaction.
     *
     * @param  Request  $request  The incoming HTTP request containing the user's message.
     * @return JsonResponse
     */
    public function respond(Request $request)
    {
        // Validate the incoming message.
        $request->validate([
            'user_message' => 'required|string',
        ]);

        // Convert the message to lowercase for easier keyword matching.
        $message = strtolower($request->user_message);
        $response = '';

        // Check for delivery or shipping related keywords.
        if (str_contains($message, 'delivery') || str_contains($message, 'shipping') || str_contains($message, 'ship') || str_contains($message, 'arrive') || str_contains($message, 'send')) {
            $response = "🚚 **Delivery Info:** We deliver island-wide across Sri Lanka! Standard delivery takes 3 to 5 business days. Please note that custom or made-to-order handcrafts may require additional days as indicated by the artisan's 'handmade time' on the product page.";
        }
        // Check for order or payment related keywords.
        elseif (str_contains($message, 'order') || str_contains($message, 'buy') || str_contains($message, 'cod') || str_contains($message, 'payment') || str_contains($message, 'purchase')) {
            $response = '🛒 **Ordering & Payments:** You can place orders directly through the platform. We currently support Cash on Delivery (COD) for all handcraft orders across Sri Lanka. Simply add items to your cart, fill in your delivery details, and click place order.';
        }
        // Check for return or refund related keywords.
        elseif (str_contains($message, 'return') || str_contains($message, 'refund') || str_contains($message, 'exchange') || str_contains($message, 'cancel')) {
            $response = '🔄 **Returns & Refund Policy:** Because our items are unique handcrafts made by individual Sri Lankan artisans, returns are only accepted within 7 days of delivery for damaged or incorrect items. Please contact our support or the seller directly with photos of the product for resolution.';
        }
        // Check for seller or artisan registration keywords.
        elseif (str_contains($message, 'seller') || str_contains($message, 'sell') || str_contains($message, 'artisan') || str_contains($message, 'shop') || str_contains($message, 'register')) {
            $response = "🎨 **Artisan Registration:** If you are a Sri Lankan handcraft artisan, you can register as a 'Seller' when creating an account! Once registered, fill out your shop profile (shop name, location, experience) and wait for the Admin to verify your profile so you can start listing products.";
        }
        // Check for general greetings.
        elseif (str_contains($message, 'hello') || str_contains($message, 'hi') || str_contains($message, 'hey') || str_contains($message, 'greetings')) {
            $response = '👋 **Ayubowan!** Welcome to CraftSphere Chatbot! I am here to help you navigate our Sri Lankan Handcraft Marketplace. You can ask me about ordering, delivery times, return policies, or how to register as an artisan.';
        }
        // Default response if no keywords are matched.
        else {
            $response = "💡 **Help Desk:** I'm not sure I understood that request. You can ask about: \n- **Delivery & Shipping** (e.g. 'How long does shipping take?')\n- **Ordering & Payments** (e.g. 'Can I pay with COD?')\n- **Returns & Refunds** (e.g. 'What is the refund policy?')\n- **Artisan Support** (e.g. 'How do I start selling my crafts?')\nOr write to our support at **support@craftsphere.lk**.";
        }

        // Determine if the user is authenticated to log their user ID.
        $userId = Auth::guard('sanctum')->check() ? Auth::guard('sanctum')->id() : null;

        // Log the conversation in the database.
        ChatbotLog::create([
            'user_id' => $userId,
            'user_message' => $request->user_message,
            'bot_response' => $response,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Chatbot response generated',
            'data' => [
                'response' => $response,
            ],
        ]);
    }
}
