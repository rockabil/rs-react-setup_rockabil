# Decision log — Mini-shop (Task 3)

# Decision log — Mini-shop (Task 3)

## Формат записи

Каждая запись: **решение** + **обоснование**. Записывается до реализации.

## D1. Точка входа — `index.html` в корне

- **Решение:** оставить `index.html` в корне проекта как есть; `#root` в разметке, `<script type="module" src="/src/main.tsx">`.
- **Обоснование:** Vite использует HTML как entry point; `main.tsx` ищет `#root` через `querySelector('#root')`.

## D2. Пакет для роутера — `react-router` (v7)

- **Решение:** `createHashRouter` (и остальные роутерные API) импортируются из `react-router`, а не из `react-router-dom`.
- **Обоснование:** в react-router v7 `react-router-dom` — реэкспорт; официальный гайд миграции рекомендует `react-router`.

## D3. `RouterProvider` — из `react-router/dom`

- **Решение:** `RouterProvider` импортируется из `react-router/dom`.
- **Обоснование:** рекомендация v7 для корректной работы с `React.lazy` и `flushSync`.

## D4. Рендер `RouterProvider` — в `App.tsx`

- **Решение:** `<RouterProvider router={router} />` рендерится в `App.tsx`; `router.ts` только создаёт конфигурацию.
- **Обоснование:** разделение ответственности: конфигурация роутера vs рендер приложения.

## D5. Расширение файла роутера — `.tsx`

- **Решение:** файл называется `router.tsx`, не `router.ts`.
- **Обоснование:** конфигурация содержит JSX (`<CatalogPage />`); параметр `erasableSyntaxOnly` в tsconfig запрещает JSX в `.ts`-файлах.

## D6. Пути маршрутов — из `ROUTES`

- **Решение:** `path` в конфигурации берётся из `ROUTES`; строки путей не дублируются.
- **Обоснование:** единый источник истины; `ROUTES` и `buildPath` используются в ссылках.

## D7. Маршрут 404 — `path: '*'`

- **Решение:** `NotFoundPage` с `path: '*'` идёт **последним** в массиве `children`.
- **Обоснование:** `*` — жадный fallback, перехватывает всё; если поставить раньше — заблокирует следующие маршруты.

## Открытые вопросы

- **MainLayout:** применять сейчас (обернуть все маршруты в layout с `<Outlet />`) или позже (когда появится общая шапка/подвал)? Вариант A (плоский список) или B (вложенные маршруты)?
- **RouterProvider в `router.ts`:** импорт сейчас лишний (см. D4). Убрать?
- **PartPage и `id`:** как обрабатывать отсутствие параметра (redirect на 404 / заглушка)?

## D8. Footer — состав и сетка

- **Решение:** `Footer` — отдельный компонент в `src/components/Footer/Footer.tsx` со своей `footer.css`. Внутри — три колонки: разработчик (`footer__developer`, ссылка на GitHub + иконка), год (`footer__year`), логотип RS School (`footer__school`). Сетка — `grid-template-columns: 1fr auto 1fr`, `margin-top: auto` (прижат к низу при flex-колонке приложения).
- **Обоснование:** трёхколоночная сетка даёт «центрированный» год и выравнивание по краям; `margin-top: auto` — стандартный приём, чтобы футер уходил вниз страницы при коротком контенте.
- **Адаптив:** брейкпоинт `max-width: 1439px` уменьшает высоту, иконки и шрифты.

## D9. Header — каркас и стили

- **Решение:** `Header` — отдельный компонент в `src/components/Header/Header.tsx` + `Header.css`. Сейчас содержит: логотип-ссылку `GRATY.BY` на `ROUTES.CATALOG` и пустой контейнер `header__menu-wrapper`. Стили заложены заранее под будущие элементы: `header__top`, `header__search-bar`, `header__nav`, `header__burger`, `header__cart-count`.
- **Обоснование:** шапка — sticky (`position: sticky; top: 0; z-index: 1000`), чтобы навигация оставалась доступной при прокрутке; CSS написан под будущую структуру (поиск, меню, бургер, счётчик корзины), чтобы не переписывать стили при добавлении разметки.
- **Адаптив:** брейкпоинты `1439px` и `799px`; на мобильных `header__nav` — выезжающая панель (`right: -100%` → `.on { right: 0 }`), бургер — три полосы с анимацией в крестик.

## Замечания к D9 (открытые вопросы)

