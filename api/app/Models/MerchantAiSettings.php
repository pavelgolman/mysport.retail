<?php

namespace App\Models;

use App\Enums\AiProvider;
use Database\Factories\MerchantAiSettingsFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_id', 'enabled', 'provider', 'model', 'api_key', 'embedding_api_key', 'instructions'])]
#[Hidden(['api_key', 'embedding_api_key'])]
class MerchantAiSettings extends Model
{
    /** @use HasFactory<MerchantAiSettingsFactory> */
    use HasFactory;

    protected $primaryKey = 'merchant_id';

    public $incrementing = false;

    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    public static function defaults(): array
    {
        return [
            'enabled' => false,
            'provider' => AiProvider::OpenAi->value,
            'model' => AiProvider::OpenAi->defaultModel(),
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'enabled' => 'boolean',
            'provider' => AiProvider::class,
            'api_key' => 'encrypted',
            'embedding_api_key' => 'encrypted',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function isReady(): bool
    {
        return $this->enabled && filled($this->api_key) && filled($this->model);
    }

    public function embeddingApiKey(): ?string
    {
        if (filled($this->embedding_api_key)) {
            return $this->embedding_api_key;
        }

        if ($this->provider === AiProvider::OpenAi && filled($this->api_key)) {
            return $this->api_key;
        }

        return null;
    }

    public function canEmbed(): bool
    {
        return filled($this->embeddingApiKey());
    }
}
