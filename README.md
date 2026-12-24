# MySport Retail

- `api/` — Laravel REST API (JWT, SQLite → PostgreSQL)
- `ui/promo/` — React + Vite промо-сайт: тексти вантажаться з API за хостом `Referer` / `stores.landing_domain`
- `ui/admin/` — адмінка платформи: логін адміна, CRUD мерчантів (settings `currency`), магазинів, merchant users і налаштувань бізнес-бота
- `ui/merchant/` — кабінет мерчанта: логін merchant user, вибір магазину, CRUD категорій, товарів, складів, контакти магазину і розділ «Сайт»
- `ui/store/` — вітрина магазину: `loader` визначає магазин за `stores.domain` і підключає тему з `stores.theme`, `core` тримає спільну логіку, `themes/nest`, `themes/evara`, `themes/hanne` і `themes/premium` — теми вітрини
- `ui/app/` — Telegram Mini App магазину: URL `app.retail.mysport.global/<telegram_bot_name>`, магазин шукається за `stores.telegram_bot_name`, вхід за Telegram ID
- `ui/business/` — Telegram Mini App для merchant users: один бот з таблиці `settings`, вхід за персональним invite-кодом з адмінки
