export const DEFAULT_VALUES = "7, 2, 9, 4, 6, 1, 8, 5, 3, 7, 6, 2";
const MAX_LENGTH = 16;

export function parseValues(text) {
  const parsed = String(text ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite)
    .map(Math.trunc)
    .slice(0, MAX_LENGTH);
  return parsed.length >= 2 ? parsed : DEFAULT_VALUES.split(",").map(Number);
}

function clampIndex(value, n, fallback) {
  const number = Math.trunc(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(n - 1, number));
}

export function createSteps(settings) {
  const mode = settings.mode === "query" ? "query" : "build";
  const values = parseValues(settings.values);
  const n = values.length;
  const levels = Math.floor(Math.log2(n)) + 1;
  const table = Array.from({ length: levels }, (_, k) => new Array(n - (1 << k) + 1).fill(null));
  const steps = [];
  let left = clampIndex(settings.left, n, 0);
  let right = clampIndex(settings.right, n, n - 1);
  if (left > right) [left, right] = [right, left];

  const snapshot = (phase, text, code, extra = {}) => steps.push({
    phase, text, code, mode, values, n, levels,
    table: table.map(row => [...row]),
    current: null, sources: [], range: null, blocks: [], result: null,
    query: mode === "query" ? [left, right] : null,
    ...extra
  });

  table[0] = [...values];
  if (mode === "build") {
    snapshot("build-init",
      `Массив из ${n} элементов. Строка k хранит минимумы на всех отрезках длины 2^k. Строка k = 0 — это сам массив. Всего строк: ${levels}.`,
      "st[0] = a");
  }

  for (let k = 1; k < levels; k += 1) {
    const half = 1 << (k - 1);
    for (let i = 0; i + (1 << k) <= n; i += 1) {
      const a = table[k - 1][i];
      const b = table[k - 1][i + half];
      table[k][i] = Math.min(a, b);
      if (mode === "build") {
        snapshot("build-cell",
          `st[${k}][${i}] — минимум на отрезке [${i}..${i + (1 << k) - 1}] длины ${1 << k}. Он склеивается из двух половин длины ${half}: st[${k - 1}][${i}] = ${a} и st[${k - 1}][${i + half}] = ${b}. Минимум — ${table[k][i]}.`,
          `st[${k}][${i}] = min(${a}, ${b}) = ${table[k][i]}`,
          { current: [k, i], sources: [[k - 1, i], [k - 1, i + half]], range: [i, i + (1 << k) - 1] });
      }
    }
  }

  if (mode === "build") {
    const cells = table.reduce((sum, row) => sum + row.length, 0);
    snapshot("build-done",
      `Таблица построена: ${cells} значений, это O(n log n) памяти и времени. Теперь минимум на любом отрезке находится за O(1) — двумя перекрывающимися блоками.`,
      `// ${levels} строк, ${cells} значений`);
    return steps;
  }

  const length = right - left + 1;
  snapshot("query-init",
    `Таблица уже построена. Ищем минимум на [${left}..${right}] — это ${length} ${length === 1 ? "элемент" : length < 5 ? "элемента" : "элементов"}.`,
    `query(${left}, ${right})`, { range: [left, right] });

  const k = Math.floor(Math.log2(length));
  snapshot("query-log",
    `Берём наибольшую степень двойки, которая помещается в отрезок: k = ⌊log₂ ${length}⌋ = ${k}, блок длины ${1 << k}. Двух таких блоков хватит, чтобы покрыть весь отрезок.`,
    `k = log2(${length}) = ${k}`, { range: [left, right] });

  const second = right - (1 << k) + 1;
  const a = table[k][left];
  const b = table[k][second];
  const overlap = left + (1 << k) - 1 >= second;
  snapshot("query-blocks",
    `Левый блок [${left}..${left + (1 << k) - 1}] → st[${k}][${left}] = ${a}. Правый блок [${second}..${right}] → st[${k}][${second}] = ${b}. ${second > left && overlap ? "Блоки перекрываются, но для минимума это не страшно: элемент, посчитанный дважды, ответ не меняет." : "Блоки совпадают или стыкуются — отрезок покрыт полностью."}`,
    `min(st[${k}][${left}], st[${k}][${second}])`,
    { range: [left, right], blocks: [[left, left + (1 << k) - 1], [second, right]], sources: [[k, left], [k, second]] });

  const result = Math.min(a, b);
  snapshot("query-done",
    `Минимум на [${left}..${right}] равен ${result}. Ответ получен за O(1): одно вычисление логарифма и два обращения к таблице.`,
    `return ${result}`,
    { range: [left, right], blocks: [[left, left + (1 << k) - 1], [second, right]], sources: [[k, left], [k, second]], result });
  return steps;
}