- Пустой `header__menu-wrapper` — наполнение (меню, поиск, корзина, бургер) отложено отдельным решением.
- Ссылки навигации в шапке ещё не добавлены.

## D10. Навигация (NavBar) — источник списка и рендер

- **Решение:** пункты меню описаны отдельным массивом `NAV_ITEMS` в `routes.ts`:
  `{ path: ROUTES.CATALOG | CART | CONTACTS, label: '...' }`, `as const`.
  В `Header` рендерятся через `.map()` в разметку `<nav><ul><li><Link>`.
  Для ссылок используется `Link` из `react-router` (без активного состояния).
- **Обоснование:** `ROUTES.PART` (`/part/:id`) и `ROUTES.NOT_FOUND` (`*`) — не пункты меню,
  поэтому фильтровать `Object.entries(ROUTES)` хрупко (новый маршрут-деталь молча попадёт в меню).
  Отдельный массив `NAV_ITEMS` — единый источник правды; переиспользуется в мобильном оверлее
  (`header__nav.on`) и, при необходимости, в футере.
- **`Link` vs `NavLink`:** пока `Link` — подсветка активного пункта не требуется;
  CSS уже даёт hover-подчёркивание (`.header a::after`). `NavLink` добавим отдельным решением,
  если понадобится активное состояние.
- **Ключ в списке:** `key={path}` — пути уникальны.
- **Семантика:** `<nav aria-label="Основная навигация">` для скринридеров.

## Замечания по реализации D10 (исправить до коммита)

- **`Header.tsx`:** класс `header__nav=item` — опечатка (`=` вместо `-`), должно быть
  `header__nav-item`. Иначе CSS-правило `.header__nav-item` не применится.
