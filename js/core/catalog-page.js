const OTHER_CATEGORY = "ДРУГОЕ";

function pluralize(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class CatalogPage {
  constructor({ algorithms, onSelect }) {
    this.algorithms = algorithms;
    this.onSelect = onSelect;
    this.root = document.getElementById("catalog-page");
    this.groups = document.getElementById("catalog-groups");
    this.empty = document.getElementById("catalog-empty");
    this.search = document.getElementById("catalog-search");
    this.count = document.getElementById("catalog-count");

    const total = algorithms.length;
    this.count.textContent = `КАТАЛОГ · ${total} ${pluralize(total, "АЛГОРИТМ", "АЛГОРИТМА", "АЛГОРИТМОВ")}`;
    this.render();
    this.search.addEventListener("input", () => this.filter());
    this.search.addEventListener("keydown", event => {
      if (event.key === "Enter") this.groups.querySelector(".catalog-card:not([hidden])")?.click();
      if (event.key === "Escape") {
        this.search.value = "";
        this.filter();
      }
    });
    document.addEventListener("keydown", event => {
      if (this.root.hidden || event.key !== "/" || document.activeElement === this.search) return;
      event.preventDefault();
      this.search.focus();
    });
  }

  render() {
    const byCategory = new Map();
    this.algorithms.forEach(algorithm => {
      const category = algorithm.category || OTHER_CATEGORY;
      if (!byCategory.has(category)) byCategory.set(category, []);
      byCategory.get(category).push(algorithm);
    });

    byCategory.forEach((items, category) => {
      const group = element("section", "catalog-group");
      const heading = element("div", "catalog-group-heading");
      heading.append(element("h2", "", category), element("span", "", String(items.length).padStart(2, "0")));
      const grid = element("div", "catalog-grid");
      items.forEach(algorithm => grid.appendChild(this.createCard(algorithm, category)));
      group.append(heading, grid);
      this.groups.appendChild(group);
    });
  }

  createCard(algorithm, category) {
    const card = element("a", "catalog-card");
    card.href = `?algorithm=${encodeURIComponent(algorithm.id)}`;
    card.style.setProperty("--card-accent", algorithm.accent);
    card.style.setProperty("--card-accent-soft", algorithm.accentSoft);
    card.dataset.search = [
      algorithm.id, algorithm.shortName, algorithm.name, category, algorithm.intro?.description
    ].join(" ").toLowerCase();

    const top = element("div", "catalog-card-top");
    top.append(
      element("span", "catalog-card-number", algorithm.number),
      element("span", "catalog-card-code", algorithm.shortName),
      element("span", "catalog-card-arrow", "↗")
    );

    const languages = Object.keys(algorithm.sources).length;
    const meta = element("div", "catalog-card-meta");
    meta.append(
      element("span", "", `Время ${algorithm.complexity?.time ?? "—"}`),
      element("span", "", `Память ${algorithm.complexity?.memory ?? "—"}`),
      element("span", "", `${languages} ${pluralize(languages, "язык", "языка", "языков")}`)
    );

    card.append(
      top,
      element("h3", "catalog-card-name", algorithm.name),
      element("p", "catalog-card-description", algorithm.intro?.description ?? ""),
      meta
    );

    card.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      this.onSelect(algorithm.id);
    });
    return card;
  }

  filter() {
    const query = this.search.value.trim().toLowerCase();
    let visibleTotal = 0;
    this.groups.querySelectorAll(".catalog-group").forEach(group => {
      let visible = 0;
      group.querySelectorAll(".catalog-card").forEach(card => {
        const match = !query || card.dataset.search.includes(query);
        card.hidden = !match;
        if (match) visible += 1;
      });
      group.hidden = visible === 0;
      visibleTotal += visible;
    });
    this.empty.hidden = visibleTotal > 0;
  }

  show() {
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
  }
}
