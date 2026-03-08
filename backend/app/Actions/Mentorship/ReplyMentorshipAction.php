<?php

declare(strict_types=1);
namespace App\Actions\Mentorship;

use App\DTOs\OllamaRequestDTO;
use App\Interfaces\OllamaServiceInterface;
use App\Models\MentorshipMessage;
use App\Models\MentorshipSession;
use Illuminate\Support\Facades\Log;

class ReplyMentorshipAction
{
    public function __construct(
        protected OllamaServiceInterface $ollamaService
    ) {}

    /**
     * @param int $userId
     * @param int $sessionId
     * @param string $userMessage
     * @return array
     */
    public function __invoke(int $userId, int $sessionId, string $userMessage): array
    {
        $session = MentorshipSession::where('id', $sessionId)
            ->where('user_id', $userId)
            ->with(['messages' => function ($query) {
                $query->orderBy('created_at', 'asc');
            }])
            ->firstOrFail();

        if ($session->status !== 'active') {
            throw new \Exception('This mentorship session is already resolved.');
        }

        // Save user message
        $newMessage = $session->messages()->create([
            'sender'  => 'user',
            'content' => $userMessage,
        ]);

        // Build prompt from history
        $conversationHistory = "";
        foreach ($session->messages as $msg) {
            $sender = $msg->sender === 'user' ? 'Mentor (User)' : 'You (AI Learner)';
            $conversationHistory .= "{$sender}: {$msg->content}\n\n";
        }
        $conversationHistory .= "Mentor (User): {$userMessage}\n\n";

        $systemMsg = $this->getSystemMessage($session->persona);

        $prompt = <<<EOT
Here is our conversation history:
{$conversationHistory}

Based on this, reply as the AI Learner. 
If the user's explanation fully solves your problem, thank them and output a special JSON payload at the very end of your message in this EXACT format:
```json
{
  "resolved": true,
  "score": 85,
  "feedback": "Your explanation of how dependency injection works was excellent! I now understand how to avoid tightly coupling my classes."
}
```
If you are NOT satisfied or still confused, just reply normally asking for more clarification (do NOT include the JSON).
EOT;

        $responseDTO = new OllamaRequestDTO(
            prompt: $prompt,
            systemMessage: $systemMsg,
            model: 'gemma:2b',
            jsonFormat: false
        );

        try {
            $aiResponse = $this->ollamaService->generateResponse($responseDTO);

            // Parse response for resolution JSON
            $resolved = false;
            $score = null;
            $feedback = null;
            $cleanAiResponse = $aiResponse;

            if (preg_match('/```json\s*(\{.*?\})\s*```/s', $aiResponse, $matches)) {
                $jsonData = json_decode($matches[1], true);
                if ($jsonData && isset($jsonData['resolved']) && $jsonData['resolved']) {
                    $resolved = true;
                    $score = $jsonData['score'] ?? 100;
                    $feedback = $jsonData['feedback'] ?? '';
                    // Remove the JSON block from the actual message shown to user
                    $cleanAiResponse = trim(str_replace($matches[0], '', $aiResponse));
                }
            }

            // Save AI reply
            $aiMsg = $session->messages()->create([
                'sender'  => 'ai',
                'content' => $cleanAiResponse ?: 'Thank you, I understand now!',
            ]);

            if ($resolved) {
                $session->update([
                    'status' => 'resolved',
                    'score' => $score,
                    'feedback' => $feedback,
                ]);
            }

            return [
                'session_id' => $session->id,
                'status' => $session->status,
                'score' => $session->score,
                'feedback' => $session->feedback,
                'latest_reply' => [
                    'id' => $aiMsg->id,
                    'sender' => $aiMsg->sender,
                    'content' => $aiMsg->content,
                    'created_at' => $aiMsg->created_at,
                ]
            ];

        } catch (\Exception $e) {
            Log::error('Mentorship Reply Error: ' . $e->getMessage());
            throw $e;
        }
    }

    private function getSystemMessage(string $persona): string
    {
        return match ($persona) {
            'beginner' => 'You are a junior developer who is completely new to Laravel. You asked the user for help. Read their explanation, ask follow-up questions if it is too complex, or accept it if it is clear.',
            'implementer' => 'You are a mid-level implementation developer. Be critical of the user\'s advice. Ask them "Why is that better than X?" or "Will that cause an N+1 issue?".',
            'senior' => 'You are a strict, senior technical lead. You presented a problem to the user. Critically evaluate their proposed solution. If it\'s poorly designed or has security flaws, reject it and explain why.',
            default => 'You are a student learning Laravel.',
        };
    }
}
