# Visualgo

Библиотека интерактивных алгоритмов без сборки и внешних JavaScript-зависимостей. В проекте есть DFS, BFS, бинарный поиск, решето Эратосфена, дерево отрезков, дерево Фенвика, два указателя, алгоритм Евклида, алгоритм Дейкстры, heavy-light декомпозиция, бор, DSU и разреженная таблица: у них разные данные и визуализации, но одинаковый контракт и устройство папок.

## Запуск

Из корня проекта выполните:

```bash
python -m http.server 8000
```

Откройте `http://localhost:8000` — на главной откроется каталог алгоритмов. Прямые ссылки на визуализатор: `?algorithm=dfs`, `?algorithm=bfs`, `?algorithm=binary-search`, `?algorithm=sieve`, `?algorithm=segment-tree`, `?algorithm=fenwick`, `?algorithm=two-pointers`, `?algorithm=euclid`, `?algorithm=dijkstra`, `?algorithm=hld`, `?algorithm=trie`, `?algorithm=dsu`, `?algorithm=sparse-table`. Роадмап — порядок изучения по этапам — открывается по ссылке `?page=roadmap`.

## Добавление алгоритма

**[Откройте пошаговую инструкцию в js/algorithms/README.md](js/algorithms/README.md).**

Скопируйте `js/algorithms/_template`, измените шесть файлов новой папки и добавьте модуль в `js/algorithms/index.js`. Все действия происходят внутри `js/algorithms`: ядро, HTML и общие стили менять не нужно.

## Архитектура

```text
js/
├── main.js
├── core/
│   ├── visualizer-app.js       Общий интерфейс и жизненный цикл
│   ├── playback-engine.js      Шаги, воспроизведение и перемотка
│   ├── settings-panel.js       Стандартные элементы настроек
│   ├── code-renderer.js        Код и подсветка строк
│   ├── algorithm-registry.js   Проверка контракта модулей
│   └── format.js
├── visualizations/             Переиспользуемые представления
├── data/                       Переиспользуемые данные
└── algorithms/
    ├── index.js                Каталог подключённых алгоритмов
    ├── README.md               Инструкция по добавлению
    ├── _template/              Готовый шаблон нового модуля
    ├── dfs/
    ├── bfs/
    └── binary-search/
        ├── index.js            Описание, настройки и контракт
        ├── algorithm.js        Вычисления и шаги
        ├── view.js             Визуализация
        ├── panels.js           Панели состояния
        ├── code.js             Код и соответствие строк фазам
        └── styles.css          Локальные стили алгоритма
```

DFS, BFS и `_template` содержат те же шесть файлов, что и `binary-search`. Ядро не импортирует конкретные алгоритмы и не выбирает поведение по их `id`: оно работает только с общим контрактом.
