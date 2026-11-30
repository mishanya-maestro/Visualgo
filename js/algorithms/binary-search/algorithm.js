export function createSteps({ size, target }) {
  const length = Math.max(5, Math.min(15, Number(size) || 11));
  const sought = Math.max(0, Math.min(110, Number(target) || 0));
  const array = Array.from({ length }, (_, index) => 3 + index * 7);
  const compared = [];
  const steps = [];
  let left = 0;
  let right = array.length - 1;

  function snapshot(phase, details = {}) {
    steps.push({
      phase,
      array,
      target: sought,
      left,
      right,
      mid: null,
      foundIndex: null,
      compared: [...compared],
      ...details
    });
  }

  snapshot("init", {
    text: `Ищем ${sought}. В начале диапазон поиска включает весь массив: от индекса 0 до ${right}.`,
    code: `left = 0, right = ${right}`
  });

  while (left <= right) {
    snapshot("while", {
      text: `Границы не пересеклись: left = ${left}, right = ${right}. Продолжаем поиск.`,
      code: `${left} <= ${right}`
    });

    const mid = Math.floor((left + right) / 2);
    compared.push(mid);
    snapshot("calculate", {
      mid,
      text: `Берём средний индекс: ⌊(${left} + ${right}) / 2⌋ = ${mid}.`,
      code: `mid = ${mid}`
    });

    snapshot("compare", {
      mid,
      text: `Сравниваем array[${mid}] = ${array[mid]} с искомым числом ${sought}.`,
      code: `${array[mid]} ${array[mid] === sought ? "===" : "!=="} ${sought}`
    });

    if (array[mid] === sought) {
      snapshot("found", {
        mid,
        foundIndex: mid,
        text: `Значения совпали. Число ${sought} находится в массиве под индексом ${mid}.`,
        code: `return ${mid}`
      });
      return steps;
    }

    if (array[mid] < sought) {
      left = mid + 1;
      snapshot("move-right", {
        mid,
        text: `${array[mid]} меньше ${sought}. Отбрасываем левую половину и продолжаем с индекса ${left}.`,
        code: `left = ${mid} + 1 = ${left}`
      });
    } else {
      right = mid - 1;
      snapshot("move-left", {
        mid,
        text: `${array[mid]} больше ${sought}. Отбрасываем правую половину и заканчиваем индексом ${right}.`,
        code: `right = ${mid} - 1 = ${right}`
      });
    }
  }

  snapshot("not-found", {
    text: `Границы пересеклись: left = ${left}, right = ${right}. Числа ${sought} нет в массиве.`,
    code: "return -1"
  });
  return steps;
}
