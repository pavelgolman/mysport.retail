<?php

namespace App\Models;

use Database\Factories\SettingsFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'telegram_bot_name',
    'telegram_bot_token',
    'telegram_dev_auth',
    'brightdata_api_key',
    'brightdata_zone',
    'brightdata_country',
])]
#[Hidden(['telegram_bot_token', 'brightdata_api_key'])]
class Settings extends Model
{
    /** @use HasFactory<SettingsFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'telegram_dev_auth' => 'boolean',
        ];
    }

    public static function current(): self
    {
        $settings = static::query()->orderBy('id')->first();

        if ($settings instanceof self) {
            return $settings;
        }

        return static::query()->create([
            'telegram_dev_auth' => false,
        ]);
    }
}
