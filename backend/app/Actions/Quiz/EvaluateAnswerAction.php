<?php

declare(strict_types=1);
namespace App\Actions\Quiz;

use App\Interfaces\OllamaServiceInterface;
use App\Interfaces\QuizRepositoryInterface;
use App\Interfaces\QuizResultRepositoryInterface;
use Exception;

class EvaluateAnswerAction
{
    public function __construct(
        protected QuizRepositoryInterface $quizRepo,
        protected QuizResultRepositoryInterface $resultRepo,
        // ollamaService is injected if we want AI to provide custom feedback on wrong answers
        protected OllamaServiceInterface $ollamaService
    ) {}

    /**
     * Evaluate submitted answer
     * @param int $userId
     * @param int $quizId
     * @param int $selectedIdx
     * @return array
     */
    public function __invoke(int $userId, int $quizId, int $selectedIdx): array
    {
        $quiz = $this->quizRepo->findById($quizId);

        if (!$quiz) {
            throw new Exception("Quiz not found.");
        }

        $isCorrect = (int) $quiz->correct_idx === $selectedIdx;
        
        // 開発サンプル: 基本スコア計算
        $score = $isCorrect ? ($quiz->difficulty * 10) : 0;

        // DBに結果を保存
        $this->resultRepo->storeResult(
            userId: $userId,
            categoryId: $quiz->quiz_category_id,
            isCorrect: $isCorrect,
            score: $score
        );

        $feedback = '';
        if (!$isCorrect) {
            // Optional: AIによる追加のアドバイス（今回は固定の解説を利用）
            $feedback = "Incorrect. The correct answer was option " . ($quiz->correct_idx + 1) . ".";
        } else {
            $feedback = "Correct! Well done.";
        }

        return [
            'is_correct' => $isCorrect,
            'feedback' => $feedback,
            'explanation' => $quiz->explanation,
            'earned_score' => $score
        ];
    }
}
