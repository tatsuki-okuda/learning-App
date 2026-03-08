<?php

declare(strict_types=1);
namespace App\Actions\Mentorship;

use App\DTOs\OllamaRequestDTO;
use App\Interfaces\OllamaServiceInterface;
use App\Models\MentorshipMessage;
use App\Models\MentorshipSession;
use Illuminate\Support\Facades\Log;

class StartMentorshipSessionAction
{
    public function __construct(
        protected OllamaServiceInterface $ollamaService
    ) {}

    /**
     * @param int $userId
     * @param string $persona ("beginner", "implementer", "senior")
     * @param string|null $topic
     * @return array
     */
    public function __invoke(int $userId, string $persona, ?string $topic = null): array
    {
        $systemMsg = $this->getSystemMessage($persona);
        $userPrompt = "Start our mentorship session. ";
        
        if ($topic) {
            $userPrompt .= "Please ask me a question or present me with a problem related to: {$topic}.";
        } else {
            $userPrompt .= "Please ask me a question or present me with a problem related to Laravel or PHP.";
        }

        $responseDTO = new OllamaRequestDTO(
            prompt: $userPrompt,
            systemMessage: $systemMsg,
            model: 'gemma:2b',
            jsonFormat: false
        );

        try {
            $aiResponse = $this->ollamaService->generateResponse($responseDTO);

            // Create session
            $session = MentorshipSession::create([
                'user_id' => $userId,
                'persona' => $persona,
                'status'  => 'active',
                'topic'   => $topic,
            ]);

            // Create initial AI message
            $message = $session->messages()->create([
                'sender'  => 'ai',
                'content' => trim($aiResponse),
            ]);

            return [
                'session_id' => $session->id,
                'persona'    => $persona,
                'topic'      => $topic,
                'messages'   => [
                    [
                        'id' => $message->id,
                        'sender' => $message->sender,
                        'content' => $message->content,
                        'created_at' => $message->created_at,
                    ]
                ]
            ];

        } catch (\Exception $e) {
            Log::error('Mentorship Start Error: ' . $e->getMessage());
            throw $e;
        }
    }

    private function getSystemMessage(string $persona): string
    {
        return match ($persona) {
            'beginner' => 'You are a junior developer who is completely new to Laravel. You ask basic questions, occasionally make silly mistakes in code, and ask the user to explain things simply. Write your first question or show a broken code snippet now.',
            'implementer' => 'You are a mid-level implementation developer. You know the basics but struggle with advanced concepts like Clean Architecture, Service classes, complex Eloquent queries, and N+1 problems. Ask the user for help on a specific implementation problem.',
            'senior' => 'You are a strict, senior technical lead. You present challenging architectural problems or subtly flawed code to the user and ask them to spot the issues or propose a better design. Be demanding but constructive.',
            default => 'You are a student asking the user to teach you Laravel.',
        };
    }
}
