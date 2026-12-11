export const DEFAULT_VALUES = "3, 2, -1, 6, 5, 4, -3, 3, 7, 2";

export function parseValues(text) {
  const parsed = String(text ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite).map(Math.trunc).slice(0, 16);
  return parsed.length >= 2 ? parsed : DEFAULT_VALUES.split(",").map(Number);
}

function plural(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
export const lowbit = i => i & -i;
export const bitsFor = n => Math.max(1, Math.floor(Math.log2(n)) + 1);
export const binary = (i, bits) => i.toString(2).padStart(bits, "0");

function clamp(value, min, max, fallback) {
  const number = Math.trunc(Number(value));
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

export function createSteps(settings) {
  const mode = ["build", "query", "update"].includes(settings.mode) ? settings.mode : "build";
  const values = parseValues(settings.values);
  const n = values.length;
  const bits = bitsFor(n);
  const tree = new Array(n + 1).fill(0);
  const steps = [];
  let built = new Set();
  let path = [];
  let left = clamp(settings.left, 1, n, 1);
  let right = clamp(settings.right, 1, n, n);
  if (left > right) [left, right] = [right, left];
  const position = clamp(settings.position, 1, n, 1);
  const delta = clamp(settings.delta, -999, 999, 0);
  const context = { mode, n, bits, range: mode === "query" ? [left, right] : null, position: mode === "update" ? position : null, delta };
  const bin = i => binary(i, bits);

  function snapshot(phase, text, code, details = {}) {
    steps.push({
      phase, text, code, ...context,
      values: [...values], tree: [...tree], built: [...built], path: [...path],
      current: null, target: null, highlight: [], partial: null, result: null, terms: [],
      ...details
    });
  }

  if (mode === "build") {
    snapshot("build-init",
      `Создаём массив t из ${n} нулей (индексы с 1). Ячейка t[i] будет хранить сумму отрезка длиной i & -i, который заканчивается в i. Строим за O(n): каждую ячейку передаём единственному «родителю».`,
      `t = [0] × ${n}`);
    for (let i = 1; i <= n; i += 1) {
      tree[i] += values[i - 1];
      built.add(i);
      snapshot("build-add",
        `Добавляем a[${i}] = ${values[i - 1]} в t[${i}]. Теперь t[${i}] = ${tree[i]} — сюда уже пришли суммы всех ячеек, которые отвечают за части отрезка [${i - lowbit(i) + 1}..${i}].`,
        `t[${i}] += ${values[i - 1]} → ${tree[i]}`, { current: i, highlight: [i] });
      const j = i + lowbit(i);
      if (j <= n) {
        tree[j] += tree[i];
        snapshot("build-push",
          `i = ${i} = ${bin(i)}₂, младший бит i & -i = ${lowbit(i)}. Родитель — t[${i} + ${lowbit(i)}] = t[${j}]: его отрезок [${j - lowbit(j) + 1}..${j}] целиком содержит отрезок t[${i}]. Прибавляем ${tree[i]}.`,
          `t[${j}] += t[${i}] → ${tree[j]}`, { current: i, target: j });
      } else {
        snapshot("build-push",
          `i = ${i}, следующий индекс ${i} + ${lowbit(i)} = ${j} выходит за пределы массива. Ячейка t[${i}] никуда не передаётся.`,
          `${j} > ${n}`, { current: i });
      }
    }
    snapshot("build-done",
      `Дерево Фенвика построено за O(n). Каждая ячейка хранит сумму своего отрезка — полосы над массивом показывают, за какой отрезок отвечает каждая t[i].`,
      `t = [${tree.slice(1).join(", ")}]`);
    return steps;
  }

  for (let i = 1; i <= n; i += 1) {
    tree[i] += values[i - 1];
    const j = i + lowbit(i);
    if (j <= n) tree[j] += tree[i];
    built.add(i);
  }

  if (mode === "query") {
    const range = Array.from({ length: right - left + 1 }, (_, k) => left + k);
    snapshot("query-init",
      `Сумма на [${left}..${right}] = sum(${right}) − sum(${left - 1}). Каждая префиксная сумма собирается из O(log n) ячеек: на каждом шаге отбрасываем младший единичный бит индекса.`,
      `rangeSum(${left}, ${right})`, { highlight: range });

    const prefix = (r, sign) => {
      let result = 0;
      const terms = [];
      path = [];
      for (let i = r; i > 0; i -= lowbit(i)) {
        result += tree[i];
        terms.push(tree[i]);
        path.push(i);
        snapshot("query-step",
          `${sign} sum(${r}): i = ${i} = ${bin(i)}₂. Берём t[${i}] = ${tree[i]} — сумму [${i - lowbit(i) + 1}..${i}]. Отбрасываем младший бит: i − ${lowbit(i)} = ${i - lowbit(i)}.`,
          `result = ${result}; i = ${i - lowbit(i)}`, { current: i, highlight: range, partial: { r, result }, terms: [...terms] });
      }
      return result;
    };

    const sumRight = prefix(right, "Считаем");
    const sumLeft = left > 1 ? (() => {
      snapshot("query-switch",
        `sum(${right}) = ${sumRight}. Теперь вычтем всё, что левее отрезка: считаем sum(${left - 1}).`,
        `sum(${right}) = ${sumRight}`, { highlight: range, partial: { r: right, result: sumRight } });
      return prefix(left - 1, "Считаем");
    })() : 0;
    if (left === 1) {
      snapshot("query-switch",
        `sum(${right}) = ${sumRight}. Левая граница равна 1, поэтому sum(0) = 0 — вычитать нечего.`,
        `sum(0) = 0`, { highlight: range, partial: { r: right, result: sumRight } });
    }
    path = [];
    const result = sumRight - sumLeft;
    snapshot("query-done",
      `Сумма на [${left}..${right}] = ${sumRight} − ${sumLeft} = ${result}. Понадобилось O(log n) обращений вместо ${right - left + 1} сложений.`,
      `return ${sumRight} - ${sumLeft} = ${result}`, { highlight: range, result });
    return steps;
  }

  const oldValue = values[position - 1];
  snapshot("update-init",
    `Прибавляем ${delta} к a[${position}] (было ${oldValue}). Нужно обновить все ячейки, отрезки которых содержат позицию ${position}: переходим i += i & -i, пока не выйдем за n.`,
    `add(${position}, ${delta})`, { highlight: [position] });
  values[position - 1] += delta;
  for (let i = position; i <= n; i += lowbit(i)) {
    tree[i] += delta;
    path.push(i);
    snapshot("update-step",
      `i = ${i} = ${bin(i)}₂. Отрезок t[${i}] = [${i - lowbit(i) + 1}..${i}] содержит позицию ${position}: t[${i}] += ${delta} → ${tree[i]}. Дальше i + ${lowbit(i)} = ${i + lowbit(i)}.`,
      `t[${i}] += ${delta}; i = ${i + lowbit(i)}`, { current: i, highlight: [position] });
  }
  snapshot("update-done",
    `Готово: a[${position}] = ${values[position - 1]}. Обновлено ${path.length} ${plural(path.length, "ячейка", "ячейки", "ячеек")} — по одной на каждый уровень, O(log n).`,
    `a[${position}] = ${values[position - 1]}`, { highlight: [position], result: values[position - 1] });
  return steps;
}
