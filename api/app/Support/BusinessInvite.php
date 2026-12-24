<?php

namespace App\Support;

use App\Models\MerchantUser;
use App\Models\MerchantUserInvite;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BusinessInvite
{
    public static function current(MerchantUser $user): ?MerchantUserInvite
    {
        return $user->invites()
            ->whereNull('used_at')
            ->whereNull('revoked_at')
            ->latest('id')
            ->first();
    }

    public static function issue(MerchantUser $user): MerchantUserInvite
    {
        return DB::transaction(function () use ($user): MerchantUserInvite {
            $user->invites()
                ->whereNull('used_at')
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);

            return $user->invites()->create([
                'code' => bin2hex(random_bytes(12)),
            ]);
        });
    }

    /**
     * @param  array{id: int, username: string|null}  $telegram
     */
    public static function redeem(string $code, array $telegram): MerchantUser
    {
        $invite = MerchantUserInvite::query()
            ->with('merchantUser')
            ->where('code', $code)
            ->first();

        if (! $invite instanceof MerchantUserInvite || ! $invite->isOpen()) {
            throw ValidationException::withMessages([
                'code' => ['Invite code is invalid.'],
            ]);
        }

        $user = $invite->merchantUser;

        if (! $user instanceof MerchantUser) {
            throw ValidationException::withMessages([
                'code' => ['Invite code is invalid.'],
            ]);
        }

        $taken = MerchantUser::query()
            ->where('telegram_id', $telegram['id'])
            ->where('id', '!=', $user->id)
            ->exists();

        if ($taken) {
            throw ValidationException::withMessages([
                'code' => ['This Telegram account is already linked.'],
            ]);
        }

        if ($user->telegram_id !== null && (int) $user->telegram_id !== (int) $telegram['id']) {
            throw ValidationException::withMessages([
                'code' => ['This merchant user is already linked to another Telegram account.'],
            ]);
        }

        return DB::transaction(function () use ($invite, $user, $telegram): MerchantUser {
            $user->forceFill([
                'telegram_id' => $telegram['id'],
                'telegram_username' => $telegram['username'],
            ])->save();

            $invite->forceFill([
                'used_at' => now(),
                'used_telegram_id' => $telegram['id'],
            ])->save();

            return $user->refresh();
        });
    }

    /**
     * @return array{bot_name: string|null, telegram_url: string|null}
     */
    public static function links(MerchantUserInvite $invite): array
    {
        $bot = TelegramBot::normalize(config('business.telegram_bot_name'));

        return [
            'bot_name' => $bot,
            'telegram_url' => $bot !== null ? 'https://t.me/'.$bot.'?startapp='.$invite->code : null,
        ];
    }
}
