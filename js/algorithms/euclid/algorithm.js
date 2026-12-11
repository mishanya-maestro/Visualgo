const MAX = 1000000;

function readNumber(value, fallback) {
  const number = Math.abs(Math.trunc(Number(value)));
  return Number.isFinite(number) ? Math.min(MAX, number) : fallback;
}

export function createSteps(settings) {
  let a = readNumber(settings.a, 252);
  let b = readNumber(settings.b, 105);
  if (a === 0 && b === 0) {
    a = 252;
    b = 105;
  }
  return settings.mode === "extended" ? extendedSteps(a, b) : gcdSteps(a, b);
}

function gcdSteps(initialA, initialB) {
  const steps = [];
  const rows = [];
  let a = initialA;
  let b = initialB;
  const snapshot = (phase, text, code, details = {}) => steps.push({
    phase, text, code, mode: "gcd", a0: initialA, b0: initialB, a, b,
    rows: rows.map(row => ({ ...row })), current: null, result: null, ...details
  });

  snapshot("gcd-init",
    `Ищем НОД(${initialA}, ${initialB}). Ключевое свойство: НОД(a, b) = НОД(b, a mod b) — любой общий делитель a и b делит и остаток. Повторяем, пока второе число не станет нулём.`,
    `gcd(${initialA}, ${initialB})`);

  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    rows.push({ a, b, q, r });
    snapshot("gcd-step",
      `${a} = ${q} · ${b} + ${r}. Заменяем пару (${a}, ${b}) на (${b}, ${r}) — НОД от этого не меняется.`,
      `(a, b) = (${b}, ${a} % ${b}) = (${b}, ${r})`, { current: rows.length - 1 });
    a = b;
    b = r;
  }

  snapshot("gcd-done",
    `Второе число стало нулём, значит НОД(${initialA}, ${initialB}) = ${a}. Понадобилось ${rows.length} ${rows.length === 1 ? "деление" : rows.length < 5 ? "деления" : "делений"}: остаток уменьшается хотя бы вдвое за два шага, поэтому O(log min(a, b)).`,
    `return ${a}`, { result: { g: a }, a, b });
  return steps;
}

function extendedSteps(initialA, initialB) {
  const steps = [];
  const rows = [];
  const snapshot = (phase, text, code, details = {}) => steps.push({
    phase, text, code, mode: "extended", a0: initialA, b0: initialB,
    rows: rows.map(row => ({ ...row })), current: null, direction: "down", result: null, ...details
  });

  snapshot("ext-init",
    `Ищем НОД(${initialA}, ${initialB}) и такие целые x, y, что ${initialA}·x + ${initialB}·y = НОД. Сначала спускаемся рекурсией, как в обычном алгоритме, а на обратном пути восстанавливаем x и y.`,
    `extGcd(${initialA}, ${initialB})`);

  function ext(a, b) {
    const index = rows.length;
    if (b === 0) {
      rows.push({ a, b, q: null, x: 1, y: 0, g: a });
      snapshot("ext-base",
        `Дно рекурсии: b = 0. НОД(${a}, 0) = ${a}, и ${a}·1 + 0·0 = ${a}. Значит x = 1, y = 0.`,
        `return [${a}, 1, 0]`, { current: index, direction: "base" });
      return [a, 1, 0];
    }
    const q = Math.floor(a / b);
    rows.push({ a, b, q, x: null, y: null, g: null });
    snapshot("ext-down",
      `${a} = ${q} · ${b} + ${a % b}. Сначала решаем задачу для пары (${b}, ${a % b}), затем выразим ответ для (${a}, ${b}) через неё.`,
      `extGcd(${b}, ${a % b})`, { current: index, direction: "down" });
    const [g, x1, y1] = ext(b, a % b);
    const x = y1;
    const y = x1 - q * y1;
    Object.assign(rows[index], { x, y, g });
    snapshot("ext-up",
      `Из шага ниже: ${b}·${x1} + ${a % b}·${y1} = ${g}. Подставляем ${a % b} = ${a} − ${q}·${b}: x = y₁ = ${x}, y = x₁ − ${q}·y₁ = ${x1} − ${q}·${y1} = ${y}. Проверка: ${a}·${x} + ${b}·${y} = ${a * x + b * y}.`,
      `x = ${x}, y = ${y}`, { current: index, direction: "up" });
    return [g, x, y];
  }

  const [g, x, y] = ext(initialA, initialB);
  snapshot("ext-done",
    `Готово: НОД = ${g} и ${initialA}·(${x}) + ${initialB}·(${y}) = ${g}. Такие x, y используют для обратного по модулю и решения линейных диофантовых уравнений.`,
    `return [${g}, ${x}, ${y}]`, { current: 0, direction: "done", result: { g, x, y } });
  return steps;
}
