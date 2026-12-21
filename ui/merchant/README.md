# Retail merchant

Кабінет мерчанта (Vite + React + MUI), оболонка скопійована з `ui/admin`.

- `/login` — JWT merchant user (`POST /api/merchant/auth/login`)
- у лівому меню — вибір магазину; після логіна автоматично обирається перший store
- `/categories` — CRUD категорій, фото в S3, головне фото з уже завантажених
- `/products` — CRUD товарів: назва, фото, кілька категорій, опис, активність, головне фото

## Dev

```bash
cp .env.example .env
npm install
npm run dev
```

Демо-логін після сидера API: `merchant@mysport.local` / `password`.
