import { hldTrees } from "./trees.js";
import { formatValue } from "./algorithm.js";

const SVG = "http://www.w3.org/2000/svg";
const SLOT = 54;
const ROW = 62;
const TOP = 26;
const RADIUS = 14;
const CELL = 44;
const CHAIN_COLORS = ["#f28cff", "#58d9ca", "#ffac66", "#7fc8ff", "#ffd166", "#6fe3a1", "#ff8fab", "#c59bff"];

function svgElement(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function layoutTree(tree) {
  const n = tree.values.length;
  const x = new Array(n);
  const depth = new Array(n).fill(0);
  const parent = new Array(n).fill(-1);
  let leaf = 0;
  (function walk(v) {
    const kids = tree.children[v] || [];
    if (!kids.length) {
      x[v] = leaf++;
      return;
    }
    kids.forEach(c => {
      depth[c] = depth[v] + 1;
      parent[c] = v;
      walk(c);
    });
    x[v] = (x[kids[0]] + x[kids[kids.length - 1]]) / 2;
  })(0);
  return { x, depth, parent, leaves: leaf, maxDepth: Math.max(...depth) };
}

export function createView({ container, onSettingChange }) {
  container.innerHTML = `
    <div class="hld-stage">
      <div class="hld-meta"><span><i></i> <b class="hld-mode"></b></span><span class="hld-result"></span></div>
      <svg class="hld-svg" preserveAspectRatio="xMidYMid meet" aria-label="Heavy-light декомпозиция"></svg>
      <div class="hld-legend"></div>
    </div>
  `;
  const svg = container.querySelector(".hld-svg");
  const modeLabel = container.querySelector(".hld-mode");
  const result = container.querySelector(".hld-result");
  const legend = container.querySelector(".hld-legend");
  let nextKey = "u";
  let currentMode = null;

  svg.addEventListener("click", event => {
    const node = event.target.closest("[data-node]");
    if (!node || currentMode === "decompose") return;
    onSettingChange(nextKey, node.dataset.node);
    nextKey = nextKey === "u" ? "v" : "u";
  });

  return {
    render(step) {
      currentMode = step.mode;
      const tree = hldTrees[step.tree];
      const { x, depth, parent: parentOf, leaves, maxDepth } = layoutTree(tree);
      const n = step.n;
      const treeWidth = leaves * SLOT;
      const arrayWidth = n * CELL;
      const width = Math.max(treeWidth, arrayWidth) + 20;
      const treeOffset = (width - treeWidth) / 2;
      const arrayOffset = (width - arrayWidth) / 2;
      const arrayY = TOP + maxDepth * ROW + RADIUS + 52;
      const height = arrayY + 64;
      const px = v => treeOffset + (x[v] + 0.5) * SLOT;
      const py = v => TOP + depth[v] * ROW;

      const chainOf = new Array(n).fill(-1);
      step.chains.forEach((chain, index) => chain.forEach(v => (chainOf[v] = index)));
      const color = v => (chainOf[v] >= 0 ? CHAIN_COLORS[chainOf[v] % CHAIN_COLORS.length] : null);

      const signed = step.delta >= 0 ? `+${step.delta}` : `${step.delta}`;
      if (step.mode === "update") {
        modeLabel.textContent = `ПРИБАВИТЬ ${signed} НА ПУТИ ${step.u} — ${step.v}`;
        result.innerHTML = step.result !== undefined ? `ПУТЬ <strong>${signed}</strong>` : "";
        legend.innerHTML = '<span><i class="hld-key-a"></i>Указатель a</span><span><i class="hld-key-b"></i>Указатель b</span><span><i class="hld-key-changed"></i>Значение изменено</span><span class="hld-click-hint">Клик по вершине — выбрать u, затем v</span>';
      } else if (step.mode === "query") {
        modeLabel.textContent = `МАКСИМУМ НА ПУТИ ${step.u} — ${step.v}`;
        result.innerHTML = step.res === -Infinity ? "" : `${step.result !== undefined ? "ОТВЕТ" : "RES"} <strong>${formatValue(step.res)}</strong>`;
        legend.innerHTML = '<span><i class="hld-key-a"></i>Указатель a</span><span><i class="hld-key-b"></i>Указатель b</span><span><i class="hld-key-covered"></i>Учтено в ответе</span><span class="hld-click-hint">Клик по вершине — выбрать u, затем v</span>';
      } else {
        modeLabel.textContent = "ДЕКОМПОЗИЦИЯ НА ЦЕПОЧКИ";
        result.innerHTML = step.phase === "done" ? `ЦЕПОЧЕК <strong>${step.chains.length}</strong>` : "";
        legend.innerHTML = '<span><i class="hld-key-heavy"></i>Тяжёлое ребро</span><span><i class="hld-key-light"></i>Лёгкое ребро</span><span><i class="hld-key-current"></i>Текущая вершина</span>';
      }

      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.replaceChildren();

      const covered = new Set(step.covered || []);
      const active = step.activeRange;
      const inActive = v => active && step.pos[v] >= active[0] && step.pos[v] <= active[1];

      const edges = svgElement("g", { class: "hld-edges" });
      for (let v = 1; v < n; v += 1) {
        const parent = parentOf[v];
        const heavyKnown = step.heavy[parent] !== null && step.heavy[parent] !== undefined;
        const isHeavy = heavyKnown && step.heavy[parent] === v;
        const classes = ["hld-edge"];
        if (isHeavy) classes.push("heavy");
        else if (heavyKnown) classes.push("light");
        if (step.mode !== "decompose" && covered.has(v) && covered.has(parent) && step.head[v] !== v) classes.push("covered");
        if (inActive(v) && inActive(parent)) classes.push("active");
        const line = svgElement("line", { class: classes.join(" "), x1: px(parent), y1: py(parent), x2: px(v), y2: py(v) });
        if (isHeavy && color(v) && step.head[v] !== null) line.style.stroke = color(v);
        edges.appendChild(line);
      }

      const nodes = svgElement("g");
      for (let v = 0; v < n; v += 1) {
        const classes = ["hld-node"];
        if (step.mode === "decompose") {
          if (v === step.current) classes.push("current");
          if (step.size[v] !== null) classes.push("sized");
        } else {
          if (covered.has(v)) classes.push("covered");
          if (step.values[v] !== tree.values[v]) classes.push("changed");
          if (inActive(v)) classes.push("active");
          if (v === step.a) classes.push("pointer-a");
          if (v === step.b) classes.push("pointer-b");
          classes.push("clickable");
        }
        const group = svgElement("g", { class: classes.join(" "), transform: `translate(${px(v)}, ${py(v)})`, "data-node": v });
        const circle = svgElement("circle", { r: RADIUS });
        if (color(v) && step.head[v] !== null) group.style.setProperty("--chain", color(v));
        group.append(
          svgElement("title", {}, `Вершина ${v}, значение ${step.values[v]}`),
          circle,
          svgElement("text", { class: "hld-id", y: 4 }, v)
        );
        const below = step.mode !== "decompose"
          ? `${step.values[v]}`
          : step.size[v] !== null ? `sz ${step.size[v]}` : "";
        if (below) group.appendChild(svgElement("text", { class: "hld-below", y: RADIUS + 12 }, below));
        if (step.pos[v] !== null) group.appendChild(svgElement("text", { class: "hld-pos", x: RADIUS + 2, y: -RADIUS + 2 }, `#${step.pos[v]}`));
        if (step.mode !== "decompose" && (v === step.a || v === step.b)) {
          const labels = [v === step.a ? "a" : "", v === step.b ? "b" : ""].filter(Boolean).join("=");
          group.appendChild(svgElement("text", { class: "hld-pointer", x: -RADIUS - 3, y: -RADIUS + 2 }, labels));
        }
        nodes.appendChild(group);
      }

      const array = svgElement("g", { class: "hld-array" });
      array.appendChild(svgElement("text", { class: "hld-array-label", x: arrayOffset, y: arrayY - 22 }, "МАССИВ base (по позициям pos)"));
      const nodeAt = new Array(n).fill(null);
      for (let v = 0; v < n; v += 1) if (step.pos[v] !== null) nodeAt[step.pos[v]] = v;
      const usedPositions = new Set();
      (step.requests || []).forEach(({ l, r }) => { for (let i = l; i <= r; i += 1) usedPositions.add(i); });

      for (let i = 0; i < n; i += 1) {
        const v = nodeAt[i];
        const classes = ["hld-cell"];
        if (v === null) classes.push("empty");
        if (usedPositions.has(i)) classes.push("used");
        if (active && i >= active[0] && i <= active[1]) classes.push("active");
        if (step.mode === "decompose" && v !== null && v === step.current) classes.push("current");
        if (v !== null && step.mode === "update" && step.base[i] !== tree.values[v]) classes.push("changed");
        const cell = svgElement("g", { class: classes.join(" "), transform: `translate(${arrayOffset + i * CELL + CELL / 2}, ${arrayY})` });
        if (v !== null) cell.style.setProperty("--chain", color(v));
        cell.append(
          svgElement("rect", { x: -(CELL - 6) / 2, y: 0, width: CELL - 6, height: 28, rx: 6 }),
          svgElement("text", { class: "hld-cell-value", y: 18 }, v === null ? "" : step.base[i]),
          svgElement("text", { class: "hld-cell-index", y: 42 }, i)
        );
        if (v !== null) cell.appendChild(svgElement("text", { class: "hld-cell-node", y: -6 }, `v${v}`));
        array.appendChild(cell);
      }

      // Полоски под цепочками: каждая цепочка — непрерывный отрезок base.
      step.chains.forEach((chain, index) => {
        const positions = chain.map(v => step.pos[v]).filter(p => p !== null);
        if (!positions.length) return;
        const from = Math.min(...positions);
        const to = Math.max(...positions);
        array.appendChild(svgElement("rect", {
          class: "hld-chain-bar",
          x: arrayOffset + from * CELL + 4, y: arrayY + 50,
          width: (to - from + 1) * CELL - 8, height: 3, rx: 1.5,
          fill: CHAIN_COLORS[index % CHAIN_COLORS.length]
        }));
      });

      svg.append(edges, nodes, array);
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
