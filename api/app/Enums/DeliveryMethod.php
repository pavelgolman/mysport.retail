<?php

namespace App\Enums;

enum DeliveryMethod: string
{
    case NovaPoshta = 'novaposhtaua';
    case MeestExpress = 'meestexpress';
    case Ukrposhta = 'ukrposhta';
    case Pickup = 'pickup';

    public function isCarrier(): bool
    {
        return $this !== self::Pickup;
    }

    public function storeFlag(): string
    {
        return match ($this) {
            self::NovaPoshta => 'delivery_novaposhta',
            self::MeestExpress => 'delivery_meest',
            self::Ukrposhta => 'delivery_ukrposhta',
            self::Pickup => 'delivery_pickup',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
