# Будинок Тканини — promo

React + Vite промо-сайт. Тексти не зашиті в інтерфейс: сторінка показується лише після `GET /api/promo/site`. API бере хост із `Referer` і віддає тексти магазину з `stores.landing_domain`. Телефон, адреса й графік підставляються з `store_contacts`.

## Запуск

```bash
cd ui/promo
cp .env.example .env
npm install
npm run dev
```

`landing_domain` магазину має збігатися з хостом, з якого відкрито promo. Для локального запуску на `http://127.0.0.1:5173` це `127.0.0.1`.

## Маршрути

- `/` — промо-сторінка
- `/catalog`, `/delivery`, `/contacts` — заготовки наступних сторінок
