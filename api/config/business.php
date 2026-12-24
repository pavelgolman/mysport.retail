<?php

return [
    'telegram_bot_name' => env('BUSINESS_TELEGRAM_BOT_NAME'),
    'telegram_bot_token' => env('BUSINESS_TELEGRAM_BOT_TOKEN'),
    'telegram_dev_auth' => (bool) env('BUSINESS_TELEGRAM_DEV_AUTH', false),
];
