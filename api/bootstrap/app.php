<?php

use App\Http\Middleware\EnsureAccountIsActive;
use App\Http\Middleware\ForceJsonResponse;
use App\Http\Middleware\ResolveShop;
use App\Http\Middleware\ResolveShopCustomer;
use App\Http\Middleware\UseAuthArea;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\TokenExpiredException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\TokenInvalidException;
use Symfony\Component\HttpFoundation\Response;
use Throwable as BaseThrowable;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            ForceJsonResponse::class,
        ]);

        $middleware->alias([
            'area' => UseAuthArea::class,
            'active' => EnsureAccountIsActive::class,
            'shop' => ResolveShop::class,
            'shop.customer' => ResolveShopCustomer::class,
        ]);

        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson() || $request->is('/'),
        );

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }
        });

        $exceptions->render(function (TokenExpiredException $e, Request $request) {
            return response()->json(['message' => 'Token expired.'], 401);
        });

        $exceptions->render(function (TokenInvalidException $e, Request $request) {
            return response()->json(['message' => 'Token invalid.'], 401);
        });

        $exceptions->render(function (JWTException $e, Request $request) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        });

        $exceptions->respond(function (Response $response, BaseThrowable $e, Request $request) {
            if (! $request->is('api/*') || ! $response instanceof JsonResponse) {
                return $response;
            }

            $payload = $response->getData(true);
            $clean = [
                'message' => $payload['message'] ?? 'Server error.',
            ];

            if (isset($payload['errors'])) {
                $clean['errors'] = $payload['errors'];
            }

            return response()->json($clean, $response->getStatusCode());
        });
    })->create();
