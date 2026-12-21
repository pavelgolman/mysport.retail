<?php

namespace App\Enums;

enum ProductStockTransactionType: string
{
    case Sold = 'sold';
    case Manually = 'manually';
    case Receiving = 'receiving';
}
