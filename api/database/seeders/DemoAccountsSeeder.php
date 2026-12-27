<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Models\Admin;
use App\Models\Cashier;
use App\Models\Category;
use App\Models\Client;
use App\Models\Manager;
use App\Models\Merchant;
use App\Models\MerchantAiSettings;
use App\Models\MerchantSettings;
use App\Models\MerchantSite;
use App\Models\MerchantUser;
use App\Models\MerchantUserInvite;
use App\Models\Product;
use App\Models\Store;
use App\Models\Warehouse;
use App\Support\PromoSiteContent;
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

        $merchant = Merchant::query()->updateOrCreate(
            ['key' => 'demo-store'],
            ['name' => 'Demo Store'],
        );

        MerchantSettings::query()->updateOrCreate(
            ['merchant_id' => $merchant->id],
            ['currency' => 'UAH'],
        );

        MerchantAiSettings::query()->firstOrCreate(
            ['merchant_id' => $merchant->id],
            MerchantAiSettings::defaults(),
        );

        MerchantSite::query()->updateOrCreate(
            ['merchant_id' => $merchant->id],
            ['content' => PromoSiteContent::defaults()],
        );

        $store = Store::query()->updateOrCreate(
            [
                'merchant_id' => $merchant->id,
                'name' => 'Demo Store',
            ],
            [
                'domain' => '127.0.0.1',
                'landing_domain' => 'promo.mysport.local',
                'theme' => 'nest',
                'telegram_bot_name' => 'demoretailbot',
                'telegram_dev_auth' => true,
            ],
        );

        $store->saveContacts([
            'phone_display' => '0 800 000 000',
            'phone_tel' => '+380800000000',
            'email' => 'shop@mysport.local',
            'address' => 'Kyiv, Demo street 1',
            'hours' => "10:00 - 18:00\nПн - Сб",
            'maps_url' => '',
            'maps_embed' => '',
        ]);

        Store::query()->updateOrCreate(
            ['domain' => 'outlet.mysport.local'],
            [
                'merchant_id' => $merchant->id,
                'name' => 'Demo Outlet',
            ],
        );

        Warehouse::query()->updateOrCreate(
            [
                'store_id' => $store->id,
                'name' => 'Demo Warehouse',
            ],
            [
                'address' => 'Kyiv, Demo street 1',
            ],
        );

        $shoes = Category::query()->updateOrCreate(
            [
                'store_id' => $store->id,
                'name' => 'Shoes',
                'parent_id' => null,
            ],
        );

        $running = Category::query()->updateOrCreate(
            [
                'store_id' => $store->id,
                'name' => 'Running',
                'parent_id' => $shoes->id,
            ],
        );

        $product = Product::query()->updateOrCreate(
            [
                'store_id' => $store->id,
                'name' => 'Demo Runner',
            ],
            [
                'description' => 'Demo product for the merchant cabinet.',
                'is_active' => true,
            ],
        );
        $product->categories()->sync([$shoes->id, $running->id]);

        Client::query()->updateOrCreate(
            ['email' => 'client@mysport.local'],
            [
                'merchant_id' => $merchant->id,
                'name' => 'Client',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        $merchantUser = MerchantUser::query()->updateOrCreate(
            ['email' => 'merchant@mysport.local'],
            [
                'merchant_id' => $merchant->id,
                'name' => 'Merchant',
                'status' => AccountStatus::Active,
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        MerchantUserInvite::query()->updateOrCreate(
            ['code' => 'demobusinessinvite'],
            [
                'merchant_user_id' => $merchantUser->id,
                'used_at' => null,
                'used_telegram_id' => null,
                'revoked_at' => null,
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
