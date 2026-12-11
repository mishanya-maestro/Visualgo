export const DEFAULT_PAIR = "1, 3, 4, 6, 8, 11, 13, 15";
export const DEFAULT_WINDOW = "2, 1, 5, 1, 3, 2, 4, 1, 1, 6";

function parse(text, fallback) {
  const parsed = String(text ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite).map(Math.trunc).slice(0, 16);
  return parsed.length >= 2 ? parsed : fallback.split(",").map(Number);
}

function plural(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
const toInt = (value, fallback) => (Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : fallback);

export function createSteps(settings) {
  return settings.mode === "window" ? windowSteps(settings) : pairSteps(settings);
}

function pairSteps(settings) {
  const raw = parse(settings.pairValues, DEFAULT_PAIR);
  const values = [...raw].sort((a, b) => a - b);
  const wasSorted = raw.every((value, index) => value === values[index]);
  const target = toInt(settings.target, 19);
  const steps = [];
  let left = 0;
  let right = values.length - 1;
  const discarded = new Set();

  const snapshot = (phase, text, code, details = {}) => steps.push({
    phase, text, code, mode: "pair", values, target, left, right,
    sum: null, found: null, discarded: [...discarded], ...details
  });

  snapshot("pair-init",
    `${wasSorted ? "Массив уже отсортирован" : "Сначала сортируем массив по возрастанию"} — без этого метод не работает. Ищем два числа с суммой ${target}: левый указатель ставим на начало, правый — на конец.`,
    `left = 0, right = ${right}`);

  while (left < right) {
    const sum = values[left] + values[right];
    snapshot("pair-compare",
      `Складываем крайние числа: a[${left}] + a[${right}] = ${values[left]} + ${values[right]} = ${sum}. Сравниваем с целью ${target}.`,
      `${sum} ${sum === target ? "===" : sum < target ? "<" : ">"} ${target}`, { sum });
    if (sum === target) {
      snapshot("pair-found",
        `Нашли пару: ${values[left]} + ${values[right]} = ${target} (индексы ${left} и ${right}). Каждый шаг отбрасывал одно число, поэтому всего не больше n шагов — O(n) вместо O(n²) перебора.`,
        `return [${left}, ${right}]`, { sum, found: [left, right] });
      return steps;
    }
    if (sum < target) {
      discarded.add(left);
      left += 1;
      snapshot("pair-inc-left",
        `Сумма ${sum} меньше ${target}. Даже с самым большим оставшимся числом a[${right}] пара для ${values[left - 1]} слишком мала — отбрасываем его и двигаем левый указатель вправо.`,
        `left++ → ${left}`, { sum });
    } else {
      discarded.add(right);
      right -= 1;
      snapshot("pair-dec-right",
        `Сумма ${sum} больше ${target}. Даже с самым маленьким оставшимся числом a[${left}] пара для ${values[right + 1]} слишком велика — отбрасываем его и двигаем правый указатель влево.`,
        `right-- → ${right}`, { sum });
    }
  }

  snapshot("pair-not-found",
    `Указатели встретились: пары с суммой ${target} в массиве нет. Проверка заняла ${values.length - 1} ${plural(values.length - 1, "сдвиг", "сдвига", "сдвигов")} — O(n).`,
    "return null");
  return steps;
}

function windowSteps(settings) {
  const values = parse(settings.windowValues, DEFAULT_WINDOW).map(Math.abs);
  const limit = Math.max(0, toInt(settings.limit, 8));
  const steps = [];
  let left = 0;
  let right = -1;
  let sum = 0;
  let best = 0;
  let bestRange = null;

  const snapshot = (phase, text, code, details = {}) => steps.push({
    phase, text, code, mode: "window", values, limit, left, right, sum, best,
    bestRange: bestRange ? [...bestRange] : null, ...details
  });

  snapshot("window-init",
    `Ищем самый длинный подотрезок с суммой не больше ${limit}. Все числа неотрицательные: расширение окна сумму только увеличивает, сужение — только уменьшает. Поэтому оба указателя двигаются лишь вправо.`,
    "left = 0, sum = 0, best = 0");

  for (right = 0; right < values.length; right += 1) {
    sum += values[right];
    snapshot("window-expand",
      `Расширяем окно вправо: добавляем a[${right}] = ${values[right]}. Сумма окна [${left}..${right}] = ${sum}${sum > limit ? ` — больше ${limit}` : ""}.`,
      `sum += ${values[right]} → ${sum}`);
    while (sum > limit) {
      sum -= values[left];
      left += 1;
      snapshot("window-shrink",
        `Сумма превышает ${limit}, сужаем окно слева: убираем a[${left - 1}] = ${values[left - 1]}. Теперь окно [${left}..${right}], сумма ${sum}.`,
        `sum -= ${values[left - 1]}; left++ → ${left}`);
    }
    const length = right - left + 1;
    if (length > best) {
      best = length;
      bestRange = [left, right];
      snapshot("window-record",
        `Окно [${left}..${right}] подходит (сумма ${sum} ≤ ${limit}) и длиннее прежнего рекорда: best = ${best}.`,
        `best = max(best, ${length}) = ${best}`);
    } else {
      snapshot("window-record",
        `Окно [${left}..${right}] длиной ${length} подходит, но рекорд ${best} не побит.`,
        `best = max(${best}, ${length}) = ${best}`);
    }
  }

  right = values.length - 1;
  snapshot("window-done",
    bestRange
      ? `Самый длинный подходящий подотрезок — [${bestRange[0]}..${bestRange[1]}], длина ${best}. Каждый указатель прошёл массив не больше одного раза: O(n).`
      : `Ни одно число не помещается в лимит ${limit}: ответ 0.`,
    `return ${best}`, { done: true });
  return steps;
}
