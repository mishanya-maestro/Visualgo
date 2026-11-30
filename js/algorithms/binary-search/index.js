import { createSteps } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const binarySearchAlgorithm = {
  id: "binary-search",
  number: "03",
  shortName: "BINARY",
  name: "Бинарный поиск",
  category: "ПОИСК В МАССИВЕ",
  visualizationTitle: "Бинарный поиск · массив",
  legend: [],
  accent: "#f2b866",
  accentSoft: "rgba(242, 184, 102, 0.12)",
  intro: {
    title: "Сокращай поиск.",
    subtitle: "Находи точно.",
    description: "Посмотрите, как каждое сравнение отбрасывает половину отсортированного массива — пока нужное число не окажется найдено."
  },
  defaults: { size: 11, target: 38 },
  settings: [
    {
      key: "size", type: "range", label: "РАЗМЕР МАССИВА",
      min: 5, max: 15, step: 1, minLabel: "5", maxLabel: "15",
      format: value => `${value} ячеек`,
      hint: "Значения генерируются по формуле 3 + 7 × i"
    },
    {
      key: "target", type: "number", label: "ИСКОМОЕ ЧИСЛО",
      min: 0, max: 110, step: 1, placeholder: "Например, 38",
      hint: "Можно искать число, которого нет в массиве"
    }
  ],
  complexity: { time: "O(log n)", memory: "O(1)" },
  principles: [
    { title: "Работаем с порядком", text: "Бинарный поиск применим только к отсортированным данным — порядок позволяет безопасно отбрасывать половину массива." },
    { title: "Сравниваем с центром", text: "Если цель меньше среднего элемента, продолжаем слева. Если больше — справа. Равенство означает успех." },
    { title: "Сужаем границы", text: "После каждого сравнения диапазон уменьшается примерно вдвое, поэтому время работы логарифмическое." }
  ],
  phases: {
    init: { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "ЗАДАЁМ ГРАНИЦЫ", icon: "→" },
    while: { kicker: "ПРОВЕРЯЕМ ДИАПАЗОН", caption: "ПРОВЕРЯЕМ УСЛОВИЕ", icon: "?" },
    calculate: { kicker: "НАХОДИМ СЕРЕДИНУ", caption: "ВЫЧИСЛЯЕМ СЕРЕДИНУ", icon: "÷" },
    compare: { kicker: "СРАВНИВАЕМ С ЦЕЛЬЮ", caption: "СРАВНИВАЕМ ЗНАЧЕНИЯ", icon: "=" },
    "move-left": { kicker: "БЕРЁМ ЛЕВУЮ ПОЛОВИНУ", caption: "СДВИГАЕМ ПРАВУЮ ГРАНИЦУ", icon: "←" },
    "move-right": { kicker: "БЕРЁМ ПРАВУЮ ПОЛОВИНУ", caption: "СДВИГАЕМ ЛЕВУЮ ГРАНИЦУ", icon: "→" },
    found: { kicker: "ЧИСЛО НАЙДЕНО", caption: "ВОЗВРАЩАЕМ ИНДЕКС", icon: "✓" },
    "not-found": { kicker: "ЧИСЛО НЕ НАЙДЕНО", caption: "ВОЗВРАЩАЕМ −1", icon: "×" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
