# Cofferia — два варианта лендинга

Статические страницы без сборки. Откройте `variant-a/index.html` или `variant-b/index.html` в браузере.

- **Вариант A «Тёплое утро»** — светлый редакционный: Literata + Manrope, сливочный фон, карамель и шалфей. Меню открывается на десертах, на экранах до 1280 px вместо вкладок — выпадающий список категорий, по умолчанию «С молоком».
- **Вариант B «Городской ритуал»** — тёмный: Unbounded + Manrope, янтарные акценты, плитки форматов и три акцентных напитка. Меню открывается на «Чёрном кофе».

## Что есть на страницах

- 50 позиций в 9 категориях с ценами по исходным фото; переключаемые вкладки с клавиатурной навигацией.
- Два адреса, телефоны (`tel:`), график работы и ссылки на маршрут в Яндекс Картах.
- Одна интерактивная карта в конце страницы с двумя пронумерованными метками (Яндекс Карты, JS API 2.1). При клике на метку открывается баллун с адресом, графиком, телефоном и ссылкой на маршрут. Если API недоступен, показывается заглушка, а адреса остаются в карточках.
- Мобильное меню, адаптив от 320 px, видимый фокус, `prefers-reduced-motion`.
- Главное действие — «Смотреть меню» / «Выбрать напиток» — ведёт к блоку меню.

## Структура

```
variant-a/          index.html, styles.css, app.js, favicon.svg
variant-b/          index.html, styles.css, app.js, favicon.svg
assets/images/      фотографии для обоих вариантов
```

## Что заменить перед публикацией

- **Фотографии.** Использованы стоковые снимки с Pexels (лицензия Pexels позволяет бесплатное использование). Это не фото Cofferia: перед запуском их лучше заменить на реальные снимки кофейни, напитков и десертов. Ссылки на исходники:
  - A hero — https://www.pexels.com/photo/delicious-cappuccino-and-cake-on-cafe-table-36620947/
  - A раф — https://www.pexels.com/photo/coffee-in-cup-on-saucer-on-table-25409654/
  - A бамбл — https://www.pexels.com/photo/fruit-slice-in-glass-of-beverage-24771824/
  - A сырники — https://www.pexels.com/photo/tasty-cottage-cheese-pancakes-with-strawberries-and-sour-cream-sauce-1321882/
  - A наполеон — https://www.pexels.com/photo/piece-of-napoleon-cake-served-on-plate-in-sunny-kitchen-7451888/
  - A атмосфера — https://www.pexels.com/photo/a-coffee-and-cake-on-the-table-11504189/
  - B hero — https://www.pexels.com/photo/milk-being-poured-into-iced-coffee-in-tall-glass-on-dark-background-10540638/
  - B раф — https://www.pexels.com/photo/coffee-cup-on-saucer-16628469/
  - B бамбл — https://www.pexels.com/photo/cocktail-with-fruit-slice-27126845/
  - B фраппе — https://www.pexels.com/photo/white-and-brown-caramel-frappe-on-clear-drinking-glass-214333/
  - B чизкейк — https://www.pexels.com/photo/a-mixed-berries-cheesecake-sliced-on-the-plate-4051730/
- **Координаты меток** найдены через OpenStreetMap по номерам домов: `47.231044, 39.724983` и `47.237966, 39.696507`. Если вход в кофейню находится в другом месте, поправьте `BRANCHES` в `app.js` соответствующего варианта.
- **Фото на карточках** — иллюстративные: например, на карточке «Раф» может быть похожий молочный кофе, а не буквально раф из Cofferia.

## Зависимости

Шрифты Google Fonts и Яндекс Карты (JS API 2.1, `https://api-maps.yandex.ru/2.1/?lang=ru_RU`) подключаются по сети. Сейчас карта работает без API-ключа; если Яндекс начнёт требовать ключ, добавьте его в URL скрипта в `index.html` (`&apikey=ВАШ_КЛЮЧ`). Для карты и фирменных шрифтов нужен интернет; без него сайт остаётся рабочим, но использует системные шрифты и заглушку карты.
