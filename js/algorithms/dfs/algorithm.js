import { createGraph, edgeKey, graphPresets } from "../../data/graphs.js";
import { plural } from "../../core/format.js";

export function createSteps({ preset, startNode }) {
  const graph = createGraph(graphPresets[preset]);
  const pending = [startNode];
  const visited = new Set();
  const order = [];
  const traversed = new Set();
  const steps = [];

  function snapshot(phase, details = {}) {
    steps.push({
      phase,
      pending: [...pending],
      visited: [...visited],
      order: [...order],
      traversed: [...traversed],
      current: null,
      activeEdge: null,
      ...details
    });
  }

  snapshot("init", {
    text: `Помещаем ${startNode} в стек. Множество посещённых вершин пока пусто.`,
    code: `stack = [${startNode}]`
  });

  while (pending.length > 0) {
    snapshot("while", {
      text: `В стеке ${pending.length} ${plural(pending.length, ["вершина", "вершины", "вершин"])} — продолжаем обход.`,
      code: `stack.length = ${pending.length}`
    });

    const node = pending.pop();
    snapshot("pop", {
      current: node,
      text: `Извлекаем ${node} с вершины стека. Теперь проверим, посещали ли её раньше.`,
      code: `node = '${node}'`
    });

    if (visited.has(node)) {
      snapshot("skip", {
        current: node,
        text: `${node} уже есть среди посещённых. Пропускаем её и возвращаемся к стеку.`,
        code: `visited.has('${node}') = true`
      });
      continue;
    }

    visited.add(node);
    snapshot("visit", {
      current: node,
      text: `Встретили ${node} впервые. Отмечаем вершину как посещённую.`,
      code: `visited.add('${node}')`
    });

    order.push(node);
    snapshot("order", {
      current: node,
      text: `Записываем ${node} в порядок обхода на позицию ${order.length}.`,
      code: `order = [${order.join(", ")}]`
    });

    const neighbors = [...graph[node]].reverse();
    snapshot("neighbors", {
      current: node,
      text: neighbors.length
        ? `Соседи ${node}: ${[...neighbors].reverse().join(", ")}. Добавляем в обратном порядке, чтобы обход шёл слева направо.`
        : `У вершины ${node} нет соседей — это тупик.`,
      code: `neighbors = [${neighbors.join(", ")}]`
    });

    for (const next of neighbors) {
      if (visited.has(next)) continue;
      pending.push(next);
      traversed.add(edgeKey(node, next));
      snapshot("push", {
        current: node,
        activeEdge: edgeKey(node, next),
        text: `Добавляем ${next} в стек. После обхода остальных ветвей алгоритм вернётся к ней.`,
        code: `stack.push('${next}')`
      });
    }
  }

  snapshot("done", {
    text: `Стек пуст — все достижимые вершины посещены. Порядок обхода: ${order.join(" → ")}.`,
    code: `return [${order.join(", ")}]`
  });
  return steps;
}
