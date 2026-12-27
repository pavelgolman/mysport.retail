<?php

namespace Tests\Unit;

use App\Support\TelegramRichHtml;
use PHPUnit\Framework\TestCase;

class TelegramRichHtmlTest extends TestCase
{
    public function test_plain_text_becomes_paragraphs(): void
    {
        $html = TelegramRichHtml::fromText("Вітаю!\n\nПишіть сюди.");

        $this->assertSame('<p>Вітаю!</p><p>Пишіть сюди.</p>', $html);
    }

    public function test_html_tables_and_images_are_kept_and_scripts_are_removed(): void
    {
        $html = TelegramRichHtml::fromText(
            '<h3>Льон</h3><table bordered striped><tr><th>Ціна</th></tr><tr><td>250</td></tr></table>'
            .'<script>alert(1)</script><img src="javascript:alert(1)"/><img src="https://cdn.example/a.jpg"/>',
        );

        $this->assertStringContainsString('<h3>Льон</h3>', $html);
        $this->assertStringContainsString('<table bordered striped>', $html);
        $this->assertStringContainsString('<img src="https://cdn.example/a.jpg">', $html);
        $this->assertStringNotContainsString('script', $html);
        $this->assertStringNotContainsString('javascript:', $html);
    }

    public function test_markdown_tables_and_images_become_rich_html(): void
    {
        $html = TelegramRichHtml::fromText(
            "Ось варіанти:\n\n| Товар | Ціна |\n| --- | --- |\n| Льон | 250 |\n\n![Льон](https://cdn.example/a.jpg)",
        );

        $this->assertStringContainsString('<table bordered striped>', $html);
        $this->assertStringContainsString('<th>Товар</th>', $html);
        $this->assertStringContainsString('<td>Льон</td>', $html);
        $this->assertStringContainsString('src="https://cdn.example/a.jpg"', $html);
    }

    public function test_consultant_text_drops_tables_and_images(): void
    {
        $html = TelegramRichHtml::fromConsultantText(
            '<p>Ось кілька варіантів тканин.</p><table bordered striped><tr><th>Назва</th></tr><tr><td>Льон</td></tr></table><img src="https://cdn.example/a.jpg"/>',
        );

        $this->assertStringContainsString('Ось кілька варіантів тканин.', $html);
        $this->assertStringNotContainsString('<table', $html);
        $this->assertStringNotContainsString('<img', $html);
    }
}
