<?php

declare(strict_types=1);
namespace App\Interfaces;

use App\Models\Quiz;
use App\Models\QuizCategory;

interface QuizRepositoryInterface
{
    /**
     * categories.
     */
    public function getCategories(): \Illuminate\Database\Eloquent\Collection;

    /**
     * Store a generated quiz.
     */
    public function storeQuiz(?int $categoryId, string $question, array $options, int $correctIdx, string $explanation, int $difficulty): Quiz;
    
    /**
     * Find quiz by id.
     */
    public function findById(int $id): ?Quiz;
}
