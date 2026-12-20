# Развёртывание Smart Nutrition: SnapDeploy + Supabase + GitHub Pages

Схема развёртывания:

| Часть | Где размещается | Что делает |
|---|---|---|
| Frontend (`mobile`, web-сборка) | GitHub Pages | Статический сайт, открывается с любого устройства |
| Backend (`backend`, Express + Prisma) | SnapDeploy (Docker) | API: авторизация, синхронизация, поиск, публикация рецептов |
| PostgreSQL | Supabase | Облачная база данных |

GitHub Pages раздаёт только статику, поэтому backend и БД размещаются отдельно.
Frontend уже подготовлен: production-сборка использует относительные пути к файлам и
адрес API, переданный при сборке через переменную окружения `API_URL`.

> Render из российской сети недоступен (`render.com` и `api.render.com` не отвечают),
> поэтому используется SnapDeploy. Файл `render.yaml` оставлен на случай смены хостинга.

---

## 0. Подготовка репозитория

1. Изменения должны быть в ветке `main` (workflow `.github/workflows/deploy-web.yml`
   срабатывает на push в `main`).
2. Репозиторий должен быть **публичным** (GitHub Pages на бесплатном тарифе
   работает только для публичных репозиториев).
3. Убедитесь, что в `main` есть: `backend/Dockerfile`, `backend/.dockerignore`,
   `backend/prisma/migrations/`, `backend/prisma/seeds/`, `backend/prisma/seed.ts`,
   `.github/workflows/deploy-web.yml`, `docs/deployment.md`.
4. Файл `backend/.env` в репозиторий не коммитится (он в `.gitignore`).

## 1. Облачная база данных (Supabase)

1. Создайте проект на https://supabase.com (пароль базы сохраните).
2. Формат строки: `postgresql://postgres.<project-ref>:<ПАРОЛЬ>@aws-<N>-<регион>.pooler.supabase.com:<порт>/postgres?sslmode=require&pgbouncer=true&connection_limit=1`
   - в пароле спецсимволы URL-кодируются (`@` → `%40`);
   - прямое подключение `db.<ref>.supabase.co` доступно только по IPv6, поэтому используется pooler;
   - для Prisma обязательны параметры `pgbouncer=true&connection_limit=1`.

Нужны две строки:
- **DATABASE_URL** — transaction pooler, порт **6543** (для приложения и сида);
- **DIRECT_URL** — session pooler, порт **5432** (только для миграций).

## 2. Миграции и начальные данные (один раз с компьютера)

PowerShell, из папки `backend`:

```powershell
cd C:\Users\SystemX\Desktop\proj\smart-nutrition\backend
$env:DATABASE_URL = "postgresql://...session pooler :5432...?sslmode=require&pgbouncer=true&connection_limit=1"
npx prisma migrate deploy
$env:DATABASE_URL = "postgresql://...transaction pooler :6543...?sslmode=require&pgbouncer=true&connection_limit=1"
npm run seed
Remove-Item Env:DATABASE_URL
```

В Git Bash те же команды с `DATABASE_URL="..." npx prisma migrate deploy` и
`DATABASE_URL="..." npm run seed`.

Миграции создают таблицы, сид загружает 100 продуктов и 30 рецептов (повторный запуск
безопасен). Строку подключения с паролем не сохраняйте в репозитории.

## 3. Backend на SnapDeploy (бесплатно, без карты)

Бесплатный тариф SnapDeploy: 512 МБ RAM / 0.25 vCPU, до 4 контейнеров,
100 контейнеро-часов в месяц, 5 деплоев за любые 12 часов (до 10 в день),
засыпание после ~15 минут без трафика, пробуждение 60–90 секунд при открытии
страницы в браузере. Карта не нужна.

1. Откройте https://snapdeploy.dev → **Sign in with GitHub** (или
   https://snapdeploy.dev/register) и разрешите доступ к репозиторию.
2. В дашборде нажмите **+ Deploy** → **GitHub repository** → выберите
   `ShionKigami/Discipline_SDAMT_HealthyDiet`, ветку `main`.
3. **Root Directory** укажите `backend` (это монорепозиторий; сборка идёт по
   `backend/Dockerfile`). Порт можно оставить автоматическим — SnapDeploy возьмёт
   `EXPOSE 3000` из Dockerfile; при желании укажите `3000` в Advanced Options → Port.
