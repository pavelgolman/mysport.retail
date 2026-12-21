# Retail store

React + Vite вітрина магазину. Дизайн зібраний за мотивами Nest, каталог, кошик, wishlist і compare йдуть з API.

Мерчант визначається за хостом сторінки і `merchant_settings.host_shop` (запасний варіант — `stores.domain`). Валюта береться з налаштувань мерчанта.

## Запуск

```bash
cd ui/store
cp .env.example .env
npm install
npm run dev
```

Для локального запуску на `http://127.0.0.1:5174` у мерчанта має бути `host_shop=127.0.0.1`.

## Маршрути

- `/` — головна
- `/shop` — каталог
- `/products/:id` — картка товару
- `/cart` — кошик
- `/wishlist` — список бажань
- `/compare` — порівняння
- `/checkout` — оформлення
- `/login` — вхід / реєстрація покупця
