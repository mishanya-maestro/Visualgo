// Общая отрисовка взвешенного (и при желании ориентированного) графа.
// Подключается из view.js алгоритма, стили — через @import в его styles.css:
//   @import url("../_shared/weighted-graph.css");
//
// graph: { nodes: { A: [x, y], ... }, edges: [["A", "B", 4], ...], directed?: boolean }
// state: { nodeClasses: { A: "current" }, nodeBadges: { A: "0" }, edgeClasses: { "A-B": "active" } }
// Координаты — в системе viewBox 720 × 420.

const SVG = "http://www.w3.org/2000/svg";
const RADIUS = 19;

export function weightedEdgeKey(a, b, directed = false) {
  return directed ? `${a}>${b}` : [a, b].sort().join("-");
}

export function buildAdjacency(graph) {
  const adjacency = {};
  Object.keys(graph.nodes).forEach(name => (adjacency[name] = []));
  graph.edges.forEach(([a, b, w]) => {
    adjacency[a].push([b, w]);
    if (!graph.directed) adjacency[b].push([a, w]);
  });
  Object.values(adjacency).forEach(list => list.sort((x, y) => x[0].localeCompare(y[0])));
  return adjacency;
}

function el(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createWeightedGraph(container, { onSelectNode, nodeHint = "Выбрать вершину" } = {}) {
  container.innerHTML = `
    <div class="wg-grid"></div>
    <svg class="wg-svg" viewBox="0 0 720 420" role="img" aria-label="Взвешенный граф"></svg>
  `;
  const svg = container.querySelector("svg");

  return {
    render(graph, { nodeClasses = {}, nodeBadges = {}, edgeClasses = {} } = {}) {
      svg.replaceChildren();
      const defs = el("defs");
      const marker = el("marker", { id: "wg-arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
      marker.appendChild(el("path", { d: "M0 0 10 5 0 10z", class: "wg-arrow-head" }));
      defs.appendChild(marker);
      svg.appendChild(defs);

      const edgeLayer = el("g");
      const labelLayer = el("g");
      graph.edges.forEach(([a, b, w]) => {
        const [x1, y1] = graph.nodes[a];
        const [x2, y2] = graph.nodes[b];
        const length = Math.hypot(x2 - x1, y2 - y1) || 1;
        const ux = (x2 - x1) / length;
        const uy = (y2 - y1) / length;
        const key = weightedEdgeKey(a, b, graph.directed);
        const classes = ["wg-edge", edgeClasses[key]].filter(Boolean).join(" ");
        const line = el("line", {
          class: classes,
          x1: x1 + ux * RADIUS, y1: y1 + uy * RADIUS,
          x2: x2 - ux * (RADIUS + (graph.directed ? 4 : 0)), y2: y2 - uy * (RADIUS + (graph.directed ? 4 : 0))
        });
        if (graph.directed) line.setAttribute("marker-end", "url(#wg-arrow)");
        edgeLayer.appendChild(line);

        const mx = (x1 + x2) / 2 - uy * 12;
        const my = (y1 + y2) / 2 + ux * 12;
        const label = el("g", { class: ["wg-weight", edgeClasses[key]].filter(Boolean).join(" "), transform: `translate(${mx} ${my})` });
        const text = String(w);
        label.append(el("rect", { x: -(6 + text.length * 4), y: -9, width: 12 + text.length * 8, height: 18, rx: 5 }), el("text", {}, text));
        labelLayer.appendChild(label);
      });
      svg.append(edgeLayer, labelLayer);

      Object.entries(graph.nodes).forEach(([name, [x, y]]) => {
        const group = el("g", { class: ["wg-node", nodeClasses[name]].filter(Boolean).join(" "), transform: `translate(${x} ${y})` });
        group.append(
          el("circle", { class: "wg-halo", r: 27 }),
          el("circle", { class: "wg-circle", r: RADIUS }),
          el("text", { class: "wg-label" }, name)
        );
        if (nodeBadges[name] !== undefined) {
          const badge = el("g", { class: "wg-badge", transform: "translate(0 -33)" });
          const text = String(nodeBadges[name]);
          badge.append(el("rect", { x: -(7 + text.length * 3.6), y: -9, width: 14 + text.length * 7.2, height: 18, rx: 9 }), el("text", {}, text));
          group.appendChild(badge);
        }
        if (onSelectNode) {
          group.setAttribute("role", "button");
          group.setAttribute("tabindex", "0");
          group.setAttribute("aria-label", `${nodeHint}: ${name}`);
          group.addEventListener("click", () => onSelectNode(name));
          group.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              onSelectNode(name);
            }
          });
        }
        svg.appendChild(group);
      });
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
