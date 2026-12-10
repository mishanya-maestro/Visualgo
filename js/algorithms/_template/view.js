export function createView({ container }) {
  container.innerHTML = `
    <div class="template-stage">
      <span class="template-label">ТЕКУЩАЯ СУММА</span>
      <strong class="template-total"></strong>
      <div class="template-values"></div>
    </div>
  `;
  const total = container.querySelector(".template-total");
  const values = container.querySelector(".template-values");

  return {
    render(step) {
      total.textContent = step.total;
      values.replaceChildren();
      step.processed.forEach(number => {
        const item = document.createElement("span");
        item.className = "template-value";
        item.textContent = number;
        if (number === step.current) item.classList.add("current");
        values.appendChild(item);
      });
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
