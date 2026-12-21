<?php

namespace App\Models;

use App\Support\PromoSiteContent;
use Database\Factories\MerchantSiteFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_id', 'content'])]
class MerchantSite extends Model
{
    /** @use HasFactory<MerchantSiteFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'content' => 'array',
        ];
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function resolvedContent(): array
    {
        return PromoSiteContent::merge($this->content);
    }
}
