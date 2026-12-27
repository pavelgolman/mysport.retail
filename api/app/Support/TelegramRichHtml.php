<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

class TelegramRichHtml
{
    /**
     * @var list<string>
     */
    private const ALLOWED_TAGS = [
        'a', 'b', 'strong', 'i', 'em', 'u', 'ins', 's', 'strike', 'del',
        'code', 'mark', 'sub', 'sup', 'tg-spoiler', 'br', 'p',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li', 'blockquote', 'cite', 'aside', 'pre', 'footer', 'hr',
        'table', 'caption', 'thead', 'tbody', 'tr', 'th', 'td',
        'img', 'figure', 'figcaption',
        'tg-button', 'tg-button-row',
    ];

    /**
     * @var array<string, list<string>>
     */
    private const ALLOWED_ATTRS = [
        'a' => ['href'],
        'img' => ['src', 'alt'],
        'table' => ['bordered', 'striped', 'compact'],
        'th' => ['colspan', 'rowspan', 'align', 'valign'],
        'td' => ['colspan', 'rowspan', 'align', 'valign'],
        'ol' => ['start', 'type', 'reversed'],
        'li' => ['value', 'type'],
        'blockquote' => ['expandable'],
        'tg-button' => ['type', 'style', 'url'],
        'tg-button-row' => ['align'],
    ];

    public static function fromText(string $text): string
    {
        $text = trim($text);

        if ($text === '') {
            return '<p></p>';
        }

        $text = self::unwrapFence($text);

        if (preg_match('/<\/?[a-z][a-z0-9-]*\b/i', $text) === 1) {
            $html = self::sanitize($text);

            if ($html !== '') {
                return mb_substr($html, 0, 32768);
            }
        }

        $markdown = self::fromMarkdown($text);

        if ($markdown !== null) {
            return mb_substr($markdown, 0, 32768);
        }

        return mb_substr(self::fromPlain($text), 0, 32768);
    }

    public static function fromConsultantText(string $text): string
    {
        return mb_substr(self::withoutCatalogBlocks(self::fromText(self::introOnly($text))), 0, 32768);
    }

    public static function fromPlain(string $text): string
    {
        $escaped = htmlspecialchars($text, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $parts = preg_split("/\n{2,}/", $escaped) ?: [$escaped];

        return implode('', array_map(
            fn (string $part): string => '<p>'.nl2br($part, false).'</p>',
            $parts,
        ));
    }

    private static function withoutCatalogBlocks(string $html): string
    {
        $dom = new DOMDocument('1.0', 'UTF-8');
        $wrapped = '<?xml encoding="UTF-8"><div id="tg-root">'.$html.'</div>';

        if (! @$dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD)) {
            return $html;
        }

        $root = $dom->getElementById('tg-root');

        if (! $root instanceof DOMElement) {
            return $html;
        }

        foreach (['table', 'img', 'figure', 'figcaption', 'ul', 'ol'] as $tag) {
            $nodes = [];

            foreach ($root->getElementsByTagName($tag) as $node) {
                $nodes[] = $node;
            }

            foreach ($nodes as $node) {
                $node->parentNode?->removeChild($node);
            }
        }

        $output = '';

        foreach ($root->childNodes as $child) {
            $output .= $dom->saveHTML($child);
        }

        $output = trim($output);

        return $output !== '' ? $output : '<p></p>';
    }

    private static function introOnly(string $text): string
    {
        $text = trim($text);
        $text = preg_replace('/\*\*(.+?)\*\*/s', '$1', $text) ?? $text;
        $text = preg_replace('/__(.+?)__/s', '$1', $text) ?? $text;

        if (preg_match('/^(.*?)(?:\R)\s*(?:\d+[\.\)]\s+|[-*•]\s+)/su', $text, $match) === 1) {
            $intro = trim($match[1]);

            if ($intro !== '') {
                return $intro;
            }
        }

        return $text;
    }

    public static function sanitize(string $html): string
    {
        $dom = new DOMDocument('1.0', 'UTF-8');
        $wrapped = '<?xml encoding="UTF-8"><div id="tg-root">'.$html.'</div>';

        if (! @$dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD)) {
            return '';
        }

        $root = $dom->getElementById('tg-root');

        if (! $root instanceof DOMElement) {
            return '';
        }

        self::sanitizeNode($root);

        $output = '';

        foreach ($root->childNodes as $child) {
            $output .= $dom->saveHTML($child);
        }

