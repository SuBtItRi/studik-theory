# Студик — теория для студиков

Учебный сайт по теории геймдизайна (главы 1–9): статьи из исходников без перефразирования, тесты, прогресс, лента, email-аккаунт и ИИ-помощник по корпусу глав.

## Стек

- Next.js (App Router) + TypeScript
- Auth: email/пароль, httpOnly session cookie
- БД: Postgres через `cursor-app.json` / `DATABASE_URL`; локально — PGlite
- Тема: **Роза** (`data-theme="pink"`)

## Секреты

- `SESSION_SECRET` — **обязателен**; без него вход/сессии не работают (нет дефолта в коде)
- `OPENAI_API_KEY` — опционально; без ключа ИИ отвечает локальным retrieval по главам
- ИИ: лимит ~20 запросов/мин на пользователя и макс. длина вопроса

## Запуск

```bash
npm install
env -u DATABASE_URL SESSION_SECRET=local-dev-secret npm run dev
```

Открой http://127.0.0.1:3000
