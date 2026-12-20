<?php

use App\Http\Controllers\Api\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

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
