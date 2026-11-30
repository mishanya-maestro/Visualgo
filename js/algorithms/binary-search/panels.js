export function getStatePanels(step) {
  const remaining = Math.max(0, step.right - step.left + 1);
  return [
    {
      label: "ГРАНИЦЫ ПОИСКА",
      meta: `${remaining} в диапазоне`,
      variant: "bounds",
      items: [
        { value: `L = ${step.left}`, title: "Левая граница" },
        { value: `R = ${step.right}`, title: "Правая граница" },
        { value: `M = ${step.mid ?? "—"}`, title: "Средний индекс" }
      ]
    },
    {
      label: "ПРОВЕРЕННЫЕ ИНДЕКСЫ",
      meta: `${step.compared.length} сравнений`,
      items: step.compared.map(index => ({ value: index, title: `array[${index}] = ${step.array[index]}` })),
      emptyText: "Сравнений пока не было"
    }
  ];
}
