# Практична робота №11-12

Тема: взаємодія Front-end із сервером через REST API та CRUD-операції.

## Реалізовано

- GET `/items` + рендер каталогу.
- GET `/items/:id` для форми редагування.
- POST `/items` для створення запису.
- PATCH `/items/:id` для оновлення запису.
- DELETE `/items/:id` з підтвердженням дії.
- Стан інтерфейсу: `loading`, `error`, `empty`, `success`.
- Пошук, фільтрація, сортування, пагінація.
- URL-параметри для фільтрів і сторінки.
- Клієнтська валідація форми перед відправленням.

## Структура

```text
lab-11-12/
├─ index.html
├─ pages/
│  ├─ catalog.html
│  └─ item-form.html
├─ styles/
│  └─ style.css
├─ js/
│  ├─ main.js
│  ├─ api.js
│  ├─ catalog.js
│  ├─ form.js
│  └─ ui.js
├─ db.json
└─ README.md
```

## Запуск

1. Встановити json-server:

```bash
npm install -g json-server
```

2. Запустити API у папці проєкту:

```bash
json-server --watch db.json --port 3000
```

3. Відкрити `index.html` або `pages/catalog.html` у браузері.

## Приклади маршрутів

- `GET http://localhost:3000/items`
- `GET http://localhost:3000/items/1`
- `POST http://localhost:3000/items`
- `PATCH http://localhost:3000/items/1`
- `DELETE http://localhost:3000/items/1`
