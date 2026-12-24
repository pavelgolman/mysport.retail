# Business Telegram Mini App

Кабінет merchant user у Telegram. Один бот на всю платформу: імʼя і токен задаються в `api/config/business.php` через `BUSINESS_TELEGRAM_BOT_NAME` і `BUSINESS_TELEGRAM_BOT_TOKEN`.

Доступ відкривається персональним посиланням з адмінки: `https://t.me/<bot>?startapp=<invite_code>`. Після першого входу Telegram ID привʼязується до merchant user.

## Запуск

```bash
cd ui/business
cp .env.example .env
npm install
npm run dev
```

Локально: `http://127.0.0.1:5189/?code=demobusinessinvite`. Без Telegram API приймає `telegram_id`, якщо `APP_ENV=local` і `BUSINESS_TELEGRAM_DEV_AUTH=true`.
