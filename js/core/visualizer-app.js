import { getAlgorithm, getAlgorithms } from "./algorithm-registry.js";
import { PlaybackEngine } from "./playback-engine.js";
import { CodeRenderer } from "./code-renderer.js";
import { SettingsPanel } from "./settings-panel.js";
import { formatElapsed } from "./format.js";
import { CatalogPage } from "./catalog-page.js";
import { RoadmapPage } from "./roadmap-page.js";
import { roadmap } from "../algorithms/roadmap.js";
import { AiChat } from "./ai-chat.js";
import { AlgorithmIntro } from "./algorithm-intro.js";

const languageNames = { javascript: "JavaScript", python: "Python", cpp: "C++" };

export class VisualizerApp {
  constructor() {
    this.algorithm = null;
    this.settings = {};
    this.language = "javascript";
    this.view = null;
    this.settingsPanel = null;
    this.algorithmStyles = null;
    this.toastTimer = null;
    this.elements = this.collectElements();
    this.engine = new PlaybackEngine(engine => this.render(engine));
    this.codeRenderer = new CodeRenderer(this.elements.codeContent, this.elements.fileName);
    this.catalogPage = new CatalogPage({ algorithms: getAlgorithms(), onSelect: id => this.navigate(id) });
    this.algorithmPage = document.getElementById("algorithm-page");
    this.headerCatalogLink = document.getElementById("header-catalog-link");
    this.headerRoadmapLink = document.getElementById("header-roadmap-link");
    this.roadmapPage = new RoadmapPage({ roadmap, algorithms: getAlgorithms(), onSelect: id => this.navigate(id) });
    this.aiChat = new AiChat({ getContext: () => this.getAiContext() });
    this.intro = new AlgorithmIntro();
    this.renderAlgorithmNavigation();
    this.bindEvents();
  }

