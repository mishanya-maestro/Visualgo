export function createView({ container }) {
  container.innerHTML = `
    <div class="st-stage">
      <div class="st-meta"><span><i></i> <b class="st-mode"></b></span><span class="st-result"></span></div>
      <div class="st-scroll"><div class="st-grid"></div></div>
      <div class="st-legend"></div>
    </div>
  `;
  const grid = container.querySelector(".st-grid");
  const modeLabel = container.querySelector(".st-mode");
  const result = container.querySelector(".st-result");
  const legend = container.querySelector(".st-legend");

  const cell = (className, text, title) => {
    const node = document.createElement("div");
    node.className = className;
    node.textContent = text;
    if (title) node.title = title;
    return node;
  };

  return {
    render(step) {
      const { n, table, values } = step;
      modeLabel.textContent = step.mode === "query" ? `МИНИМУМ НА [${step.query[0]}..${step.query[1]}]` : "ПОСТРОЕНИЕ ТАБЛИЦЫ";
      result.innerHTML = step.result !== null ? `MIN <strong>${step.result}</strong>` : "";
      legend.innerHTML = step.mode === "query"
        ? '<span><i class="st-key-left"></i>Левый блок</span><span><i class="st-key-right"></i>Правый блок</span><span><i class="st-key-range"></i>Отрезок запроса</span>'
        : '<span><i class="st-key-current"></i>Считаем</span><span><i class="st-key-source"></i>Половинки</span><span><i class="st-key-range"></i>Покрытый отрезок</span>';

      grid.style.setProperty("--n", n);
      grid.replaceChildren();
      const inRange = i => step.range && i >= step.range[0] && i <= step.range[1];
      const isSource = (k, i) => step.sources.some(([sk, si]) => sk === k && si === i);

      grid.appendChild(cell("st-label", "i"));
      for (let i = 0; i < n; i += 1) grid.appendChild(cell(`st-index${inRange(i) ? " in-range" : ""}`, i));

      grid.appendChild(cell("st-label", "a"));
      for (let i = 0; i < n; i += 1) grid.appendChild(cell(`st-value${inRange(i) ? " in-range" : ""}`, values[i]));

      step.blocks.forEach(([from, to], index) => {
        grid.appendChild(cell("st-label", index ? "блок 2" : "блок 1"));
        const bar = cell(`st-bar st-bar-${index ? "right" : "left"}`, `[${from}..${to}]`);
        bar.style.gridColumn = `${from + 2} / span ${to - from + 1}`;
        grid.appendChild(bar);
      });

      table.forEach((row, k) => {
        const label = cell("st-label st-level", `k=${k}`, `Отрезки длины ${1 << k}`);
        label.appendChild(cell("st-level-len", `длина ${1 << k}`));
        grid.appendChild(label);
        for (let i = 0; i < n; i += 1) {
          if (i >= row.length) {
            grid.appendChild(cell("st-cell st-cell-none", ""));
            continue;
          }
          const classes = ["st-cell"];
          if (row[i] === null) classes.push("empty");
          if (step.current && step.current[0] === k && step.current[1] === i) classes.push("current");
          if (isSource(k, i)) {
            if (step.mode === "query") classes.push(step.sources[0][0] === k && step.sources[0][1] === i ? "left" : "right");
            else classes.push("source");
          }
          grid.appendChild(cell(classes.join(" "), row[i] === null ? "" : row[i], `st[${k}][${i}] = min на [${i}..${i + (1 << k) - 1}]`));
        }
      });
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
