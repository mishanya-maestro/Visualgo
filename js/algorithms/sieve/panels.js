export function getStatePanels(step) {
  return [
    {
      label: "ТЕКУЩИЕ ПЕРЕМЕННЫЕ",
      meta: `${step.crossed} вычеркнуто`,
      variant: "sieve-vars",
      items: [
        { value: `p = ${step.p ?? "—"}`, title: "Текущее простое" },
        { value: `m = ${step.m ?? "—"}`, title: "Текущее кратное" },
        { value: `√N ≈ ${Math.floor(Math.sqrt(step.limit))}`, title: "Граница внешнего цикла" }
      ]
    },
    {
      label: "НАЙДЕННЫЕ ПРОСТЫЕ",
      meta: `${step.primes.length} чисел`,
      items: step.primes,
      emptyText: "Простые пока не найдены"
    }
  ];
}
