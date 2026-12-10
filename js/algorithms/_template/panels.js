export function getStatePanels(step) {
  return [
    {
      label: "РЕЗУЛЬТАТ",
      meta: "total",
      items: [step.total]
    },
    {
      label: "ДОБАВЛЕННЫЕ ЧИСЛА",
      meta: `${step.processed.length} элементов`,
      items: step.processed,
      emptyText: "Пока ничего не добавлено"
    }
  ];
}
