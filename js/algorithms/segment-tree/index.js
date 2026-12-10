import { createSteps, DEFAULT_VALUES } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const segmentTreeAlgorithm = {
  id: "segment-tree",
  number: "05",
  shortName: "SEGTREE",
  name: "Дерево отрезков",
  category: "СТРУКТУРЫ ДАННЫХ",
  visualizationTitle: "Дерево отрезков · максимум",
  legend: [],
  accent: "#c59bff",
  accentSoft: "rgba(197, 155, 255, 0.12)",
  intro: {
    title: "Дели отрезки.",
    subtitle: "Отвечай за log n.",
    description: "Посмотрите, как дерево отрезков строится снизу вверх, находит максимум на подотрезке и обновляет элемент, затрагивая лишь один путь от листа до корня."
  },
  defaults: { mode: "build", values: DEFAULT_VALUES, left: 2, right: 6, position: 3, newValue: 10 },
  settings: [
    {
      key: "mode", type: "cards", label: "РЕЖИМ",
      options: [
        { value: "build", label: "Создание", description: "build · O(n)", icon: "segtree-build-icon" },
        { value: "query", label: "Максимум на отрезке", description: "query · O(log n)", icon: "segtree-query-icon" },
        { value: "update", label: "Обновление", description: "update · O(log n)", icon: "segtree-update-icon" }
      ]
    },
    {
      key: "values", type: "text", label: "МАССИВ",
      placeholder: DEFAULT_VALUES,
      hint: "От 2 до 16 целых чисел через запятую или пробел"
    },
    {
      key: "left", type: "number", label: "ЛЕВАЯ ГРАНИЦА L", min: 0, max: 15, step: 1,
      visible: settings => settings.mode === "query"
    },
    {
      key: "right", type: "number", label: "ПРАВАЯ ГРАНИЦА R", min: 0, max: 15, step: 1,
      hint: "Индексы с нуля, обе границы включительно",
      visible: settings => settings.mode === "query"
    },
    {
      key: "position", type: "number", label: "ИНДЕКС ЭЛЕМЕНТА", min: 0, max: 15, step: 1,
      hint: "Индексы с нуля",
      visible: settings => settings.mode === "update"
    },
    {
      key: "newValue", type: "number", label: "НОВОЕ ЗНАЧЕНИЕ", step: 1,
      visible: settings => settings.mode === "update"
    }
  ],
  complexity: { time: "O(log n)", memory: "O(n)" },
  principles: [
    { title: "Каждый узел — отрезок", text: "Корень отвечает за весь массив, его сыновья — за левую и правую половины, и так до отдельных элементов в листьях." },
    { title: "Ответ из готовых кусков", text: "Запрос раскладывается на O(log n) узлов, целиком лежащих внутри отрезка. Их максимумы уже посчитаны." },
    { title: "Обновление — один путь", text: "Изменённый элемент входит только в отрезки своих предков, поэтому пересчитываем лишь узлы на пути от листа к корню." }
  ],
  phases: {
    "build-init": { kicker: "НАЧИНАЕМ ПОСТРОЕНИЕ", caption: "ЗАПУСКАЕМ BUILD ОТ КОРНЯ", icon: "→" },
    "build-split": { kicker: "ДЕЛИМ ОТРЕЗОК", caption: "СПУСКАЕМСЯ К СЫНОВЬЯМ", icon: "÷" },
    "build-leaf": { kicker: "ЗАПОЛНЯЕМ ЛИСТ", caption: "КОПИРУЕМ ЭЛЕМЕНТ МАССИВА", icon: "↓" },
    "build-merge": { kicker: "ОБЪЕДИНЯЕМ СЫНОВЕЙ", caption: "БЕРЁМ МАКСИМУМ", icon: "↑" },
    "build-done": { kicker: "ДЕРЕВО ПОСТРОЕНО", caption: "КОРЕНЬ ХРАНИТ МАКСИМУМ", icon: "✓" },
    "query-init": { kicker: "НАЧИНАЕМ ЗАПРОС", caption: "ЗАПУСКАЕМ QUERY ОТ КОРНЯ", icon: "→" },
    "query-outside": { kicker: "НЕ ПЕРЕСЕКАЕТСЯ", caption: "ВОЗВРАЩАЕМ −∞", icon: "∅" },
    "query-inside": { kicker: "ЦЕЛИКОМ ВНУТРИ", caption: "БЕРЁМ ГОТОВЫЙ МАКСИМУМ", icon: "✓" },
    "query-split": { kicker: "ЧАСТИЧНОЕ ПЕРЕСЕЧЕНИЕ", caption: "СПРАШИВАЕМ СЫНОВЕЙ", icon: "÷" },
    "query-combine": { kicker: "СОБИРАЕМ ОТВЕТ", caption: "MAX ИЗ ОТВЕТОВ СЫНОВЕЙ", icon: "↑" },
    "query-done": { kicker: "МАКСИМУМ НАЙДЕН", caption: "ВОЗВРАЩАЕМ ОТВЕТ", icon: "✓" },
    "update-init": { kicker: "НАЧИНАЕМ ОБНОВЛЕНИЕ", caption: "ЗАПУСКАЕМ UPDATE ОТ КОРНЯ", icon: "→" },
    "update-descend": { kicker: "ИЩЕМ ЛИСТ", caption: "ВЫБИРАЕМ ПОЛОВИНУ", icon: "↓" },
    "update-leaf": { kicker: "МЕНЯЕМ ЛИСТ", caption: "ЗАПИСЫВАЕМ ЗНАЧЕНИЕ", icon: "✎" },
    "update-merge": { kicker: "ПЕРЕСЧИТЫВАЕМ ПРЕДКА", caption: "ОБНОВЛЯЕМ МАКСИМУМ", icon: "↑" },
    "update-done": { kicker: "ОБНОВЛЕНИЕ ЗАВЕРШЕНО", caption: "ДЕРЕВО АКТУАЛЬНО", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
