<?php

declare(strict_types=1);
namespace App\DTOs;

readonly class OllamaRequestDTO
{
    public function __construct(
        public string $prompt,
        public string $systemMessage = '',
        public string $model = 'gemma:2b',
        public bool $jsonFormat = false
    ) {}
}
