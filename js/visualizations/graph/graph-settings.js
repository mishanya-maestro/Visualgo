import { graphPresets } from "../../data/graphs.js";

export function createGraphSettings() {
  return [
    {
      key: "startNode",
      type: "select",
      label: "СТАРТОВАЯ ВЕРШИНА",
      options: settings => Object.keys(graphPresets[settings.preset].nodes).map(value => ({
        value,
        label: `Вершина ${value}`
      })),
      hint: "Или нажмите на вершину графа"
    },
    {
      key: "preset",
      type: "cards",
      label: "СТРУКТУРА ГРАФА",
      options: [
        { value: "classic", label: "Классический", description: "9 вершин · 11 рёбер", icon: "graph-icon" },
        { value: "tree", label: "Дерево", description: "8 вершин · 7 рёбер", icon: "tree-icon" },
        { value: "cycle", label: "Цикл", description: "7 вершин · 7 рёбер", icon: "cycle-icon" }
      ]
    }
  ];
}
