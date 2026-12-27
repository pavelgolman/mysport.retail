# Retail store

Вітрина магазину складається з loader, спільного core і незалежних React-тем.

- `loader/` — визначає магазин за хостом через `GET /api/shop` і підключає тему з `stores.theme`
- `core/` — API-клієнт, сесія покупця, кошик, wishlist і compare
- `themes/nest/` — тема Nest
- `themes/evara/` — тема Evara
- `themes/hanne/` — тема Hanne
- `themes/premium/` — тема Premium

Магазин визначається за хостом сторінки і `stores.domain`. Валюта береться з налаштувань мерчанта. Телефон, адреса, email і графік беруться з `store_contacts`. Тему призначає адмін.

## Запуск

```bash
cd ui/store/core && npm install
cd ../themes/nest && cp .env.example .env && npm install && npm run dev
cd ../themes/evara && cp .env.example .env && npm install && npm run dev
cd ../themes/hanne && cp .env.example .env && npm install && npm run dev
cd ../themes/premium && cp .env.example .env && npm install && npm run dev
cd ../../loader && cp .env.example .env && npm install && npm run dev
```

Тема Nest окремо: `http://127.0.0.1:5174/`.
Тема Evara окремо: `http://127.0.0.1:5176/`.
Тема Hanne окремо: `http://127.0.0.1:5179/`.
Тема Premium окремо: `http://127.0.0.1:5182/`.
Loader: `http://127.0.0.1:5175`. У dev loader проксує `/themes/nest`, `/themes/evara`, `/themes/hanne` і `/themes/premium` на сервери тем. Якщо порт теми інший, задайте `STORE_THEME_NEST_ORIGIN`, `STORE_THEME_EVARA_ORIGIN`, `STORE_THEME_HANNE_ORIGIN` або `STORE_THEME_PREMIUM_ORIGIN`.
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

З `ui/store` скрипт спочатку збирає потрібні пакети, потім синхронізує їх на сервер:

```bash
./sync.sh           # зібрати і викласти loader і всі теми
./sync.sh loader    # лише loader
./sync.sh nest      # лише тема nest
./sync.sh evara     # лише тема evara
./sync.sh hanne     # лише тема hanne
./sync.sh premium   # лише тема premium
```

Частковий синк не чіпає інші каталоги на сервері. Loader викладається в `/var/www/mysport.retail/store/`, тема — в `/var/www/mysport.retail/store/themes/<theme>/`. Nginx має віддавати `/themes/` як статичні файли.
