# Algo Lab

Расширяемая библиотека интерактивных алгоритмов без сборки и внешних JS-зависимостей. В проекте три реализации: DFS, BFS и бинарный поиск. Они используют один интерфейс, но разные настройки, состояния и визуализации.

## Запуск

```bash
python -m http.server 8000
```

Откройте `http://localhost:8000`. Прямые ссылки: `?algorithm=dfs`, `?algorithm=bfs`, `?algorithm=binary-search`.

## Архитектура

```text
js/
├── main.js                         Точка входа
├── core/                           Ничего не знает о конкретных алгоритмах
│   ├── visualizer-app.js           Жизненный цикл плагина и общий UI
│   ├── playback-engine.js          Воспроизведение и история шагов
│   ├── settings-panel.js           Стандартные элементы настроек
│   ├── code-renderer.js            Код и подсветка строк
│   ├── algorithm-registry.js       Регистрация и проверка контракта
│   └── format.js                   Общее форматирование
├── visualizations/                 Переиспользуемые представления
│   └── graph/
│       ├── graph-view.js
│       ├── graph-renderer.js
│       ├── graph-settings.js
│       └── traversal-panels.js
├── data/
│   └── graphs.js                   Данные графов
└── algorithms/
    ├── dfs/                        Использует общий graph-view
    ├── bfs/                        Использует общий graph-view
    └── binary-search/
        ├── index.js                Описание и контракт плагина
        ├── algorithm.js            Логика и генерация шагов
        ├── view.js                 Своя визуализация массива
        ├── panels.js               Свои панели состояния
        └── code.js                 Код и подсветка фаз
```

Ядро вызывает только методы плагина. В нём нет импорта DFS, графовых данных, массива или проверок вида `if (algorithm.id === ...)` для выбора визуализации.

## Контракт алгоритма

Обязательные методы:

```js
export const myAlgorithm = {
  id: "my-algorithm",
  number: "04",
  shortName: "MY",
  name: "Мой алгоритм",
  category: "КАТЕГОРИЯ",
  visualizationTitle: "Мой алгоритм",
  accent: "#b9f35a",
  accentSoft: "rgba(185, 243, 90, .12)",
  intro: { title: "Заголовок", subtitle: "Подзаголовок", description: "Описание" },
  complexity: { time: "O(n)", memory: "O(1)" },
  principles: [{ title: "Принцип", text: "Объяснение" }],
  legend: [],
  phases: {
    init: { kicker: "НАЧАЛО", caption: "ИНИЦИАЛИЗАЦИЯ", icon: "→" }
  },
  defaults: { value: 10 },
  settings: [/* схема настроек */],
  sources: { javascript: { file: "my.js", lines: [], map: {} } },
  createSteps(settings) { return []; },
  createView({ container, onSettingChange }) { /* ... */ },
  getStatePanels(step, settings) { return []; }
};
```

### Шаги

`createSteps(settings)` возвращает массив снимков. Общие поля:

```js
{
  phase: "init",          // Выбирает фазу и строки кода
  text: "Что происходит", // Основное объяснение
  code: "value = 10",    // Короткое состояние
  ...customState         // Любые данные для view и панелей
}
```

DFS хранит в `customState` вершины и рёбра, бинарный поиск — массив, границы и середину. Ядро не интерпретирует эти данные.

Возвращайте копии изменяемых коллекций (`[...items]`), иначе история при переходе назад будет меняться.

### Настройки

Простые настройки объявляются схемой:

```js
settings: [
  {
    key: "size",
    type: "range",
    label: "РАЗМЕР",
    min: 5,
    max: 30,
    step: 1,
    format: value => `${value} элементов`
  },
  {
    key: "mode",
    type: "select",
    label: "РЕЖИМ",
    options: [
      { value: "fast", label: "Быстро" },
      { value: "slow", label: "Медленно" }
    ]
  }
]
```

Поддерживаются:

- `select` — выпадающий список; `options` может быть функцией от всех текущих настроек;
- `cards` — список карточек;
- `range` — числовой ползунок;
- `number` — число;
- `text` — текст;
- `checkbox` — логический флаг.

Дополнительно доступны `hint`, `placeholder`, `visible(settings)` и `format(value)`. Изменение любого поля автоматически создаёт новую последовательность шагов.

### Полностью своя панель настроек

Если стандартных типов недостаточно, вместо `settings` реализуйте `createSettingsPanel`:

```js
function createSettingsPanel({ container, values, onChange }) {
  // Создайте любой DOM: canvas, редактор, drag-and-drop, свои компоненты.
  // При изменении вызывайте onChange("key", value).

  return {
    update(values) {
      // Синхронизация после изменения извне или сброса.
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
```

Значения должны быть простыми данными: объект с ними передаётся в `createSteps`, `view.render` и `getStatePanels`.

### Своя визуализация

`createView` получает пустой контейнер и возвращает renderer:

```js
function createView({ container, onSettingChange }) {
  const canvas = document.createElement("canvas");
  container.appendChild(canvas);

  return {
    render(step, { settings, playing }) {
      // SVG, Canvas, DOM, WebGL — любой способ отображения.
    },
    dispose() {
      // Освободить подписки, RAF, ресурсы и очистить container.
    }
  };
}
```

`onSettingChange(key, value)` позволяет менять настройки прямо из визуализации. Например, граф использует это для выбора стартовой вершины.

### Панели состояния

`getStatePanels(step, settings)` возвращает:

```js
[
  {
    label: "ГРАНИЦЫ",
    meta: "5 элементов",
    items: ["L = 0", "R = 4", { value: "M = 2", title: "Середина" }],
    emptyText: "Пока пусто",
    variant: "default" // "pending" и "bounds" имеют готовое оформление
  }
]
```

Можно вернуть любое количество панелей и любые короткие значения.

### Код

Для каждого языка укажите `file`, `lines` и `map`. Ключи `map` соответствуют `step.phase`, значения — номерам подсвечиваемых строк. Набор языков и их количество могут отличаться между алгоритмами.

## Подключение

1. Создайте папку в `js/algorithms/`. За основу можно взять `binary-search`, если нужна собственная визуализация.
2. Реализуйте контракт из `index.js`.
3. Добавьте импорт и один элемент массива в `js/core/algorithm-registry.js`:

```js
import { myAlgorithm } from "../algorithms/my-algorithm/index.js";
const algorithms = [dfsAlgorithm, bfsAlgorithm, binarySearchAlgorithm, myAlgorithm];
```

Реестр проверит обязательные методы, наличие кода и уникальность `id`. После этого навигация, настройки, воспроизведение, описание и панель кода появятся автоматически.
