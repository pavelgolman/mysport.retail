<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shop\LoginCustomerRequest;
use App\Http\Requests\Shop\RegisterCustomerRequest;
use App\Http\Requests\Shop\TelegramAuthRequest;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Support\ShopContext;
use App\Support\ShopCustomer;
use App\Support\TelegramInitData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterCustomerRequest $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $customer = Customer::query()->create([
            'merchant_id' => $shop->merchant->id,
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'phone' => $request->validated('phone'),
            'password' => $request->validated('password'),
        ]);

        ShopCustomer::mergeGuest($request, $shop, $customer);

        return $this->tokenResponse($customer, 201);
    }

    public function login(LoginCustomerRequest $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $customer = Customer::query()
            ->where('merchant_id', $shop->merchant->id)
            ->where('email', $request->validated('email'))
            ->first();

        if (! $customer || ! $customer->password || ! Hash::check($request->validated('password'), $customer->password)) {
            return response()->json([
                'message' => 'Invalid credentials.',
            ], 401);
        }

        ShopCustomer::mergeGuest($request, $shop, $customer);

        return $this->tokenResponse($customer);
    }

    public function telegram(TelegramAuthRequest $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $profile = $this->telegramProfile($request);

        $customer = Customer::query()->firstOrCreate(
            [
                'merchant_id' => $shop->merchant->id,
                'telegram_id' => $profile['id'],
            ],
            [
                'name' => $profile['name'],
                'telegram_username' => $profile['username'],
            ],
        );

        $customer->fill([
            'name' => $customer->name ?: $profile['name'],
            'telegram_username' => $profile['username'] ?: $customer->telegram_username,
        ])->save();

        ShopCustomer::mergeGuest($request, $shop, $customer);

        return $this->tokenResponse($customer->refresh());
    }

    public function me(Request $request): CustomerResource
    {
        $shop = ShopContext::from($request);
        abort_if($shop->customer === null || $shop->customer->isGuest(), 401);

        return CustomerResource::make($shop->customer);
    }

    public function logout(): Response
    {
        ShopCustomer::guard()->logout();

        return response()->noContent();
    }

    /**
     * @return array{id: int, name: string, username: string|null}
     */
    private function telegramProfile(TelegramAuthRequest $request): array
    {
        $initData = trim((string) $request->validated('init_data', ''));
        $shop = ShopContext::from($request);
        $botToken = $shop->store->telegram_bot_token;
        $allowUnsigned = app()->environment('local') && (bool) $shop->store->telegram_dev_auth;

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

        $telegramId = $request->integer('telegram_id');
        $name = trim((string) $request->validated('name', ''));
        $username = trim((string) $request->validated('username', ''));

        return [
            'id' => $telegramId,
            'name' => $name !== '' ? $name : 'Telegram '.$telegramId,
            'username' => $username !== '' ? $username : null,
        ];
    }

    private function tokenResponse(Customer $customer, int $status = 200): JsonResponse
    {
        return response()->json([
            'token_type' => 'bearer',
            'access_token' => ShopCustomer::issueToken($customer),
            'expires_in' => ShopCustomer::expiresIn(),
            'customer' => CustomerResource::make($customer->refresh()),
        ], $status);
    }
}
