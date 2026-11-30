export const graphPresets = {
  classic: {
    name: "Классический",
    nodes: {
      A: [360, 65], B: [185, 130], C: [535, 130],
      D: [90, 260], E: [265, 250], F: [450, 250],
      G: [630, 260], H: [250, 365], I: [510, 360]
    },
    edges: [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["C", "G"], ["D", "H"], ["E", "H"], ["E", "F"], ["F", "I"], ["G", "I"]]
  },
  tree: {
    name: "Дерево",
    nodes: {
      A: [360, 55], B: [190, 145], C: [530, 145],
      D: [95, 275], E: [255, 275], F: [465, 275], G: [625, 275], H: [255, 380]
    },
    edges: [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["C", "G"], ["E", "H"]]
  },
  cycle: {
    name: "Цикл",
    nodes: {
      A: [360, 55], B: [550, 115], C: [625, 270],
      D: [485, 370], E: [235, 370], F: [95, 270], G: [170, 115]
    },
    edges: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "F"], ["F", "G"], ["G", "A"]]
  }
};

export function createGraph(preset) {
  const graph = {};
  Object.keys(preset.nodes).forEach(node => graph[node] = []);
  preset.edges.forEach(([a, b]) => {
    graph[a].push(b);
    graph[b].push(a);
  });
  Object.values(graph).forEach(neighbors => neighbors.sort());
  return graph;
}

export function edgeKey(a, b) {
  return [a, b].sort().join("-");
}
