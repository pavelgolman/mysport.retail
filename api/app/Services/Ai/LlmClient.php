<?php

namespace App\Services\Ai;

interface LlmClient
{
    /**
     * @param  list<array<string, mixed>>  $messages
     * @param  list<array<string, mixed>>  $tools
     * @return array{text: string, tool_calls: list<array{id: string, name: string, arguments: array<string, mixed>}>, content_blocks?: list<array<string, mixed>>}
     */
    public function complete(string $system, array $messages, array $tools): array;
}
