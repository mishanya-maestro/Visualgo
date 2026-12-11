export function createView({ container }) {
  container.innerHTML = `
    <div class="tp-stage">
      <div class="tp-meta"><span><i></i> <b class="tp-title"></b></span><span class="tp-status"></span></div>
      <div class="tp-scroll"><div class="tp-cells"></div></div>
      <div class="tp-legend"></div>
    </div>
  `;
  const cells = container.querySelector(".tp-cells");
  const title = container.querySelector(".tp-title");
  const status = container.querySelector(".tp-status");
  const legend = container.querySelector(".tp-legend");

  return {
    render(step) {
      const isPair = step.mode === "pair";
      title.textContent = isPair ? `ОТСОРТИРОВАННЫЙ МАССИВ · ЦЕЛЬ ${step.target}` : `НЕОТРИЦАТЕЛЬНЫЙ МАССИВ · ЛИМИТ ${step.limit}`;
      status.innerHTML = isPair
        ? (step.sum === null ? "" : `СУММА <strong>${step.sum}</strong>`)
        : `ОКНО <strong>${step.right >= step.left ? step.sum : 0}</strong> · ЛУЧШЕЕ <strong>${step.best}</strong>`;
      legend.innerHTML = isPair
        ? '<span><i class="tp-key-pointer"></i>Указатели</span><span><i class="tp-key-range"></i>Кандидаты</span><span><i class="tp-key-discarded"></i>Отброшено</span>'
        : '<span><i class="tp-key-pointer"></i>Текущее окно</span><span><i class="tp-key-best"></i>Лучшее окно</span>';

      cells.style.setProperty("--tp-size", step.values.length);
      cells.replaceChildren();
      const discarded = new Set(step.discarded || []);
      step.values.forEach((value, index) => {
        const item = document.createElement("div");
        item.className = "tp-item";
        const markers = [];
        if (isPair) {
          if (index < step.left || index > step.right) item.classList.add("outside");
          if (discarded.has(index)) item.classList.add("discarded");
          if (index === step.left || index === step.right) item.classList.add("pointer");
          if (step.found && step.found.includes(index)) item.classList.add("found");
        } else {
          const inWindow = step.right >= 0 && index >= step.left && index <= step.right && !step.done;
          if (inWindow) item.classList.add("in-window");
          if (index === step.right && !step.done) item.classList.add("pointer");
          if (step.bestRange && index >= step.bestRange[0] && index <= step.bestRange[1]) item.classList.add("best");
          if (index > step.right && !step.done) item.classList.add("pending");
        }
        if (index === step.left && (isPair || (step.right >= step.left && !step.done))) markers.push("L");
        if (index === step.right && step.right >= 0 && !step.done) markers.push("R");

        const marker = document.createElement("div");
        marker.className = "tp-marker";
        marker.textContent = markers.join(" · ");
        const box = document.createElement("div");
        box.className = "tp-value";
        box.textContent = value;
        const label = document.createElement("span");
        label.className = "tp-index";
        label.textContent = index;
        const bar = document.createElement("div");
        bar.className = "tp-bar";
        item.append(marker, box, bar, label);
        cells.appendChild(item);
      });
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
