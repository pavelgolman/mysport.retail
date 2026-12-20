<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Models\Admin;
use App\Models\Cashier;
use App\Models\Client;
use App\Models\Manager;
use App\Models\Merchant;
use Illuminate\Database\Seeder;

class DemoAccountsSeeder extends Seeder
{
    public function run(): void
    {
        Admin::query()->updateOrCreate(
            ['email' => 'admin@mysport.local'],
            [
                'name' => 'Admin',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        Client::query()->updateOrCreate(
            ['email' => 'client@mysport.local'],
            [
                'name' => 'Client',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        $merchant = Merchant::query()->updateOrCreate(
            ['email' => 'merchant@mysport.local'],
            [
                'name' => 'Demo Store',
                'slug' => 'demo-store',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        Manager::query()->updateOrCreate(
            ['email' => 'manager@mysport.local'],
            [
                'merchant_id' => $merchant->id,
                'name' => 'Manager',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        Cashier::query()->updateOrCreate(
            ['email' => 'cashier@mysport.local'],
            [
                'merchant_id' => $merchant->id,
                'name' => 'Cashier',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );
    }
}
