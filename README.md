# FILM!

Учебный fullstack-проект Яндекс Практикума — сервис
просмотра афиши кинотеатра и бронирования билетов.

## Развёрнутое приложение

- Frontend: https://film-arat.nomorepartiessite.ru
- Backend API: https://api.film-arat.nomorepartiessite.ru/api/afisha/films
- Сервер: Yandex Cloud

Приложение доступно по HTTPS с сертификатом Let's Encrypt.

## Технологический стек

- Frontend: React, TypeScript, Vite.
- Backend: NestJS, TypeScript.
- База данных: PostgreSQL 16, TypeORM.
- Тестирование: Jest.
- Контейнеризация: Docker, Docker Compose.
- Reverse proxy: Nginx.
- Администрирование базы данных: pgAdmin.
- CI/CD: GitHub Actions.
- Реестр Docker-образов: GitHub Container Registry.

## Структура проекта

- `frontend/` — клиентская часть приложения.
- `backend/` — серверная часть приложения.
- `backend/src/logger/` — реализация логгеров.
- `backend/test/` — SQL-скрипты и тесты.
- `nginx/` — конфигурация Nginx.
- `.github/workflows/` — автоматизация CI/CD.
- `docker-compose.yml` — конфигурация локального запуска.
- `docker-compose.prod.yml` — дополнительные настройки HTTPS.
- `.env.example` — пример переменных окружения.

## Локальный запуск

Необходимо установить Docker и Docker Compose.

Клонируйте репозиторий:

```bash
git clone https://github.com/Phobosarat/film-react-nest.git
cd film-react-nest
git switch review-2
```

Создайте файл переменных окружения:

```bash
cp .env.example .env
```

При необходимости измените параметры подключения
к PostgreSQL и pgAdmin в файле `.env`.

Запустите базу данных:

```bash
docker compose up -d --wait database
```

При первом запуске заполните базу данных:

```bash
cat backend/test/prac.init.sql \
    backend/test/prac.films.sql \
    backend/test/prac.shedules.sql | \
docker compose exec -T database sh -c \
'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
-v ON_ERROR_STOP=1 --single-transaction -f -'
```

SQL-скрипты необходимо выполнять только для новой,
неинициализированной базы данных.

Соберите и запустите приложение:

```bash
docker compose up -d --build
```

После запуска доступны:

- Приложение: http://localhost
- API: http://localhost/api/afisha/films
- pgAdmin: http://localhost:8080

Для остановки приложения:

```bash
docker compose down
```

Данные PostgreSQL и pgAdmin сохраняются в Docker volumes.

## Логирование

В backend реализованы три типа логгеров:

| Логгер | Формат |
| --- | --- |
| DevLogger | Стандартный формат NestJS ConsoleLogger |
| JsonLogger | Структурированные JSON-записи |
| TSKVLogger | Записи в формате key=value с разделением табуляцией |

Тип логгера выбирается через переменную окружения `LOGGER_TYPE`:

- `dev` — для разработки.
- `json` — структурированное логирование.
- `tskv` — логирование в формате TSKV.

По умолчанию используется `dev`.
На облачном сервере используется `json`.

## Тестирование

Для запуска unit-тестов:

```bash
cd backend
npm ci
npm test -- --runInBand
```

Для проверки покрытия:

```bash
npm run test:cov -- --runInBand
```

Для проверки ESLint и сборки:

```bash
npx eslint "src/**/*.ts" "test/**/*.ts"
npm run build
```

Реализовано 48 unit-тестов, включая тестирование:

- JsonLogger.
- TSKVLogger.
- LoggerModule.
- FilmsController.
- OrderController.

Дополнительно в GitHub Actions выполняются
интеграционные тесты PostgreSQL и API.

## Docker-инфраструктура

Приложение состоит из пяти сервисов:

| Сервис | Назначение |
| --- | --- |
| frontend | Сборка и размещение статических файлов |
| backend | REST API на NestJS |
| database | PostgreSQL |
| nginx | Раздача frontend и проксирование запросов |
| pgadmin | Администрирование PostgreSQL |

Для frontend и backend используются многоэтапные
Dockerfile. Production-образы не содержат исходный
код приложения и зависимости для разработки.

Контейнеры взаимодействуют через внутреннюю Docker-сеть.

PostgreSQL не публикует порт во внешнюю сеть.
Доступ к pgAdmin ограничен локальным интерфейсом.

## CI/CD

Автоматизация реализована с помощью GitHub Actions.

Pipeline включает следующие этапы:

1. Запуск unit-тестов.
2. Запуск интеграционных тестов.
3. Сборка Docker-образов.
4. Публикация образов в GitHub Container Registry.
5. Подключение к облачному серверу по SSH.
6. Загрузка образов по SHA коммита.
7. Обновление контейнеров.
8. Проверка доступности приложения по HTTPS.

Docker-образы:

- `ghcr.io/phobosarat/film-backend`
- `ghcr.io/phobosarat/film-frontend`
- `ghcr.io/phobosarat/film-nginx`

Автоматический деплой выполняется при успешном
прохождении проверок для ветки `review-2`.

SSH-ключи и параметры подключения хранятся
в GitHub Actions Secrets.

При обновлении приложения сохраняются данные
PostgreSQL, Docker volumes и SSL-сертификаты.

## Production

Приложение развёрнуто на виртуальной машине Yandex Cloud.

Для запуска production-конфигурации используются
два файла Docker Compose:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  up -d --no-build
```

Production-конфигурация требует предварительно
выпущенных SSL-сертификатов Let's Encrypt и настроенного
файла `.env` с адресами опубликованных Docker-образов.

Nginx обеспечивает:

- Перенаправление HTTP на HTTPS.
- Поддержку TLS 1.2 и TLS 1.3.
- Проксирование API и статического контента.
- Ограничение частоты API-запросов.
- Дополнительные HTTP-заголовки безопасности.

## Автор

Arat Ondar

Учебный проект Яндекс Практикума.
