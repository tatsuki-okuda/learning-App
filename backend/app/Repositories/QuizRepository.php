<?php

declare(strict_types=1);
namespace App\Repositories;

use App\Interfaces\QuizRepositoryInterface;
use App\Models\Quiz;
use App\Models\QuizCategory;

class QuizRepository implements QuizRepositoryInterface
{
    public function getCategories(): \Illuminate\Database\Eloquent\Collection
    {
        return QuizCategory::all();
    }

    public function storeQuiz(?int $categoryId, string $question, array $options, int $correctIdx, string $explanation, int $difficulty): Quiz
    {
        return Quiz::create([
            'quiz_category_id' => $categoryId,
            'question' => $question,
            'options' => $options,
            'correct_idx' => $correctIdx,
            'explanation' => $explanation,
            'difficulty' => $difficulty,
        ]);
    }

    public function findById(int $id): ?Quiz
    {
        return Quiz::find($id);
    }
}
