# Развёртывание Smart Nutrition: GitHub Pages + облачная БД

Схема развёртывания:

| Часть | Где размещается | Что делает |
|---|---|---|
| Frontend (`mobile`, web-сборка) | GitHub Pages | Статический сайт, открывается с любого устройства |
| Backend (`backend`, Express + Prisma) | Render (Docker) или аналог | API: авторизация, синхронизация, поиск, публикация рецептов |
| PostgreSQL | Supabase / Neon | Облачная база данных |

GitHub Pages раздаёт только статику, поэтому backend и БД размещаются отдельно.
Frontend уже подготовлен: production-сборка использует относительные пути к файлам и
адрес API, переданный при сборке через переменную окружения `API_URL`.

---

## 0. Подготовка репозитория

1. Ветка `feature/offline-mode` должна быть влита в `main` и отправлена на GitHub
   (workflow `.github/workflows/deploy-web.yml` срабатывает на push в `main`).
   Если хотите деплоить из другой ветки — поменяйте `branches:` в workflow.
2. Репозиторий должен быть **публичным** (GitHub Pages на бесплатном тарифе
   работает только для публичных репозиториев).
3. Убедитесь, что в репозиторий попадут файлы, без которых не пройдёт деплой:
   `backend/prisma/migrations/`, `backend/prisma/seeds/`, `backend/prisma/seed.ts`,
   `render.yaml`, `backend/Dockerfile`, `.github/workflows/deploy-web.yml`.
4. Файл `backend/.env` в репозиторий не коммитится (он в `.gitignore`).

## 1. Облачная база данных (Supabase или Neon)

### Вариант A: Supabase

1. Зарегистрируйтесь на https://supabase.com и создайте проект (регион — ближайший,
   например Frankfurt).
2. Задайте пароль базы данных и сохраните его.
3. Откройте **Project Settings → Database → Connection string → URI**.
   Понадобятся **две** строки (прямое подключение `db.<ref>.supabase.co`
   на Windows часто недоступно — оно только по IPv6):
   - **Transaction pooler**, порт `6543` — для приложения (`DATABASE_URL`),
     в конец добавьте `&pgbouncer=true&connection_limit=1`:
     `postgresql://postgres.<project-ref>:<ПАРОЛЬ>@aws-1-<регион>.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true&connection_limit=1`
   - **Session pooler**, порт `5432` — только для миграций (`DIRECT_URL`),
     формат тот же, порт `5432`, параметры `?sslmode=require&pgbouncer=true&connection_limit=1`.
4. В пароле спецсимволы должны быть URL-кодированы (`@` → `%40` и т. п.).
   Для Neon достаточно одной строки: её указывают и в `DATABASE_URL`, и в `DIRECT_URL`.

### Вариант B: Neon

1. Зарегистрируйтесь на https://neon.tech и создайте проект.
2. Скопируйте **Connection string** (например,
   `postgresql://<user>:<password>@ep-...neon.tech/neondb?sslmode=require`).

## 2. Миграции и начальные данные

Выполняется один раз с вашего компьютера, с доступом к облачной БД.

PowerShell (из папки `backend`):

```powershell
cd C:\Users\SystemX\Desktop\proj\smart-nutrition\backend
$env:DATABASE_URL = "postgresql://...session pooler :5432...?sslmode=require&pgbouncer=true&connection_limit=1"
npx prisma migrate deploy
$env:DATABASE_URL = "postgresql://...transaction pooler :6543...?sslmode=require&pgbouncer=true&connection_limit=1"
npm run seed
Remove-Item Env:DATABASE_URL
```

Миграции выполняются через session pooler (порт 5432), сид и работа приложения —
через transaction pooler (порт 6543). `prisma migrate deploy` создаст таблицы,
`npm run seed` загрузит глобальные продукты и рецепты (повторный запуск безопасен —
сид проверяет количество записей). Строку подключения с паролем не сохраняйте
в репозитории.

## 3. Backend на Render

1. Зарегистрируйтесь на https://render.com (вход через GitHub).
2. **New → Blueprint** → выберите репозиторий. Render прочитает `render.yaml`
   из корня репозитория и предложит сервис `smart-nutrition-api`.
3. Заполните переменные:
   - `DATABASE_URL` — transaction pooler Supabase, порт `6543`, с
     `?sslmode=require&pgbouncer=true&connection_limit=1` (для Neon — его обычная строка);
   - `DIRECT_URL` — session pooler Supabase, порт `5432`, с теми же параметрами
     (используется только командой миграций при старте контейнера; для Neon — та же строка, что `DATABASE_URL`);
   - `JWT_SECRET` — Render сгенерирует сам (или введите длинную случайную строку);
   - `CORS_ORIGIN` — адрес сайта GitHub Pages без слэша на конце:
     `https://<ваш-ник>.github.io` (можно оставить пустым — тогда CORS открыт для всех;
     также можно указать несколько адресов через запятую).
