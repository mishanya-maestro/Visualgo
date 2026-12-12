export function getStatePanels(step) {
  if (step.mode === "query") {
    const [l, r] = step.query;
    const len = r - l + 1;
    const k = Math.floor(Math.log2(len));
    const known = step.phase !== "query-init";
    return [
      {
        label: "ЗАПРОС",
        meta: `длина ${len}`,
        variant: "st-vars",
        items: [
          { value: `l = ${l}`, title: "Левая граница" },
          { value: `r = ${r}`, title: "Правая граница" },
          { value: known ? `k = ${k}` : "k = ?", title: "Степень двойки" },
          { value: known ? `2^k = ${1 << k}` : "2^k = ?", title: "Длина блока" }
        ]
      },
      {
        label: "БЛОКИ",
        meta: step.blocks.length ? "2 обращения" : "—",
        variant: "st-vars",
        items: step.blocks.map(([from, to], index) => ({ value: `[${from}..${to}] = ${step.table[k][from]}`, title: index ? "Правый блок" : "Левый блок" })),
        emptyText: "Блоки появятся после выбора k"
      }
    ];
  }
  const filled = step.table.reduce((sum, row) => sum + row.filter(v => v !== null).length, 0);
  const total = step.table.reduce((sum, row) => sum + row.length, 0);
  return [
    {
      label: "ТЕКУЩАЯ ЯЧЕЙКА",
      meta: step.current ? `длина ${1 << step.current[0]}` : "—",
      variant: "st-vars",
      items: step.current
        ? [
            { value: `k = ${step.current[0]}`, title: "Строка" },
            { value: `i = ${step.current[1]}`, title: "Начало отрезка" },
            { value: `[${step.range[0]}..${step.range[1]}]`, title: "Отрезок" }
          ]
        : [{ value: `${step.levels} строк`, title: "Строк в таблице" }]
    },
    {
      label: "ЗАПОЛНЕНО",
      meta: `${filled} из ${total}`,
      variant: "st-vars",
      items: step.table.map((row, k) => ({ value: `k=${k}: ${row.filter(v => v !== null).length}/${row.length}`, title: `Отрезки длины ${1 << k}` }))
    }
  ];
}
