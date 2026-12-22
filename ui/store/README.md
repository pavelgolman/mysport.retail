# Retail store

Вітрина магазину складається з loader, спільного core і незалежних React-тем.

- `loader/` — визначає магазин за хостом через `GET /api/shop` і підключає тему з `stores.theme`
- `core/` — API-клієнт, сесія покупця, кошик, wishlist і compare
- `themes/nest/` — поточна тема Nest

Магазин визначається за хостом сторінки і `stores.domain`. Валюта береться з налаштувань мерчанта. Телефон, адреса, email і графік беруться з `store_contacts`. Тему призначає адмін.

## Запуск

```bash
cd ui/store/core && npm install
cd ../themes/nest && cp .env.example .env && npm install && npm run dev
cd ../../loader && cp .env.example .env && npm install && npm run dev
```

Тема окремо: `http://127.0.0.1:5174/`.
Loader: `http://127.0.0.1:5175`. У dev loader проксує `/themes/nest` на сервер теми. Якщо порт теми інший, задайте `STORE_THEME_NEST_ORIGIN`.
URL магазину завжди `/`, `/shop`, `/cart` тощо. Шлях `/themes/<theme>/` лишається лише для статики теми.

Для локального запуску demo-магазин має `domain=127.0.0.1`.

## Маршрути теми

- `/` — головна
- `/shop` — каталог
- `/products/:id` — картка товару
- `/cart` — кошик
- `/wishlist` — список бажань
- `/compare` — порівняння
- `/checkout` — оформлення
- `/login` — вхід / реєстрація покупця

## Деплой

Спочатку зберіть loader і потрібні теми (`npm run build`). Потім з `ui/store`:

```bash
./sync.sh           # loader і всі зібрані теми
./sync.sh loader    # лише loader
./sync.sh nest      # лише тема nest
```

Частковий синк не чіпає інші каталоги на сервері. Loader викладається в `/var/www/mysport.retail/store/`, тема — в `/var/www/mysport.retail/store/themes/<theme>/`. Nginx має віддавати `/themes/` як статичні файли.
