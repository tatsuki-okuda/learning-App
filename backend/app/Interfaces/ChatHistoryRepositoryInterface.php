<?php

declare(strict_types=1);
namespace App\Interfaces;

use App\Models\ChatHistory;
use Illuminate\Database\Eloquent\Collection;

interface ChatHistoryRepositoryInterface
{
    /**
     * Get all chat histories for a specific user.
     *
     * @param int $userId
     * @return Collection
     */
    public function getByUserId(int $userId): Collection;

    /**
     * Store a new chat history record.
     *
     * @param int $userId
     * @param string $prompt
     * @param string $response
     * @return ChatHistory
     */
    public function store(int $userId, string $prompt, string $response): ChatHistory;
}
