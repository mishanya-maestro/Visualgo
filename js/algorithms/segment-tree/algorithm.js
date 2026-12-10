export const DEFAULT_VALUES = "5, 8, 6, 3, 2, 7, 2, 6";
const MIN_LENGTH = 2;
const MAX_LENGTH = 16;

export function parseValues(text) {
  const parsed = String(text ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite)
    .map(Math.trunc)
    .slice(0, MAX_LENGTH);
  return parsed.length >= MIN_LENGTH ? parsed : DEFAULT_VALUES.split(",").map(Number);
}

function clampIndex(value, n, fallback) {
  const number = Math.trunc(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(n - 1, number));
}

export const formatValue = value => (value === -Infinity ? "−∞" : value === null || value === undefined ? "?" : String(value));

function collectNodes(n) {
  const nodes = [];
  (function walk(v, tl, tr, depth) {
    nodes.push({ v, tl, tr, depth });
    if (tl === tr) return;
    const tm = Math.floor((tl + tr) / 2);
    walk(2 * v, tl, tm, depth + 1);
    walk(2 * v + 1, tm + 1, tr, depth + 1);
  })(1, 0, n - 1, 0);
  return nodes;
}

function buildSilently(tree, values, v, tl, tr) {
  if (tl === tr) {
    tree[v] = values[tl];
    return;
  }
  const tm = Math.floor((tl + tr) / 2);
  buildSilently(tree, values, 2 * v, tl, tm);
  buildSilently(tree, values, 2 * v + 1, tm + 1, tr);
  tree[v] = Math.max(tree[2 * v], tree[2 * v + 1]);
}

const seg = (tl, tr) => `[${tl}..${tr}]`;

function nodesWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "узел";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "узла";
  return "узлов";
}

