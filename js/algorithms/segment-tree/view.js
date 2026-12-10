import { formatValue } from "./algorithm.js";

const SVG = "http://www.w3.org/2000/svg";
const SLOT = 62;
const ROW = 76;
const TOP = 34;
const NODE_HEIGHT = 32;

function svgElement(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createView({ container }) {
  container.innerHTML = `
    <div class="segtree-stage">
      <div class="segtree-meta"><span><i></i> <b class="segtree-mode"></b></span><span class="segtree-result"></span></div>
      <svg class="segtree-svg" preserveAspectRatio="xMidYMid meet" aria-label="Дерево отрезков"></svg>
      <div class="segtree-legend"></div>
    </div>
  `;
  const svg = container.querySelector(".segtree-svg");
  const modeLabel = container.querySelector(".segtree-mode");
  const result = container.querySelector(".segtree-result");
  const legend = container.querySelector(".segtree-legend");

  const legends = {
    build: [["active", "Текущий узел"], ["stack", "В стеке вызовов"], ["done", "Посчитан"]],
    query: [["inside", "Целиком внутри"], ["partial", "Частично"], ["outside", "Вне отрезка"]],
    update: [["active", "Текущий узел"], ["path", "Путь вниз"], ["updated", "Пересчитан"]]
  };
  const modeNames = { build: "ПОСТРОЕНИЕ ДЕРЕВА", query: "МАКСИМУМ НА ОТРЕЗКЕ", update: "ОБНОВЛЕНИЕ ЭЛЕМЕНТА" };

  return {
    render(step) {
      const { n, nodes, tree, marks, returns, stack, active, mode } = step;
      const depth = Math.max(...nodes.map(node => node.depth));
      const width = n * SLOT + 20;
      const arrayY = TOP + (depth + 1) * ROW + 6;
      const height = arrayY + 58;
      const nodeWidth = Math.min(48, SLOT - 10);
      const xOf = node => 10 + ((node.tl + node.tr + 1) / 2) * SLOT;
      const yOf = node => TOP + node.depth * ROW;
      const onStack = new Set(stack.map(item => item.v));

      modeLabel.textContent = mode === "query"
        ? `${modeNames.query} [${step.range[0]}..${step.range[1]}]`
        : mode === "update" ? `${modeNames.update} a[${step.position}] = ${step.newValue}` : modeNames.build;
      result.innerHTML = step.result === null ? "" : `${mode === "query" ? "MAX" : "КОРЕНЬ"} <strong>${formatValue(step.result)}</strong>`;
      legend.innerHTML = legends[mode].map(([className, label]) => `<span><i class="segtree-key-${className}"></i>${label}</span>`).join("");

      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.replaceChildren();

      const edges = svgElement("g", { class: "segtree-edges" });
      const nodeLayer = svgElement("g");
      nodes.forEach(node => {
        if (node.tl !== node.tr) {
          [2 * node.v, 2 * node.v + 1].forEach(childId => {
            const child = nodes.find(item => item.v === childId);
            const line = svgElement("line", {
              x1: xOf(node), y1: yOf(node) + NODE_HEIGHT / 2,
              x2: xOf(child), y2: yOf(child) - NODE_HEIGHT / 2
            });
            if (onStack.has(node.v) && onStack.has(childId)) line.classList.add("on-stack");
            edges.appendChild(line);
          });
        }

        const value = tree[node.v];
        const classes = ["segtree-node"];
        if (value === null) classes.push("empty");
        if (marks[node.v]) classes.push(marks[node.v]);
        if (onStack.has(node.v)) classes.push("stack");
        if (node.v === active) classes.push("active");

        const group = svgElement("g", { class: classes.join(" "), transform: `translate(${xOf(node)}, ${yOf(node)})` });
        const title = svgElement("title", {}, `Узел ${node.v}: отрезок [${node.tl}..${node.tr}], значение ${formatValue(value)}`);
        group.append(
          title,
          svgElement("rect", { x: -nodeWidth / 2, y: -NODE_HEIGHT / 2, width: nodeWidth, height: NODE_HEIGHT, rx: 7 }),
          svgElement("text", { class: "segtree-value", y: 4 }, formatValue(value)),
          svgElement("text", { class: "segtree-range", y: NODE_HEIGHT / 2 + 12 }, node.tl === node.tr ? `[${node.tl}]` : `[${node.tl}..${node.tr}]`)
        );
        if (returns[node.v] !== undefined && mode === "query") {
          group.appendChild(svgElement("text", { class: "segtree-return", x: nodeWidth / 2 + 3, y: -NODE_HEIGHT / 2 + 2 }, `↑${formatValue(returns[node.v])}`));
        }
        nodeLayer.appendChild(group);
      });

      const arrayLayer = svgElement("g", { class: "segtree-array" });
      arrayLayer.appendChild(svgElement("text", { class: "segtree-array-label", x: 10, y: arrayY - 10 }, "МАССИВ a"));
      const highlight = new Set(step.highlight);
      step.values.forEach((value, index) => {
        const classes = ["segtree-cell"];
        if (highlight.has(index)) classes.push("highlight");
        if (mode === "query" && index >= step.range[0] && index <= step.range[1]) classes.push("in-range");
        const cell = svgElement("g", { class: classes.join(" "), transform: `translate(${10 + index * SLOT + SLOT / 2}, ${arrayY})` });
        cell.append(
          svgElement("rect", { x: -(SLOT - 10) / 2, y: 0, width: SLOT - 10, height: 30, rx: 6 }),
          svgElement("text", { class: "segtree-cell-value", y: 19 }, formatValue(value)),
          svgElement("text", { class: "segtree-cell-index", y: 46 }, index)
        );
        arrayLayer.appendChild(cell);
      });

      svg.append(edges, nodeLayer, arrayLayer);
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
