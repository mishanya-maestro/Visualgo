export function createSteps({ count }) {
  const steps = [];
  const processed = [];
  let total = 0;

  steps.push({
    phase: "init",
    text: "Создаём переменную total и записываем в неё ноль.",
    code: "total = 0",
    total,
    current: null,
    processed: [...processed]
  });

  for (let number = 1; number <= count; number += 1) {
    total += number;
    processed.push(number);
    steps.push({
      phase: "add",
      text: `Прибавляем ${number}. Теперь сумма равна ${total}.`,
      code: `total = ${total - number} + ${number} = ${total}`,
      total,
      current: number,
      processed: [...processed]
    });
  }

  steps.push({
    phase: "done",
    text: `Все числа обработаны. Ответ: ${total}.`,
    code: `return ${total}`,
    total,
    current: null,
    processed: [...processed]
  });

  return steps;
}
