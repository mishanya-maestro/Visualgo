import { formatValue } from "./algorithm.js";

const chainText = chain => chain.join(" → ");

export function getStatePanels(step) {
  if (step.mode !== "decompose") {
    const isUpdate = step.mode === "update";
    return [
      {
        label: "УКАЗАТЕЛИ",
        meta: step.result !== undefined ? "готово" : isUpdate ? `d = ${step.delta}` : `res = ${formatValue(step.res)}`,
        variant: "hld-vars",
        items: [
          { value: `a = ${step.a}`, title: `head[a] = ${step.head[step.a]}, глубина головы ${step.depth[step.head[step.a]]}` },
          { value: `b = ${step.b}`, title: `head[b] = ${step.head[step.b]}, глубина головы ${step.depth[step.head[step.b]]}` },
          { value: `head[a] = ${step.head[step.a]}`, title: "Голова цепочки a" },
          { value: `head[b] = ${step.head[step.b]}`, title: "Голова цепочки b" },
          isUpdate
            ? { value: `d = ${step.delta}`, title: "Сколько прибавляем" }
            : { value: `res = ${formatValue(step.res)}`, title: "Текущий ответ" }
        ]
      },
      {
        label: isUpdate ? "ОБНОВЛЁННЫЕ ОТРЕЗКИ" : "ОТРЕЗКИ BASE",
        meta: `${step.requests.length} шт.`,
        variant: "hld-vars",
        items: step.requests.map(item => ({ value: isUpdate ? `[${item.l}..${item.r}] ${step.delta >= 0 ? "+=" : "−="} ${Math.abs(step.delta)}` : `[${item.l}..${item.r}] → ${item.value}`, title: `Участок пути ${item.to} … ${item.from}` })),
        emptyText: "Запросов ещё не было"
      }
    ];
  }

  const v = step.current;
  return [
    {
      label: "ТЕКУЩАЯ ВЕРШИНА",
      meta: v === null ? "—" : `глубина ${step.depth[v]}`,
      variant: "hld-vars",
      items: v === null
        ? [{ value: "—", title: "Нет текущей вершины" }]
        : [
            { value: `v = ${v}`, title: "Вершина" },
            { value: `size = ${step.size[v] ?? "?"}`, title: "Размер поддерева" },
            { value: `heavy = ${step.heavy[v] === -1 ? "нет" : step.heavy[v] ?? "?"}`, title: "Тяжёлый сын" },
            ...(step.head[v] !== null ? [
              { value: `head = ${step.head[v]}`, title: "Голова цепочки" },
              { value: `pos = ${step.pos[v]}`, title: "Позиция в base" }
            ] : [])
          ]
    },
    {
      label: "ЦЕПОЧКИ",
      meta: `${step.chains.length} шт.`,
      variant: "hld-vars",
      items: step.chains.map((chain, index) => ({ value: chainText(chain), title: `Цепочка №${index + 1}, голова ${chain[0]}` })),
      emptyText: "Цепочки появятся во втором обходе"
    }
  ];
}