export function createSteps(settings) {
  const mode = ["build", "query", "update"].includes(settings.mode) ? settings.mode : "build";
  const values = parseValues(settings.values);
  const n = values.length;
  const nodes = collectNodes(n);
  const tree = new Array(4 * n).fill(null);
  const steps = [];
  const stack = [];
  let marks = {};
  let returns = {};

  let left = clampIndex(settings.left, n, 0);
  let right = clampIndex(settings.right, n, n - 1);
  if (left > right) [left, right] = [right, left];
  const pos = clampIndex(settings.position, n, 0);
  const newValue = Number.isFinite(Number(settings.newValue)) ? Math.trunc(Number(settings.newValue)) : 0;

  const context = {
    mode, n, nodes,
    range: mode === "query" ? [left, right] : null,
    position: mode === "update" ? pos : null,
    newValue: mode === "update" ? newValue : null
  };

  function snapshot(phase, text, code, details = {}) {
    steps.push({
      phase, text, code, ...context,
      values: [...values],
      tree: [...tree],
      stack: stack.map(item => ({ ...item })),
      marks: { ...marks },
      returns: { ...returns },
      active: stack.length ? stack[stack.length - 1].v : null,
      highlight: [],
      result: null,
      ...details
    });
  }

  if (mode === "build") {
    snapshot("build-init",
      `Массив из ${n} элементов. Дерево пока пустое: каждый узел будет хранить максимум на своём отрезке. Начинаем с корня — он отвечает за весь массив ${seg(0, n - 1)}.`,
      `build(a, 1, 0, ${n - 1})`);

    (function build(v, tl, tr) {
      stack.push({ v, tl, tr });
      if (tl === tr) {
        tree[v] = values[tl];
        marks[v] = "done";
        snapshot("build-leaf",
          `Узел ${v} отвечает за один элемент ${seg(tl, tr)}. Это лист: записываем в него a[${tl}] = ${values[tl]}.`,
          `t[${v}] = a[${tl}] = ${values[tl]}`, { highlight: [tl] });
        stack.pop();
        return;
      }
      const tm = Math.floor((tl + tr) / 2);
      snapshot("build-split",
        `Узел ${v} отвечает за отрезок ${seg(tl, tr)}. Делим его пополам: левый сын ${2 * v} получит ${seg(tl, tm)}, правый ${2 * v + 1} — ${seg(tm + 1, tr)}.`,
        `tm = ${tm}`, { highlight: range(tl, tr) });
      build(2 * v, tl, tm);
      build(2 * v + 1, tm + 1, tr);
      tree[v] = Math.max(tree[2 * v], tree[2 * v + 1]);
      marks[v] = "done";
      snapshot("build-merge",
        `Оба сына узла ${v} готовы. Максимум на ${seg(tl, tr)} — это max(${tree[2 * v]}, ${tree[2 * v + 1]}) = ${tree[v]}.`,
        `t[${v}] = max(${tree[2 * v]}, ${tree[2 * v + 1]}) = ${tree[v]}`, { highlight: range(tl, tr) });
      stack.pop();
    })(1, 0, n - 1);

    snapshot("build-done",
      `Дерево построено: ${nodes.length} ${nodesWord(nodes.length)}, по одному на каждый отрезок. В корне — максимум всего массива: ${tree[1]}. Построение заняло O(n).`,
      `t[1] = ${tree[1]}`, { result: tree[1] });
    return steps;
  }

  buildSilently(tree, values, 1, 0, n - 1);

  if (mode === "query") {
    snapshot("query-init",
      `Дерево уже построено. Ищем максимум на отрезке ${seg(left, right)}. Спускаемся от корня и собираем ответ из узлов, целиком лежащих внутри запроса.`,
      `query(1, 0, ${n - 1}, ${left}, ${right})`, { highlight: range(left, right) });

    const result = (function query(v, tl, tr) {
      stack.push({ v, tl, tr });
      if (right < tl || tr < left) {
        marks[v] = "outside";
        returns[v] = -Infinity;
        snapshot("query-outside",
          `Узел ${v} ${seg(tl, tr)} не пересекается с ${seg(left, right)}. Он ничего не добавляет к ответу — возвращаем −∞.`,
          `${right} < ${tl} || ${tr} < ${left} → −∞`, { highlight: range(left, right) });
        stack.pop();
        return -Infinity;
      }
      if (left <= tl && tr <= right) {
        marks[v] = "inside";
        returns[v] = tree[v];
        snapshot("query-inside",
          `Узел ${v} ${seg(tl, tr)} целиком внутри ${seg(left, right)}. Не спускаемся ниже — берём готовый максимум ${tree[v]}.`,
          `return t[${v}] = ${tree[v]}`, { highlight: range(left, right) });
        stack.pop();
        return tree[v];
      }
      const tm = Math.floor((tl + tr) / 2);
      marks[v] = "partial";
      snapshot("query-split",
        `Узел ${v} ${seg(tl, tr)} пересекается с запросом лишь частично. Спрашиваем обоих сыновей: ${seg(tl, tm)} и ${seg(tm + 1, tr)}.`,
        `tm = ${tm}`, { highlight: range(left, right) });
      const a = query(2 * v, tl, tm);
      const b = query(2 * v + 1, tm + 1, tr);
      const answer = Math.max(a, b);
      returns[v] = answer;
      snapshot("query-combine",
        `Сыновья узла ${v} вернули ${formatValue(a)} и ${formatValue(b)}. Возвращаем наверх max = ${formatValue(answer)}.`,
        `max(${formatValue(a)}, ${formatValue(b)}) = ${formatValue(answer)}`, { highlight: range(left, right) });
      stack.pop();
      return answer;
    })(1, 0, n - 1);

    const used = Object.keys(marks).filter(v => marks[v] === "inside").length;
    snapshot("query-done",
      `Максимум на ${seg(left, right)} равен ${result}. Ответ собран из ${used} ${used === 1 ? "готового узла" : "готовых узлов"} — это O(log n), а не перебор ${right - left + 1} элементов.`,
      `return ${result}`, { highlight: range(left, right), result });
    return steps;
  }

  const oldValue = values[pos];
  snapshot("update-init",
    `Дерево уже построено. Меняем a[${pos}] с ${oldValue} на ${newValue}. Нужно обновить лист и всех его предков — только они содержат элемент ${pos}.`,
    `update(1, 0, ${n - 1}, ${pos}, ${newValue})`, { highlight: [pos] });

  (function update(v, tl, tr) {
    stack.push({ v, tl, tr });
    if (tl === tr) {
      tree[v] = newValue;
      values[pos] = newValue;
      marks[v] = "updated";
      snapshot("update-leaf",
        `Дошли до листа ${v} ${seg(tl, tr)}. Записываем новое значение: ${oldValue} → ${newValue}.`,
        `t[${v}] = ${newValue}`, { highlight: [pos] });
      stack.pop();
      return;
    }
    const tm = Math.floor((tl + tr) / 2);
    const goLeft = pos <= tm;
    marks[v] = "path";
    snapshot("update-descend",
      `Узел ${v} ${seg(tl, tr)}. Индекс ${pos} ${goLeft ? `≤ ${tm}` : `> ${tm}`}, поэтому идём в ${goLeft ? "левого" : "правого"} сына ${goLeft ? 2 * v : 2 * v + 1} ${goLeft ? seg(tl, tm) : seg(tm + 1, tr)}.`,
      `${pos} ${goLeft ? "<=" : ">"} ${tm} → update(${goLeft ? 2 * v : 2 * v + 1})`, { highlight: [pos] });
    if (goLeft) update(2 * v, tl, tm);
    else update(2 * v + 1, tm + 1, tr);
    const previous = tree[v];
    tree[v] = Math.max(tree[2 * v], tree[2 * v + 1]);
    marks[v] = "updated";
    snapshot("update-merge",
      `Пересчитываем узел ${v} ${seg(tl, tr)}: max(${tree[2 * v]}, ${tree[2 * v + 1]}) = ${tree[v]}${previous === tree[v] ? " — значение не изменилось" : ` (было ${previous})`}.`,
      `t[${v}] = max(${tree[2 * v]}, ${tree[2 * v + 1]}) = ${tree[v]}`, { highlight: [pos] });
    stack.pop();
  })(1, 0, n - 1);

  const touched = Object.keys(marks).length;
  snapshot("update-done",
    `Обновление завершено: изменено ${touched} ${nodesWord(touched)} — по одному на каждом уровне, то есть O(log n). Максимум всего массива теперь ${tree[1]}.`,
    `a[${pos}] = ${newValue}`, { highlight: [pos], result: tree[1] });
  return steps;
}

function range(from, to) {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}
