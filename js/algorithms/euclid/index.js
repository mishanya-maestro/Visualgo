import { createSteps } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const euclidAlgorithm = {
  id: "euclid",
  number: "08",
  shortName: "GCD",
  name: "Алгоритм Евклида",
  category: "ТЕОРИЯ ЧИСЕЛ",
  visualizationTitle: "Алгоритм Евклида · деления с остатком",
  legend: [],
  accent: "#ff8fab",
  accentSoft: "rgba(255, 143, 171, 0.12)",
  intro: {
    title: "Делим с остатком.",
    subtitle: "Находим общее.",
    description: "Посмотрите, как цепочка делений с остатком находит наибольший общий делитель, а расширенная версия на обратном пути рекурсии восстанавливает коэффициенты x и y."
  },
  defaults: { mode: "gcd", a: 252, b: 105 },
  settings: [
    {
      key: "mode", type: "cards", label: "ВЕРСИЯ",
      options: [
        { value: "gcd", label: "Обычный", description: "НОД(a, b)", icon: "euclid-gcd-icon" },
        { value: "extended", label: "Расширенный", description: "a·x + b·y = НОД", icon: "euclid-ext-icon" }
      ]
    },
    { key: "a", type: "number", label: "ЧИСЛО a", min: 0, max: 1000000, step: 1, placeholder: "252" },
    { key: "b", type: "number", label: "ЧИСЛО b", min: 0, max: 1000000, step: 1, placeholder: "105", hint: "Целые числа от 0 до 1 000 000" }
  ],
  complexity: { time: "O(log min(a, b))", memory: "O(1)" },
  principles: [
    { title: "НОД не меняется", text: "НОД(a, b) = НОД(b, a mod b): всякий общий делитель a и b делит и a − q·b, то есть остаток." },
    { title: "Быстрое убывание", text: "За два шага остаток уменьшается хотя бы вдвое, поэтому делений не больше O(log min(a, b))." },
    { title: "Коэффициенты на подъёме", text: "Зная b·x₁ + (a mod b)·y₁ = g, подставляем a mod b = a − q·b и получаем x = y₁, y = x₁ − q·y₁." }
  ],
  phases: {
    "gcd-init": { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "ЗАПУСКАЕМ GCD", icon: "→" },
    "gcd-step": { kicker: "ДЕЛИМ С ОСТАТКОМ", caption: "(a, b) → (b, a mod b)", icon: "÷" },
    "gcd-done": { kicker: "НОД НАЙДЕН", caption: "b = 0, ВОЗВРАЩАЕМ a", icon: "✓" },
    "ext-init": { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "ЗАПУСКАЕМ EXTGCD", icon: "→" },
    "ext-down": { kicker: "СПУСКАЕМСЯ", caption: "РЕКУРСИВНЫЙ ВЫЗОВ", icon: "↓" },
    "ext-base": { kicker: "ДНО РЕКУРСИИ", caption: "x = 1, y = 0", icon: "■" },
    "ext-up": { kicker: "ПОДНИМАЕМСЯ", caption: "ПЕРЕСЧИТЫВАЕМ x И y", icon: "↑" },
    "ext-done": { kicker: "КОЭФФИЦИЕНТЫ НАЙДЕНЫ", caption: "ВОЗВРАЩАЕМ (g, x, y)", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
