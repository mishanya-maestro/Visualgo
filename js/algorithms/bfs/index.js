import { createSteps } from "./algorithm.js";
import { sources } from "./code.js";
import { createGraphView } from "../../visualizations/graph/graph-view.js";
import { createGraphSettings } from "../../visualizations/graph/graph-settings.js";
import { createTraversalPanels, createTraversalPhases } from "../../visualizations/graph/traversal-panels.js";

const structure = {
  name: "Очередь",
  upperName: "ОЧЕРЕДЬ",
  technique: "FIFO",
  emptyText: "Очередь пуста",
  checkKicker: "ПРОВЕРКА ОЧЕРЕДИ",
  pushKicker: "ДОБАВЛЯЕМ В ОЧЕРЕДЬ"
};

export const bfsAlgorithm = {
  id: "bfs",
  number: "02",
  shortName: "BFS",
  name: "Поиск в ширину",
  category: "ОБХОД ГРАФА",
  visualizationTitle: "Поиск в ширину · граф",
  legend: [
    { label: "Текущая", className: "current" },
    { label: "Посещена", className: "visited" },
    { label: "В очереди", className: "stacked" }
  ],
  accent: "#79a8ff",
  accentSoft: "rgba(121, 168, 255, 0.12)",
  intro: {
    title: "Слой за слоем.",
    subtitle: "Ничего не упускай.",
    description: "Наблюдайте, как алгоритм исследует граф по уровням: сначала ближайшие вершины, затем их соседи — до самых дальних."
  },
  defaults: { preset: "classic", startNode: "A" },
  settings: createGraphSettings(),
  complexity: { time: "O(V + E)", memory: "O(V)" },
  principles: [
    { title: "Начинаем рядом", text: "Сначала посещаем всех непосредственных соседей стартовой вершины — первый уровень графа." },
    { title: "Движемся по уровням", text: "Очередь сохраняет порядок: вершина, добавленная первой, первой и обрабатывается." },
    { title: "Находим кратчайший путь", text: "В невзвешенном графе BFS впервые достигает каждую вершину за минимальное число рёбер." }
  ],
  phases: createTraversalPhases(structure),
  sources,
  createSteps,
  createView: createGraphView,
  getStatePanels: createTraversalPanels(structure)
};
