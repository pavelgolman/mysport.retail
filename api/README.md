# MySport Retail API

Laravel REST API. Доступ только по JWT (`Authorization: Bearer <token>`). Сессии и cookie-логин не используются.

У каждой области своя таблица, модель, guard и файл маршрутов. Общей таблицы `users` и ролей нет.

Сейчас база — SQLite. Миграции написаны на Laravel Schema без SQLite-специфики, чтобы позже переключить `DB_CONNECTION=pgsql`.

## Мерчанты

Таблица `merchants`: `id`, `key`, `name`. Это арендатор, не аккаунт.

У каждого мерчанта есть `merchant_settings`: `currency` (по умолчанию `UAH`). Контент промо-сайта хранится отдельно в `merchant_sites` (`merchant_id`, `content` JSON). Хост лендинга хранится на `stores.landing_domain`, контакты — в `store_contacts`.

Покупатели витрины — `customers`: email уникален только внутри мерчанта. Гость и авторизованный покупатель получают JWT (`Authorization: Bearer`). Корзина, wishlist и compare принадлежат customer.

Все сущности кроме `admins` привязаны к мерчанту через `merchant_id`:

- `merchant_users` — вход в область `/api/merchant`
- `clients`
- `managers`
- `cashiers`
- `stores` — магазины мерчанта (`id`, `domain`, `landing_domain`, `name`, `theme`)
- `store_contacts` — контакты магазина (`id`, `store_id`, `phone_display`, `phone_tel`, `email`, `address`, `hours`, `maps_url`, `maps_embed`)
- `store_delivery_settings` — способы доставки магазина и ключи перевозчиков (`store_id`, `delivery_novaposhta`, `delivery_meest`, `delivery_ukrposhta`, `delivery_pickup`, `novaposhta_api_key`, `ukrposhta_bearer`, `meest_login`, `meest_password`)
- `order_deliveries` — снимок доставки заказа (`order_id`, `delivery_method`, `store_contact_id`, `delivery_city`, `delivery_city_ref`, `delivery_point`, `delivery_point_ref`, `delivery_address`); самовывоз ссылается на выбранный `store_contacts.id`

Один мерчант может иметь много магазинов.

Список, создание, правка и удаление мерчантов:

```bash
php artisan merchants
php artisan merchants list
php artisan merchants create --key=demo-store --name="Demo Store"
php artisan merchants update 1 --name="New Name"
php artisan merchants delete 1
```

Удалить мерчанта можно только если к нему не привязаны аккаунты и магазины.

## Области

| Prefix | Table | Model | Routes |
| --- | --- | --- | --- |
| `/api/admin` | `admins` | `Admin` | `routes/api/admin.php` |
| `/api/client` | `clients` | `Client` | `routes/api/client.php` |
| `/api/merchant` | `merchant_users` | `MerchantUser` | `routes/api/merchant.php` |
| `/api/manager` | `managers` | `Manager` | `routes/api/manager.php` |
| `/api/cashier` | `cashiers` | `Cashier` | `routes/api/cashier.php` |

Админский CRUD (JWT `admin`): `/api/admin/merchants`, `/api/admin/stores`, `/api/admin/merchant-users`. Логотипы мерчантов и магазинов: `POST/DELETE /api/admin/merchants/{merchant}/logo` и `/api/admin/stores/{store}/logo`, файлы в `HETZNER_BUCKET_PUBLIC`. Способы доставки магазина сохраняются отдельно: `PUT /api/admin/stores/{store}/delivery`.

Кабинет мерчанта (JWT `merchant`): `/api/merchant/stores`, `/api/merchant/customers`, `/api/merchant/site` (тексты промо-сайта), `/api/merchant/ai` (провайдер, модель и ключи ChatGPT/Claude), вложенные `/api/merchant/stores/{store}/categories`, `/products` и `/warehouses` (`name`, `address`, logo в `HETZNER_BUCKET_PUBLIC`). Список клиентов ищет по имени, email, телефону и Telegram. Остатки товара: `/api/merchant/stores/{store}/products/{product}/stocks` (`warehouse_id`, `color`, `size`, `price`, `quantity`, `sold`; `left` = `quantity - sold`). Фото категорий и товаров пишутся в `HETZNER_BUCKET_PUBLIC` через media library (`photos`, диск `s3-public`). При добавлении фото сразу сохраняется thumbnail 100 px по большей стороне; в API он отдаётся как `thumb_url`. `HETZNER_BUCKET_PRIVATE` / диск `s3-private` зарезервирован для внутренних файлов. `main_media_id` выбирается из уже загруженных фото.

Публичный промо-сайт читает тексты без JWT: `GET /api/promo/site`. Магазин определяется по хосту из `Referer` (если заголовка нет — из `Origin`) и `stores.landing_domain`. Телефон, адрес и график в ответе берутся из `store_contacts`.

Business Mini App для merchant users: один Telegram-бот, имя и токен в таблице `settings`. Там же хранится URL прокси для импорта списка и карточек Prom.ua. Админ редактирует их в `/api/admin/settings`, регистрирует вебхук `POST /api/admin/settings/telegram/webhook` и проверяет `GET /api/admin/settings/telegram/webhook`. Telegram шлёт обновления на `POST /api/telegram/business/webhook`. Админ создаёт персональный invite `POST /api/admin/merchant-users/{id}/invite` и ссылку `https://t.me/<bot>?startapp=<code>`. Первый вход `POST /api/merchant/auth/telegram` привязывает Telegram ID, дальше пользователь открывает Mini App без кода. После JWT доступны dashboard, товары, заказы и клиенты мерчанта.

