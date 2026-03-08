<?php

declare(strict_types=1);
namespace App\Http\Controllers\Api;

use App\Actions\Chat\SendChatAction;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ChatController extends Controller
{
    /**
     * Send a prompt to the AI learning assistant.
     */
    public function send(Request $request, SendChatAction $action): JsonResponse
    {
        $validated = $request->validate([
            'prompt' => 'required|string|max:1000',
        ]);

        try {
            // UserId は認証機構を組んでいればauth()->id()を渡す
            // ここでは開発サンプルのため1を渡すか省略可能に
            $result = $action(1, $validated['prompt']);

            return response()->json([
                'success' => true,
                'data' => $result
            ]);
            
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while communicating with the AI assistant.'
            ], 500);
        }
    }
}
