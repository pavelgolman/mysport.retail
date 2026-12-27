<?php

namespace App\Services\Ai;

class LocalEmbedder
{
    public const MODEL = 'local-hash-v1';

    public const DIMENSIONS = 256;

    /**
     * @return list<float>
     */
    public function embed(string $text): array
    {
        $vector = array_fill(0, self::DIMENSIONS, 0.0);
        $normalized = mb_strtolower(trim(strip_tags($text)));

        preg_match_all('/[\p{L}\p{N}]+/u', $normalized, $matches);

        foreach ($matches[0] as $token) {
            $this->add($vector, $token, 1.0);

            $length = mb_strlen($token);

            for ($i = 0; $i < $length - 2; $i++) {
                $this->add($vector, mb_substr($token, $i, 3), 0.45);
            }
        }

        $norm = 0.0;

        foreach ($vector as $value) {
            $norm += $value * $value;
        }

        if ($norm == 0.0) {
            return $vector;
        }

        $scale = sqrt($norm);

        foreach ($vector as $index => $value) {
            $vector[$index] = $value / $scale;
        }

        return $vector;
    }

    /**
     * @param  list<float>  $vector
     */
    private function add(array &$vector, string $feature, float $weight): void
    {
        $index = hexdec(substr(hash('sha256', $feature), 0, 8)) % self::DIMENSIONS;
        $vector[$index] += $weight;
    }
}