  collectElements() {
    const ids = [
      "algorithm-nav", "algorithm-number", "algorithm-category", "intro-title", "intro-subtitle", "intro-description",
      "algorithm-settings", "speed", "speed-value", "visualization-mount", "visual-title", "visual-legend", "step-current", "step-total",
      "state-grid", "action-kicker", "action-text", "action-code", "action-icon", "code-content", "file-name",
      "code-caption", "code-description", "code-tabs", "play", "play-label", "play-icon", "previous", "next",
      "timeline", "elapsed", "complexity-tag", "complexity-time", "complexity-memory", "about-title", "principles", "toast"
    ];
    return Object.fromEntries(ids.map(id => [
      id.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()),
      document.getElementById(id)
    ]));
  }

  start() {
    window.addEventListener("popstate", () => this.route());
    this.route();
  }

  route() {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("algorithm");
    const exists = getAlgorithms().some(algorithm => algorithm.id === requested);
    if (exists) this.showAlgorithm(requested);
    else if (params.get("page") === "roadmap") this.showRoadmap();
    else this.showCatalog();
  }

  // id — алгоритм; без id открывается страница page ("roadmap") или каталог.
  navigate(id, page = null) {
    const url = new URL(window.location.href);
    url.searchParams.delete("algorithm");
    url.searchParams.delete("page");
    if (id) url.searchParams.set("algorithm", id);
    else if (page) url.searchParams.set("page", page);
    if (url.href !== window.location.href) history.pushState(null, "", url);
    this.route();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  showStaticPage(page, title) {
    this.closeAlgorithm();
    document.documentElement.style.removeProperty("--accent");
    document.documentElement.style.removeProperty("--accent-soft");
    document.title = title;
    this.algorithmPage.hidden = true;
    this.aiChat.hide();
    this.intro.stop();
    this.headerCatalogLink.hidden = page === this.catalogPage;
    this.headerRoadmapLink.hidden = page === this.roadmapPage;
    [this.catalogPage, this.roadmapPage].forEach(item => (item === page ? item.show() : item.hide()));
  }

  showCatalog() {
    this.showStaticPage(this.catalogPage, "Visualgo — библиотека алгоритмов");
  }

  showRoadmap() {
    this.showStaticPage(this.roadmapPage, "Роадмап — Visualgo");
    this.roadmapPage.updateProgress();
  }

  showAlgorithm(id) {
    this.catalogPage.hide();
    this.roadmapPage.hide();
    this.algorithmPage.hidden = false;
    this.headerCatalogLink.hidden = false;
    this.headerRoadmapLink.hidden = false;
    if (this.algorithm?.id === id) return;
    this.selectAlgorithm(id);
    this.intro.play({ label: this.algorithm.shortName, name: this.algorithm.name, accent: this.algorithm.accent });
  }

  closeAlgorithm() {
    this.engine.stop(false);
    this.view?.dispose?.();
    this.settingsPanel?.dispose?.();
    this.algorithmStyles?.remove();
    this.view = null;
    this.settingsPanel = null;
    this.algorithmStyles = null;
    this.algorithm = null;
  }

  selectAlgorithm(id) {
    this.closeAlgorithm();
    this.algorithm = getAlgorithm(id);
    this.settings = this.getDefaultSettings();
    this.loadAlgorithmStyles();
    this.applyAlgorithmMetadata();
    this.buildSettingsPanel();
    this.view = this.algorithm.createView({
      container: this.elements.visualizationMount,
      onSettingChange: (key, value) => this.changeSetting(key, value)
    });
    this.updateNavigation();
    this.aiChat.setAlgorithm(this.algorithm);
    this.loadSteps();
  }

  // Что ИИ знает об экране в момент вопроса.
  getAiContext() {
    const { algorithm, engine, settings, language } = this;
    const step = engine.currentStep;
    const panels = algorithm.getStatePanels(step, { ...settings });
    return {
      name: algorithm.name,
      description: algorithm.intro.description,
      time: algorithm.complexity.time,
      memory: algorithm.complexity.memory,
      settings: { ...settings },
      stepIndex: engine.index,
      stepTotal: engine.steps.length - 1,
      stepText: step.text,
      stepCode: step.code,
      state: panels.map(panel => {
        const items = (panel.items || []).map(item => (typeof item === "object" ? item.value : item));
        return `${panel.label}: ${items.join(", ") || panel.emptyText || "пусто"}`;
      }).join("; "),
      language: languageNames[language] || language,
      source: algorithm.sources[language].lines.join("\n")
    };
  }

  getDefaultSettings() {
    return JSON.parse(JSON.stringify(this.algorithm.defaults || {}));
  }

  loadAlgorithmStyles() {
    this.algorithmStyles?.remove();
    this.algorithmStyles = document.createElement("link");
    this.algorithmStyles.rel = "stylesheet";
    this.algorithmStyles.dataset.algorithmStyles = "";
    this.algorithmStyles.href = new URL(`../algorithms/${this.algorithm.id}/styles.css`, import.meta.url).href;
    document.head.appendChild(this.algorithmStyles);
  }

  applyAlgorithmMetadata() {
    const algorithm = this.algorithm;
    const { intro, complexity } = algorithm;
    const el = this.elements;
    document.documentElement.style.setProperty("--accent", algorithm.accent);
    document.documentElement.style.setProperty("--accent-soft", algorithm.accentSoft);
    document.title = `${algorithm.name} — Visualgo`;
    el.algorithmNumber.textContent = algorithm.number;
    el.algorithmCategory.textContent = algorithm.category;
    el.introTitle.textContent = intro.title;
    el.introSubtitle.textContent = intro.subtitle;
    el.introDescription.textContent = intro.description;
    el.visualTitle.textContent = algorithm.visualizationTitle;
    this.renderLegend();
    el.complexityTag.textContent = algorithm.shortName;
    el.complexityTime.textContent = complexity.time;
    el.complexityMemory.textContent = complexity.memory;
    el.aboutTitle.textContent = `Как работает ${algorithm.shortName}?`;
    this.renderPrinciples();
    this.buildCodeTabs();
  }

  renderLegend() {
    this.elements.visualLegend.replaceChildren();
    (this.algorithm.legend || []).forEach(item => {
      const label = document.createElement("span");
      const dot = document.createElement("i");
      dot.className = `legend-dot ${item.className}`;
      label.append(dot, document.createTextNode(item.label));
      this.elements.visualLegend.appendChild(label);
    });
    this.elements.visualLegend.hidden = !(this.algorithm.legend || []).length;
  }

  renderPrinciples() {
    this.elements.principles.replaceChildren();
    this.algorithm.principles.forEach((principle, index) => {
      const article = document.createElement("article");
      const number = document.createElement("span");
      const content = document.createElement("div");
      const title = document.createElement("h3");
      const text = document.createElement("p");
      number.className = "principle-number";
      number.textContent = String(index + 1).padStart(2, "0");
      title.textContent = principle.title;
      text.textContent = principle.text;
      content.append(title, text);
      article.append(number, content);
      this.elements.principles.appendChild(article);
    });
  }

  renderAlgorithmNavigation() {
    const nav = this.elements.algorithmNav;
    nav.innerHTML = `
      <a class="nav-back" href="./"><span aria-hidden="true">←</span> Все алгоритмы</a>
      <div class="nav-neighbors">
        <a class="nav-neighbor" data-direction="-1"><span class="nav-neighbor-arrow" aria-hidden="true">←</span><span class="nav-neighbor-text"><small>Предыдущий</small><span></span></span></a>
        <a class="nav-neighbor" data-direction="1"><span class="nav-neighbor-text"><small>Следующий</small><span></span></span><span class="nav-neighbor-arrow" aria-hidden="true">→</span></a>
      </div>
    `;
    const handleLink = (event, id) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      this.navigate(id);
    };
    nav.querySelector(".nav-back").addEventListener("click", event => handleLink(event, null));
    nav.querySelectorAll(".nav-neighbor").forEach(link => {
      link.addEventListener("click", event => handleLink(event, link.dataset.algorithm));
    });
    document.querySelector(".brand").addEventListener("click", event => handleLink(event, null));
    this.headerCatalogLink.addEventListener("click", event => handleLink(event, null));
    [this.headerRoadmapLink, document.getElementById("catalog-roadmap-link")].forEach(link => link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      this.navigate(null, "roadmap");
    }));
  }

  updateNavigation() {
    const algorithms = getAlgorithms();
    const index = algorithms.findIndex(algorithm => algorithm.id === this.algorithm.id);
    this.elements.algorithmNav.querySelectorAll(".nav-neighbor").forEach(link => {
      const neighbor = algorithms[(index + Number(link.dataset.direction) + algorithms.length) % algorithms.length];
      link.dataset.algorithm = neighbor.id;
      link.href = `?algorithm=${encodeURIComponent(neighbor.id)}`;
      link.title = neighbor.name;
      link.querySelector(".nav-neighbor-text > span").textContent = `${neighbor.shortName} · ${neighbor.name}`;
      link.hidden = algorithms.length < 2;
    });
  }

  buildSettingsPanel() {
    const options = {
      container: this.elements.algorithmSettings,
      values: { ...this.settings },
      onChange: (key, value) => this.changeSetting(key, value)
    };
    this.settingsPanel = this.algorithm.createSettingsPanel
      ? this.algorithm.createSettingsPanel(options)
      : new SettingsPanel(this.elements.algorithmSettings, {
          fields: this.algorithm.settings || [],
          values: options.values,
          onChange: options.onChange
        });
  }

  buildCodeTabs() {
    const languages = Object.keys(this.algorithm.sources);
    if (!languages.includes(this.language)) this.language = languages[0];
    this.elements.codeTabs.replaceChildren();
    languages.forEach(language => {
      const button = document.createElement("button");
      const source = this.algorithm.sources[language];
      button.className = "code-tab";
      button.dataset.lang = language;
      button.setAttribute("role", "tab");
      button.textContent = source.label || languageNames[language] || language;
      button.addEventListener("click", () => this.setLanguage(language));
      this.elements.codeTabs.appendChild(button);
    });
    this.updateCodeTabs();
  }

  updateCodeTabs() {
    this.elements.codeTabs.querySelectorAll("button").forEach(button => {
      const active = button.dataset.lang === this.language;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
  }

  changeSetting(key, value) {
    this.settings = { ...this.settings, [key]: value };
    this.settingsPanel?.update?.(this.settings);
    this.loadSteps();
  }

  loadSteps() {
    const steps = this.algorithm.createSteps({ ...this.settings });
    this.elements.timeline.max = steps.length - 1;
    this.elements.stepTotal.textContent = steps.length - 1;
    this.engine.load(steps);
  }

  render(engine) {
    const step = engine.currentStep;
    if (!step) return;
    const phase = this.algorithm.phases[step.phase] || {
      kicker: step.phase.toUpperCase(), caption: step.phase.toUpperCase(), icon: "→"
    };
    this.view.render(step, { settings: { ...this.settings }, playing: engine.playing });
    this.codeRenderer.render(this.algorithm.sources[this.language], this.language, step.phase);
    this.renderStatePanels(this.algorithm.getStatePanels(step, { ...this.settings }));
    this.elements.stepCurrent.textContent = engine.index;
    this.aiChat.setStep(engine.index, engine.steps.length - 1);
    this.elements.actionKicker.textContent = phase.kicker;
    this.elements.actionText.textContent = step.text;
    this.elements.actionCode.textContent = step.code;
    this.elements.actionIcon.firstElementChild.textContent = phase.icon;
    this.elements.codeCaption.textContent = phase.caption;
    this.elements.codeDescription.textContent = step.text;
    this.elements.timeline.value = engine.index;
    this.elements.timeline.style.setProperty("--progress", `${engine.index / (engine.steps.length - 1) * 100}%`);
    this.elements.previous.disabled = engine.index === 0;
    this.elements.next.disabled = engine.isAtEnd;
    this.elements.elapsed.textContent = formatElapsed(engine.index);
    this.updatePlayButton(engine);
  }

  renderStatePanels(panels) {
    this.elements.stateGrid.replaceChildren();
    panels.forEach(panel => {
      const block = document.createElement("div");
      block.className = "state-block";
      block.dataset.variant = panel.variant || "default";
      const heading = document.createElement("div");
      heading.className = "state-title";
      const label = document.createElement("span");
      const meta = document.createElement("span");
      label.textContent = panel.label;
      meta.textContent = panel.meta || "";
      heading.append(label, meta);
      const sequence = document.createElement("div");
      sequence.className = `node-sequence${panel.variant === "pending" ? " structure-sequence" : ""}`;
      const items = panel.items || [];
      if (!items.length) {
        const empty = document.createElement("span");
        empty.className = "empty-state";
        empty.textContent = panel.emptyText || "Пока пусто";
        sequence.appendChild(empty);
      } else {
        items.forEach(item => {
          const chip = document.createElement("span");
          chip.className = "sequence-node";
          const data = typeof item === "object" ? item : { value: item };
          chip.textContent = data.value;
          if (data.className) chip.classList.add(...data.className.split(" "));
          if (data.title) chip.title = data.title;
          sequence.appendChild(chip);
        });
      }
      block.append(heading, sequence);
      this.elements.stateGrid.appendChild(block);
    });
  }

  updatePlayButton(engine) {
    if (engine.playing) {
      this.elements.playLabel.textContent = "Пауза";
      this.elements.playIcon.innerHTML = '<path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="currentColor"/>';
    } else {
      this.elements.playLabel.textContent = engine.isAtEnd ? "Сначала" : engine.index > 0 ? "Продолжить" : "Запустить";
      this.elements.playIcon.innerHTML = '<path d="m7 4 9 6-9 6V4Z" fill="currentColor"/>';
    }
  }

  bindEvents() {
    const el = this.elements;
    el.play.addEventListener("click", () => this.engine.toggle());
    el.previous.addEventListener("click", () => this.engine.previous());
    el.next.addEventListener("click", () => this.engine.next());
    document.getElementById("restart").addEventListener("click", () => this.engine.restart());
    el.timeline.addEventListener("input", event => this.engine.goTo(Number(event.target.value)));
    el.speed.addEventListener("input", event => this.setSpeed(Number(event.target.value)));
    document.getElementById("reset-settings").addEventListener("click", () => this.resetSettings());
    document.getElementById("copy-code").addEventListener("click", () => this.copyCode());
    document.addEventListener("keydown", event => this.handleKeyboard(event));
  }

  setSpeed(speed) {
    this.engine.setSpeed(speed);
    this.elements.speed.value = speed;
    this.elements.speedValue.textContent = `${speed}×`;
    const progress = (speed - .5) / 1.5 * 100;
    this.elements.speed.style.background = `linear-gradient(to right, var(--accent) ${progress}%, #303844 ${progress}%)`;
  }

  setLanguage(language) {
    this.language = language;
    this.updateCodeTabs();
    if (this.engine.currentStep) {
      this.codeRenderer.render(this.algorithm.sources[language], language, this.engine.currentStep.phase);
    }
  }

  resetSettings() {
    this.settings = this.getDefaultSettings();
    this.setSpeed(1);
    this.setLanguage(Object.keys(this.algorithm.sources)[0]);
    this.settingsPanel?.dispose?.();
    this.buildSettingsPanel();
    this.loadSteps();
  }

  async copyCode() {
    const text = this.algorithm.sources[this.language].lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    this.elements.toast.classList.add("visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.elements.toast.classList.remove("visible"), 1800);
  }

  handleKeyboard(event) {
    if (!this.algorithm) return;
    const tag = document.activeElement.tagName;
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tag) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === "Space" && tag !== "BUTTON" && tag !== "A") {
      event.preventDefault();
      this.engine.toggle();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      this.engine.next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.engine.previous();
    } else if (event.key.toLowerCase() === "r") {
      this.engine.restart();
    }
  }
}
