# MySport Retail

- `api/` — Laravel REST API (JWT, SQLite → PostgreSQL)
- `ui/promo/` — React + Vite промо-сайт: тексти вантажаться з API за хостом `Referer` / `stores.landing_domain`
- `ui/admin/` — адмінка платформи: логін адміна, CRUD мерчантів (settings `currency`), магазинів і merchant users
- `ui/merchant/` — кабінет мерчанта: логін merchant user, вибір магазину, CRUD категорій, товарів, складів, контакти магазину і розділ «Сайт»
- `ui/store/` — вітрина магазину: `loader` визначає магазин за `stores.domain` і підключає тему з `stores.theme`, `core` тримає спільну логіку, `themes/nest`, `themes/evara` і `themes/hanne` — теми вітрини
