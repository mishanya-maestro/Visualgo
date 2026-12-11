const fmt = value => (value === Infinity ? "∞" : value);

export function getStatePanels(step) {
  return [
    {
      label: "ОЧЕРЕДЬ С ПРИОРИТЕТОМ",
      meta: `${step.queue.length} записей`,
      variant: "dijkstra-pairs",
      items: [...step.queue]
        .sort((x, y) => x[0] - y[0] || x[1].localeCompare(y[1]))
        .map(([d, v]) => ({ value: `${d}·${v}`, title: `Расстояние ${d} до вершины ${v}` })),
      emptyText: "Очередь пуста"
    },
    {
      label: "РАССТОЯНИЯ dist",
      meta: `${step.done.length} окончательных`,
      variant: "dijkstra-pairs",
      items: Object.entries(step.dist).map(([v, d]) => ({ value: `${v}:${fmt(d)}`, title: step.done.includes(v) ? "Окончательное" : "Пока не окончательное" }))
    }
  ];
}
