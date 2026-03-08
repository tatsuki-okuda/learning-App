<?php

declare(strict_types=1);
namespace App\Interfaces;

use App\DTOs\OllamaRequestDTO;

interface OllamaServiceInterface
{
    /**
     * Send a prompt to Ollama and get a response text.
     */
    public function generateResponse(OllamaRequestDTO $requestDTO): string;

    /**
     * Check if the user prompt is safe (Layer 2 LLM Judge).
     */
    public function isPromptSafe(string $prompt): bool;
}
