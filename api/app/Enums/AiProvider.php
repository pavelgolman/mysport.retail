<?php

namespace App\Enums;

enum AiProvider: string
{
    case OpenAi = 'openai';
    case Anthropic = 'anthropic';

    public function defaultModel(): string
    {
        return match ($this) {
            self::OpenAi => 'gpt-4o-mini',
            self::Anthropic => 'claude-sonnet-4-5',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
