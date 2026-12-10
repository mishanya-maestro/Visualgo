import { createSteps } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const myAlgorithm = {
  id: "my-algorithm",
  number: "04",
  shortName: "SUM",
  name: "Сумма чисел",
  category: "ПРИМЕР АЛГОРИТМА",
  visualizationTitle: "Сумма чисел · последовательность",
  legend: [],
  accent: "#d5a6ff",
  accentSoft: "rgba(213, 166, 255, 0.12)",
  intro: {
    title: "Шаг за шагом.",
    subtitle: "От данных к результату.",
    description: "Минимальный пример модуля: каждый шаг добавляет очередное число к общей сумме."
  },
  defaults: { count: 5 },
  settings: [
    {
      key: "count",
      type: "range",
      label: "КОЛИЧЕСТВО ЧИСЕЛ",
      min: 1,
      max: 10,
      step: 1,
      minLabel: "1",
      maxLabel: "10",
      format: value => `${value} чисел`
    }
  ],
  complexity: { time: "O(n)", memory: "O(1)" },
  principles: [
    { title: "Начинаем с нуля", text: "Переменная total хранит промежуточный результат." },
    { title: "Добавляем числа", text: "На каждом шаге очередное число прибавляется к сумме." },
    { title: "Возвращаем результат", text: "После последнего числа вычисление завершено." }
  ],
  phases: {
    init: { kicker: "НАЧИНАЕМ ВЫЧИСЛЕНИЕ", caption: "ИНИЦИАЛИЗАЦИЯ", icon: "→" },
    add: { kicker: "ДОБАВЛЯЕМ ЧИСЛО", caption: "ОБНОВЛЯЕМ СУММУ", icon: "+" },
    done: { kicker: "ВЫЧИСЛЕНИЕ ЗАВЕРШЕНО", caption: "ВОЗВРАЩАЕМ РЕЗУЛЬТАТ", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
