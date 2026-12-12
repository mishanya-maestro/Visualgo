const STORAGE_KEY = "visualgo-roadmap-done";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function loadDone() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

export class RoadmapPage {
  constructor({ roadmap, algorithms, onSelect }) {
    this.roadmap = roadmap;
    this.byId = new Map(algorithms.map(algorithm => [algorithm.id, algorithm]));
    this.onSelect = onSelect;
    this.done = loadDone();
    this.root = document.getElementById("roadmap-page");
    this.track = document.getElementById("roadmap-track");
    this.progressBar = document.getElementById("roadmap-progress-bar");
    this.progressText = document.getElementById("roadmap-progress-text");
    this.render();
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.done]));
    } catch {
      // localStorage может быть недоступен — прогресс просто не сохранится.
    }
  }

  render() {
    this.track.replaceChildren();
    let order = 0;
    this.roadmap.forEach((stage, stageIndex) => {
      const section = element("section", "roadmap-stage");
      const marker = element("div", "roadmap-marker", String(stageIndex + 1).padStart(2, "0"));
      const body = element("div", "roadmap-stage-body");
      const heading = element("div", "roadmap-stage-heading");
      heading.append(
        element("span", "roadmap-stage-eyebrow", `ЭТАП ${String(stageIndex + 1).padStart(2, "0")}`),
        element("h2", "roadmap-stage-title", stage.title),
        element("span", "roadmap-stage-count")
      );
      const stops = element("div", "roadmap-stops");
      stage.stops.forEach((stop, index) => {
        order += 1;
        if (index) stops.appendChild(element("span", "roadmap-arrow", "→"));
        stops.appendChild(this.createStop(stop, order));
      });
      body.append(heading, element("p", "roadmap-stage-description", stage.description), stops);
      section.append(marker, body);
      section.dataset.stage = stageIndex;
      this.track.appendChild(section);
    });
    this.updateProgress();
  }

  createStop(stop, order) {
    const algorithm = stop.id ? this.byId.get(stop.id) : null;
    const card = element(algorithm ? "a" : "div", "roadmap-stop");
    card.append(element("span", "roadmap-stop-order", String(order).padStart(2, "0")));

    if (!algorithm) {
      card.classList.add("soon");
      card.append(
        element("span", "roadmap-stop-code", "СКОРО"),
        element("strong", "roadmap-stop-name", stop.name || stop.id),
        element("span", "roadmap-stop-why", stop.why)
      );
      return card;
    }

    card.href = `?algorithm=${encodeURIComponent(algorithm.id)}`;
    card.dataset.id = algorithm.id;
    card.style.setProperty("--card-accent", algorithm.accent);
    card.style.setProperty("--card-accent-soft", algorithm.accentSoft);
    const check = element("button", "roadmap-check", "✓");
    check.type = "button";
    check.title = "Отметить как пройденный";
    check.setAttribute("aria-label", `Отметить «${algorithm.name}» как пройденный`);
    check.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (this.done.has(algorithm.id)) this.done.delete(algorithm.id);
      else this.done.add(algorithm.id);
      this.save();
      this.updateProgress();
    });
    card.append(
      check,
      element("span", "roadmap-stop-code", algorithm.shortName),
      element("strong", "roadmap-stop-name", algorithm.name),
      element("span", "roadmap-stop-why", stop.why)
    );
    card.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      this.onSelect(algorithm.id);
    });
    return card;
  }

  updateProgress() {
    let available = 0;
    let finished = 0;
    this.track.querySelectorAll(".roadmap-stage").forEach(section => {
      const cards = [...section.querySelectorAll(".roadmap-stop[data-id]")];
      const done = cards.filter(card => this.done.has(card.dataset.id));
      cards.forEach(card => card.classList.toggle("done", this.done.has(card.dataset.id)));
      available += cards.length;
      finished += done.length;
      const total = section.querySelectorAll(".roadmap-stop").length;
      section.querySelector(".roadmap-stage-count").textContent = `${done.length}/${cards.length} пройдено${total > cards.length ? ` · ещё ${total - cards.length} скоро` : ""}`;
      section.classList.toggle("complete", cards.length > 0 && done.length === cards.length);
    });
    const percent = available ? Math.round((finished / available) * 100) : 0;
    this.progressBar.style.width = `${percent}%`;
    this.progressText.textContent = `${finished} из ${available} · ${percent}%`;
  }

  show() {
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
  }
}
