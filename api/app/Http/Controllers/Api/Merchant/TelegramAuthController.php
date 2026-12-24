<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\TelegramAuthRequest;
use App\Http\Resources\AccountResource;
use App\Models\MerchantUser;
use App\Models\Settings;
use App\Support\BusinessInvite;
use App\Support\TelegramInitData;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class TelegramAuthController extends Controller
{
    public function __invoke(TelegramAuthRequest $request): JsonResponse
    {
        $telegram = $this->telegramProfile($request);
        $user = MerchantUser::query()->where('telegram_id', $telegram['id'])->first();

        if (! $user instanceof MerchantUser) {
            $code = trim((string) $request->validated('code', ''));

            if ($code === '') {
                throw ValidationException::withMessages([
                    'code' => ['Invite code is required.'],
                ]);
            }

            $user = BusinessInvite::redeem($code, $telegram);
        } elseif ($user->telegram_username !== $telegram['username']) {
            $user->forceFill(['telegram_username' => $telegram['username']])->save();
        }

        if (! $user->isActive()) {
            return response()->json([
                'message' => 'Account is not active.',
            ], 403);
        }

        $user->loadMissing('merchant.media');

        return response()->json([
            'token_type' => 'bearer',
            'access_token' => $this->guard()->login($user),
            'expires_in' => $this->guard()->getTTL() * 60,
            'user' => AccountResource::make($user),
        ]);
    }

    /**
     * @return array{id: int, name: string, username: string|null}
     */
    private function telegramProfile(TelegramAuthRequest $request): array
    {
        $initData = trim((string) $request->validated('init_data', ''));
        $settings = Settings::current();
        $botToken = $settings->telegram_bot_token;
        $allowUnsigned = app()->environment('local') && (bool) $settings->telegram_dev_auth;

        if ($initData !== '') {
            $user = TelegramInitData::userFrom($initData, is_string($botToken) ? $botToken : null, $allowUnsigned);

            return [
                'id' => $user['id'],
                'name' => TelegramInitData::displayName($user),
                'username' => $user['username'],
            ];
        }

        if (! $allowUnsigned || ! $request->filled('telegram_id')) {
            throw ValidationException::withMessages([
                'init_data' => ['Telegram init data is required.'],
            ]);
        }

        $username = trim((string) $request->validated('username', ''));

        return [
            'id' => $request->integer('telegram_id'),
            'name' => trim((string) $request->validated('name', '')) ?: 'Telegram '.$request->integer('telegram_id'),
            'username' => $username !== '' ? $username : null,
        ];
    }

    private function guard(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = auth()->guard();

        return $guard;
    }
}
