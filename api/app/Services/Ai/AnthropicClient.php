<?php

namespace App\Services\Ai;

use App\Enums\AiProvider;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class AnthropicClient implements LlmClient
{
    public function __construct(
        public string $apiKey,
        public string $model,
    ) {}

    /**
     * @param  list<array<string, mixed>>  $messages
     * @param  list<array<string, mixed>>  $tools
     * @return array{text: string, tool_calls: list<array{id: string, name: string, arguments: array<string, mixed>}>, content_blocks: list<array<string, mixed>>}
     */
    public function complete(string $system, array $messages, array $tools): array
    {
        $payload = [
            'model' => AiProvider::resolveModel($this->model),
            'max_tokens' => 4096,
            'system' => $system,
            'messages' => $this->toAnthropicMessages($messages),
        ];

        if ($tools !== []) {
            $payload['tools'] = array_map(fn (array $tool): array => [
                'name' => $tool['name'],
                'description' => $tool['description'],
                'input_schema' => $tool['parameters'],
            ], $tools);
        }

        $response = Http::withHeaders([
            'x-api-key' => $this->apiKey,
            'anthropic-version' => '2023-06-01',
        ])
            ->timeout(90)
            ->acceptJson()
            ->asJson()
            ->post('https://api.anthropic.com/v1/messages', $payload);

        if (! $response->successful()) {
            throw new RuntimeException($this->errorMessage($response->json('error.message'), 'Anthropic request failed.'));
        }

        $blocks = $response->json('content');

        if (! is_array($blocks)) {
            throw new RuntimeException('Anthropic returned an empty response.');
        }

        $text = [];
        $toolCalls = [];
        $contentBlocks = [];

        foreach ($blocks as $block) {
            if (! is_array($block)) {
                continue;
            }

            $contentBlocks[] = $block;

            if (($block['type'] ?? '') === 'text' && is_string($block['text'] ?? null)) {
                $text[] = $block['text'];
            }

            if (($block['type'] ?? '') === 'tool_use') {
                $input = $block['input'] ?? [];
                $toolCalls[] = [
                    'id' => (string) ($block['id'] ?? ''),
                    'name' => (string) ($block['name'] ?? ''),
                    'arguments' => is_array($input) ? $input : [],
                ];
            }
        }

        return [
            'text' => trim(implode("\n", $text)),
            'tool_calls' => $toolCalls,
            'content_blocks' => $contentBlocks,
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $messages
     * @return list<array<string, mixed>>
     */
    private function toAnthropicMessages(array $messages): array
    {
        $converted = [];

        foreach ($messages as $message) {
            $role = $message['role'] ?? '';

            if ($role === 'tool') {
                $last = array_key_last($converted);

                if ($last !== null && ($converted[$last]['role'] ?? '') === 'user' && is_array($converted[$last]['content'] ?? null)) {
                    $converted[$last]['content'][] = [
                        'type' => 'tool_result',
                        'tool_use_id' => $message['tool_call_id'] ?? '',
                        'content' => (string) ($message['content'] ?? ''),
                    ];

                    continue;
                }

                $converted[] = [
                    'role' => 'user',
                    'content' => [[
                        'type' => 'tool_result',
                        'tool_use_id' => $message['tool_call_id'] ?? '',
                        'content' => (string) ($message['content'] ?? ''),
                    ]],
                ];

                continue;
            }

            if ($role === 'user' && isset($message['images']) && is_array($message['images']) && $message['images'] !== []) {
                $converted[] = [
                    'role' => 'user',
                    'content' => $this->anthropicImageContent((string) ($message['content'] ?? ''), $message['images']),
                ];

                continue;
            }

            if ($role === 'assistant' && isset($message['content_blocks']) && is_array($message['content_blocks'])) {
                $converted[] = [
                    'role' => 'assistant',
                    'content' => $message['content_blocks'],
                ];

                continue;
            }

            if ($role === 'assistant' && isset($message['tool_calls'])) {
                $content = [];

                if (filled($message['content'] ?? null)) {
                    $content[] = [
                        'type' => 'text',
                        'text' => (string) $message['content'],
                    ];
                }

                foreach ($message['tool_calls'] as $call) {
                    $content[] = [
                        'type' => 'tool_use',
                        'id' => $call['id'],
                        'name' => $call['name'],
                        'input' => $call['arguments'],
                    ];
                }

                $converted[] = [
                    'role' => 'assistant',
                    'content' => $content,
                ];

                continue;
            }

            $converted[] = [
                'role' => $role === 'assistant' ? 'assistant' : 'user',
                'content' => (string) ($message['content'] ?? ''),
            ];
        }

        return $converted;
    }

    /**
     * @param  list<array<string, mixed>>  $images
     * @return list<array<string, mixed>>
     */
    private function anthropicImageContent(string $text, array $images): array
    {
        $content = [];
        $text = trim($text);

        if ($text !== '') {
            $content[] = [
                'type' => 'text',
                'text' => $text,
            ];
        }

        foreach ($images as $image) {
            if (! is_array($image)) {
                continue;
            }

            $mediaType = (string) ($image['media_type'] ?? 'image/jpeg');
            $data = (string) ($image['data'] ?? '');

            if ($data === '') {
                continue;
            }

            $content[] = [
                'type' => 'image',
                'source' => [
                    'type' => 'base64',
                    'media_type' => $mediaType,
                    'data' => $data,
                ],
            ];
        }

        return $content;
    }

    private function errorMessage(mixed $message, string $fallback): string
    {
        return is_string($message) && $message !== '' ? $message : $fallback;
    }
}