Telegram-бот магазина: вебхук `POST /api/telegram/stores/{store}/webhook`. Если у мерчанта выключен ИИ, бот отвечает приветствием. Если консультант включён в `/api/merchant/ai`, бот ведёт диалог, ищет товары (ключевые слова + векторный индекс `product_embeddings`) и присылает карточки со ссылкой `https://t.me/<bot>?startapp=product_<id>`. Покупатель может прислать до 3 фото за раз; если фото больше, бот берёт первые 3 и пишет про ограничение. Альбом собирается очередью. Ответы уходят через `sendRichMessage`: консультант пишет короткий текст, а каждый найденный товар приходит отдельной карточкой с таблицей наличия и thumbnail фото. Если Rich Message недоступен, бот откатывается на обычный `sendMessage` или `sendPhoto`. Индекс: `POST /api/merchant/ai/index` или `php artisan ai:index-products`. У мерчанта один провайдер: ChatGPT или Claude. Модель ChatGPT по умолчанию — `gpt-6-luna`. ChatGPT считает эмбеддинги тем же ключом; Claude строит локальный индекс `local-hash-v1`. Очередь обновляет эмбеддинг после сохранения товара и собирает альбом фото из Telegram.

Публичная витрина: `GET /api/shop` и каталог без JWT. Корзина, wishlist, compare и checkout требуют JWT покупателя. Веб-магазин определяется по `Referer`/`Origin` и `stores.domain`. Telegram Mini App открывается как `https://app.retail.mysport.global/<telegram_bot_name>`: API берёт имя бота из заголовка `X-Telegram-Bot` или из первого сегмента пути Mini App URL и ищет магазин по `stores.telegram_bot_name`. Токен бота и `telegram_dev_auth` хранятся в `stores`. Тема витрины хранится в `stores.theme` (`nest`, `evara`, `hanne` или `premium`) и отдаётся в bootstrap. Способы доставки магазина (`novaposhtaua`, `meestexpress`, `ukrposhta`, `pickup`) включает админ на магазине; список — `GET /api/shop/delivery`, поиск города и отделения — `/api/shop/delivery/{method}/cities` и `/points`. Checkout принимает выбранный способ и отделение; самовывоз требует `store_contact_id` одного из `store_contacts` магазина и сохраняет снимок в `order_deliveries`. Фильтры каталога `GET /api/shop/products`: `in_stock`, `price_min`, `price_max`, `colors[]`, `sizes[]`, сортировка `popular`; доступные значения — `GET /api/shop/products/filters`. Заказы покупателя: `GET /api/shop/orders` и `/orders/{id}`. `POST /api/shop/session` выдаёт гостевой JWT, login/register — JWT покупателя. Telegram Mini App входит через `POST /api/shop/auth/telegram`: сервер проверяет подпись `initData` токеном магазина и находит или создаёт покупателя по `customers.telegram_id`. Срок жизни shop JWT — 1 год (`JWT_CUSTOMER_TTL=525600`).

Импорт дерева категорий и фото с Prom.ua:

```bash
php artisan prom:import-categories domtkani --store=shop.retail.mysport.global
```

Импорт товаров, фото, склада `Склад` и поступления остатка 100. Список товаров и карточки читаются через прокси из `settings.proxy_url`, фото скачиваются напрямую с Prom.ua:

```bash
php artisan prom:import-products domtkani --store=shop.retail.mysport.global
```

Перекачка оригиналов фото уже импортированных товаров (страницы через прокси, файлы напрямую). Товары, у которых все фото уже больше 20 КБ, пропускаются. Повторная полная перекачка: `--force`.

```bash
php artisan prom:refresh-product-photos domtkani --store=shop.retail.mysport.global
```

Перегенерация thumbnail 100 px для уже загруженных фото товаров и категорий. Без `--force` создаются только отсутствующие:

```bash
php artisan media:regenerate-thumbs
php artisan media:regenerate-thumbs --force
```

## Auth

```http
POST /api/{area}/auth/login
POST /api/{area}/auth/refresh
POST /api/{area}/auth/logout
GET  /api/{area}/auth/me
GET  /api/{area}/dashboard
```

Клиент может зарегистрироваться только внутри мерчанта:

```http
POST /api/client/auth/register
```

```json
{
  "merchant_key": "demo-store",
  "name": "Client",
  "email": "client@mysport.local",
  "password": "password",
  "password_confirmation": "password"
}
```

Login:

```json
{ "email": "admin@mysport.local", "password": "password" }
```

Дальше каждый запрос:

```http
Authorization: Bearer <access_token>
Accept: application/json
```

Токен одной области нельзя использовать в другой: у каждой области свой JWT guard и provider.

## Запуск

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
touch database/database.sqlite
php artisan migrate --seed
php artisan serve
```

Демо-аккаунты после сидера, пароль `password`:

- `admin@mysport.local`
- `client@mysport.local`
- `merchant@mysport.local`
- `manager@mysport.local`
- `cashier@mysport.local`

Демо-мерчант: `demo-store`.

## PostgreSQL позже

В `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=mysport
DB_USERNAME=mysport
DB_PASSWORD=
```

Затем `php artisan migrate`. Статусы хранятся строками, не native ENUM.
