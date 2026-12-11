export function getStatePanels(step) {
  if (step.mode === "extended") {
    const depth = step.rows.length;
    return [
      {
        label: "РЕЗУЛЬТАТ",
        meta: step.result ? "найден" : "считаем",
        variant: "euclid-vars",
        items: step.result
          ? [{ value: `g = ${step.result.g}`, title: "НОД" }, { value: `x = ${step.result.x}`, title: "Коэффициент при a" }, { value: `y = ${step.result.y}`, title: "Коэффициент при b" }]
          : [{ value: "g = ?" }, { value: "x = ?" }, { value: "y = ?" }]
      },
      {
        label: "СТЕК РЕКУРСИИ",
        meta: `глубина ${depth}`,
        variant: "euclid-vars",
        items: step.rows.filter(row => row.x === null).map(row => ({ value: `(${row.a}, ${row.b})`, title: "Ждёт результата снизу" })),
        emptyText: step.result ? "Рекурсия завершена" : "Ещё не вызвана"
      }
    ];
  }
  return [
    {
      label: "ТЕКУЩАЯ ПАРА",
      meta: step.result ? "b = 0" : "b ≠ 0",
      variant: "euclid-vars",
      items: [{ value: `a = ${step.a}`, title: "Первое число" }, { value: `b = ${step.b}`, title: "Второе число" }]
    },
    {
      label: "ОСТАТКИ",
      meta: `${step.rows.length} делений`,
      items: step.rows.map(row => row.r),
      emptyText: "Делений ещё не было"
    }
  ];
}
