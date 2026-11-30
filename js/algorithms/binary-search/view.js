export function createView({ container }) {
  container.innerHTML = `
    <div class="binary-stage">
      <div class="array-meta"><span><i></i> ОТСОРТИРОВАННЫЙ МАССИВ</span><span class="array-target"></span></div>
      <div class="array-scroll"><div class="array-cells"></div></div>
      <div class="array-legend"><span><i class="range-color"></i>Диапазон</span><span><i class="mid-color"></i>Середина</span><span><i class="discard-color"></i>Отброшено</span></div>
    </div>
  `;
  const cells = container.querySelector(".array-cells");
  const target = container.querySelector(".array-target");

  return {
    render(step) {
      target.innerHTML = `ИЩЕМ <strong>${step.target}</strong>`;
      cells.style.setProperty("--array-size", step.array.length);
      cells.replaceChildren();
      step.array.forEach((value, index) => {
        const item = document.createElement("div");
        item.className = "array-item";
        const inRange = index >= step.left && index <= step.right;
        if (!inRange) item.classList.add("discarded");
        if (step.compared.includes(index)) item.classList.add("compared");
        if (index === step.mid) item.classList.add("mid");
        if (index === step.foundIndex) item.classList.add("found");

        const markers = document.createElement("div");
        markers.className = "array-markers";
        const markerValues = [];
        if (index === step.left) markerValues.push("L");
        if (index === step.right) markerValues.push("R");
        if (index === step.mid) markerValues.push("M");
        markers.textContent = markerValues.join(" · ");

        const box = document.createElement("div");
        box.className = "array-value";
        box.textContent = value;
        const label = document.createElement("span");
        label.className = "array-index";
        label.textContent = index;
        item.append(markers, box, label);
        cells.appendChild(item);
      });
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
