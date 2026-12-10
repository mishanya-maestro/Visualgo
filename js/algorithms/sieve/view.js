export function createView({ container }) {
  container.innerHTML = `
    <div class="sieve-stage">
      <div class="sieve-meta"><span><i></i> ЧИСЛА ОТ 2 ДО <b class="sieve-limit"></b></span><span class="sieve-current"></span></div>
      <div class="sieve-scroll"><div class="sieve-grid"></div></div>
      <div class="sieve-legend"><span><i class="sieve-c-candidate"></i>Кандидат</span><span><i class="sieve-c-prime"></i>Простое</span><span><i class="sieve-c-current"></i>Текущее</span><span><i class="sieve-c-composite"></i>Вычеркнуто</span></div>
    </div>
  `;
  const grid = container.querySelector(".sieve-grid");
  const limit = container.querySelector(".sieve-limit");
  const current = container.querySelector(".sieve-current");

  return {
    render(step) {
      limit.textContent = step.limit;
      current.innerHTML = step.p ? `p = <strong>${step.p}</strong>` : "";
      grid.replaceChildren();
      const primes = new Set(step.primes);
      for (let value = 1; value <= step.limit; value += 1) {
        const cell = document.createElement("div");
        cell.className = "sieve-cell";
        if (value === 1) {
          cell.classList.add("sieve-unit");
        } else if (!step.isPrime[value]) {
          cell.classList.add("sieve-composite");
        } else if (primes.has(value)) {
          cell.classList.add("sieve-prime");
        }
        if (value === step.p) cell.classList.add("sieve-p");
        if (value === step.m) cell.classList.add("sieve-m");

        const number = document.createElement("span");
        number.textContent = value;
        cell.appendChild(number);
        if (step.crossedBy[value]) {
          const by = document.createElement("small");
          by.textContent = `÷${step.crossedBy[value]}`;
          cell.appendChild(by);
        }
        grid.appendChild(cell);
      }
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
