<?php

namespace Tests\Feature\Merchant;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Store;
use App\Support\PromoSiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SiteContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_401_when_no_token_is_provided(): void
    {
        $this->getJson('/api/merchant/site')->assertUnauthorized();
        $this->putJson('/api/merchant/site', ['content' => PromoSiteContent::defaults()])->assertUnauthorized();
    }

    public function test_merchant_can_read_and_update_own_site_content(): void
    {
        [$token, $merchant] = $this->merchantAuth();
        Store::factory()->create([
            'merchant_id' => $merchant->id,
            'landing_domain' => 'promo.demo.test',
        ]);

        $this->withToken($token)
            ->getJson('/api/merchant/site')
            ->assertOk()
            ->assertJsonPath('merchant_id', $merchant->id)
            ->assertJsonPath('landing_domain', 'promo.demo.test')
            ->assertJsonPath('content.brand.name', 'Будинок Тканини');

        $content = PromoSiteContent::defaults();
        $content['brand']['name'] = 'Нова назва сайту';
        $content['hero']['lead'] = 'Оновлений текст першого екрана';

        $this->withToken($token)
            ->putJson('/api/merchant/site', ['content' => $content])
            ->assertOk()
            ->assertJsonPath('content.brand.name', 'Нова назва сайту')
            ->assertJsonPath('content.hero.lead', 'Оновлений текст першого екрана');

        $this->assertDatabaseHas('merchant_sites', [
            'merchant_id' => $merchant->id,
        ]);

        $this->assertSame(
            'Нова назва сайту',
            $merchant->site()->firstOrFail()->content['brand']['name'],
        );
    }

    public function test_merchant_cannot_read_another_merchant_site_content(): void
    {
        [$token] = $this->merchantAuth();
        $other = Merchant::factory()->create();
        $other->site()->update([
            'content' => array_replace_recursive(PromoSiteContent::defaults(), [
                'brand' => ['name' => 'Чужий сайт'],
            ]),
        ]);

        $this->withToken($token)
            ->getJson('/api/merchant/site')
            ->assertOk()
            ->assertJsonPath('content.brand.name', 'Будинок Тканини')
            ->assertJsonMissing(['Чужий сайт']);
    }

    public function test_update_rejects_unknown_content_keys(): void
    {
        [$token] = $this->merchantAuth();
        $content = PromoSiteContent::defaults();
        $content['secret'] = 'nope';

        $this->withToken($token)
            ->putJson('/api/merchant/site', ['content' => $content])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['content.secret']);
    }

    public function test_update_rejects_missing_content(): void
    {
        [$token] = $this->merchantAuth();

        $this->withToken($token)
            ->putJson('/api/merchant/site', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['content']);
    }

    public function test_admin_token_cannot_manage_merchant_site(): void
    {
        $admin = Admin::factory()->create();
        $token = $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');

        $this->withToken($token)
            ->getJson('/api/merchant/site')
            ->assertUnauthorized();
    }

    /**
     * @return array{0: string, 1: Merchant}
     */
    private function merchantAuth(): array
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);

        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        return [$token, $merchant];
    }
}
