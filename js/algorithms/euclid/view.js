function cell(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

export function createView({ container }) {
  container.innerHTML = `
    <div class="euclid-stage">
      <div class="euclid-meta"><span><i></i> <b class="euclid-title"></b></span><span class="euclid-status"></span></div>
      <div class="euclid-equation"></div>
      <div class="euclid-table-wrap"><table class="euclid-table"><thead></thead><tbody></tbody></table></div>
    </div>
  `;
  const title = container.querySelector(".euclid-title");
  const status = container.querySelector(".euclid-status");
  const equation = container.querySelector(".euclid-equation");
  const head = container.querySelector("thead");
  const body = container.querySelector("tbody");

  return {
    render(step) {
      const extended = step.mode === "extended";
      title.textContent = extended ? `РАСШИРЕННЫЙ АЛГОРИТМ · (${step.a0}, ${step.b0})` : `НОД(${step.a0}, ${step.b0})`;
      status.innerHTML = step.result ? `НОД <strong>${step.result.g}</strong>` : "";

      if (extended) {
        equation.innerHTML = step.result
          ? `${step.a0} · <em>(${step.result.x})</em> + ${step.b0} · <em>(${step.result.y})</em> = <strong>${step.result.g}</strong>`
          : `${step.a0} · <em>x</em> + ${step.b0} · <em>y</em> = <strong>НОД</strong>`;
      } else {
        equation.innerHTML = step.result
          ? `НОД(${step.a0}, ${step.b0}) = <strong>${step.result.g}</strong>`
          : `НОД(<em>${step.a}</em>, <em>${step.b}</em>) = НОД(${step.a0}, ${step.b0})`;
      }

      head.replaceChildren();
      const headRow = document.createElement("tr");
      (extended ? ["#", "a", "b", "q = a div b", "x", "y", "a·x + b·y"] : ["#", "a", "b", "q", "r = a mod b", "a = q·b + r"])
        .forEach(name => headRow.appendChild(cell("th", name)));
      head.appendChild(headRow);

      body.replaceChildren();
      step.rows.forEach((row, index) => {
        const tr = document.createElement("tr");
        if (index === step.current) tr.classList.add("current", `dir-${step.direction}`);
        if (extended) {
          if (row.x !== null) tr.classList.add("solved");
          const check = row.x === null ? "…" : `${row.a * row.x + row.b * row.y}`;
          tr.append(
            cell("td", index + 1, "euclid-index"),
            cell("td", row.a), cell("td", row.b),
            cell("td", row.q === null ? "—" : row.q),
            cell("td", row.x === null ? "?" : row.x, "euclid-coef"),
            cell("td", row.y === null ? "?" : row.y, "euclid-coef"),
            cell("td", check, "euclid-check")
          );
        } else {
          tr.append(
            cell("td", index + 1, "euclid-index"),
            cell("td", row.a), cell("td", row.b), cell("td", row.q),
            cell("td", row.r, row.r === 0 ? "euclid-zero" : ""),
            cell("td", `${row.a} = ${row.q}·${row.b} + ${row.r}`, "euclid-formula")
          );
        }
        body.appendChild(tr);
      });
      if (!step.rows.length) {
        const tr = document.createElement("tr");
        const td = cell("td", "Таблица заполнится по шагам", "euclid-empty");
        td.colSpan = extended ? 7 : 6;
        tr.appendChild(td);
        body.appendChild(tr);
      }
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
