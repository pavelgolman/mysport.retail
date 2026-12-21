<?php

namespace App\Models;

use App\Enums\AccountStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

#[Fillable(['name', 'email', 'phone', 'status', 'password'])]
#[Hidden(['password'])]
abstract class Account extends Authenticatable implements JWTSubject
{
    use Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'status' => AccountStatus::class,
        ];
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /**
     * @return array<string, mixed>
     */
    public function getJWTCustomClaims(): array
    {
        $claims = [
            'area' => $this->authArea(),
        ];

        if ($this->merchant_id !== null) {
            $claims['merchant_id'] = $this->merchant_id;
        }

        return $claims;
    }

    abstract public function authArea(): string;

    public function isActive(): bool
    {
        return $this->status === AccountStatus::Active;
    }
}
