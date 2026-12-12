const SVG = "http://www.w3.org/2000/svg";
const SLOT = 48;
const ROW = 56;
const TOP = 20;
const RADIUS = 14;
const CELL = 40;

function svgElement(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function layoutForest(parent) {
  const n = parent.length;
  const children = Array.from({ length: n }, () => []);
  parent.forEach((p, i) => p !== i && children[p].push(i));
  const x = new Array(n);
  const depth = new Array(n).fill(0);
  let leaf = 0;
  const walk = v => {
    if (!children[v].length) {
      x[v] = leaf++;
      return;
    }
    children[v].forEach(c => {
      depth[c] = depth[v] + 1;
      walk(c);
    });
    x[v] = (x[children[v][0]] + x[children[v][children[v].length - 1]]) / 2;
  };
  parent.forEach((p, i) => {
    if (p === i) {
      walk(i);
      leaf += 0.35;
    }
  });
  return { x, depth, width: leaf, maxDepth: Math.max(...depth) };
}

export function createView({ container }) {
  container.innerHTML = `
    <div class="dsu-stage">
      <div class="dsu-meta"><span><i></i> <b class="dsu-op"></b></span><span class="dsu-result"></span></div>
      <svg class="dsu-svg" preserveAspectRatio="xMidYMid meet" aria-label="Лес непересекающихся множеств"></svg>
      <div class="dsu-legend">
        <span><i class="dsu-key-current"></i>Текущий элемент</span>
        <span><i class="dsu-key-path"></i>Путь find</span>
        <span><i class="dsu-key-root"></i>Найденный корень</span>
        <span><i class="dsu-key-changed"></i>Перевешен</span>
      </div>
    </div>
  `;
  const svg = container.querySelector(".dsu-svg");
  const opLabel = container.querySelector(".dsu-op");
  const result = container.querySelector(".dsu-result");

  return {
    render(step) {
      const { n, parent } = step;
      const op = step.ops[step.opIndex];
      opLabel.textContent = op ? `UNION(${op[0]}, ${op[1]}) · ${step.opIndex + 1}/${step.ops.length}` : step.opIndex < 0 ? "ВСЕ ЭЛЕМЕНТЫ ПО ОТДЕЛЬНОСТИ" : "ОПЕРАЦИИ ВЫПОЛНЕНЫ";
      result.innerHTML = `МНОЖЕСТВ <strong>${step.components}</strong>`;

      const { x, depth, width: slots, maxDepth } = layoutForest(parent);
      const forestWidth = slots * SLOT;
      const arrayWidth = n * CELL;
      const width = Math.max(forestWidth, arrayWidth) + 20;
      const fx = (width - forestWidth) / 2;
      const ax = (width - arrayWidth) / 2;
      const arrayY = TOP + Math.max(maxDepth, 2) * ROW + RADIUS + 46;
      const height = arrayY + 72;
      const px = v => fx + (x[v] + 0.5) * SLOT;
      const py = v => TOP + depth[v] * ROW;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.replaceChildren();

      const onPath = new Set(step.path);
      const roots = new Set(step.roots);
      const edges = svgElement("g");
      const nodes = svgElement("g");
      for (let v = 0; v < n; v += 1) {
        if (parent[v] !== v) {
          const classes = ["dsu-edge"];
          if (onPath.has(v) && onPath.has(parent[v])) classes.push("path");
          if (step.changed === v) classes.push("changed");
          if (step.link && step.link[0] === v) classes.push("link");
          edges.appendChild(svgElement("line", { class: classes.join(" "), x1: px(v), y1: py(v), x2: px(parent[v]), y2: py(parent[v]) }));
        }
        const classes = ["dsu-node"];
        if (parent[v] === v) classes.push("root");
        if (onPath.has(v)) classes.push("path");
        if (roots.has(v)) classes.push("found");
        if (step.changed === v) classes.push("changed");
        if (v === step.current) classes.push("current");
        const group = svgElement("g", { class: classes.join(" "), transform: `translate(${px(v)}, ${py(v)})` });
        group.append(
          svgElement("title", {}, `Элемент ${v}, parent = ${parent[v]}${parent[v] === v ? `, размер ${step.size[v]}` : ""}`),
          svgElement("circle", { r: RADIUS }),
          svgElement("text", { class: "dsu-id", y: 4 }, v)
        );
        if (parent[v] === v && step.size[v] > 1) group.appendChild(svgElement("text", { class: "dsu-size", y: -RADIUS - 5 }, `size ${step.size[v]}`));
        nodes.appendChild(group);
      }

      const array = svgElement("g");
      array.appendChild(svgElement("text", { class: "dsu-array-label", x: ax, y: arrayY - 22 }, "МАССИВ parent"));
      for (let i = 0; i < n; i += 1) {
        const classes = ["dsu-cell"];
        if (parent[i] === i) classes.push("self");
        if (step.changed === i || (step.link && step.link[0] === i)) classes.push("changed");
        if (i === step.current) classes.push("current");
        const cell = svgElement("g", { class: classes.join(" "), transform: `translate(${ax + i * CELL + CELL / 2}, ${arrayY})` });
        cell.append(
          svgElement("text", { class: "dsu-cell-index", y: -6 }, i),
          svgElement("rect", { x: -(CELL - 6) / 2, y: 0, width: CELL - 6, height: 28, rx: 6 }),
          svgElement("text", { class: "dsu-cell-value", y: 18 }, parent[i])
        );
        array.appendChild(cell);
      }
      svg.append(edges, nodes, array);
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
