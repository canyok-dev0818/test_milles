This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Запуск

1. Установить зависимости:
```bash
npm install
```

2. Настроить окружение:
```bash
copy .env.example .env
```

3. Запустить dev-сервер:
```bash
npm run dev
```

Открыть:
`http://localhost:3000` (или другой порт, если занят).

## Данные и парсер ENCAR

Парсер пишет в SQLite (Prisma) в файле `dev.db`.

POST-эндпоинт запуска синхронизации:
`/api/sync/encar`

Пример (в cron лучше вызывать без `force`, чтобы не ломать throttling):
```bash
curl -X POST "http://localhost:3000/api/sync/encar" ^
  -H "x-api-key: <SYNC_API_KEY>"
```

Лендинг читает данные из БД через Prisma и рисует карточки:
`app/page.tsx` → `src/lib/cars/queries.ts` → `src/components/CarCard.tsx`

## Ежедневное обновление (1 раз в сутки)

В проде настройте внешний cron (GitHub Actions / серверный cron / Vercel Cron) на POST:
`/api/sync/encar`

Код дополнительно защищён throttling’ом: без `force=1` повторный запуск раньше 24 часов вернёт `429`.


You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
