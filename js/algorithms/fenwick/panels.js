import { lowbit, binary } from "./algorithm.js";

export function getStatePanels(step) {
  const i = step.current;
  const first = {
    label: "ТЕКУЩИЙ ИНДЕКС",
    meta: i ? `${binary(i, step.bits)}₂` : "—",
    variant: "fenwick-vars",
    items: i
      ? [
          { value: `i = ${i}`, title: "Индекс" },
          { value: `i & -i = ${lowbit(i)}`, title: "Младший единичный бит" },
          { value: `[${i - lowbit(i) + 1}..${i}]`, title: "Отрезок t[i]" }
        ]
      : [{ value: step.result === null ? "—" : `ответ ${step.result}`, title: "Результат" }]
  };

  if (step.mode === "query") {
    return [first, {
      label: "СЛАГАЕМЫЕ ПРЕФИКСА",
      meta: step.partial ? `sum(${step.partial.r}) = ${step.partial.result}` : "—",
      items: step.terms,
      emptyText: "Пока ничего не сложено"
    }];
  }
  if (step.mode === "update") {
    return [first, {
      label: "ОБНОВЛЁННЫЕ ЯЧЕЙКИ",
      meta: `${step.path.length} шт.`,
      items: step.path.map(index => ({ value: index, title: `t[${index}] = ${step.tree[index]}` })),
      emptyText: "Ещё не начали"
    }];
  }
  return [first, {
    label: "МАССИВ t",
    meta: `${step.built.length} из ${step.n}`,
    items: step.tree.slice(1).map((value, index) => ({ value, title: `t[${index + 1}]` }))
  }];
}
