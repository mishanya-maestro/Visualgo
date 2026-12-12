import { hldTrees, treeSize } from "./trees.js";

export const formatValue = value => (value === -Infinity ? "−∞" : value === null || value === undefined ? "?" : String(value));

function clampNode(value, n, fallback) {
  const number = Math.trunc(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(n - 1, number));
}

function plural(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const chainsWord = count => plural(count, "цепочка", "цепочки", "цепочек");
const requestsWord = count => plural(count, "запрос", "запроса", "запросов");

// Полная декомпозиция без шагов — нужна режиму запроса.
function decomposeSilently(n, children) {
  const parent = new Array(n).fill(-1);
  const depth = new Array(n).fill(0);
  const size = new Array(n).fill(1);
  const heavy = new Array(n).fill(-1);
  const head = new Array(n).fill(0);
  const pos = new Array(n).fill(0);
  (function dfs(v) {
    for (const c of children(v)) {
      parent[c] = v;
      depth[c] = depth[v] + 1;
      dfs(c);
      size[v] += size[c];
      if (heavy[v] === -1 || size[c] > size[heavy[v]]) heavy[v] = c;
    }
  })(0);
  let cur = 0;
  (function decompose(v, h) {
    head[v] = h;
    pos[v] = cur++;
    if (heavy[v] !== -1) decompose(heavy[v], h);
    for (const c of children(v)) if (c !== heavy[v]) decompose(c, c);
  })(0, 0);
  return { parent, depth, size, heavy, head, pos };
}

export function createSteps(settings) {
  const mode = ["query", "update"].includes(settings.mode) ? settings.mode : "decompose";
  const treeKey = hldTrees[settings.tree] ? settings.tree : "classic";
  const tree = hldTrees[treeKey];
  const n = treeSize(tree);
  const values = tree.values;
  const children = v => tree.children[v] || [];
  const steps = [];

  if (mode === "decompose") {
    const parent = new Array(n).fill(-1);
    const depth = new Array(n).fill(0);
    const size = new Array(n).fill(null);
    const heavy = new Array(n).fill(null);
    const head = new Array(n).fill(null);
    const pos = new Array(n).fill(null);
    const base = new Array(n).fill(null);
    const chains = [];
    let current = null;

    const snapshot = (phase, text, code, extra = {}) => steps.push({
      phase, text, code, mode, tree: treeKey, n, values,
      parent: [...parent], depth: [...depth], size: [...size], heavy: [...heavy],
      head: [...head], pos: [...pos], base: [...base],
      chains: chains.map(chain => [...chain]),
      current, ...extra
    });

    snapshot("init",
      `Дерево из ${n} вершин с корнем 0. Цель — разрезать его на цепочки так, чтобы любой путь проходил не больше чем через O(log n) цепочек. Первый обход DFS посчитает размеры поддеревьев.`,
      "dfsSize(0, -1)");

    (function dfsSize(v) {
      size[v] = 1;
      heavy[v] = -1;
      for (const c of children(v)) {
        parent[c] = v;
        depth[c] = depth[v] + 1;
        dfsSize(c);
        size[v] += size[c];
        if (heavy[v] === -1 || size[c] > size[heavy[v]]) heavy[v] = c;
      }
      current = v;
      const kids = children(v);
      if (!kids.length) {
        snapshot("size",
          `Вершина ${v} — лист: size[${v}] = 1, тяжёлого сына нет.`,
          `size[${v}] = 1`);
      } else {
        const sizes = kids.map(c => `size[${c}] = ${size[c]}`).join(", ");
        snapshot("size",
          `Все сыновья вершины ${v} посчитаны: ${sizes}. Значит size[${v}] = ${size[v]}. Тяжёлый сын — ${heavy[v]}, у него самое большое поддерево. Ребро ${v} — ${heavy[v]} станет тяжёлым.`,
          `size[${v}] = ${size[v]}, heavy[${v}] = ${heavy[v]}`);
      }
    })(0);

    snapshot("dfs2",
      `Размеры известны. Второй обход раздаёт позиции: из каждой вершины сначала идём в тяжёлого сына, поэтому вся цепочка получит подряд идущие позиции в массиве base.`,
      "decompose(0, 0)");

    let cur = 0;
    (function decompose(v, h) {
      head[v] = h;
      pos[v] = cur++;
      base[pos[v]] = values[v];
      current = v;
      if (v === h) {
        chains.push([v]);
        snapshot("chain-start",
          v === 0
            ? `Корень 0 начинает первую цепочку. pos[0] = 0, в base[0] кладём его значение ${values[0]}.`
            : `Вершина ${v} — лёгкий сын вершины ${parent[v]}, поэтому начинает новую цепочку (№${chains.length}). head[${v}] = ${v}, pos[${v}] = ${pos[v]}.`,
          `head[${v}] = ${v}, pos[${v}] = ${pos[v]}`);
      } else {
        chains[chains.length - 1].push(v);
        snapshot("chain-extend",
          `Вершина ${v} — тяжёлый сын ${parent[v]}, продолжает цепочку с головой ${h}. pos[${v}] = ${pos[v]} — сразу после родителя.`,
          `head[${v}] = ${h}, pos[${v}] = ${pos[v]}`);
      }
      if (heavy[v] !== -1) decompose(heavy[v], h);
      for (const c of children(v)) if (c !== heavy[v]) decompose(c, c);
    })(0, 0);

    current = null;
    const longest = Math.max(...chains.map(chain => chain.length));
    snapshot("done",
      `Готово: ${chains.length} ${chainsWord(chains.length)}, самая длинная — ${longest} ${plural(longest, "вершина", "вершины", "вершин")}. Каждая цепочка — непрерывный отрезок base, поэтому над base можно построить дерево отрезков и отвечать на запросы на путях.`,
      `base = [${base.join(", ")}]`);
    return steps;
  }

  const info = decomposeSilently(n, children);
  const { parent, depth, head, pos } = info;
  const base = new Array(n);
  for (let v = 0; v < n; v += 1) base[pos[v]] = values[v];
  const chains = [];
  (function collect(v) {
    if (head[v] === v) chains.push([]);
    chains[chains.length - 1].push(v);
    if (info.heavy[v] !== -1) collect(info.heavy[v]);
    for (const c of children(v)) if (c !== info.heavy[v]) collect(c);
  })(0);

  const startU = clampNode(settings.u, n, 0);
  const startV = clampNode(settings.v, n, n - 1);
  const isUpdate = mode === "update";
  const deltaNumber = Math.trunc(Number(settings.delta));
  const delta = Number.isFinite(deltaNumber) ? deltaNumber : 0;
  const signed = delta >= 0 ? `+${delta}` : `${delta}`;
  const p = isUpdate ? "update" : "query";
  const current = [...values];
  let a = startU;
  let b = startV;
  let res = -Infinity;
  const requests = [];
  const covered = new Set();

  const snapshot = (phase, text, code, extra = {}) => steps.push({
    phase, text, code, mode, tree: treeKey, n,
    values: [...current],
    ...info, parent, base: [...base], chains,
    u: startU, v: startV, a, b, res, delta,
    requests: requests.map(item => ({ ...item })),
    covered: [...covered],
    activeRange: null, swapped: false, ...extra
  });

  snapshot(`${p}-init`,
    isUpdate
      ? `Прибавляем ${signed} ко всем вершинам на пути ${startU} — ${startV}. Путь разбивается на отрезки base, и к каждому применяем прибавление на отрезке в дереве отрезков с ленивыми операциями.`
      : `Ищем максимум на пути ${startU} — ${startV}. Декомпозиция уже построена, над base стоит дерево отрезков. Поднимаем указатели a и b по цепочкам, пока они не окажутся в одной.`,
    isUpdate ? `updatePath(${startU}, ${startV}, ${delta})` : `queryPath(${startU}, ${startV})`);

  // Обрабатывает отрезок base[l..r]: в запросе берёт максимум, в обновлении прибавляет delta.
  const apply = (l, r) => {
    for (let v = 0; v < n; v += 1) {
      if (pos[v] < l || pos[v] > r) continue;
      covered.add(v);
      if (isUpdate) current[v] += delta;
    }
    if (isUpdate) {
      for (let i = l; i <= r; i += 1) base[i] += delta;
      return null;
    }
    const part = Math.max(...base.slice(l, r + 1));
    res = Math.max(res, part);
    return part;
  };
  const pieceText = (l, r, part) => isUpdate
    ? `Прибавляем ${signed} на отрезке base[${l}..${r}].`
    : `Это отрезок base[${l}..${r}], максимум ${part}.`;
  const pieceCode = (l, r) => isUpdate ? `seg.add(${l}, ${r}, ${delta})` : `res = max(res, seg.query(${l}, ${r})) = ${res}`;

  while (head[a] !== head[b]) {
    let swapped = false;
    if (depth[head[a]] < depth[head[b]]) {
      [a, b] = [b, a];
      swapped = true;
    }
    const l = pos[head[a]];
    const r = pos[a];
    const part = apply(l, r);
    requests.push({ l, r, value: part, from: a, to: head[a] });
    const fromNode = a;
    snapshot(`${p}-jump`,
      `head[a] ≠ head[b] — указатели в разных цепочках. ${swapped ? "Голова цепочки b глубже, поэтому меняем указатели местами. " : ""}Поднимаем a = ${fromNode}: голова её цепочки (${head[fromNode]}) не выше головы цепочки b. Берём кусок ${head[fromNode] === fromNode ? `из одной вершины ${fromNode}` : `от ${head[fromNode]} до ${fromNode}`}. ${pieceText(l, r, part)} ${parent[head[fromNode]] === -1 ? "" : `Прыгаем в родителя головы: a = ${parent[head[fromNode]]}.`}`,
      pieceCode(l, r),
      { activeRange: [l, r], swapped, a: fromNode, jumpTo: parent[head[fromNode]] });
    a = parent[head[a]];
  }

  if (depth[a] > depth[b]) [a, b] = [b, a];
  const l = pos[a];
  const r = pos[b];
  const part = apply(l, r);
  requests.push({ l, r, value: part, from: b, to: a });
  snapshot(`${p}-same`,
    `Теперь a = ${a} и b = ${b} в одной цепочке. ${a === b ? "Это одна вершина." : `Вершина ${a} выше, участок пути идёт от неё до ${b}.`} ${pieceText(l, r, part)}`,
    pieceCode(l, r),
    { activeRange: [l, r] });

  const pieces = `${requests.length} ${plural(requests.length, "отрезок", "отрезка", "отрезков")} base`;
  if (isUpdate) {
    snapshot("update-done",
      `Готово: все ${covered.size} ${plural(covered.size, "вершина", "вершины", "вершин")} пути ${startU} — ${startV} получили ${signed}. Путь разбился на ${pieces}, каждое прибавление на отрезке стоит O(log n), всего O(log² n).`,
      `updatePath(${startU}, ${startV}, ${delta})`,
      { result: delta });
    return steps;
  }
  snapshot("query-done",
    `Максимум на пути ${startU} — ${startV} равен ${res}. Путь разбился на ${pieces}, поэтому понадобилось ${requests.length} ${requestsWord(requests.length)} к дереву отрезков — O(log² n) в худшем случае.`,
    `return ${res}`,
    { result: res });
  return steps;
}
