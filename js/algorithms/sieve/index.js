import { createSteps } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const sieveAlgorithm = {
  id: "sieve",
  number: "04",
  shortName: "SIEVE",
  name: "Решето Эратосфена",
  category: "ТЕОРИЯ ЧИСЕЛ",
  visualizationTitle: "Решето Эратосфена · таблица чисел",
  legend: [],
  accent: "#7fc8ff",
  accentSoft: "rgba(127, 200, 255, 0.12)",
  intro: {
    title: "Вычёркивай кратные.",
    subtitle: "Оставляй простые.",
    description: "Посмотрите, как каждое найденное простое число вычёркивает все свои кратные — и в таблице остаются только простые."
  },
  defaults: { limit: 50 },
  settings: [
    {
      key: "limit", type: "range", label: "ВЕРХНЯЯ ГРАНИЦА N",
      min: 10, max: 120, step: 1, minLabel: "10", maxLabel: "120",
      format: value => `N = ${value}`,
      hint: "Ищем все простые числа, не превышающие N"
    }
  ],
  complexity: { time: "O(n log log n)", memory: "O(n)" },
  principles: [
    { title: "Простое — то, что осталось", text: "Самое маленькое невычеркнутое число не делится ни на одно меньшее простое, поэтому оно простое." },
    { title: "Начинаем с p²", text: "Кратные p, меньшие p², имеют меньший простой делитель и уже вычеркнуты на предыдущих проходах." },
    { title: "Останавливаемся на √n", text: "У составного числа до n обязательно есть делитель не больше √n — дальше вычёркивать нечего." }
  ],
  phases: {
    init: { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "ВСЕ ЧИСЛА — КАНДИДАТЫ", icon: "→" },
    prime: { kicker: "НАЙДЕНО ПРОСТОЕ", caption: "БЕРЁМ СЛЕДУЮЩЕЕ ПРОСТОЕ", icon: "p" },
    skip: { kicker: "ЧИСЛО СОСТАВНОЕ", caption: "ПРОПУСКАЕМ", icon: "»" },
    mark: { kicker: "ВЫЧЁРКИВАЕМ КРАТНЫЕ", caption: "ПОМЕЧАЕМ СОСТАВНОЕ", icon: "×" },
    stop: { kicker: "p² БОЛЬШЕ N", caption: "ЗАВЕРШАЕМ ПРОСЕИВАНИЕ", icon: "√" },
    done: { kicker: "ПРОСЕИВАНИЕ ЗАВЕРШЕНО", caption: "СОБИРАЕМ ПРОСТЫЕ", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
