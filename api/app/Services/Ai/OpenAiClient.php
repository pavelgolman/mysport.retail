<?php

namespace App\Services\Ai;

use App\Enums\AiProvider;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class OpenAiClient implements LlmClient
{
    public function __construct(
        public string $apiKey,
        public string $model,
    ) {}

    /**
     * @param  list<array<string, mixed>>  $messages
     * @param  list<array<string, mixed>>  $tools
     * @return array{text: string, tool_calls: list<array{id: string, name: string, arguments: array<string, mixed>}>}
     */
    public function complete(string $system, array $messages, array $tools): array
    {
        $model = AiProvider::resolveModel($this->model);
        $payload = [
            'model' => $model,
            'messages' => array_merge(
                [['role' => 'system', 'content' => $system]],
                $this->toOpenAiMessages($messages),
            ),
        ];

        if (AiProvider::needsChatCompletionsReasoningOff($model)) {
            $payload['reasoning_effort'] = 'none';
        }

        if ($tools !== []) {
            $payload['tools'] = array_map(fn (array $tool): array => [
                'type' => 'function',
                'function' => [
                    'name' => $tool['name'],
                    'description' => $tool['description'],
                    'parameters' => $tool['parameters'],
                ],
            ], $tools);
        }

        $response = Http::withToken($this->apiKey)
            ->timeout(90)
            ->acceptJson()
            ->asJson()
            ->post('https://api.openai.com/v1/chat/completions', $payload);

        if (! $response->successful()) {
            throw new RuntimeException($this->errorMessage($response->json('error.message'), 'OpenAI request failed.'));
        }

        $message = $response->json('choices.0.message');

        if (! is_array($message)) {
            throw new RuntimeException('OpenAI returned an empty response.');
        }

        $toolCalls = [];

        foreach ($message['tool_calls'] ?? [] as $call) {
            if (! is_array($call)) {
                continue;
            }

            $arguments = $call['function']['arguments'] ?? '{}';
            $decoded = is_string($arguments) ? json_decode($arguments, true) : $arguments;

            $toolCalls[] = [
                'id' => (string) ($call['id'] ?? ''),
                'name' => (string) ($call['function']['name'] ?? ''),
                'arguments' => is_array($decoded) ? $decoded : [],
            ];
        }

        return [
            'text' => is_string($message['content'] ?? null) ? trim($message['content']) : '',
            'tool_calls' => $toolCalls,
        ];
    }

    /**
     * @param  list<string>  $inputs
     * @return list<list<float>>
     */
    public function embed(array $inputs, string $model): array
    {
        if ($inputs === []) {
            return [];
        }

        $response = Http::withToken($this->apiKey)
            ->timeout(60)
            ->acceptJson()
            ->asJson()
            ->post('https://api.openai.com/v1/embeddings', [
                'model' => $model,
                'input' => $inputs,
            ]);

        if (! $response->successful()) {
            throw new RuntimeException($this->errorMessage($response->json('error.message'), 'OpenAI embeddings request failed.'));
        }

        $rows = $response->json('data');

        if (! is_array($rows)) {
            throw new RuntimeException('OpenAI returned empty embeddings.');
        }

        usort($rows, fn (array $left, array $right): int => ((int) ($left['index'] ?? 0)) <=> ((int) ($right['index'] ?? 0)));

        return array_values(array_map(function (array $row): array {
            $vector = $row['embedding'] ?? [];

            return is_array($vector) ? array_map(floatval(...), $vector) : [];
        }, $rows));
    }

    /**
     * @param  list<array<string, mixed>>  $messages
     * @return list<array<string, mixed>>
     */
    private function toOpenAiMessages(array $messages): array
    {
        $converted = [];

        foreach ($messages as $message) {
            $role = $message['role'] ?? '';

            if ($role === 'tool') {
                $converted[] = [
                    'role' => 'tool',
                    'tool_call_id' => $message['tool_call_id'] ?? '',
                    'content' => (string) ($message['content'] ?? ''),
                ];

                continue;
            }

            if ($role === 'user' && isset($message['images']) && is_array($message['images']) && $message['images'] !== []) {
                $converted[] = [
                    'role' => 'user',
                    'content' => $this->openAiImageContent((string) ($message['content'] ?? ''), $message['images']),
                ];

                continue;
            }

            if ($role === 'assistant' && isset($message['tool_calls'])) {
                $converted[] = [
                    'role' => 'assistant',
                    'content' => $message['content'] ?? null,
                    'tool_calls' => array_map(fn (array $call): array => [
                        'id' => $call['id'],
                        'type' => 'function',
                        'function' => [
                            'name' => $call['name'],
                            'arguments' => json_encode($call['arguments'], JSON_UNESCAPED_UNICODE),
                        ],
                    ], $message['tool_calls']),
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
    private function openAiImageContent(string $text, array $images): array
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
                'type' => 'image_url',
                'image_url' => [
                    'url' => 'data:'.$mediaType.';base64,'.$data,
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
