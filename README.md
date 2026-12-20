# Availability frontend

React + TypeScript + Vite-фронтенд для просмотра и добавления услуг отказоустойчивой системы. Репозиторий содержит веб-приложение и настольное приложение Tauri с каталогом Availability CLIP.

## Ссылки

- Репозиторий: https://github.com/exexexd0/web-frontend-availability
- GitHub Pages: https://exexexd0.github.io/web-frontend-availability/
- Go API: https://github.com/one-compressive/web-backend-availability
- Сервис отложенного поворота: https://github.com/exexexd0/web-async-availability

GitHub Pages — статическая демонстрация интерфейса. Для загрузки данных из PostgreSQL, Redis и MinIO запустите Go API локально.

## Веб-приложение

Нужен Node.js 22.

```bash
npm ci
npm run dev
```

Vite запускается на порту `3000` и проксирует `/api` на `http://localhost:8081`. В конфигурации включён basic SSL, поэтому используйте адрес, который напечатает Vite, обычно `https://localhost:3000`.

Если Go API работает на другом порту:

```bash
VITE_API_PROXY_TARGET=http://localhost:8082 npm run dev
```

Главная страница читает `GET /api/session-feed`. Страница `/grid` использует постраничный `GET /api/components` и показывает время запросов PostgreSQL. Гостевой пользователь может открыть ленту и каталог; операции создания, публикации, удаления и лайка требуют входа.

### Асинхронный поворот 3D-модели

Откройте ленту с параметром `/?next=true`. Go API передаёт запрос на NestJS, NestJS отвечает сразу и через 5–10 секунд записывает новые углы в Go API. При включённом параметре фронтенд обновляет `GET /api/components/feed/{id}` раз в секунду, поэтому поворот виден без перезагрузки страницы.

## Настольное приложение Tauri

Tauri собирается из этого же репозитория и открывает каталог Availability CLIP с поиском компонентов по фотографии. Это отдельная точка входа сборки, а не отдельный исходный проект.

Для WSL Ubuntu нужны Node.js 22, Rust, WebKitGTK 4.1 и рабочий WSLg. Запустите Go API и MinIO, затем выполните из корня фронтенда:

```bash
ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci
npm run tauri dev
```

По умолчанию Tauri обращается к Go API `http://127.0.0.1:8081` и MinIO `http://127.0.0.1:9000`. Для API на другом порту:

```bash
VITE_TAURI_API=http://127.0.0.1:8086 npm run tauri dev
```

Релизная сборка без установочного пакета:

```bash
npm run tauri build -- --no-bundle
```

Перед запуском Tauri скрипт `prepare:clip` загружает модель SigLIP с Hugging Face и подготавливает WASM. Поиск выполняется локально по английскому полю `description_en` текущей страницы; допустимая длина описания — от 50 до 100 символов. Веса и результаты сборки в Git не хранятся.

## Маршруты веб-приложения

- `/` — лента услуг с 3D-моделью, доступностью, влиянием и переходом к следующей услуге;
- `/grid` — фильтр, сортировка и постраничный каталог;
- `/add` — создание черновика и публикация компонента;
- `/login` — вход пользователя.

## Проверка

```bash
npm test
npm run build
```

## Структура

- `src/app` — запуск, маршрутизация и store;
- `src/pages` — лента, каталог, добавление и вход;
- `src/widgets` — общий layout и нижняя навигация;
- `src/features` — фильтры и поиск по фотографии;
- `src/entities` — модель компонента, 3D-рендеринг и состояние;
- `src/native` — точка входа каталога Tauri и CLIP-поиск;
- `src-tauri` — Rust-оболочка Tauri и разрешения loopback HTTP;
- `src/shared` — API-клиент, media fallback и стили.
