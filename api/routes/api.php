<?php

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\Promo\SiteController as PromoSiteController;
use App\Http\Controllers\Api\Telegram\BusinessWebhookController;
use App\Http\Controllers\Api\Telegram\StoreWebhookController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);
Route::get('/promo/site', PromoSiteController::class);
Route::post('/telegram/stores/{store}/webhook', StoreWebhookController::class);
Route::post('/telegram/business/webhook', BusinessWebhookController::class);
Route::prefix('shop')->middleware(['shop', 'area:customer'])->group(base_path('routes/api/shop.php'));

Route::get('/', function () {
    return response()->json([
        'name' => config('app.name'),
        'auth' => 'jwt',
        'areas' => ['admin', 'client', 'merchant', 'manager', 'cashier'],
    ]);
});

foreach (['admin', 'client', 'merchant', 'manager', 'cashier'] as $area) {
    Route::prefix($area)
        ->middleware('area:'.$area)
        ->group(base_path("routes/api/{$area}.php"));
}
