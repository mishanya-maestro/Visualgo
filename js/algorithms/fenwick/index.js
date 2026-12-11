import { createSteps, DEFAULT_VALUES } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const fenwickAlgorithm = {
  id: "fenwick",
  number: "06",
  shortName: "FENWICK",
  name: "Дерево Фенвика",
  category: "СТРУКТУРЫ ДАННЫХ",
  visualizationTitle: "Дерево Фенвика · суммы",
  legend: [],
  accent: "#6fe3a1",
  accentSoft: "rgba(111, 227, 161, 0.12)",
  intro: {
    title: "Один бит.",
    subtitle: "Вся структура.",
    description: "Посмотрите, как операция i & -i задаёт, за какой отрезок отвечает каждая ячейка, и как префиксная сумма и обновление проходят всего по O(log n) ячейкам."
  },
  defaults: { mode: "build", values: DEFAULT_VALUES, left: 3, right: 8, position: 3, delta: 5 },
  settings: [
    {
      key: "mode", type: "cards", label: "РЕЖИМ",
      options: [
        { value: "build", label: "Создание", description: "build · O(n)", icon: "fenwick-build-icon" },
        { value: "query", label: "Сумма на отрезке", description: "sum · O(log n)", icon: "fenwick-query-icon" },
        { value: "update", label: "Обновление", description: "add · O(log n)", icon: "fenwick-update-icon" }
      ]
    },
    { key: "values", type: "text", label: "МАССИВ", placeholder: DEFAULT_VALUES, hint: "От 2 до 16 целых чисел. Индексы — с единицы" },
    { key: "left", type: "number", label: "ЛЕВАЯ ГРАНИЦА L", min: 1, max: 16, step: 1, visible: s => s.mode === "query" },
    { key: "right", type: "number", label: "ПРАВАЯ ГРАНИЦА R", min: 1, max: 16, step: 1, hint: "Индексы с единицы, включительно", visible: s => s.mode === "query" },
    { key: "position", type: "number", label: "ИНДЕКС ЭЛЕМЕНТА", min: 1, max: 16, step: 1, hint: "Индексы с единицы", visible: s => s.mode === "update" },
    { key: "delta", type: "number", label: "ПРИБАВИТЬ", min: -999, max: 999, step: 1, visible: s => s.mode === "update" }
  ],
  complexity: { time: "O(log n)", memory: "O(n)" },
  principles: [
    { title: "Младший бит решает всё", text: "t[i] хранит сумму отрезка длиной i & -i, который заканчивается в позиции i. Например, t[12] (1100₂) отвечает за [9..12]." },
    { title: "Сумма — вниз по битам", text: "Префиксная сумма sum(i) складывает t[i] и переходит к i − (i & -i): каждый шаг убирает одну единицу из двоичной записи." },
    { title: "Обновление — вверх по битам", text: "add(i, δ) прибавляет δ к t[i] и переходит к i + (i & -i) — к следующей ячейке, чей отрезок тоже содержит позицию i." }
  ],
  phases: {
    "build-init": { kicker: "НАЧИНАЕМ ПОСТРОЕНИЕ", caption: "ЗАПОЛНЯЕМ НУЛЯМИ", icon: "→" },
    "build-add": { kicker: "ДОБАВЛЯЕМ ЭЛЕМЕНТ", caption: "t[i] += a[i]", icon: "+" },
    "build-push": { kicker: "ПЕРЕДАЁМ РОДИТЕЛЮ", caption: "t[i + (i & -i)] += t[i]", icon: "↑" },
    "build-done": { kicker: "ДЕРЕВО ПОСТРОЕНО", caption: "ГОТОВО К ЗАПРОСАМ", icon: "✓" },
    "query-init": { kicker: "НАЧИНАЕМ ЗАПРОС", caption: "РАЗНОСТЬ ДВУХ ПРЕФИКСОВ", icon: "→" },
    "query-step": { kicker: "БЕРЁМ ЯЧЕЙКУ", caption: "i −= i & -i", icon: "↓" },
    "query-switch": { kicker: "ВТОРОЙ ПРЕФИКС", caption: "СЧИТАЕМ sum(l − 1)", icon: "−" },
    "query-done": { kicker: "СУММА НАЙДЕНА", caption: "ВОЗВРАЩАЕМ РАЗНОСТЬ", icon: "✓" },
    "update-init": { kicker: "НАЧИНАЕМ ОБНОВЛЕНИЕ", caption: "ВЫЗЫВАЕМ ADD", icon: "→" },
    "update-step": { kicker: "ОБНОВЛЯЕМ ЯЧЕЙКУ", caption: "i += i & -i", icon: "↑" },
    "update-done": { kicker: "ОБНОВЛЕНИЕ ЗАВЕРШЕНО", caption: "ВЫШЛИ ЗА ПРЕДЕЛЫ", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
