<?php

use App\Models\Admin;
use App\Models\Cashier;
use App\Models\Client;
use App\Models\Customer;
use App\Models\Manager;
use App\Models\MerchantUser;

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
            'provider' => 'merchant_users',
        ],
        'manager' => [
            'driver' => 'jwt',
            'provider' => 'managers',
        ],
        'cashier' => [
            'driver' => 'jwt',
            'provider' => 'cashiers',
        ],
        'customer' => [
            'driver' => 'jwt',
            'provider' => 'customers',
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
        'merchant_users' => [
            'driver' => 'eloquent',
            'model' => MerchantUser::class,
        ],
        'managers' => [
            'driver' => 'eloquent',
            'model' => Manager::class,
        ],
        'cashiers' => [
            'driver' => 'eloquent',
            'model' => Cashier::class,
        ],
        'customers' => [
            'driver' => 'eloquent',
            'model' => Customer::class,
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
