<?php

declare(strict_types=1);
namespace App\Repositories;

use App\Interfaces\QuizResultRepositoryInterface;
use App\Models\QuizResult;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class QuizResultRepository implements QuizResultRepositoryInterface
{
    public function storeResult(int $userId, ?int $categoryId, bool $isCorrect, int $score): QuizResult
    {
        return QuizResult::create([
            'user_id' => $userId,
            'quiz_category_id' => $categoryId,
            'is_correct' => $isCorrect,
            'score' => $score,
            'answered_at' => now(),
        ]);
    }

    public function getUserAnalytics(int $userId): Collection
    {
        // Categoryごとの正解数、総解答数を集計するクエリ
        return QuizResult::select('quiz_category_id', 
            DB::raw('count(*) as total_attempts'),
            DB::raw('sum(case when is_correct = 1 then 1 else 0 end) as correct_answers'),
            DB::raw('sum(score) as total_score')
        )
        ->where('user_id', $userId)
        ->groupBy('quiz_category_id')
        ->get();
    }
}
