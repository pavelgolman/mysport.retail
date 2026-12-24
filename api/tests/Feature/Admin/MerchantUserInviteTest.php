<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\MerchantUser;
use App\Models\Settings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MerchantUserInviteTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_issue_personal_invite_link(): void
    {
        Settings::current()->update([
            'telegram_bot_name' => 'DemoBusinessBot',
        ]);

        $token = $this->adminToken();
        $user = MerchantUser::factory()->create();

        $this->withToken($token)
            ->getJson("/api/admin/merchant-users/{$user->id}/invite")
            ->assertOk()
            ->assertJsonPath('invite', null)
            ->assertJsonPath('telegram_id', null);

        $create = $this->withToken($token)
            ->postJson("/api/admin/merchant-users/{$user->id}/invite")
            ->assertCreated()
            ->assertJsonPath('bot_name', 'DemoBusinessBot');

        $code = $create->json('code');
        $this->assertNotEmpty($code);
        $create->assertJsonPath('telegram_url', 'https://t.me/DemoBusinessBot?startapp='.$code);

        $this->withToken($token)
            ->getJson("/api/admin/merchant-users/{$user->id}/invite")
            ->assertOk()
            ->assertJsonPath('invite.code', $code);

        $second = $this->withToken($token)
            ->postJson("/api/admin/merchant-users/{$user->id}/invite")
            ->assertCreated();

        $this->assertNotSame($code, $second->json('code'));
        $this->assertDatabaseHas('merchant_user_invites', [
            'code' => $code,
        ]);
        $this->assertNotNull(
            $user->invites()->where('code', $code)->first()?->revoked_at,
        );
    }

    public function test_admin_can_unlink_telegram_from_merchant_user(): void
    {
        $token = $this->adminToken();
        $user = MerchantUser::factory()->create([
            'telegram_id' => 555,
            'telegram_username' => 'owner',
        ]);

        $this->withToken($token)
            ->deleteJson("/api/admin/merchant-users/{$user->id}/telegram")
            ->assertNoContent();

        $this->assertDatabaseHas('merchant_users', [
            'id' => $user->id,
            'telegram_id' => null,
            'telegram_username' => null,
        ]);
    }

    private function adminToken(): string
    {
        $admin = Admin::factory()->create();

        return $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');
    }
}
