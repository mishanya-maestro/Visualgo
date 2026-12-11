import { createSteps, DEFAULT_PAIR, DEFAULT_WINDOW } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const twoPointersAlgorithm = {
  id: "two-pointers",
  number: "07",
  shortName: "2PTR",
  name: "Два указателя",
  category: "ПРИЁМЫ НА МАССИВАХ",
  visualizationTitle: "Два указателя · массив",
  legend: [],
  accent: "#ffd166",
  accentSoft: "rgba(255, 209, 102, 0.12)",
  intro: {
    title: "Два указателя.",
    subtitle: "Один проход.",
    description: "Посмотрите, как два индекса, двигаясь только в одну сторону, заменяют вложенный цикл: поиск пары с заданной суммой и самое длинное окно с ограниченной суммой за O(n)."
  },
  defaults: { mode: "pair", pairValues: DEFAULT_PAIR, target: 19, windowValues: DEFAULT_WINDOW, limit: 8 },
  settings: [
    {
      key: "mode", type: "cards", label: "ЗАДАЧА",
      options: [
        { value: "pair", label: "Пара с суммой", description: "навстречу · O(n)", icon: "tp-pair-icon" },
        { value: "window", label: "Скользящее окно", description: "в одну сторону · O(n)", icon: "tp-window-icon" }
      ]
    },
    { key: "pairValues", type: "text", label: "МАССИВ", placeholder: DEFAULT_PAIR, hint: "От 2 до 16 чисел. Будут отсортированы", visible: s => s.mode !== "window" },
    { key: "target", type: "number", label: "ИСКОМАЯ СУММА", step: 1, visible: s => s.mode !== "window" },
    { key: "windowValues", type: "text", label: "МАССИВ", placeholder: DEFAULT_WINDOW, hint: "От 2 до 16 неотрицательных чисел", visible: s => s.mode === "window" },
    { key: "limit", type: "number", label: "ЛИМИТ СУММЫ ОКНА", min: 0, step: 1, visible: s => s.mode === "window" }
  ],
  complexity: { time: "O(n)", memory: "O(1)" },
  principles: [
    { title: "Монотонность", text: "Приём работает, когда после сдвига указателя возвращаться назад не нужно: массив отсортирован или числа неотрицательны." },
    { title: "Отбрасываем кандидатов", text: "Каждый сдвиг доказуемо исключает один элемент или одно окно из рассмотрения, поэтому ответ не теряется." },
    { title: "Линейное время", text: "Каждый указатель проходит массив не больше одного раза — всего O(n) шагов вместо O(n²) пар." }
  ],
  phases: {
    "pair-init": { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "УКАЗАТЕЛИ НА КРАЯХ", icon: "→" },
    "pair-compare": { kicker: "СРАВНИВАЕМ СУММУ", caption: "СКЛАДЫВАЕМ КРАЙНИЕ", icon: "+" },
    "pair-inc-left": { kicker: "СУММА МАЛА", caption: "ДВИГАЕМ LEFT ВПРАВО", icon: "→" },
    "pair-dec-right": { kicker: "СУММА ВЕЛИКА", caption: "ДВИГАЕМ RIGHT ВЛЕВО", icon: "←" },
    "pair-found": { kicker: "ПАРА НАЙДЕНА", caption: "ВОЗВРАЩАЕМ ИНДЕКСЫ", icon: "✓" },
    "pair-not-found": { kicker: "ПАРЫ НЕТ", caption: "УКАЗАТЕЛИ ВСТРЕТИЛИСЬ", icon: "×" },
    "window-init": { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "ПУСТОЕ ОКНО", icon: "→" },
    "window-expand": { kicker: "РАСШИРЯЕМ ОКНО", caption: "ДВИГАЕМ RIGHT", icon: "+" },
    "window-shrink": { kicker: "СУЖАЕМ ОКНО", caption: "ДВИГАЕМ LEFT", icon: "−" },
    "window-record": { kicker: "ПРОВЕРЯЕМ ДЛИНУ", caption: "ОБНОВЛЯЕМ РЕКОРД", icon: "↔" },
    "window-done": { kicker: "ПРОХОД ЗАВЕРШЁН", caption: "ВОЗВРАЩАЕМ ЛУЧШЕЕ", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
