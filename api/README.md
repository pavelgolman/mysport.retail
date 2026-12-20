# MySport Retail API

Laravel REST API. Доступ только по JWT (`Authorization: Bearer <token>`). Сессии и cookie-логин не используются.

У каждой области своя таблица, модель, guard и файл маршрутов. Общей таблицы `users` и ролей нет.

Сейчас база — SQLite. Миграции написаны на Laravel Schema без SQLite-специфики, чтобы позже переключить `DB_CONNECTION=pgsql`.

## Области

| Prefix | Table | Model | Routes |
| --- | --- | --- | --- |
| `/api/admin` | `admins` | `Admin` | `routes/api/admin.php` |
| `/api/client` | `clients` | `Client` | `routes/api/client.php` |
| `/api/merchant` | `merchants` | `Merchant` | `routes/api/merchant.php` |
| `/api/manager` | `managers` | `Manager` | `routes/api/manager.php` |
| `/api/cashier` | `cashiers` | `Cashier` | `routes/api/cashier.php` |

`managers` и `cashiers` принадлежат мерчанту через `merchant_id`.

## Auth

```http
POST /api/{area}/auth/login
POST /api/{area}/auth/refresh
POST /api/{area}/auth/logout
GET  /api/{area}/auth/me
GET  /api/{area}/dashboard
```

Клиент может зарегистрироваться:

```http
POST /api/client/auth/register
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
