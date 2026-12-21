<?php

namespace App\Http\Controllers\Api\Auth;

use App\Enums\AccountStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterClientRequest;
use App\Http\Resources\AccountResource;
use App\Models\Account;
use App\Models\Admin;
use App\Models\Cashier;
use App\Models\Client;
use App\Models\Manager;
use App\Models\Merchant;
use App\Models\MerchantUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    /**
     * @var array<string, class-string<Account>>
     */
    private const MODELS = [
        'admin' => Admin::class,
        'client' => Client::class,
        'merchant' => MerchantUser::class,
        'manager' => Manager::class,
        'cashier' => Cashier::class,
    ];

    public function login(LoginRequest $request): JsonResponse
    {
        $account = $this->model($request)::query()
            ->where('email', $request->validated('email'))
            ->first();

        if (! $account || ! Hash::check($request->validated('password'), $account->password)) {
            return response()->json([
                'message' => 'Invalid credentials.',
            ], 401);
        }

        if (! $account->isActive()) {
            return response()->json([
                'message' => 'Account is not active.',
            ], 403);
        }

        return $this->tokenResponse($this->guard()->login($account), $account);
    }

    public function register(RegisterClientRequest $request): JsonResponse
    {
        $merchant = Merchant::query()
            ->where('key', $request->validated('merchant_key'))
            ->firstOrFail();

        $account = Client::query()->create([
            ...$request->safe()->only(['name', 'email', 'phone', 'password']),
            'merchant_id' => $merchant->id,
            'status' => AccountStatus::Active,
        ]);

        return $this->tokenResponse($this->guard()->login($account), $account, 201);
    }

    public function me(Request $request): AccountResource
    {
        return AccountResource::make($this->loadRelations($request->user()));
    }

    public function refresh(): JsonResponse
    {
        try {
            $token = $this->guard()->refresh();
        } catch (JWTException) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $account = $this->guard()->setToken($token)->user();

        if (! $account instanceof Account) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        if (! $account->isActive()) {
            $this->guard()->setToken($token)->logout();

            return response()->json([
                'message' => 'Account is not active.',
            ], 403);
        }

        return $this->tokenResponse($token, $account);
    }

    public function logout(): JsonResponse
    {
        $this->guard()->logout();

        return response()->json([
            'message' => 'Logged out.',
        ]);
    }

    private function tokenResponse(string $token, Account $account, int $status = 200): JsonResponse
    {
        return response()->json([
            'token_type' => 'bearer',
            'access_token' => $token,
            'expires_in' => $this->guard()->getTTL() * 60,
            'user' => AccountResource::make($this->loadRelations($account)),
        ], $status);
    }

    private function loadRelations(Account $account): Account
    {
        if (method_exists($account, 'merchant')) {
            $account->loadMissing('merchant.media');
        }

        return $account;
    }

    /**
     * @return class-string<Account>
     */
    private function model(Request $request): string
    {
        return self::MODELS[(string) $request->attributes->get('area')];
    }

    private function guard(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = auth()->guard();

        return $guard;
    }
}
