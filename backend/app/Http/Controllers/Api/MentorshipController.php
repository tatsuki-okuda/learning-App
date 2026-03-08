<?php

declare(strict_types=1);
namespace App\Http\Controllers\Api;

use App\Actions\Mentorship\ReplyMentorshipAction;
use App\Actions\Mentorship\StartMentorshipSessionAction;
use App\Http\Controllers\Controller;
use App\Models\MentorshipSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MentorshipController extends Controller
{
    /**
     * Start a new mentorship session.
     */
    public function start(Request $request, StartMentorshipSessionAction $action): JsonResponse
    {
        $validated = $request->validate([
            'persona' => 'required|string|in:beginner,implementer,senior',
            'topic'   => 'nullable|string|max:100',
        ]);

        try {
            $userId = 1; // Development mock
            $data = $action($userId, $validated['persona'], $validated['topic'] ?? null);

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to start mentorship session: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Reply to an ongoing mentorship session.
     */
    public function reply(Request $request, ReplyMentorshipAction $action): JsonResponse
    {
        $validated = $request->validate([
            'session_id' => 'required|integer|exists:mentorship_sessions,id',
            'message'    => 'required|string|max:2000',
        ]);

        try {
            $userId = 1; // Development mock
            $data = $action($userId, (int)$validated['session_id'], $validated['message']);

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to process mentorship reply: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Fetch all messages for a given session.
     */
    public function getSession(int $id): JsonResponse
    {
        try {
            $userId = 1; // Development mock
            $session = MentorshipSession::where('id', $id)
                ->where('user_id', $userId)
                ->with(['messages' => function ($query) {
                    $query->orderBy('created_at', 'asc');
                }])
                ->firstOrFail();

            return response()->json([
                'success' => true,
                'data' => $session
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load session: ' . $e->getMessage()
            ], 404);
        }
    }
}
