# MySport Retail

- `api/` — Laravel REST API (JWT, SQLite → PostgreSQL)
- `ui/promo/` — React + Vite промо-сайт: тексти вантажаться з API за хостом `Referer` / `host_promo`
- `ui/admin/` — адмінка платформи: логін адміна, CRUD мерчантів (settings `host_promo` / `host_shop`), магазинів і merchant users
- `ui/merchant/` — кабінет мерчанта: логін merchant user, вибір магазину, CRUD категорій, товарів, складів і розділ «Сайт»
- `ui/store/` — React + Vite вітрина магазину: каталог, кошик, wishlist і compare; мерчант визначається за `host_shop`
