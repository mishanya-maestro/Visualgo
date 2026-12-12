const SVG = "http://www.w3.org/2000/svg";
const SLOT = 46;
const ROW = 58;
const TOP = 22;
const RADIUS = 14;

function svgElement(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function layout(nodes) {
  const children = new Map(nodes.map(node => [node.id, []]));
  nodes.forEach(node => node.parent >= 0 && children.get(node.parent).push(node.id));
  children.forEach(list => list.sort((a, b) => nodes[a].ch.localeCompare(nodes[b].ch)));
  const x = {};
  const depth = { 0: 0 };
  let leaf = 0;
  (function walk(v) {
    const kids = children.get(v);
    if (!kids.length) {
      x[v] = leaf++;
      return;
    }
    kids.forEach(c => {
      depth[c] = depth[v] + 1;
      walk(c);
    });
    x[v] = (x[kids[0]] + x[kids[kids.length - 1]]) / 2;
  })(0);
  return { x, depth, leaves: Math.max(1, leaf), maxDepth: Math.max(...Object.values(depth)) };
}

export function createView({ container }) {
  container.innerHTML = `
    <div class="trie-stage">
      <div class="trie-meta"><span><i></i> <b class="trie-mode"></b></span><span class="trie-result"></span></div>
      <div class="trie-word"></div>
      <svg class="trie-svg" preserveAspectRatio="xMidYMid meet" aria-label="Бор"></svg>
      <div class="trie-legend">
        <span><i class="trie-key-current"></i>Текущая вершина</span>
        <span><i class="trie-key-path"></i>Пройденный путь</span>
        <span><i class="trie-key-end"></i>Конец слова</span>
      </div>
    </div>
  `;
  const svg = container.querySelector(".trie-svg");
  const modeLabel = container.querySelector(".trie-mode");
  const result = container.querySelector(".trie-result");
  const wordBox = container.querySelector(".trie-word");

  return {
    render(step) {
      modeLabel.textContent = step.mode === "search" ? `ПОИСК «${step.query}»` : "ВСТАВКА СЛОВ";
      result.innerHTML = step.mode === "search" && step.result !== undefined
        ? `<strong class="${step.result ? "yes" : "no"}">${step.result ? "НАЙДЕНО" : step.status === "prefix" ? "ТОЛЬКО ПРЕФИКС" : "НЕТ"}</strong>`
        : step.mode === "insert" ? `СЛОВ <strong>${step.inserted.length}/${step.words.length}</strong>` : "";

      wordBox.replaceChildren();
      if (step.word) {
        [...step.word].forEach((ch, i) => {
          const cell = document.createElement("span");
          cell.textContent = ch;
          if (i < step.index) cell.className = "passed";
          if (i === step.index) cell.className = step.status === "missing" ? "missing" : "active";
          wordBox.appendChild(cell);
        });
      }

      const { x, depth, leaves, maxDepth } = layout(step.nodes);
      const width = leaves * SLOT + 20;
      const height = TOP + maxDepth * ROW + RADIUS + 26;
      const px = v => 10 + (x[v] + 0.5) * SLOT;
      const py = v => TOP + depth[v] * ROW;
      svg.setAttribute("viewBox", `0 0 ${Math.max(width, 240)} ${Math.max(height, 120)}`);
      svg.replaceChildren();
      const shift = Math.max(0, (240 - width) / 2);

      const onPath = new Set(step.path);
      const edges = svgElement("g");
      const labels = svgElement("g");
      const circles = svgElement("g");
      step.nodes.forEach(node => {
        if (node.parent < 0) return;
        const x1 = px(node.parent) + shift, y1 = py(node.parent), x2 = px(node.id) + shift, y2 = py(node.id);
        const active = onPath.has(node.id) && onPath.has(node.parent);
        edges.appendChild(svgElement("line", { class: `trie-edge${active ? " path" : ""}`, x1, y1, x2, y2 }));
      });
      step.nodes.forEach(node => {
        const classes = ["trie-node"];
        if (node.id === 0) classes.push("root");
        if (node.end) classes.push("end");
        if (onPath.has(node.id)) classes.push("path");
        if (node.id === step.current) classes.push("current");
        const group = svgElement("g", { class: classes.join(" "), transform: `translate(${px(node.id) + shift}, ${py(node.id)})` });
        group.append(
          svgElement("title", {}, node.id === 0 ? "Корень" : `Вершина ${node.id}: префикс, cnt = ${node.cnt}${node.end ? ", конец слова" : ""}`),
          svgElement("circle", { r: RADIUS }),
          svgElement("text", { class: "trie-char", y: 4 }, node.id === 0 ? "·" : node.ch)
        );
        if (node.end) group.appendChild(svgElement("circle", { class: "trie-end-ring", r: RADIUS + 3.5 }));
        if (node.id !== 0) group.appendChild(svgElement("text", { class: "trie-cnt", x: RADIUS + 3, y: -RADIUS + 3 }, node.cnt));
        circles.appendChild(group);
      });
      svg.append(edges, labels, circles);
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
