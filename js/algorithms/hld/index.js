import { createSteps } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";
import { hldTrees, treeSize } from "./trees.js";

const nodeOptions = settings => {
  const tree = hldTrees[settings.tree] || hldTrees.classic;
  return Array.from({ length: treeSize(tree) }, (_, v) => ({ value: String(v), label: `Вершина ${v}` }));
};

export const hldAlgorithm = {
  id: "hld",
  number: "10",
  shortName: "HLD",
  name: "Heavy-light декомпозиция",
  category: "ДЕРЕВЬЯ",
  visualizationTitle: "Heavy-light декомпозиция · запросы на путях",
  legend: [],
  accent: "#f28cff",
  accentSoft: "rgba(242, 140, 255, 0.12)",
  intro: {
    title: "Режь на цепочки.",
    subtitle: "Путь — за log n отрезков.",
    description: "Посмотрите, как дерево разрезается на тяжёлые цепочки, вершины ложатся в массив подряд, а запрос на пути раскладывается на несколько отрезков для дерева отрезков."
  },
  defaults: { mode: "decompose", tree: "classic", u: "10", v: "12", delta: 5 },
  settings: [
    {
      key: "mode", type: "cards", label: "РЕЖИМ",
      options: [
        { value: "decompose", label: "Декомпозиция", description: "dfsSize + decompose · O(n)", icon: "hld-decompose-icon" },
        { value: "query", label: "Максимум на пути", description: "queryPath · O(log² n)", icon: "hld-query-icon" },
        { value: "update", label: "Прибавить на пути", description: "updatePath · O(log² n)", icon: "hld-update-icon" }
      ]
    },
    {
      key: "tree", type: "cards", label: "ДЕРЕВО",
      options: [
        { value: "classic", label: "Классическое", description: "14 вершин · 7 цепочек", icon: "hld-tree-icon" },
        { value: "binary", label: "Полное двоичное", description: "15 вершин · худший случай", icon: "hld-binary-icon" },
        { value: "caterpillar", label: "Гусеница", description: "12 вершин · длинный хребет", icon: "hld-caterpillar-icon" }
      ]
    },
    {
      key: "u", type: "select", label: "ВЕРШИНА u", options: nodeOptions,
      visible: settings => settings.mode !== "decompose"
    },
    {
      key: "v", type: "select", label: "ВЕРШИНА v", options: nodeOptions,
      hint: "Или нажимайте на вершины: первый клик — u, второй — v",
      visible: settings => settings.mode !== "decompose"
    },
    {
      key: "delta", type: "number", label: "ПРИБАВИТЬ d", min: -99, max: 99, step: 1,
      hint: "Число, которое прибавится к каждой вершине пути",
      visible: settings => settings.mode === "update"
    }
  ],
  complexity: { time: "O(log² n)", memory: "O(n)" },
  principles: [
    { title: "Тяжёлый сын", text: "У каждой вершины выбираем сына с самым большим поддеревом. Ребро к нему тяжёлое, остальные — лёгкие." },
    { title: "Лёгкое ребро — вдвое меньше", text: "Спуск по лёгкому ребру как минимум вдвое уменьшает размер поддерева, поэтому на любом пути не больше log n лёгких рёбер, а значит и цепочек." },
    { title: "Цепочка — отрезок массива", text: "Обход сначала в тяжёлого сына даёт каждой цепочке подряд идущие позиции. Запрос или прибавление на пути превращается в O(log n) операций на отрезках дерева отрезков." }
  ],
  phases: {
    init: { kicker: "НАЧИНАЕМ", caption: "ПЕРВЫЙ ОБХОД: РАЗМЕРЫ", icon: "→" },
    size: { kicker: "СЧИТАЕМ РАЗМЕР", caption: "ВЫБИРАЕМ ТЯЖЁЛОГО СЫНА", icon: "Σ" },
    dfs2: { kicker: "ВТОРОЙ ОБХОД", caption: "РАЗДАЁМ ПОЗИЦИИ", icon: "→" },
    "chain-start": { kicker: "НОВАЯ ЦЕПОЧКА", caption: "ЛЁГКОЕ РЕБРО", icon: "+" },
    "chain-extend": { kicker: "ПРОДОЛЖАЕМ ЦЕПОЧКУ", caption: "ТЯЖЁЛОЕ РЕБРО", icon: "↓" },
    done: { kicker: "ДЕКОМПОЗИЦИЯ ГОТОВА", caption: "ЦЕПОЧКИ — ОТРЕЗКИ BASE", icon: "✓" },
    "query-init": { kicker: "НАЧИНАЕМ ЗАПРОС", caption: "res = −∞", icon: "→" },
    "query-jump": { kicker: "РАЗНЫЕ ЦЕПОЧКИ", caption: "ПОДНИМАЕМ БОЛЕЕ ГЛУБОКУЮ", icon: "↑" },
    "query-same": { kicker: "ОДНА ЦЕПОЧКА", caption: "ПОСЛЕДНИЙ ОТРЕЗОК", icon: "═" },
    "query-done": { kicker: "МАКСИМУМ НАЙДЕН", caption: "ВОЗВРАЩАЕМ res", icon: "✓" },
    "update-init": { kicker: "НАЧИНАЕМ ОБНОВЛЕНИЕ", caption: "ПРИБАВЛЯЕМ НА ПУТИ", icon: "→" },
    "update-jump": { kicker: "РАЗНЫЕ ЦЕПОЧКИ", caption: "ПРИБАВЛЯЕМ НА КУСКЕ ЦЕПОЧКИ", icon: "+" },
    "update-same": { kicker: "ОДНА ЦЕПОЧКА", caption: "ПОСЛЕДНИЙ ОТРЕЗОК", icon: "═" },
    "update-done": { kicker: "ОБНОВЛЕНИЕ ЗАВЕРШЕНО", caption: "ПУТЬ ИЗМЕНЁН", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
