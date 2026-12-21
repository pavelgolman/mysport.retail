# MySport Retail

- `api/` — Laravel REST API (JWT, SQLite → PostgreSQL)
- `ui/promo/` — React + Vite промо-сайт: тексти вантажаться з API за хостом `Referer` / `stores.landing_domain`
- `ui/admin/` — адмінка платформи: логін адміна, CRUD мерчантів (settings `currency`), магазинів і merchant users
- `ui/merchant/` — кабінет мерчанта: логін merchant user, вибір магазину, CRUD категорій, товарів, складів, контакти магазину і розділ «Сайт»
- `ui/store/` — React + Vite вітрина магазину: каталог, кошик, wishlist і compare; магазин визначається за `stores.domain`, контакти беруться з `store_contacts`
