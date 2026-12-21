# Retail admin

Адмінка платформи (Vite + React + MUI), оболонка скопійована з `mysport.events/ui/manager-modern`.

- `/login` — JWT адміна (`POST /api/admin/auth/login`)
- `/merchants` — CRUD мерчантів і settings (`currency`)
- `/stores` — CRUD магазинів (`domain`, `landing_domain`, контакти)
- `/merchant-users` — CRUD користувачів мерчантів

## Dev

```bash
cp .env.example .env
npm install
npm run dev
```

Демо-логін після сидера API: `admin@mysport.local` / `password`.
