# Retail admin

Адмінка платформи (Vite + React + MUI), оболонка скопійована з `mysport.events/ui/manager-modern`.

- `/login` — JWT адміна (`POST /api/admin/auth/login`)
- `/merchants` — CRUD мерчантів і settings (`host_promo`, `host_shop`)
- `/stores` — CRUD магазинів
- `/merchant-users` — CRUD користувачів мерчантів

## Dev

```bash
cp .env.example .env
npm install
npm run dev
```

Демо-логін після сидера API: `admin@mysport.local` / `password`.
