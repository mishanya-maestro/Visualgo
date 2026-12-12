import { createSteps, DEFAULT_VALUES } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const sparseTableAlgorithm = {
  id: "sparse-table",
  number: "13",
  shortName: "SPARSE",
  name: "Разреженная таблица",
  category: "СТРУКТУРЫ ДАННЫХ",
  visualizationTitle: "Sparse table · минимум на отрезке за O(1)",
  legend: [],
  accent: "#ff7a7a",
  accentSoft: "rgba(255, 122, 122, 0.12)",
  intro: {
    title: "Степени двойки.",
    subtitle: "Ответ за O(1).",
    description: "Посмотрите, как таблица минимумов на отрезках длины 1, 2, 4, 8 строится из половинок, а любой запрос покрывается двумя перекрывающимися блоками."
  },
  defaults: { mode: "build", values: DEFAULT_VALUES, left: 2, right: 10 },
  settings: [
    {
      key: "mode", type: "cards", label: "РЕЖИМ",
      options: [
        { value: "build", label: "Построение", description: "build · O(n log n)", icon: "st-build-icon" },
        { value: "query", label: "Минимум на отрезке", description: "query · O(1)", icon: "st-query-icon" }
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
    }
  ],
  complexity: { time: "O(1) запрос", memory: "O(n log n)" },
  principles: [
    { title: "Отрезки длины 2^k", text: "st[k][i] — минимум на отрезке, который начинается в i и имеет длину 2^k. Каждый такой отрезок — две половинки длины 2^(k−1)." },
    { title: "Два блока на запрос", text: "Для отрезка длины len берём k = ⌊log₂ len⌋. Блок от l и блок, заканчивающийся в r, вместе покрывают весь отрезок." },
    { title: "Перекрытие не мешает", text: "Минимум не меняется, если элемент учтён дважды. Поэтому трюк работает для min, max, НОД, но не для суммы. И таблица статична — изменений она не поддерживает." }
  ],
  phases: {
    "build-init": { kicker: "НАЧИНАЕМ", caption: "СТРОКА k = 0 — САМ МАССИВ", icon: "→" },
    "build-cell": { kicker: "ЗАПОЛНЯЕМ ЯЧЕЙКУ", caption: "MIN ИЗ ДВУХ ПОЛОВИНОК", icon: "↓" },
    "build-done": { kicker: "ТАБЛИЦА ГОТОВА", caption: "O(n log n)", icon: "✓" },
    "query-init": { kicker: "НАЧИНАЕМ ЗАПРОС", caption: "ОТРЕЗОК [l..r]", icon: "→" },
    "query-log": { kicker: "ВЫБИРАЕМ k", caption: "НАИБОЛЬШАЯ СТЕПЕНЬ ДВОЙКИ", icon: "log" },
    "query-blocks": { kicker: "ДВА БЛОКА", caption: "ПОКРЫВАЕМ ОТРЕЗОК", icon: "⇄" },
    "query-done": { kicker: "МИНИМУМ НАЙДЕН", caption: "O(1)", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
