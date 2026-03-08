<?php

declare(strict_types=1);
namespace App\Actions\Quiz;

use App\DTOs\OllamaRequestDTO;
use App\Interfaces\OllamaServiceInterface;
use App\Interfaces\QuizRepositoryInterface;
use Illuminate\Support\Facades\Log;

class GenerateQuizAction
{
    public function __construct(
        protected OllamaServiceInterface $ollamaService,
        protected QuizRepositoryInterface $quizRepo
    ) {}

    /**
     * Generate a new quiz for the user based roughly on their level or a custom topic.
     * @param int|null $userId
     * @param string|null $topic
     * @return array
     */
    public function __invoke(?int $userId = null, ?string $topic = null): array
    {
        $targetCategory = null;
        $categoryName = '';
        $categoryDesc = '';

        if ($topic) {
            // カスタムトピック指定時
            $categoryName = $topic;
            $categoryDesc = 'A custom user-defined topic.';
            // Master Categoryには存在しないため null とする（保存時）
            $categoryId = null;
        } else {
            // 開発サンプル: カテゴリをランダムに選ぶ
            $categories = collect([
                ['id' => 1, 'name' => 'Eloquent ORM', 'desc' => 'N+1問題、リレーション、クエリスコープ'],
                ['id' => 2, 'name' => 'Clean Architecture', 'desc' => 'Fat Controller回避、Action, Service, Repository'],
                ['id' => 3, 'name' => 'Security', 'desc' => 'バリデーション、XSS、CSRF、プロンプトインジェクション'],
                ['id' => 4, 'name' => 'Laravel 11 Changes', 'desc' => 'ディレクトリ構成の変更、ミドルウェアの設定方法'],
            ]);
            
            $targetCategory = $categories->random();
            $categoryName = $targetCategory['name'];
            $categoryDesc = $targetCategory['desc'];
            $categoryId = $targetCategory['id'];
        }

        $prompt = <<<EOT
Create a conceptual programming quiz about "{$categoryName}" ({$categoryDesc}).
Make it intermediate to advanced level. Focus on best practices or conceptual architecture if it does not strictly apply to Laravel. If it is Laravel related, focus heavily on Laravel specifics.
Do NOT include markdown block characters like ```json or ```. Return pure JSON only.
Return strictly in this JSON format:
{
  "question": "Question text here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_idx": 1,
  "explanation": "Detailed explanation including best practices or insights."
}
EOT;

        $responseDTO = new OllamaRequestDTO(
            prompt: $prompt,
            systemMessage: 'You are a senior tech lead generating strict JSON API output without markdown formatting. Ensure the quiz directly addresses the requested topic.',
            model: 'gemma:2b',
            jsonFormat: true
        );

        try {
            $jsonString = $this->ollamaService->generateResponse($responseDTO);
            $jsonString = trim(preg_replace('/^```json|```$/i', '', $jsonString));
            
            $data = json_decode($jsonString, true);
            if (!$data) {
                // 回避策: OllamaがJSONを綺麗に返さなかった場合
                throw new \Exception('Failed to parse generated JSON.');
            }

            $quiz = $this->quizRepo->storeQuiz(
                categoryId: $categoryId,
                question: $data['question'],
                options: $data['options'],
                correctIdx: $data['correct_idx'],
                explanation: $data['explanation'],
                difficulty: 3
            );

            return [
                'id' => $quiz->id,
                'category' => $categoryName, // Return the requested topic or randomly picked category name
                'question' => $quiz->question,
                'options' => $quiz->options,
            ];

        } catch (\Exception $e) {
            Log::error('Quiz Generation Error: ' . $e->getMessage());
            throw $e;
        }
    }
}
