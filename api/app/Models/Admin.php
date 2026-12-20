<?php

namespace App\Models;

use Database\Factories\AdminFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Admin extends Account
{
    /** @use HasFactory<AdminFactory> */
    use HasFactory;

    public function authArea(): string
    {
        return 'admin';
    }
}
