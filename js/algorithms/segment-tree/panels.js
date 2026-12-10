import { formatValue } from "./algorithm.js";

const describe = item => ({ value: `${item.v}`, title: `Узел ${item.v}: [${item.tl}..${item.tr}]` });

export function getStatePanels(step) {
  const current = step.stack[step.stack.length - 1];
  const currentPanel = {
    label: "ТЕКУЩИЙ УЗЕЛ",
    meta: current ? `глубина ${step.stack.length - 1}` : "—",
    variant: "segtree-vars",
    items: current
      ? [
          { value: `v = ${current.v}`, title: "Номер узла" },
          { value: `[${current.tl}..${current.tr}]`, title: "Отрезок узла" },
          { value: `t = ${formatValue(step.tree[current.v])}`, title: "Значение в узле" }
        ]
      : [{ value: step.result === null ? "—" : `ответ ${formatValue(step.result)}`, title: "Результат" }]
  };

  if (step.mode === "query") {
    const used = step.nodes.filter(node => step.marks[node.v] === "inside");
    return [currentPanel, {
      label: "УЗЛЫ В ОТВЕТЕ",
      meta: `${used.length} шт.`,
      variant: "segtree-vars",
      items: used.map(node => ({ value: `[${node.tl}..${node.tr}] = ${step.tree[node.v]}`, title: `Узел ${node.v}` })),
      emptyText: "Пока ни один узел не лёг целиком в запрос"
    }];
  }

  if (step.mode === "update") {
    const updated = step.nodes.filter(node => step.marks[node.v] === "updated");
    return [currentPanel, {
      label: "ПЕРЕСЧИТАННЫЕ УЗЛЫ",
      meta: `${updated.length} шт.`,
      items: updated.map(node => ({ value: node.v, title: `[${node.tl}..${node.tr}] = ${step.tree[node.v]}` })),
      emptyText: "Ещё спускаемся к листу"
    }];
  }

  return [currentPanel, {
    label: "СТЕК ВЫЗОВОВ BUILD",
    meta: `${step.stack.length} вызовов`,
    items: step.stack.map(describe),
    emptyText: "Стек пуст"
  }];
}
