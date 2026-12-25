<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\MerchantController;
use App\Http\Controllers\Api\Admin\MerchantLogoController;
use App\Http\Controllers\Api\Admin\MerchantUserController;
use App\Http\Controllers\Api\Admin\MerchantUserInviteController;
use App\Http\Controllers\Api\Admin\SettingsController;
use App\Http\Controllers\Api\Admin\SettingsTelegramWebhookController;
use App\Http\Controllers\Api\Admin\StoreController;
use App\Http\Controllers\Api\Admin\StoreDeliverySettingsController;
use App\Http\Controllers\Api\Admin\StoreLogoController;
use App\Http\Controllers\Api\Admin\StoreTelegramWebhookController;
use App\Http\Controllers\Api\Auth\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('auth/refresh', [AuthController::class, 'refresh'])->middleware('throttle:login');

Route::middleware(['auth:admin', 'active'])->group(function (): void {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('dashboard', DashboardController::class);

    Route::apiResource('merchants', MerchantController::class);
    Route::post('merchants/{merchant}/logo', [MerchantLogoController::class, 'store']);
    Route::delete('merchants/{merchant}/logo', [MerchantLogoController::class, 'destroy']);
    Route::apiResource('stores', StoreController::class);
    Route::post('stores/{store}/logo', [StoreLogoController::class, 'store']);
    Route::delete('stores/{store}/logo', [StoreLogoController::class, 'destroy']);
    Route::put('stores/{store}/delivery', [StoreDeliverySettingsController::class, 'update']);
    Route::get('stores/{store}/telegram/webhook', [StoreTelegramWebhookController::class, 'show']);
    Route::post('stores/{store}/telegram/webhook', [StoreTelegramWebhookController::class, 'store']);
    Route::apiResource('merchant-users', MerchantUserController::class);
    Route::get('merchant-users/{merchant_user}/invite', [MerchantUserInviteController::class, 'show']);
    Route::post('merchant-users/{merchant_user}/invite', [MerchantUserInviteController::class, 'store']);
    Route::delete('merchant-users/{merchant_user}/telegram', [MerchantUserInviteController::class, 'destroyTelegram']);
    Route::get('settings', [SettingsController::class, 'show']);
    Route::put('settings', [SettingsController::class, 'update']);
    Route::get('settings/telegram/webhook', [SettingsTelegramWebhookController::class, 'show']);
    Route::post('settings/telegram/webhook', [SettingsTelegramWebhookController::class, 'store']);
});
