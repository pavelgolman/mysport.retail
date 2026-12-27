<?php

namespace App\Enums;

enum AiProvider: string
{
    case OpenAi = 'openai';
    case Anthropic = 'anthropic';

    public function defaultModel(): string
    {
        return match ($this) {
            self::OpenAi => 'gpt-6-luna',
            self::Anthropic => 'claude-sonnet-5-6',
        };
    }

    public function defaultVoiceModel(): string
    {
        return match ($this) {
            self::OpenAi => 'gpt-6-luna',
            self::Anthropic => 'claude-haiku-5-5',
        };
    }

    public static function resolveModel(string $model): string
    {
        return match ($model) {
            'claude-sonnet-4-5', 'claude-sonnet-4-5-20250929' => 'claude-sonnet-5-6',
            'gpt-4o-mini' => 'gpt-6-luna',
            default => $model,
        };
    }

    public static function needsChatCompletionsReasoningOff(string $model): bool
    {
        return str_starts_with(self::resolveModel($model), 'gpt-6');
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