- **`Header.tsx

## D12. Router — вложенные маршруты с MainLayout (обновлено)

- **Решение:** `router.tsx` — родительский маршрут `element: <MainLayout />` без `path`,
  дети — `CATALOG`, `PART`, `CART`, `CONTACTS`; `NOT_FOUND` (`*`) вынесен на **верхний уровень**,
  вне layout.
- **Обоснование:** layout-маршрут без `path` оборачивает все дочерние; `NotFoundPage` **осознанно**
  вне layout — 404 не должен показываться внутри общего каркаса (шапки/подвала). `path: '*'` — последним.
- **Импорты:** `createHashRouter` из `react-router`, `Outlet` — из `react-router` (согласно D2).

## D17. useBurgerMenu — хук бургер-меню (обновлено)

- **Решение:** хук возвращает `{ isOpen, toggle, close, burgerRef, menuRef }`.
  При открытии: `document.body.classList.toggle('no-scroll', isOpen)`, `inert` на `OUTSIDE_MENU`
  (`main, footer, .header__logo-wrapper, .header__search-bar`), фокус на первый `<a>` меню;
  при закрытии — фокус возвращается на бургер. Закрытие: Escape, клик по пункту меню
  (`onClick={close}`), **смена `pathname` — через `useLocation` внутри хука** (см. D19),
  переход на десктоп (`matchMedia`).
- **Обоснование:** `inert` на фоне — корректная блокировка интерактива; `no-scroll` — блокировка
  прокрутки; `matchMedia(DESKTOP_QUERY)` — авто-закрытие при ресайзе.
- **Импорт:** `DESKTOP_BREAKPOINT` из `../constants`.

## D18. Header — навигация, корзина, поиск, бургер (обновлено)

- **Решение:** `Header` содержит: логотип-ссылку `GRATY.BY` (`ROUTES.CATALOG`), ссылку на корзину
  с бейджем (`useSelector` → `calculateTotalQuantity(state.cart.items)`), `SearchBar` (заглушка
  `onSearch`), `NavLink`-меню из `NAV_ITEMS` с классом `active`, бургер (`useBurgerMenu`).
- **Обоснование:** `NavLink` — активный пункт получает класс `active`; счётчик корзины — через
  `useSelector` (Redux, D11), без локального состояния.
- **Импорты:** `Link`, `NavLink` — из `react-router` (D2); `useSelector`, `RootState` — из
  `react-redux` / `../../store`. **`useLocation`, `useRef`, `useEffect` из `Header` удалены**
  (см. D19, D21).

## D19. Закрытие бургер-меню при смене маршрута — в хуке (вариант 2)

- **Решение:** подписка на `useLocation` и эффект `useEffect(() => setIsOpen(false), [pathname])`
  перенесены в `useBurgerMenu`. Из `Header` удалены `useLocation`, `useRef(close)` и
  `useEffect` — компонент больше не знает про `pathname`.
- **Обоснование:** логика «меню закрывается при навигации» — часть поведения бургер-меню,
  а не компонента; хук инкапсулирует всё поведение. Снимает необходимость стабилизировать
  `close` через `useCallback` и убирает `useRef`-обход в `Header`.
- **Компромисс:** хук теперь зависит от `react-router` (`useLocation`) — приемлемо, т.к.
  используется только в этом проекте. `setIsOpen(false)` вызывается при каждом изменении
  `pathname` (при монтировании — один раз, безвредно).
- **Следствие:** `useEffect` про `document.body.style.overflow` в `Header` удалён (см. D21).

## D20. Бургер вынесен из `.header__logo-wrapper` (fix `inert`)

- **Решение:** кнопка `.header__burger` перемещена из `.header__logo-wrapper` на уровень
  `.header__top` (стала соседом `.header__logo-wrapper`, `.header__search-bar`, `.header__nav`).
- **Обоснование:** `.header__logo-wrapper` входит в `OUTSIDE_MENU` и получает `inert` при
  открытом меню; бургер внутри него становился некликабельным — меню нельзя было закрыть
  повторным нажатием. После переноса бургер остаётся интерактивным.
- **Замечание:** логотип и ссылка на корзину (внутри `.header__logo-wrapper`) по-прежнему
  получают `inert` при открытом меню — это ожидаемо для полноэкранного оверлея.
  CSS-раскладка `.header__top` могла измениться (бургер стал отдельным flex-элементом) —
  требует визуальной проверки.

## D21. Убрана дублирующая блокировка скролла

- **Решение:** в `Header` удалён `useEffect`, ставивший `document.body.style.overflow = 'hidden'`
  по `isOpen`. Остаётся только класс `no-scroll` из `useBurgerMenu`.
- **Обоснование:** два механизма для одного (inline-стиль + класс) давали потенциальный
  рассинхрон при закрытии. Класс `no-scroll` — единый источник.

## D22. Обработчик поиска — заглушка (открытый вопрос)

- **Решение:** `Header` передаёт `SearchBar` `onSearch={() => {}}`.
- **Обоснование:** функциональность поиска ещё не подключена; компонент `SearchBar` готов
  (`FormData`, `role="search"`, `aria-label`). Подключение — отдельным решением.

## Известные замечания (отложено)

- **`NavLink onClick={close}`** в `Header` теперь дублирует закрытие по смене `pathname` (D19).
  Не вредит (закрывает мгновенно, до срабатывания эффекта), можно оставить или убрать — на усмотрение.
- **`SearchBar onSearch`** — заглушка (D22).
- **`.header__top` CSS** — после переноса бургера (D20) стоит визуально проверить раскладку
  на десктопе и мобильном.
- **`useBurgerMenu.tsx`** — расширение `.tsx`, хотя JSX в файле нет; можно `.ts` (косметика).

## D23. Закрытие бургер-меню при смене маршрута — derived state (вариант A)

- **Решение:** `useEffect` с `setIsOpen(false)` по `[pathname]` удалён.
  Состояние хука — `openForPath: string | null` (путь, на котором меню открыли);
  `isOpen = openForPath === pathname` — вычисляется во время рендера.
  `toggle` переключает `openForPath` между `null` и текущим `pathname`
  (через functional updater `(p) => (p === pathname ? null : pathname)`);
  `close` ставит `null`. Обработчики Escape и `matchMedia` вызывают
  `setOpenForPath(null)` напрямую (не `close()`), чтобы эффект с `[]`
  не зависел от нестабильной ссылки `close`.
- **Обоснование:** `react-hooks/set-state-in-effect` — антипаттерн (каскадный рендер,
  мелькание оверлея при навигации). Derived state — идиоматичный способ выразить
  «меню открыто на этом маршруте»: при смене `pathname` `isOpen` становится `false`
  без эффекта. Заодно ушло предупреждение `exhaustive-effect-dependencies`
  (лишняя зависимость `pathname`).
- **Интерфейс хука не изменился:** `{ isOpen, toggle, close, burgerRef, menuRef }` —
  `Header.tsx` правок не требует.
- **Компромисс:** хук по-прежнему зависит от `react-router` (`useLocation`) — принято
  ранее (D19); используется только в этом проекте.

## D24. Страницы-заглушки — убраны лишние фрагменты (`jsx-no-useless-fragment`)

- **Решение:** на страницах-заглушках `<>...</>` вокруг единственного элемента убраны;
  компонент возвращает сам элемент. Например, `CartPage`:
  было `return (<><p>Cart</p></>);` → стало `return <p>Cart</p>;`.
  Аналогично для `CatalogPage`, `PartPage`, `ContactsPage`, `NotFoundPage`.
- **Обоснование:** правило `react/jsx-no-useless-fragment` — фрагмент вокруг одного
  ребёнка не нужен (лишний узел в React-дереве, шум в коде). Ранее эти предупреждения
  уже всплывали (см. лог pre-commit), теперь закрыты.

## D26. Модель корзины и слайс (cartSlice)

- **Решение:** состояние корзины — `CartState = { items: CartItem[] }`, где
  `CartItem = { product: Product; quantity: number }` (`types/cart.types.ts`).
  Слайс `cartSlice` с тремя редьюсерами:
  - `addItem(product)` — если товар уже в корзине, увеличивает `quantity` на 1;
    иначе добавляет с `quantity: 1`; перед изменением проверяет `validateQuantity`
    по `product.stock` (при превышении — no-op);
  - `removeItem(id)` — фильтрует `items` по `product.id`;
  - `updateQuantity({ id, quantity })` — обновляет `quantity`, если
    `validateQuantity(quantity, stock)` истинно (иначе no-op).
- **Обоснование:** Redux Toolkit (`createSlice`) — согласно D11; проверка `stock`
  централизована через `validateQuantity` из `cart-utils`, чтобы UI и слайс
  не расходились в правилах. `product.id` — ключ позиции (один товар — одна строка,
  количество накапливается).
- **Следствие:** уменьшение до 0 не удаляет автоматически — `removeItem` вызывается
  из UI отдельно (см. D29, `handleDecrement`).

## D27. Утилиты корзины и расчёт доставки (cart-utils)

- **Решение:** чистые функции:
  - `calculateTotalPrice(item)` — `price * quantity` (в копейках);
  - `getIncreasedQuantity` / `getDecreasedQuantity` — ±1;
  - `calculateTotalQuantity(items)` — сумма `quantity` (для бейджа в шапке);
  - `validateQuantity(q, stock)` — целое, `> 0`, `<= stock`;
  - `canIncreaseQuantity(item)` — можно ли ещё +1 (по `stock`);
  - `formatPrice(cents)` — `(cents / 100).toFixed(2) + ' BYN'`;
  - `calculateCartSubtotal(items)` — сумма `calculateTotalPrice`;
  - `calculateDeliveryCosts(items, subtotal)` — `0`, если корзина пуста или
    `subtotal >= FREE_DELIVERY_FROM`, иначе `DELIVERY_COST`;
  - `calculateOrderTotal(items): OrderTotal` — `{ subtotal, delivery, total }`,
    где `total = subtotal + delivery`.
- **Обоснование:** цены хранятся **в копейках** (целые), `formatPrice` делит на 100 —
  избегаем ошибок плавающей точки в накоплении сумм. Доставка — отдельная функция,
  чтобы правило «бесплатно от N» жило в одном месте.
- **Константы:** `FREE_DELIVERY_FROM`, `DELIVERY_COST`, `CART_STORAGE_KEY` добавлены
  в `constants.ts`.

## D28. CartItemRow — строка позиции корзины

- **Решение:** `CartItemRow` (`CartItemRow.tsx` + `CartItemRow.css`) — презентационный
  компонент без Redux: получает `item` и колбэки `onIncrement` / `onDecrement` / `onRemove`
  (`CartItemRowProps`). Разметка: изображение (`images[0] ?? ''`), название, цена,
  блок количества (`-` / значение / `+`), сумма позиции, кнопка «Удалить».
  `+` блокируется через `disabled={!canIncreaseQuantity(item)}`.
- **Обоснование:** разделение «глупый UI-компонент» vs «контейнер `Cart`» — логика
  dispatch'ей остаётся в `Cart`, строка переиспользуема и проста в тестировании.
  Блокировка `+` — визуальная обратная связь по `stock`.

## D29. Cart — страница корзины

- **Решение:** `Cart` (`Cart.tsx` + `Cart.css`) — контейнер: `useSelector(state.cart.items)`,
  `useDispatch`, `useNavigate`. Действия:
  - `handleIncrement` → `updateQuantity({ id, quantity: getIncreasedQuantity(item) })`;
  - `handleDecrement` → если `quantity - 1 > 0` — `updateQuantity`, иначе `removeItem`;
  - `handleRemove` → `removeItem`;
  - `handleContinueShopping` → `navigate(ROUTES.CATALOG)`.
    При пустой корзине — заголовок «Корзина пуста», список/промо/кнопка «Оформить заказ»
    скрыты; «Итого» показывается всегда (`calculateOrderTotal`).
    Заголовок при непустой корзине — «Сумма корзины: <subtotal>».
- **Обоснование:** `updateQuantity` с `quantity = 0` недопустим (`validateQuantity`),
  поэтому уменьшение до нуля трактуется как удаление — явно, в `handleDecrement`.
  Доставка и итог считаются из `calculateOrderTotal` (единый расчёт).
- **Адаптив:** `Cart.css` — брейкпоинт `max-width: 799px` (согласовано с `Header.css` / D14).

## D30. Персистентность корзины — подключена (обновлено)

- **Решение:** `cart-storage.ts` (`loadCart` / `saveCart`, ключ `CART_STORAGE_KEY`)
  подключён в `store.ts`:
  - **Загрузка:** `configureStore({ reducer: { cart: cartReducer }, preloadedState:
{ cart: { items: loadCart() } } })` — корзина восстанавливается из `localStorage`
    при создании store.
  - **Сохранение:** `store.subscribe(...)` — при каждом действии сравнивает ссылку
    `store.getState().cart.items` с `savedItems` (переменная модуля). Если ссылка не
    изменилась — выходит (действие не касалось корзины); если изменилась — обновляет
    `savedItems` и вызывает `saveCart(items)`.
- **Обоснование:** Redux Toolkit использует Immer — `state.cart.items` получает новую
  ссылку только при фактическом изменении массива (add/remove/update), поэтому проверка
  `items === savedItems` отсекает лишние записи в `localStorage` (действия других
  слайсов не триггерят сохранение). `preloadedState` — штатный способ гидратации store.
- **Устойчивость:** `loadCart` обёрнут в `try/catch` и проверяет `Array.isArray`
  (битый JSON / не-массив → `[]`); `saveCart` — `try/catch` (например, quota exceeded
  молча игнорируется).
- **Следствие:** `cart-storage.ts` больше не «мёртвый код»; корзина переживает
  перезагрузку страницы.

## D34. catalog-utils — фильтрация и сортировка

- **Решение:** `catalog-utils.ts` — чистые функции:
  - `FilterParams = { query: string; category: Category | 'all'; minPrice: string; maxPrice: string }`;
  - `SortOrder = 'default' | 'asc' | 'desc'`;
  - `filterProducts(products, filters)` — фильтр по подстроке в `name` (case-insensitive, `query.trim()`),
    по категории (`'all'` — без фильтра), по цене (`minPrice`/`maxPrice` — строки в **BYN**,
    внутри умножаются на 100 → копейки, сравниваются с `product.price`);
  - `sortProducts(products, order)` — `default` возвращает копию без сортировки,
    `asc`/`desc` сортируют по `price` (не мутируют исходный массив — `[...products].sort`).
- **Обоснование:** фильтр/сортировка вынесены из компонента — чистые функции легко тестировать
  (см. D38) и переиспользовать. Цены в `Product` — **в копейках** (согласно D27), а пользователь
  вводит в BYN — умножение на 100 внутри фильтра приводит к одной единице измерения.
  `minPrice`/`maxPrice` — строки, т.к. приходят из `<input>` (пустая строка = «не задано»);
  `Number(...)` + `trim() !== ''` различает «пусто» и «0».
- **Крайний случай:** нечисловой ввод в `minPrice`/`maxPrice` даст `NaN` → сравнение
  `price >= NaN` всегда `false` → товары отфильтруются в 0. На практике `type="number"`
  ограничивает ввод, но это стоит держать в голове.

## D35. CatalogFilters — UI фильтров

- **Решение:** `CatalogFilters` (`catalogFilters.tsx` + `catalogFilters.css`) — презентационный
  компонент без Redux/локального состояния: получает `filters`, `sortOrder` и колбэки
  `onFilterChange` / `onSortChange` / `onReset`. Поля: текстовый поиск (`query`), селект
  категории (`all` + `CATEGORIES`), группа «цена от — до» (`minPrice`/`maxPrice`, `type="number"`),
  селект сортировки (`default`/`asc`/`desc`), кнопка «Сбросить».
- **Обоснование:** «глупый» UI — состояние и обработка в `ProductList` (D37); компонент
  переиспользуем и не связан с источником данных. `onFilterChange({ ...filters, field: value })` —
  каждый контрол обновляет только своё поле, не теряя остальные.
- **Адаптив:** `max-width: 799px` — колонка, поля на всю ширину (согласовано с D14 / `Header.css`).

## D36. ProductCard — карточка товара

- **Решение:** `ProductCard` (`ProductCard.tsx` + `ProductCard.css`) — карточка товара:
  изображение (`images[0]`, иначе плейсхолдер «Нет фото»), название, строки
  «Артикул / Производитель / Оригинальный номер / Категория / Количество» (`productDetails`),
  цена (`formatPrice`, «Цена с НДС»), кнопка «В корзину».
  Кнопка: `dispatch(addItem(product))`; текст и `disabled` зависят от состояния корзины:
  `stock === 0` → «Нет в наличии» (disabled); `quantityInCart >= stock` → «В корзине N шт.» (disabled);
  `quantityInCart > 0` → «В корзине N шт.» (активна); иначе — «В корзину».
- **Обоснование:** карточка — «умный» компонент (знает про Redux, т.к. кнопка меняет корзину).
  Блокировка `+` в корзине (D28) и в карточке (здесь) опирается на один и тот же `stock` —
  поведение согласовано. `images?.[0] || ''` — защита от пустого массива.
- **Адаптив:** `max-width: 799px`, `530px`, `385px` — перестройка от строки к колонке
  (на узких экранах карточка становится вертикальной).

## D37. ProductList — страница каталога

- **Решение:** `ProductList` (`ProductList.tsx` + `ProductList.css`) — контейнер:
  - данные — статический импорт `parts.json` (`products as Product[]`);
  - локальное состояние: `filters` (`FilterParams`), `sortOrder`, `currentPage`;
  - `processedProducts = useMemo(() => sortProducts(filterProducts(products, filters), sortOrder), [filters, sortOrder])`;
  - пагинация: `ITEMS_PER_PAGE = 10`, `totalPages = Math.ceil(processed.length / 10)`,
    `currentProducts = processed.slice(start, start + 10)`;
  - смена фильтра/сортировки сбрасывает `currentPage` на 1 (`handleFilterChange` / `handleSortChange`);
  - смена страницы — `window.scrollTo({ top: 0, behavior: 'smooth' })`;
  - «Сбросить» — `filters = initialFilters`, `sortOrder = 'default'`, `currentPage = 1`;
  - пустой результат — блок «По вашему запросу ничего не найдено» + кнопка «Сбросить фильтры»
    (вместо `Pagination`).
- **Обоснование:** `useMemo` — фильтрация/сортировка не пересчитываются без нужды;
  сброс страницы на 1 при смене фильтра — чтобы не остаться на «странице 3 из 1» после
  сужения выборки. `Pagination` — отдельный переиспользуемый компонент
  (`components/pagination/Pagination`), принимает `currentPage`/`totalPages`/`onPageChange`.

## Известные замечания (issues)

- **`catalogFilters.tsx` / `catalogFilters.css`:** имя файла — `camelCase` (`catalogFilters`),
  тогда как остальные компоненты — `PascalCase` (`Header.tsx`, `Cart.tsx`, `ProductCard.tsx`).
  Стоит привести к единой конвенции (`CatalogFilters.tsx` / `CatalogFilters.css`) — либо
  зафиксировать, что это осознанное исключение.
- **`sortProducts` не покрыт тестами** — `default` (копия без сортировки), `asc`, `desc`.
- **`ProductCard.tsx`:** `productDetails` — `value: product.stock` (число) в массиве с
  преимущественно строками; React отрисует, но типизация `{ label: string; value: string }`
  предпочтительнее (`String(product.stock)`).
- **`ProductCard.tsx`:** `let buttonText = 'В корзину';` с каскадом `if/else` — можно
  упростить до тернарного выражения или вынести в функцию `getButtonState(product, quantityInCart)`.
- **`ProductList.tsx`:** `window.scrollTo` вызывается прямо в обработчике — ок для SPA, но
  это «побочный эффект» вне React-модели; при желании — `useEffect` на `currentPage` или
  оставить как есть (проще).
- **`ProductList.tsx`:** `processedProducts.length === 0` — `totalPages = 0`, `Pagination`
  не рендерится (условный рендер), — корректно.
