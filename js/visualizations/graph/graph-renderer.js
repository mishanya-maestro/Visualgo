import { edgeKey } from "../../data/graphs.js";

export class GraphRenderer {
  constructor(container, onSelectNode) {
    this.container = container;
    this.onSelectNode = onSelectNode;
    this.svgNS = "http://www.w3.org/2000/svg";
  }

  render(preset, step, playing) {
    const visited = new Set(step.visited);
    const pending = new Set(step.pending);
    const traversed = new Set(step.traversed);
    this.container.replaceChildren();
    this.renderEdges(preset, traversed, step.activeEdge);
    Object.entries(preset.nodes).forEach(([name, position]) => {
      this.renderNode(name, position, { visited, pending, step, playing });
    });
  }

  renderEdges(preset, traversed, activeEdge) {
    const group = document.createElementNS(this.svgNS, "g");
    preset.edges.forEach(([a, b]) => {
      const line = document.createElementNS(this.svgNS, "line");
      const key = edgeKey(a, b);
      line.setAttribute("x1", preset.nodes[a][0]);
      line.setAttribute("y1", preset.nodes[a][1]);
      line.setAttribute("x2", preset.nodes[b][0]);
      line.setAttribute("y2", preset.nodes[b][1]);
      line.setAttribute("class", `edge${traversed.has(key) ? " traversed" : ""}${activeEdge === key ? " active" : ""}`);
      group.appendChild(line);
    });
    this.container.appendChild(group);
  }

  renderNode(name, [x, y], { visited, pending, step, playing }) {
    const isCurrent = step.current === name;
    const classes = ["node"];
    if (pending.has(name)) classes.push("stacked");
    if (visited.has(name)) classes.push("visited");
    if (isCurrent) classes.push("current");
    if (isCurrent && step.phase === "skip") classes.push("skipped");
    if (isCurrent && playing) classes.push("pulse");

    const group = document.createElementNS(this.svgNS, "g");
    group.setAttribute("class", classes.join(" "));
    group.setAttribute("transform", `translate(${x} ${y})`);
    group.setAttribute("role", "button");
    group.setAttribute("tabindex", "0");
    group.setAttribute("aria-label", `Начать обход с вершины ${name}`);
    group.append(
      this.createCircle("node-halo", 27),
      this.createCircle("node-circle", 19),
      this.createText("node-label", name),
      this.createText("node-sub", "CURRENT", 35)
    );
    group.lastElementChild.setAttribute("aria-hidden", "true");
    group.addEventListener("click", () => this.onSelectNode(name));
    group.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        this.onSelectNode(name);
      }
    });
    this.container.appendChild(group);
  }

  createCircle(className, radius) {
    const circle = document.createElementNS(this.svgNS, "circle");
    circle.setAttribute("class", className);
    circle.setAttribute("r", radius);
    return circle;
  }

  createText(className, value, y) {
    const text = document.createElementNS(this.svgNS, "text");
    text.setAttribute("class", className);
    if (y !== undefined) text.setAttribute("y", y);
    text.textContent = value;
    return text;
  }
}
