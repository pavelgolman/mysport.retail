# Telegram Mini App

Мобільна вітрина магазину для Telegram. URL має вигляд `https://app.retail.mysport.global/<telegram_bot_name>`. API знаходить магазин за `stores.telegram_bot_name`, а підпис `initData` перевіряє токеном `stores.telegram_bot_token`.

## Запуск

```bash
cd ui/app
cp .env.example .env
npm install
npm run dev
```

Локально demo-бот: `http://127.0.0.1:5188/demoretailbot`. Імʼя бота, токен і `telegram_dev_auth` задаються в адмінці магазину.

Локально без Telegram API приймає `telegram_id`, якщо в магазину увімкнено `telegram_dev_auth`. У продакшені відкривайте застосунок лише всередині Telegram.
