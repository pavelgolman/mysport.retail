<?php

namespace App\Providers;

use App\Models\Product;
use App\Models\ProductStock;
use App\Observers\ProductObserver;
use App\Observers\ProductStockObserver;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        JsonResource::withoutWrapping();

        Product::observe(ProductObserver::class);
        ProductStock::observe(ProductStockObserver::class);

        Password::defaults(fn () => Password::min(8));

        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(10)->by(strtolower((string) $request->input('email')).'|'.$request->ip());
        });
    }
}
