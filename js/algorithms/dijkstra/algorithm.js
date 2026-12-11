import { dijkstraGraphs } from "./graphs.js";
import { buildAdjacency, weightedEdgeKey } from "../_shared/weighted-graph.js";

const fmt = value => (value === Infinity ? "∞" : String(value));

export function createSteps(settings) {
  const graph = dijkstraGraphs[settings.preset] || dijkstraGraphs.classic;
  const names = Object.keys(graph.nodes);
  const start = names.includes(settings.startNode) ? settings.startNode : names[0];
  const adjacency = buildAdjacency(graph);
  const dist = Object.fromEntries(names.map(name => [name, Infinity]));
  const parent = {};
  const done = new Set();
  let queue = [];
  const steps = [];

  const sortQueue = () => queue.sort((x, y) => x[0] - y[0] || x[1].localeCompare(y[1]));
  const treeEdges = () => Object.entries(parent).map(([v, u]) => weightedEdgeKey(u, v));
  const snapshot = (phase, text, code, details = {}) => steps.push({
    phase, text, code, preset: settings.preset in dijkstraGraphs ? settings.preset : "classic", start,
    dist: { ...dist }, done: [...done], queue: queue.map(item => [...item]), parent: { ...parent },
    tree: treeEdges(), current: null, neighbor: null, activeEdge: null, edgeResult: null, ...details
  });

  dist[start] = 0;
  queue.push([0, start]);
  snapshot("init",
    `Расстояние до старта ${start} равно 0, до остальных вершин — ∞. Кладём (0, ${start}) в очередь с приоритетом: она всегда выдаёт вершину с наименьшим известным расстоянием.`,
    `dist[${start}] = 0; pq.push([0, ${start}])`);

  while (queue.length) {
    sortQueue();
    const [d, u] = queue.shift();
    if (d > dist[u]) {
      snapshot("skip",
        `Достали (${d}, ${u}), но dist[${u}] уже равно ${dist[u]} < ${d}. Это устаревшая запись — к ${u} нашли путь короче. Пропускаем.`,
        `${d} > dist[${u}] = ${dist[u]} → continue`, { current: u });
      continue;
    }
    done.add(u);
    snapshot("pop",
      `Достаём из очереди вершину ${u} с наименьшим расстоянием ${d}. Все рёбра неотрицательны, поэтому короче к ${u} уже не прийти — расстояние окончательное. Проверяем её соседей.`,
      `[d, u] = [${d}, ${u}]`, { current: u });

    adjacency[u].forEach(([v, w]) => {
      const edge = weightedEdgeKey(u, v);
      const candidate = dist[u] + w;
      if (candidate < dist[v]) {
        const previous = dist[v];
        dist[v] = candidate;
        parent[v] = u;
        queue.push([candidate, v]);
        snapshot("relax",
          `Ребро ${u} → ${v} весом ${w}: ${dist[u]} + ${w} = ${candidate} < ${fmt(previous)}. Нашли путь короче — обновляем dist[${v}] = ${candidate} и кладём (${candidate}, ${v}) в очередь.`,
          `dist[${v}] = ${dist[u]} + ${w} = ${candidate}`, { current: u, neighbor: v, activeEdge: edge, edgeResult: "active" });
      } else {
        snapshot("no-relax",
          `Ребро ${u} → ${v} весом ${w}: ${dist[u]} + ${w} = ${candidate} ≥ ${fmt(dist[v])}. Путь через ${u} не короче — ничего не меняем.`,
          `${candidate} >= dist[${v}] = ${fmt(dist[v])}`, { current: u, neighbor: v, activeEdge: edge, edgeResult: "rejected" });
      }
    });
  }

  const reachable = names.filter(name => dist[name] !== Infinity).length;
  snapshot("done",
    `Очередь пуста. Кратчайшие расстояния от ${start}: ${names.map(name => `${name} = ${fmt(dist[name])}`).join(", ")}. Бирюзовые рёбра образуют дерево кратчайших путей${reachable < names.length ? "; недостижимые вершины остались с ∞" : ""}.`,
    "return dist");
  return steps;
}
