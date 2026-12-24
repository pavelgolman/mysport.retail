<?php

namespace Tests\Feature\Merchant;

use App\Models\MerchantUser;
use App\Models\MerchantUserInvite;
use App\Models\Settings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TelegramAuthTest extends TestCase
{
    use RefreshDatabase;

    private const BOT_TOKEN = '123456:TEST-BUSINESS-BOT';

    protected function setUp(): void
    {
        parent::setUp();

        Settings::current()->update([
            'telegram_bot_name' => 'DemoBusinessBot',
            'telegram_bot_token' => self::BOT_TOKEN,
        ]);
    }

    public function test_invite_code_links_telegram_and_returns_merchant_jwt(): void
    {
        $user = MerchantUser::factory()->create();
        $invite = MerchantUserInvite::factory()->create([
            'merchant_user_id' => $user->id,
            'code' => 'invite-code-one',
        ]);

        $this->postJson('/api/merchant/auth/telegram', [
            'init_data' => $this->signedInitData([
                'id' => 4242,
                'first_name' => 'Олег',
                'username' => 'oleh_m',
            ]),
            'code' => $invite->code,
        ])
            ->assertOk()
            ->assertJsonPath('token_type', 'bearer')
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.telegram_id', 4242)
            ->assertJsonPath('user.telegram_username', 'oleh_m');

        $this->assertDatabaseHas('merchant_users', [
            'id' => $user->id,
            'telegram_id' => 4242,
        ]);
        $this->assertNotNull($invite->refresh()->used_at);
    }

    public function test_linked_telegram_logs_in_without_invite_code(): void
    {
        $user = MerchantUser::factory()->create([
            'telegram_id' => 77,
            'telegram_username' => 'old_name',
        ]);

        $this->postJson('/api/merchant/auth/telegram', [
            'init_data' => $this->signedInitData([
                'id' => 77,
                'first_name' => 'Ірина',
                'username' => 'iryna_m',
            ]),
        ])
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.telegram_username', 'iryna_m');
    }

    public function test_unknown_telegram_without_code_is_rejected(): void
    {
        $this->postJson('/api/merchant/auth/telegram', [
            'init_data' => $this->signedInitData(['id' => 9, 'first_name' => 'Test']),
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['code']);
    }

    public function test_used_invite_cannot_link_another_telegram(): void
    {
        $user = MerchantUser::factory()->create(['telegram_id' => 11]);
        MerchantUserInvite::factory()->used()->create([
            'merchant_user_id' => $user->id,
            'code' => 'already-used',
            'used_telegram_id' => 11,
        ]);

        $this->postJson('/api/merchant/auth/telegram', [
            'init_data' => $this->signedInitData(['id' => 12, 'first_name' => 'Other']),
            'code' => 'already-used',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['code']);
    }

    public function test_invalid_hash_is_rejected(): void
    {
        MerchantUser::factory()->create(['telegram_id' => 5]);

        $this->postJson('/api/merchant/auth/telegram', [
            'init_data' => $this->signedInitData(['id' => 5, 'first_name' => 'Test']).'x',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['init_data']);
    }

    /**
     * @param  array{id: int, first_name?: string, last_name?: string, username?: string}  $user
     */
    private function signedInitData(array $user): string
    {
        $pairs = [
            'auth_date' => (string) time(),
            'query_id' => 'AAE-business',
            'user' => json_encode($user, JSON_UNESCAPED_UNICODE),
        ];

        ksort($pairs);
        $payload = [];
        foreach ($pairs as $key => $value) {
            $payload[] = $key.'='.$value;
        }

        $secret = hash_hmac('sha256', self::BOT_TOKEN, 'WebAppData', true);
        $pairs['hash'] = hash_hmac('sha256', implode("\n", $payload), $secret);

        return http_build_query($pairs);
    }
}
