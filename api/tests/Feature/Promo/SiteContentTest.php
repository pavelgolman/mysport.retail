<?php

namespace Tests\Feature\Promo;

use App\Models\Merchant;
use App\Support\PromoSiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SiteContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_404_when_referer_is_missing(): void
    {
        $this->getJson('/api/promo/site')->assertNotFound();
    }

    public function test_returns_404_when_referer_host_is_unknown(): void
    {
        $this->withHeaders(['Referer' => 'https://unknown.example/'])
            ->getJson('/api/promo/site')
            ->assertNotFound();
    }

    public function test_returns_merchant_texts_for_matching_referer_host(): void
    {
        $merchant = Merchant::factory()->create();
        $merchant->settings()->update(['host_promo' => 'promo.domtkani.test']);
        $content = PromoSiteContent::defaults();
        $content['brand']['name'] = 'Тканини Дніпра';
        $merchant->site()->update(['content' => $content]);

        $other = Merchant::factory()->create();
        $other->settings()->update(['host_promo' => 'promo.other.test']);
        $otherContent = PromoSiteContent::defaults();
        $otherContent['brand']['name'] = 'Інший магазин';
        $other->site()->update(['content' => $otherContent]);

        $this->withHeaders(['Referer' => 'https://promo.domtkani.test/catalog'])
            ->getJson('/api/promo/site')
            ->assertOk()
            ->assertJsonPath('host', 'promo.domtkani.test')
            ->assertJsonPath('content.brand.name', 'Тканини Дніпра')
            ->assertJsonMissing(['Інший магазин']);
    }

    public function test_returns_404_when_merchant_has_no_site_content(): void
    {
        $merchant = Merchant::factory()->create();
        $merchant->settings()->update(['host_promo' => 'promo.empty.test']);
        $merchant->site()->delete();

        $this->withHeaders(['Referer' => 'https://promo.empty.test/'])
            ->getJson('/api/promo/site')
            ->assertNotFound();
    }

    public function test_falls_back_to_origin_when_referer_is_absent(): void
    {
        $merchant = Merchant::factory()->create();
        $merchant->settings()->update(['host_promo' => 'promo.origin.test']);
        $content = PromoSiteContent::defaults();
        $content['seo']['title'] = 'Сайт з Origin';
        $merchant->site()->update(['content' => $content]);

        $this->withHeaders(['Origin' => 'https://promo.origin.test'])
            ->getJson('/api/promo/site')
            ->assertOk()
            ->assertJsonPath('content.seo.title', 'Сайт з Origin');
    }
}