        return trim($output);
    }

    private static function unwrapFence(string $text): string
    {
        if (preg_match('/^```(?:html|markdown)?\s*(.*?)\s*```$/is', $text, $match) === 1) {
            return trim($match[1]);
        }

        return $text;
    }

    private static function fromMarkdown(string $text): ?string
    {
        $hasTable = preg_match('/^\s*\|.+\|\s*$/m', $text) === 1;
        $hasImage = preg_match('/!\[[^\]]*]\(https?:\/\/[^)\s]+\)/i', $text) === 1;

        if (! $hasTable && ! $hasImage) {
            return null;
        }

        $placeholders = [];
        $index = 0;

        $text = preg_replace_callback(
            '/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/i',
            function (array $match) use (&$placeholders, &$index): string {
                $key = '%%TGIMG'.$index.'%%';
                $index++;
                $alt = htmlspecialchars($match[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
                $src = htmlspecialchars($match[2], ENT_QUOTES | ENT_HTML5, 'UTF-8');
                $placeholders[$key] = $alt !== ''
                    ? '<figure><img src="'.$src.'" alt="'.$alt.'"/><figcaption>'.$alt.'</figcaption></figure>'
                    : '<img src="'.$src.'"/>';

                return $key;
            },
            $text,
        ) ?? $text;

        $lines = preg_split("/\r\n|\n|\r/", $text) ?: [$text];
        $blocks = [];
        $buffer = [];
        $count = count($lines);

        for ($i = 0; $i < $count; $i++) {
            $line = $lines[$i];
            $next = $lines[$i + 1] ?? '';

            if (self::isMarkdownTableRow($line) && self::isMarkdownTableSeparator($next)) {
                if ($buffer !== []) {
                    $blocks[] = self::fromPlain(implode("\n", $buffer));
                    $buffer = [];
                }

                $rows = [$line];
                $i += 2;

                while ($i < $count && self::isMarkdownTableRow($lines[$i])) {
                    $rows[] = $lines[$i];
                    $i++;
                }

                $i--;
                $blocks[] = self::markdownTable($rows);

                continue;
            }

            $buffer[] = $line;
        }

        if ($buffer !== []) {
            $blocks[] = self::fromPlain(implode("\n", $buffer));
        }

        $html = implode('', $blocks);

        return strtr($html, $placeholders);
    }

    private static function isMarkdownTableRow(string $line): bool
    {
        return preg_match('/^\s*\|.+\|\s*$/', $line) === 1;
    }

    private static function isMarkdownTableSeparator(string $line): bool
    {
        return preg_match('/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/', $line) === 1;
    }

    /**
     * @param  list<string>  $rows
     */
    private static function markdownTable(array $rows): string
    {
        $html = '<table bordered striped>';

        foreach ($rows as $index => $row) {
            $cells = array_map('trim', explode('|', trim($row, " \t|")));
            $tag = $index === 0 ? 'th' : 'td';
            $html .= '<tr>';

            foreach ($cells as $cell) {
                $html .= '<'.$tag.'>'.htmlspecialchars($cell, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</'.$tag.'>';
            }

            $html .= '</tr>';
        }

        return $html.'</table>';
    }

    private static function sanitizeNode(DOMNode $node): void
    {
        $children = [];

        foreach ($node->childNodes as $child) {
            $children[] = $child;
        }

        foreach ($children as $child) {
            if ($child instanceof DOMElement) {
                $tag = strtolower($child->tagName);

                if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed'], true)) {
                    $child->parentNode?->removeChild($child);

                    continue;
                }

                if (! in_array($tag, self::ALLOWED_TAGS, true)) {
                    self::unwrap($child);

                    continue;
                }

                self::sanitizeAttributes($child, $tag);

                if ($tag === 'img' && ! $child->hasAttribute('src')) {
                    $child->parentNode?->removeChild($child);

                    continue;
                }

                if ($tag === 'a' && ! $child->hasAttribute('href')) {
                    self::unwrap($child);

                    continue;
                }

                self::sanitizeNode($child);

                continue;
            }

            if ($child->nodeType === XML_COMMENT_NODE) {
                $child->parentNode?->removeChild($child);
            }
        }
    }

    private static function unwrap(DOMElement $element): void
    {
        self::sanitizeNode($element);

        while ($element->firstChild !== null) {
            $element->parentNode?->insertBefore($element->firstChild, $element);
        }

        $element->parentNode?->removeChild($element);
    }

    private static function sanitizeAttributes(DOMElement $element, string $tag): void
    {
        $allowed = self::ALLOWED_ATTRS[$tag] ?? [];
        $remove = [];

        foreach ($element->attributes ?? [] as $attribute) {
            $name = strtolower($attribute->name);

            if (! in_array($name, $allowed, true)) {
                $remove[] = $attribute->name;

                continue;
            }

            if (in_array($name, ['href', 'src', 'url'], true) && ! self::allowedUrl($attribute->value, $name === 'src')) {
                $remove[] = $attribute->name;
            }
        }

        foreach ($remove as $name) {
            $element->removeAttribute($name);
        }
    }

    private static function allowedUrl(string $url, bool $media): bool
    {
        $url = trim($url);

        if ($url === '') {
            return false;
        }

        if (str_starts_with($url, 'https://') || str_starts_with($url, 'http://')) {
            return true;
        }

        if (! $media && (str_starts_with($url, 'mailto:') || str_starts_with($url, 'tel:') || str_starts_with($url, 'tg://'))) {
            return true;
        }

        return $media && str_starts_with($url, 'tg://emoji?');
    }
}
