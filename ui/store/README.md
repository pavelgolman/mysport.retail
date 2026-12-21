# Retail store

React + Vite вітрина магазину. Дизайн зібраний за мотивами Nest, каталог, кошик, wishlist і compare йдуть з API.

Магазин визначається за хостом сторінки і `stores.domain`. Валюта береться з налаштувань мерчанта. Телефон, адреса, email і графік беруться з `store_contacts`.

## Запуск

```bash
cd ui/store
cp .env.example .env
npm install
npm run dev
```

Для локального запуску на `http://127.0.0.1:5174` або іншому порту Vite вітрина відкриває demo-магазин із `domain=127.0.0.1`.

## Маршрути

- `/` — головна
- `/shop` — каталог
- `/products/:id` — картка товару
- `/cart` — кошик
- `/wishlist` — список бажань
- `/compare` — порівняння
- `/checkout` — оформлення
- `/login` — вхід / реєстрація покупця
