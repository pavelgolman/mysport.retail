<?php

use App\Models\Admin;
use App\Models\Cashier;
use App\Models\Client;
use App\Models\Manager;
use App\Models\Merchant;

return [

    'defaults' => [
        'guard' => env('AUTH_GUARD', 'admin'),
        'passwords' => env('AUTH_PASSWORD_BROKER', 'admins'),
    ],

    'guards' => [
        'admin' => [
            'driver' => 'jwt',
            'provider' => 'admins',
        ],
        'client' => [
            'driver' => 'jwt',
            'provider' => 'clients',
        ],
        'merchant' => [
            'driver' => 'jwt',
            'provider' => 'merchants',
        ],
        'manager' => [
            'driver' => 'jwt',
            'provider' => 'managers',
        ],
        'cashier' => [
            'driver' => 'jwt',
            'provider' => 'cashiers',
        ],
    ],

    'providers' => [
        'admins' => [
            'driver' => 'eloquent',
            'model' => Admin::class,
        ],
        'clients' => [
            'driver' => 'eloquent',
            'model' => Client::class,
        ],
        'merchants' => [
            'driver' => 'eloquent',
            'model' => Merchant::class,
        ],
        'managers' => [
            'driver' => 'eloquent',
            'model' => Manager::class,
        ],
        'cashiers' => [
            'driver' => 'eloquent',
            'model' => Cashier::class,
        ],
    ],

    'passwords' => [
        'admins' => [
            'provider' => 'admins',
            'table' => 'password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],
    ],

    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800),

];
