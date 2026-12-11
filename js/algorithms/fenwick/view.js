import { lowbit, binary } from "./algorithm.js";

const SVG = "http://www.w3.org/2000/svg";
const SLOT = 58;
const LEVEL = 36;
const TOP = 8;
const LEFT = 30;

function el(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createView({ container }) {
  container.innerHTML = `
    <div class="fenwick-stage">
      <div class="fenwick-meta"><span><i></i> <b class="fenwick-mode"></b></span><span class="fenwick-result"></span></div>
      <svg class="fenwick-svg" preserveAspectRatio="xMidYMid meet" aria-label="Дерево Фенвика"></svg>
      <div class="fenwick-legend"><span><i class="fenwick-key-current"></i>Текущая ячейка</span><span><i class="fenwick-key-target"></i>Родитель</span><span><i class="fenwick-key-path"></i>Пройдено</span></div>
    </div>
  `;
  const svg = container.querySelector(".fenwick-svg");
  const modeLabel = container.querySelector(".fenwick-mode");
  const result = container.querySelector(".fenwick-result");

  return {
    render(step) {
      const { n, bits, tree, values, mode } = step;
      const levels = bits;
      const barsHeight = levels * LEVEL;
      const arrayY = TOP + barsHeight + 26;
      const width = LEFT + n * SLOT + 10;
      const height = arrayY + 72;
      const built = new Set(step.built);
      const path = new Set(step.path);
      const highlight = new Set(step.highlight);

      modeLabel.textContent = mode === "query"
        ? `СУММА НА [${step.range[0]}..${step.range[1]}]`
        : mode === "update" ? `a[${step.position}] += ${step.delta}` : "ПОСТРОЕНИЕ ЗА O(n)";
      if (step.result !== null) result.innerHTML = `${mode === "query" ? "СУММА" : `a[${step.position}]`} <strong>${step.result}</strong>`;
      else if (step.partial) result.innerHTML = `sum(${step.partial.r}) <strong>${step.partial.result}</strong>`;
      else result.innerHTML = "";

      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.replaceChildren();

      const guides = el("g", { class: "fenwick-guides" });
      for (let i = 0; i <= n; i += 1) {
        guides.appendChild(el("line", { x1: LEFT + i * SLOT, y1: TOP, x2: LEFT + i * SLOT, y2: arrayY - 6 }));
      }
      svg.appendChild(guides);

      for (let level = 0; level < levels; level += 1) {
        svg.appendChild(el("text", { class: "fenwick-level", x: 0, y: TOP + (levels - 1 - level) * LEVEL + 19 }, String(1 << level)));
      }

      const bars = el("g");
      for (let i = 1; i <= n; i += 1) {
        const size = lowbit(i);
        const level = Math.log2(size);
        const x = LEFT + (i - size) * SLOT + 3;
        const y = TOP + (levels - 1 - level) * LEVEL;
        const classes = ["fenwick-bar"];
        if (!built.has(i)) classes.push("empty");
        if (path.has(i)) classes.push("path");
        if (i === step.target) classes.push("target");
        if (i === step.current) classes.push("current");
        const group = el("g", { class: classes.join(" ") });
        group.append(
          el("title", {}, `t[${i}] = сумма [${i - size + 1}..${i}]`),
          el("rect", { x, y, width: size * SLOT - 6, height: LEVEL - 8, rx: 6 }),
          el("text", { class: "fenwick-bar-label", x: LEFT + i * SLOT - 9, y: y + 18 }, `t[${i}] = ${tree[i]}`)
        );
        bars.appendChild(group);
      }
      svg.appendChild(bars);

      const array = el("g");
      array.appendChild(el("text", { class: "fenwick-array-label", x: 0, y: arrayY + 19 }, "a"));
      values.forEach((value, index) => {
        const i = index + 1;
        const classes = ["fenwick-cell"];
        if (highlight.has(i)) classes.push("highlight");
        if (mode === "query" && i >= step.range[0] && i <= step.range[1]) classes.push("in-range");
        const cx = LEFT + index * SLOT + SLOT / 2;
        const group = el("g", { class: classes.join(" "), transform: `translate(${cx}, ${arrayY})` });
        const bitString = binary(i, bits);
        const low = bitString.lastIndexOf("1");
        const bitsText = el("text", { class: "fenwick-bits", y: 60 });
        [...bitString].forEach((bit, position) => {
          const span = el("tspan", position === low ? { class: "low" } : {}, bit);
          bitsText.appendChild(span);
        });
        group.append(
          el("rect", { x: -(SLOT - 10) / 2, y: 0, width: SLOT - 10, height: 30, rx: 6 }),
          el("text", { class: "fenwick-cell-value", y: 19 }, value),
          el("text", { class: "fenwick-cell-index", y: 45 }, i),
          bitsText
        );
        array.appendChild(group);
      });
      svg.appendChild(array);
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
