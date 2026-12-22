# Hanne theme

Незалежна React + Vite тема вітрини в стилі Hanne. Спільна логіка магазину береться з `@mysport/store-core`.

## Запуск

```bash
cd ui/store/themes/hanne
cp .env.example .env
npm install
npm run dev
```

Тема відкривається на `http://127.0.0.1:5179/`. Маршрути магазину ті самі, що й у loader: `/`, `/shop`, `/cart`. Каталог `/themes/hanne/` використовується лише для файлів теми. Головна показує кольорову сцену, каталог — сайдбар зліва.
