export const DEFAULT_OPS = "0-1, 2-3, 1-3, 4-5, 6-7, 5-7, 3-7, 8-9, 9-6";
const MAX_OPS = 12;

function plural(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const setsWord = count => plural(count, "множество", "множества", "множеств");

export function parseOps(text, n) {
  const ops = [];
  const pattern = /(\d+)\s*[-–—:]\s*(\d+)/g;
  let match;
  while ((match = pattern.exec(String(text ?? ""))) && ops.length < MAX_OPS) {
    const a = Number(match[1]);
    const b = Number(match[2]);
    if (a < n && b < n) ops.push([a, b]);
  }
  return ops;
}

export function createSteps(settings) {
  const n = Math.max(4, Math.min(12, Math.trunc(Number(settings.n)) || 10));
  const compress = settings.compress !== false;
  const bySize = settings.bySize !== false;
  const ops = parseOps(settings.ops, n);
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array(n).fill(1);
  const steps = [];
  let opIndex = -1;
  let current = null;
  let path = [];
  let roots = [];
  let changed = null;
  let link = null;
  let hops = 0;

  const components = () => parent.filter((p, i) => p === i).length;
  const snapshot = (phase, text, code, extra = {}) => steps.push({
    phase, text, code, n, ops, compress, bySize,
    parent: [...parent], size: [...size],
    opIndex, current, path: [...path], roots: [...roots], changed, link, hops,
    components: components(), ...extra
  });

  snapshot("init",
    `${n} элементов, каждый — отдельное множество: parent[i] = i. Выполним ${ops.length} ${plural(ops.length, "объединение", "объединения", "объединений")}. ${compress ? "Сжатие путей включено" : "Сжатие путей выключено"}, ${bySize ? "объединение по размеру включено" : "объединение по размеру выключено"}.`,
    `parent = [0..${n - 1}]`);

  function find(x, label) {
    path = [x];
    current = x;
    changed = null;
    while (parent[current] !== current) {
      snapshot("find-step",
        `find(${label}): parent[${current}] = ${parent[current]} ≠ ${current}, значит ${current} не корень. Поднимаемся к ${parent[current]}.`,
        `x = parent[${current}] = ${parent[current]}`);
      current = parent[current];
      path.push(current);
      hops += 1;
    }
    const root = current;
    snapshot("find-root",
      `parent[${root}] = ${root} — это корень, представитель множества элемента ${label}. ${path.length > 1 ? `Путь занял ${path.length - 1} ${plural(path.length - 1, "шаг", "шага", "шагов")}.` : "Элемент сам является корнем."}`,
      `return ${root}`);
    if (compress) {
      for (let i = path.length - 3; i >= 0; i -= 1) {
        const node = path[i];
        const old = parent[node];
        parent[node] = root;
        changed = node;
        current = node;
        snapshot("compress",
          `Сжатие путей: вершина ${node} висела на ${old}, теперь подвешиваем её прямо к корню ${root}. Следующий find(${node}) сделает один шаг.`,
          `parent[${node}] = ${root}`);
      }
      changed = null;
    }
    return root;
  }

  ops.forEach(([a, b], index) => {
    opIndex = index;
    roots = [];
    link = null;
    path = [];
    current = null;
    snapshot("union-start",
      `Операция ${index + 1}: union(${a}, ${b}). Сначала находим корни обоих элементов.`,
      `union(${a}, ${b})`);
    const ra = find(a, a);
    roots = [ra];
    const rb = find(b, b);
    roots = [ra, rb];
    path = [];
    current = null;
    if (ra === rb) {
      snapshot("union-same",
        `У ${a} и ${b} общий корень ${ra} — они уже в одном множестве. Ничего не делаем.`,
        `if (${ra} === ${rb}) return`);
      return;
    }
    let child = rb;
    let top = ra;
    if (bySize && size[ra] < size[rb]) [child, top] = [ra, rb];
    parent[child] = top;
    size[top] += size[child];
    link = [child, top];
    snapshot("union-link",
      bySize
        ? `Размеры множеств: ${size[top] - size[child]} у корня ${top} и ${size[child]} у корня ${child}. Подвешиваем меньшее под большее: parent[${child}] = ${top}. Так высота дерева растёт не больше чем до log n.`
        : `Подвешиваем корень ${child} под корень ${top}: parent[${child}] = ${top}. Без учёта размеров деревья могут вытягиваться в длинные цепочки.`,
      `parent[${child}] = ${top}`);
  });

  opIndex = ops.length;
  roots = [];
  link = null;
  path = [];
  current = null;
  const count = components();
  snapshot("done",
    `Все операции выполнены. Осталось ${count} ${setsWord(count)}. Всего подъёмов по родителям: ${hops}. С обеими оптимизациями операция в среднем почти O(1) — точнее, O(α(n)).`,
    `// ${count} ${setsWord(count)}`);
  return steps;
}
