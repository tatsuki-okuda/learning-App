<?php

declare(strict_types=1);
namespace App\Repositories;

use App\Interfaces\ChatHistoryRepositoryInterface;
use App\Models\ChatHistory;
use Illuminate\Database\Eloquent\Collection;

class ChatHistoryRepository implements ChatHistoryRepositoryInterface
{
    public function getByUserId(int $userId): Collection
    {
        return ChatHistory::where('user_id', $userId)
            ->orderBy('created_at', 'asc')
            ->get();
    }

    public function store(int $userId, string $prompt, string $response): ChatHistory
    {
        return ChatHistory::create([
            'user_id' => $userId,
            'prompt' => $prompt,
            'response' => $response,
        ]);
    }
}
