import { createSteps } from "./algorithm.js";
import { sources } from "./code.js";
import { createGraphView } from "../../visualizations/graph/graph-view.js";
import { createGraphSettings } from "../../visualizations/graph/graph-settings.js";
import { createTraversalPanels, createTraversalPhases } from "../../visualizations/graph/traversal-panels.js";

const structure = {
  name: "Стек",
  upperName: "СТЕК",
  technique: "LIFO",
  emptyText: "Стек пуст",
  checkKicker: "ПРОВЕРКА СТЕКА",
  pushKicker: "ДОБАВЛЯЕМ В СТЕК"
};

export const dfsAlgorithm = {
  id: "dfs",
  number: "01",
  shortName: "DFS",
  name: "Поиск в глубину",
  category: "ОБХОД ГРАФА",
  visualizationTitle: "Поиск в глубину · граф",
  legend: [
    { label: "Текущая", className: "current" },
    { label: "Посещена", className: "visited" },
    { label: "В стеке", className: "stacked" }
  ],
  accent: "#b9f35a",
  accentSoft: "rgba(185, 243, 90, 0.12)",
  intro: {
    title: "Иди глубже.",
    subtitle: "Понимай больше.",
    description: "Проследите путь алгоритма по графу — от первой вершины до последней. Каждый шаг, каждое решение, каждая строка кода."
  },
  defaults: { preset: "classic", startNode: "A" },
  settings: createGraphSettings(),
  complexity: { time: "O(V + E)", memory: "O(V)" },
  principles: [
    { title: "Идём вглубь", text: "Из текущей вершины переходим к соседу, затем к его соседу — пока не упремся в тупик." },
    { title: "Помним путь", text: "Стек хранит вершины, к которым вернёмся. Последняя добавленная обрабатывается первой." },
    { title: "Не повторяемся", text: "Отмечаем посещённые вершины, чтобы не пройти по одному месту дважды и не попасть в цикл." }
  ],
  phases: createTraversalPhases(structure),
  sources,
  createSteps,
  createView: createGraphView,
  getStatePanels: createTraversalPanels(structure)
};
