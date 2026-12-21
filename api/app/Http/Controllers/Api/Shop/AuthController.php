<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shop\LoginCustomerRequest;
use App\Http\Requests\Shop\RegisterCustomerRequest;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Support\ShopContext;
use App\Support\ShopCustomer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;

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
