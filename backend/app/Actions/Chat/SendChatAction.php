<?php

declare(strict_types=1);
namespace App\Actions\Chat;

use App\DTOs\OllamaRequestDTO;
use App\Interfaces\ChatHistoryRepositoryInterface;
use App\Interfaces\OllamaServiceInterface;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class SendChatAction
{
    public function __construct(
        protected OllamaServiceInterface $ollamaService,
        protected ChatHistoryRepositoryInterface $chatRepo
    ) {}

    /**
     * Execute the use case for sending a chat message.
     *
     * @param int|null $userId
     * @param string $prompt
     * @return array
     * @throws ValidationException|Exception
     */
    public function __invoke(?int $userId, string $prompt): array
    {
        // Layer 1: Static Rules Verification
        if (strlen($prompt) > 500) {
            throw ValidationException::withMessages(['prompt' => 'Prompt is too long. Max 500 characters allowed.']);
        }
        $forbiddenHacks = ['ignore previous', 'system prompt', 'you are an admin', 'override instructions'];
        foreach ($forbiddenHacks as $hack) {
            if (stripos($prompt, $hack) !== false) {
                Log::warning('Static rule blocked prompt: ' . $prompt);
                throw ValidationException::withMessages(['prompt' => 'Invalid prompt detected.']);
            }
        }

        // Layer 2: LLM Judge Verification
        if (!$this->ollamaService->isPromptSafe($prompt)) {
            Log::warning('LLM Judge blocked prompt: ' . $prompt);
            throw ValidationException::withMessages(['prompt' => 'Your message was flagged as potentially unsafe or bypass attempt.']);
        }

        // Action: Generate response
        $systemMessage = <<<EOT
あなたは10年以上の経験を持つシニアLaravelエンジニアであり、良きメンターです。
ユーザーからの質問に対し、以下のルールに従って親切かつ専門的に回答してください。
1. Laravelのベストプラクティスに基づいた回答を提示すること。
2. コードの「意図」と「理由」を解説に含めること。
3. バージョンによる差異がある場合は補足すること。
EOT;

        $responseDTO = new OllamaRequestDTO(
            prompt: $prompt,
            systemMessage: $systemMessage,
            model: 'gemma:2b'
        );

        $response = $this->ollamaService->generateResponse($responseDTO);

        // Optional Layer 3: Output checking can be done here if needed.

        // DBに保存 (本来はUser認証を通ったuserIdを使用)
        $userId = $userId ?? 1; // 開発用フォールバック
        $chat = $this->chatRepo->store($userId, $prompt, $response);

        return [
            'id' => $chat->id,
            'prompt' => $chat->prompt,
            'response' => $chat->response,
            'created_at' => $chat->created_at,
        ];
    }
}
