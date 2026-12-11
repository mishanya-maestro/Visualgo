import { createSteps } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";
import { dijkstraGraphs } from "./graphs.js";

export const dijkstraAlgorithm = {
  id: "dijkstra",
  number: "09",
  shortName: "DIJKSTRA",
  name: "Алгоритм Дейкстры",
  category: "КРАТЧАЙШИЕ ПУТИ",
  visualizationTitle: "Алгоритм Дейкстры · взвешенный граф",
  legend: [
    { label: "Текущая", className: "current" },
    { label: "Окончательная", className: "visited" },
    { label: "В очереди", className: "stacked" }
  ],
  accent: "#ff9f5a",
  accentSoft: "rgba(255, 159, 90, 0.13)",
  intro: {
    title: "Ближайшее — первым.",
    subtitle: "Путь — кратчайшим.",
    description: "Посмотрите, как очередь с приоритетом выдаёт ближайшую вершину, а релаксация рёбер шаг за шагом улучшает расстояния, пока не сложится дерево кратчайших путей."
  },
  defaults: { preset: "classic", startNode: "A" },
  settings: [
    {
      key: "startNode", type: "select", label: "СТАРТОВАЯ ВЕРШИНА",
      options: settings => Object.keys((dijkstraGraphs[settings.preset] || dijkstraGraphs.classic).nodes).map(value => ({ value, label: `Вершина ${value}` })),
      hint: "Или нажмите на вершину графа"
    },
    {
      key: "preset", type: "cards", label: "ГРАФ",
      options: [
        { value: "classic", label: "Классический", description: "7 вершин · 10 рёбер", icon: "graph-icon" },
        { value: "detour", label: "Обход дешевле", description: "прямое ребро — не лучшее", icon: "dijkstra-detour-icon" },
        { value: "grid", label: "Сетка", description: "9 вершин · 12 рёбер", icon: "dijkstra-grid-icon" }
      ]
    }
  ],
  complexity: { time: "O((V + E) log V)", memory: "O(V + E)" },
  principles: [
    { title: "Жадный выбор", text: "Из очереди всегда достаём вершину с наименьшим расстоянием. При неотрицательных весах до неё уже нельзя дойти короче." },
    { title: "Релаксация", text: "Для каждого ребра u → v проверяем, не короче ли путь через u: dist[u] + w < dist[v]. Если да — обновляем и кладём v в очередь." },
    { title: "Ленивое удаление", text: "Вершина может лежать в очереди несколько раз. Устаревшие записи, где d > dist[u], просто пропускаем." }
  ],
  phases: {
    init: { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "dist[s] = 0, ОСТАЛЬНЫЕ ∞", icon: "→" },
    pop: { kicker: "ДОСТАЁМ БЛИЖАЙШУЮ", caption: "РАССТОЯНИЕ ОКОНЧАТЕЛЬНО", icon: "↑" },
    skip: { kicker: "УСТАРЕВШАЯ ЗАПИСЬ", caption: "ПРОПУСКАЕМ", icon: "»" },
    relax: { kicker: "РЕЛАКСАЦИЯ", caption: "НАШЛИ ПУТЬ КОРОЧЕ", icon: "✓" },
    "no-relax": { kicker: "ПРОВЕРЯЕМ РЕБРО", caption: "ПУТЬ НЕ КОРОЧЕ", icon: "×" },
    done: { kicker: "АЛГОРИТМ ЗАВЕРШЁН", caption: "ВОЗВРАЩАЕМ dist", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
