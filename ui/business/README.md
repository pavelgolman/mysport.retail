# Business Telegram Mini App

Кабінет merchant user у Telegram. Один бот на всю платформу: імʼя і токен зберігаються в таблиці `settings` і редагуються в адмінці.

Доступ відкривається персональним посиланням з адмінки: `https://t.me/<bot>?startapp=<invite_code>`. Після першого входу Telegram ID привʼязується до merchant user.

## Запуск

```bash
cd ui/business
cp .env.example .env
npm install
npm run dev
```

Локально: `http://127.0.0.1:5189/?code=demobusinessinvite`. Без Telegram API приймає `telegram_id`, якщо `APP_ENV=local` і в `settings.telegram_dev_auth` увімкнено локальний вхід.