4. Нажмите **Apply**. При сборке Docker-образа выполнятся `prisma generate`,
   `npm run build`, а при старте — `prisma migrate deploy` и запуск сервера.
5. После деплоя скопируйте адрес сервиса, например
   `https://smart-nutrition-api.onrender.com`.
6. Проверьте: в браузере откройте `https://smart-nutrition-api.onrender.com/health` —
   должно вернуться `{"ok":true,"env":"production"}`.

Если Blueprint не используется, создайте **New → Web Service** вручную:
Root Directory — `backend`, Runtime — Docker, Dockerfile — `Dockerfile`,
health check path — `/health`, те же переменные окружения.

Альтернативы Render: Railway или Fly.io — они также разворачивают проект из
`backend/Dockerfile`; переменные окружения те же.

## 4. Публикация frontend на GitHub Pages

1. В репозитории на GitHub: **Settings → Pages → Build and deployment → Source:
   GitHub Actions**.
2. **Settings → Secrets and variables → Actions → вкладка Variables → New repository
   variable**:
   - Name: `API_URL`
   - Value: `https://smart-nutrition-api.onrender.com/api`
     (адрес backend из шага 3 + `/api`).
3. Сделайте push в `main` (или запустите workflow вручную: **Actions → Deploy web to
   GitHub Pages → Run workflow**).
4. Дождитесь зелёного статуса workflow. Адрес сайта появится в логе шага
   `deploy-pages` и в **Settings → Pages**: обычно
   `https://<ваш-ник>.github.io/<имя-репозитория>/`.

## 5. Локальная проверка production-сборки (по желанию)

```powershell
cd C:\Users\SystemX\Desktop\proj\smart-nutrition\mobile
$env:API_URL = "https://smart-nutrition-api.onrender.com/api"
npm run build:web
$env:API_URL = $null
```

Результат — в `mobile/dist`; можно открыть через любой статический сервер.

## 6. Что проверить после деплоя (выполняете вы)

1. Открыть `https://<ваш-ник>.github.io/<репо>/` с компьютера и с телефона.
2. Зарегистрировать нового пользователя, выйти и войти снова.
3. Пройти калькулятор → «Рассчитать и сохранить» → экран норм → «Как рассчитано?».
4. Сгенерировать план питания, заменить блюдо, изменить порцию.
5. Через «Дневник → Добавить еду» найти продукт (например, «Яблоко») и добавить
   150 г — запись и итог дня должны появиться.
6. Перезагрузить страницу — сессия и записи должны сохраниться; при входе с другого
   устройства те же данные подтянутся из облачной БД.
7. Открыть DevTools → Console: ошибок быть не должно.

## 7. Типичные проблемы

- **Сайт открывается, но вход/поиск не работают.** Не задана или неверна переменная
  `API_URL` (нужен `https://` и суффикс `/api`). Проверьте значение и перезапустите
  workflow.
- **Ошибки CORS.** Убедитесь, что в `CORS_ORIGIN` указан именно origin сайта
  (`https://<ник>.github.io`, без пути и слэша в конце), либо оставьте переменную
  пустой.
- **Backend долго отвечает на первый запрос.** Бесплатный тариф Render усыпляет
  сервис после простоя — первый запрос может занять 30–60 секунд.
- **База данных Supabase приостановлена.** Бесплатный проект засыпает после
  неактивности; разбудите его в панели Supabase.
- **Сборка workflow падает на шаге `Check API_URL variable`.** Не создана
  переменная репозитория `API_URL` (именно Variable, не Secret).
- **404 при обновлении страницы.** Навигация приложения хранит состояние в памяти
  и не меняет URL, так что этой проблемы быть не должно; если появится — проверьте,
  что публикуется содержимое `mobile/dist`.
- **Prisma: `P1002` (timed out acquiring advisory lock) или `P1017` (Server has closed the connection).**
  Для Supabase используйте pooler-хосты `aws-…pooler.supabase.com` и добавляйте
  `?sslmode=require&pgbouncer=true&connection_limit=1`: миграции — через порт 5432,
  приложение и сид — через 6543. Прямой хост `db.<ref>.supabase.co` доступен только по IPv6.
- **Секреты.** `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` и строку подключения не добавляйте в
  репозиторий и не публикуйте в чатах. Если пароль БД уже где-то засветился,
  смените его в Supabase (Project Settings → Database → Reset database password)
  и обновите переменные в Render.
