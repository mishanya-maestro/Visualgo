import { createSteps, DEFAULT_OPS } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const dsuAlgorithm = {
  id: "dsu",
  number: "12",
  shortName: "DSU",
  name: "Система непересекающихся множеств",
  category: "СТРУКТУРЫ ДАННЫХ",
  visualizationTitle: "DSU · лес множеств и массив parent",
  legend: [],
  accent: "#5fd3f3",
  accentSoft: "rgba(95, 211, 243, 0.12)",
  intro: {
    title: "Объединяй множества.",
    subtitle: "Находи представителя.",
    description: "Посмотрите, как элементы сливаются в деревья, find поднимается к корню-представителю, а сжатие путей и объединение по размеру делают деревья почти плоскими."
  },
  defaults: { n: 10, ops: DEFAULT_OPS, compress: true, bySize: true },
  settings: [
    { key: "n", type: "range", label: "ЭЛЕМЕНТОВ", min: 4, max: 12, step: 1, format: value => `n = ${value}` },
    {
      key: "ops", type: "text", label: "ОБЪЕДИНЕНИЯ",
      placeholder: DEFAULT_OPS,
      hint: "Пары a-b через запятую, до 12 штук. Номера от 0 до n − 1"
    },
    { key: "compress", type: "checkbox", label: "Сжатие путей" },
    { key: "bySize", type: "checkbox", label: "Объединение по размеру" }
  ],
  complexity: { time: "O(α(n))", memory: "O(n)" },
  principles: [
    { title: "Множество — дерево", text: "Каждый элемент хранит родителя. Корень дерева — представитель множества: два элемента в одном множестве, если у них общий корень." },
    { title: "Сжатие путей", text: "После find все вершины пути подвешиваются прямо к корню. Повторные запросы к ним и их потомкам становятся почти мгновенными." },
    { title: "Объединение по размеру", text: "Меньшее дерево подвешиваем под большее. Высота растёт только при удвоении размера, поэтому не превышает log n." }
  ],
  phases: {
    init: { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "КАЖДЫЙ САМ СЕБЕ КОРЕНЬ", icon: "→" },
    "union-start": { kicker: "НОВАЯ ОПЕРАЦИЯ", caption: "UNION(a, b)", icon: "∪" },
    "find-step": { kicker: "FIND", caption: "ПОДНИМАЕМСЯ К РОДИТЕЛЮ", icon: "↑" },
    "find-root": { kicker: "КОРЕНЬ НАЙДЕН", caption: "parent[x] = x", icon: "✓" },
    compress: { kicker: "СЖАТИЕ ПУТЕЙ", caption: "ПОДВЕШИВАЕМ К КОРНЮ", icon: "⤴" },
    "union-same": { kicker: "ОДНО МНОЖЕСТВО", caption: "НИЧЕГО НЕ ДЕЛАЕМ", icon: "=" },
    "union-link": { kicker: "ОБЪЕДИНЯЕМ", caption: "МЕНЬШЕЕ ПОД БОЛЬШЕЕ", icon: "∪" },
    done: { kicker: "ГОТОВО", caption: "ВСЕ ОПЕРАЦИИ ВЫПОЛНЕНЫ", icon: "✓" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
