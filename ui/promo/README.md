# Будинок Тканини — promo

React + Vite промо-сайт. Тексти не зашиті в інтерфейс: сторінка показується лише після `GET /api/promo/site`. API бере хост із `Referer` і віддає тексти мерчанта з `merchant_settings.host_promo`.

## Запуск

```bash
cd ui/promo
cp .env.example .env
npm install
npm run dev
```

`host_promo` мерчанта має збігатися з хостом, з якого відкрито promo. Для локального запуску на `http://127.0.0.1:5173` це `127.0.0.1`.

## Маршрути

- `/` — промо-сторінка
- `/catalog`, `/delivery`, `/contacts` — заготовки наступних сторінок
