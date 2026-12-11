export function getStatePanels(step) {
  if (step.mode === "pair") {
    return [
      {
        label: "УКАЗАТЕЛИ",
        meta: `${Math.max(0, step.right - step.left + 1)} кандидатов`,
        variant: "tp-vars",
        items: [
          { value: `L = ${step.left}`, title: `a[L] = ${step.values[step.left] ?? "—"}` },
          { value: `R = ${step.right}`, title: `a[R] = ${step.values[step.right] ?? "—"}` },
          { value: `Σ = ${step.sum ?? "—"}`, title: "Сумма a[L] + a[R]" }
        ]
      },
      {
        label: "ОТБРОШЕННЫЕ ЧИСЛА",
        meta: `${step.discarded.length} шт.`,
        items: step.discarded.map(index => ({ value: step.values[index], title: `Индекс ${index}` })),
        emptyText: "Пока ничего не отброшено"
      }
    ];
  }
  const windowValues = step.right >= step.left && !step.done ? step.values.slice(step.left, step.right + 1) : [];
  return [
    {
      label: "ОКНО",
      meta: `лимит ${step.limit}`,
      variant: "tp-vars",
      items: [
        { value: `L = ${step.left}`, title: "Левая граница" },
        { value: `R = ${Math.max(step.right, 0)}`, title: "Правая граница" },
        { value: `Σ = ${step.sum}`, title: "Сумма окна" },
        { value: `best = ${step.best}`, title: "Рекорд длины" }
      ]
    },
    {
      label: "ЧИСЛА В ОКНЕ",
      meta: `${windowValues.length} шт.`,
      items: windowValues,
      emptyText: step.done ? "Проход завершён" : "Окно пустое"
    }
  ];
}
