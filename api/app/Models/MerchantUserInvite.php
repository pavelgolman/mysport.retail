<?php

namespace App\Models;

use Database\Factories\MerchantUserInviteFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_user_id', 'code', 'used_at', 'used_telegram_id', 'revoked_at'])]
class MerchantUserInvite extends Model
{
    /** @use HasFactory<MerchantUserInviteFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'used_at' => 'datetime',
            'revoked_at' => 'datetime',
            'used_telegram_id' => 'integer',
        ];
    }

    public function merchantUser(): BelongsTo
    {
        return $this->belongsTo(MerchantUser::class);
    }

    public function isOpen(): bool
    {
        return $this->used_at === null && $this->revoked_at === null;
    }
}
