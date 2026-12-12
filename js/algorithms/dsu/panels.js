export function getStatePanels(step) {
  return [
    {
      label: "ПУТЬ FIND",
      meta: step.path.length ? `длина ${step.path.length}` : "—",
      variant: "dsu-vars",
      items: step.path.map(v => ({ value: v, title: `parent[${v}] = ${step.parent[v]}` })),
      emptyText: "Сейчас find не выполняется"
    },
    {
      label: "ОПЕРАЦИИ",
      meta: `${Math.max(0, Math.min(step.opIndex + 1, step.ops.length))} из ${step.ops.length}`,
      variant: "dsu-vars",
      items: step.ops.slice(0, Math.max(0, step.opIndex + 1)).map(([a, b], i) => ({ value: `${a}∪${b}`, title: `Операция ${i + 1}` })),
      emptyText: "Ещё ни одной"
    }
  ];
}
