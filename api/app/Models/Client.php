<?php

namespace App\Models;

use Database\Factories\ClientFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Client extends Account
{
    /** @use HasFactory<ClientFactory> */
    use HasFactory;

    public function authArea(): string
    {
        return 'client';
    }
}
