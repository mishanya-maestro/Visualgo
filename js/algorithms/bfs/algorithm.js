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
    text: `Помещаем ${startNode} в очередь. Множество посещённых вершин пока пусто.`,
    code: `queue = [${startNode}]`
  });

  while (pending.length > 0) {
    snapshot("while", {
      text: `В очереди ${pending.length} ${plural(pending.length, ["вершина", "вершины", "вершин"])} — продолжаем обход.`,
      code: `queue.length = ${pending.length}`
    });

    const node = pending.shift();
    snapshot("pop", {
      current: node,
      text: `Извлекаем ${node} из начала очереди. Она попала туда раньше остальных.`,
      code: `node = '${node}'`
    });

    if (visited.has(node)) {
      snapshot("skip", {
        current: node,
        text: `${node} уже посещена через другой путь. Пропускаем повтор и берём следующую вершину.`,
        code: `visited.has('${node}') = true`
      });
      continue;
    }

    visited.add(node);
    snapshot("visit", {
      current: node,
      text: `Посещаем ${node}. Все вершины предыдущих уровней уже обработаны.`,
      code: `visited.add('${node}')`
    });

    order.push(node);
    snapshot("order", {
      current: node,
      text: `Добавляем ${node} в результат на позицию ${order.length}.`,
      code: `order = [${order.join(", ")}]`
    });

    const neighbors = graph[node];
    snapshot("neighbors", {
      current: node,
      text: neighbors.length
        ? `Проверяем соседей ${node}: ${neighbors.join(", ")}. Они образуют следующий уровень обхода.`
        : `У вершины ${node} нет соседей — переходим к следующей в очереди.`,
      code: `neighbors = [${neighbors.join(", ")}]`
    });

    for (const next of neighbors) {
      if (visited.has(next)) continue;
      pending.push(next);
      traversed.add(edgeKey(node, next));
      snapshot("push", {
        current: node,
        activeEdge: edgeKey(node, next),
        text: `Добавляем ${next} в конец очереди. Обработаем её после вершин текущего уровня.`,
        code: `queue.push('${next}')`
      });
    }
  }

  snapshot("done", {
    text: `Очередь пуста — обход завершён. Порядок посещения по уровням: ${order.join(" → ")}.`,
    code: `return [${order.join(", ")}]`
  });
  return steps;
}
