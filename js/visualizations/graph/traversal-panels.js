import { plural } from "../../core/format.js";

export function createTraversalPanels(structure) {
  return step => [
    {
      label: "ПОРЯДОК ОБХОДА",
      meta: `${step.visited.length} ${plural(step.visited.length, ["вершина", "вершины", "вершин"])}`,
      items: step.order,
      emptyText: "Пока пусто"
    },
    {
      label: structure.upperName,
      meta: structure.technique,
      items: structure.technique === "LIFO" ? [...step.pending].reverse() : step.pending,
      emptyText: structure.emptyText,
      variant: "pending"
    }
  ];
}

export function createTraversalPhases(structure) {
  return {
    init: { kicker: "ИНИЦИАЛИЗАЦИЯ", caption: "ИНИЦИАЛИЗАЦИЯ", icon: "→" },
    while: { kicker: structure.checkKicker, caption: "ПРОВЕРЯЕМ УСЛОВИЕ", icon: "?" },
    pop: { kicker: "ИЗВЛЕКАЕМ ВЕРШИНУ", caption: "БЕРЁМ ИЗ СТРУКТУРЫ", icon: "↑" },
    skip: { kicker: "УЖЕ ПОСЕЩЕНА", caption: "ПРОПУСКАЕМ ПОВТОР", icon: "×" },
    visit: { kicker: "ПОСЕЩАЕМ ВЕРШИНУ", caption: "ОТМЕЧАЕМ ПОСЕЩЕНИЕ", icon: "✓" },
    order: { kicker: "ДОБАВЛЯЕМ В РЕЗУЛЬТАТ", caption: "СОХРАНЯЕМ ПОРЯДОК", icon: "+" },
    neighbors: { kicker: "СМОТРИМ НА СОСЕДЕЙ", caption: "ПОЛУЧАЕМ СОСЕДЕЙ", icon: "⌁" },
    push: { kicker: structure.pushKicker, caption: structure.pushKicker, icon: "↓" },
    done: { kicker: "ОБХОД ЗАВЕРШЁН", caption: "ВОЗВРАЩАЕМ РЕЗУЛЬТАТ", icon: "✓" }
  };
}
