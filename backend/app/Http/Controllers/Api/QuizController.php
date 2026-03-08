<?php

declare(strict_types=1);
namespace App\Http\Controllers\Api;

use App\Actions\Quiz\EvaluateAnswerAction;
use App\Actions\Quiz\GenerateQuizAction;
use App\Http\Controllers\Controller;
use App\Interfaces\QuizResultRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    /**
     * Generate a new quiz.
     */
    public function generate(Request $request, GenerateQuizAction $action): JsonResponse
    {
        $validated = $request->validate([
            'topic' => 'nullable|string|max:100',
        ]);

        try {
            $userId = 1; // Development mock
            $topic = $validated['topic'] ?? null;
            $quizData = $action($userId, $topic);

            return response()->json([
                'success' => true,
                'data' => $quizData
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to generate quiz: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Submit user's answer and get evaluation.
     */
    public function submitAnswer(Request $request, EvaluateAnswerAction $action): JsonResponse
    {
        $validated = $request->validate([
            'quiz_id' => 'required|integer',
            'selected_idx' => 'required|integer|min:0|max:3',
        ]);

        try {
            $userId = 1; // Development mock
            $result = $action($userId, $validated['quiz_id'], $validated['selected_idx']);

            return response()->json([
                'success' => true,
                'data' => $result
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user analytics for quiz results.
     */
    public function analytics(QuizResultRepositoryInterface $resultRepo): JsonResponse
    {
        try {
            $userId = 1; // Development mock
            $analytics = $resultRepo->getUserAnalytics($userId);

            // Compute total score
            $totalScore = $analytics->sum('total_score');

            return response()->json([
                'success' => true,
                'data' => [
                    'total_score' => $totalScore,
                    'category_breakdown' => $analytics
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load analytics: ' . $e->getMessage()
            ], 500);
        }
    }
}
