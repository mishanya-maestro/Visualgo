import { createTraversalPanels } from "../../visualizations/graph/traversal-panels.js";

export const structure = {
  name: "Стек",
  upperName: "СТЕК",
  technique: "LIFO",
  emptyText: "Стек пуст",
  checkKicker: "ПРОВЕРКА СТЕКА",
  pushKicker: "ДОБАВЛЯЕМ В СТЕК"
};

export const getStatePanels = createTraversalPanels(structure);
