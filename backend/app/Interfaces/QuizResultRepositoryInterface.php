<?php

declare(strict_types=1);
namespace App\Interfaces;

use App\Models\QuizResult;
use Illuminate\Database\Eloquent\Collection;

interface QuizResultRepositoryInterface
{
    /**
     * Store quiz result.
     */
    public function storeResult(int $userId, ?int $categoryId, bool $isCorrect, int $score): QuizResult;

    /**
     * Get user analytics grouped by category.
     */
    public function getUserAnalytics(int $userId): Collection;
}