4. На экране **Environment Variables Detected** заполните:
   - `DATABASE_URL` — transaction pooler Supabase, порт 6543 (с `pgbouncer=true&connection_limit=1`);
   - `DIRECT_URL` — session pooler Supabase, порт 5432 (используется только миграцией при старте);
   - `JWT_SECRET` — длинная случайная строка;
   - `CORS_ORIGIN` — `https://shionkigami.github.io`;
   - `NODE_ENV` — `production` (если подставилось из Dockerfile — оставить);
   - `PORT` не задавайте: его задаёт SnapDeploy.
5. Нажмите **Deploy** и дождитесь окончания сборки (обычно 3–6 минут; в логах —
   миграции `No pending migrations found`, затем `[backend] listening on http://0.0.0.0:...`).
6. Скопируйте адрес контейнера вида
   `https://<имя>.containers.snapdeploy.app`.
7. Проверьте в браузере:
   - `https://<имя>.containers.snapdeploy.app/` → `{"ok":true,"service":"smart-nutrition-api","health":"/health"}`;
   - `https://<имя>.containers.snapdeploy.app/health` → `{"ok":true,"env":"production"}`.

После деплоя каждый push в `main` автоматически пересобирает контейнер (это
расходует лимит деплоев). Переменные можно менять без пересборки:
**Containers → шестерёнка → Environment Variables → Save** (rolling restart).

## 4. Публикация frontend на GitHub Pages

1. GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   - Name: `API_URL`
   - Value: `https://<имя>.containers.snapdeploy.app/api` (обязательно с `/api`).
3. **Actions → Deploy web to GitHub Pages → Run workflow** (или сделайте push в `main`).
4. Адрес сайта — в логе шага `deploy-pages` и в **Settings → Pages**:
   обычно `https://shionkigami.github.io/Discipline_SDAMT_HealthyDiet/`.

## 5. Локальная проверка production-сборки (по желанию)

```powershell
cd C:\Users\SystemX\Desktop\proj\smart-nutrition\mobile
$env:API_URL = "https://<имя>.containers.snapdeploy.app/api"
npm run build:web
Remove-Item Env:API_URL
```

## 6. Что проверить после деплоя

1. Открыть сайт с компьютера и с телефона. Первое открытие после простоя — 60–90 секунд
   (контейнер просыпается).
2. Зарегистрировать пользователя, выйти и войти снова.
3. Калькулятор → «Рассчитать и сохранить» → нормы → «Как рассчитано?».
4. Сгенерировать план, заменить блюдо, изменить порцию.
5. Дневник → «Добавить еду» → «Яблоко» 150 г → запись и итог дня ≈ 78 ккал.
6. Перезагрузить страницу — сессия и записи сохранились; войти с другого устройства —
   данные подтянулись из Supabase.
7. DevTools → Console: ошибок нет; запросы идут на `https://<имя>.containers.snapdeploy.app/api`.

## 7. Типичные проблемы

- **503 / «wake page» при открытии.** Бесплатный контейнер заснул после 15 минут без
  трафика. Откройте сайт в браузере и подождите 60–90 секунд. Скрипты и мониторинг
  контейнер не будят.
- **Закончились 100 контейнеро-часов.** Контейнер не запускается до обновления лимита
  (раз в месяц). Можно подождать или купить разовый Sprint Pack за $1 на 24 часа
  без подписки.
- **Сборка не стартует из-за лимита деплоев (5 за 12 часов).** Непройденные попытки
  тоже считаются — смотрите лог сборки перед повтором.
- **Health check fails / приложение не отвечает на порту.** Убедитесь, что Root Directory
  = `backend`, порт = 3000 (или авто), приложение слушает `0.0.0.0` (уже так) и
  переменные заданы.
- **Prisma `P1002`/`P1017` или таймаут БД.** Проверьте, что в обеих строках есть
  `sslmode=require&pgbouncer=true&connection_limit=1`, `DATABASE_URL` — порт 6543,
  `DIRECT_URL` — порт 5432, хост — `aws-…pooler.supabase.com` (не `db.…supabase.co`).
- **CORS.** В `CORS_ORIGIN` должен быть origin сайта без пути и слэша:
  `https://shionkigami.github.io`. Пустое значение разрешает все источники.
- **Сборка workflow GitHub падает на `Check API_URL variable`.** Не создана переменная
  репозитория `API_URL` (именно Variables, не Secrets).
- **Секреты.** `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` не коммитить и не публиковать.
  Если пароль БД засветился — смените его в Supabase (Project Settings → Database →
  Reset database password) и обновите переменные в SnapDeploy.
