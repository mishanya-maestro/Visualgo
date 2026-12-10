import { createTraversalPanels } from "../../visualizations/graph/traversal-panels.js";

export const structure = {
  name: "Очередь",
  upperName: "ОЧЕРЕДЬ",
  technique: "FIFO",
  emptyText: "Очередь пуста",
  checkKicker: "ПРОВЕРКА ОЧЕРЕДИ",
  pushKicker: "ДОБАВЛЯЕМ В ОЧЕРЕДЬ"
};

export const getStatePanels = createTraversalPanels(structure);
