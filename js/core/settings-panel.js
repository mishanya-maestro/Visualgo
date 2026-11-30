export class SettingsPanel {
  constructor(container, { fields, values, onChange }) {
    this.container = container;
    this.fields = fields;
    this.values = values;
    this.onChange = onChange;
    this.controls = new Map();
    this.render();
  }

  render() {
    this.container.replaceChildren();
    this.fields.forEach(field => {
      const section = document.createElement("div");
      section.className = `control-section settings-field settings-field-${field.type}`;
      section.dataset.key = field.key;

      if (field.type === "checkbox") {
        section.appendChild(this.createCheckbox(field));
      } else if (field.type === "cards") {
        section.appendChild(this.createLabel(field));
        section.appendChild(this.createCards(field));
      } else {
        const labelRow = document.createElement("div");
        labelRow.className = "label-row";
        labelRow.appendChild(this.createLabel(field));
        if (field.type === "range") {
          const output = document.createElement("span");
          output.className = "setting-value";
          labelRow.appendChild(output);
          section.dataset.hasOutput = "true";
        }
        section.appendChild(labelRow);
        section.appendChild(this.createInput(field));
      }

      if (field.hint) {
        const hint = document.createElement("p");
        hint.className = "field-hint";
        hint.textContent = field.hint;
        section.appendChild(hint);
      }
      this.container.appendChild(section);
    });
    this.update(this.values);
  }

  createLabel(field) {
    const label = document.createElement("label");
    label.className = "control-label";
    label.htmlFor = `setting-${field.key}`;
    label.textContent = field.label;
    return label;
  }

  createInput(field) {
    if (field.type === "select") {
      const wrapper = document.createElement("div");
      wrapper.className = "select-wrap";
      const select = document.createElement("select");
      select.id = `setting-${field.key}`;
      select.addEventListener("change", () => this.emit(field, select.value));
      wrapper.appendChild(select);
      const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      arrow.setAttribute("viewBox", "0 0 20 20");
      arrow.innerHTML = '<path d="m6 8 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
      wrapper.appendChild(arrow);
      this.controls.set(field.key, select);
      return wrapper;
    }

    const input = document.createElement("input");
    input.id = `setting-${field.key}`;
    input.type = field.type === "range" ? "range" : field.type;
    if (field.min !== undefined) input.min = field.min;
    if (field.max !== undefined) input.max = field.max;
    if (field.step !== undefined) input.step = field.step;
    if (field.placeholder !== undefined) input.placeholder = field.placeholder;
    const event = field.type === "range" || field.type === "text" ? "input" : "change";
    input.addEventListener(event, () => {
      const value = field.type === "range" || field.type === "number" ? Number(input.value) : input.value;
      this.emit(field, value);
    });
    this.controls.set(field.key, input);
    if (field.type === "range") {
      const wrapper = document.createElement("div");
      wrapper.className = "range-control";
      const labels = document.createElement("div");
      labels.className = "range-labels";
      const min = document.createElement("span");
      const max = document.createElement("span");
      min.textContent = field.minLabel ?? field.min;
      max.textContent = field.maxLabel ?? field.max;
      labels.append(min, max);
      wrapper.append(input, labels);
      return wrapper;
    }
    return input;
  }

  createCards(field) {
    const list = document.createElement("div");
    list.className = "preset-list";
    field.options.forEach(option => {
      const button = document.createElement("button");
      button.className = "preset";
      button.dataset.value = option.value;
      const icon = document.createElement("span");
      icon.className = `preset-icon ${option.icon || "graph-icon"}`;
      const content = document.createElement("span");
      content.textContent = option.label;
      if (option.description) {
        const description = document.createElement("small");
        description.textContent = option.description;
        content.appendChild(description);
      }
      const check = document.createElement("span");
      check.className = "preset-check";
      check.textContent = "✓";
      button.append(icon, content, check);
      button.addEventListener("click", () => this.emit(field, option.value));
      list.appendChild(button);
    });
    this.controls.set(field.key, list);
    return list;
  }

  createCheckbox(field) {
    const label = document.createElement("label");
    label.className = "checkbox-setting";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = `setting-${field.key}`;
    input.addEventListener("change", () => this.emit(field, input.checked));
    const text = document.createElement("span");
    text.textContent = field.label;
    label.append(input, text);
    this.controls.set(field.key, input);
    return label;
  }

  emit(field, value) {
    this.values = { ...this.values, [field.key]: value };
    this.update(this.values);
    this.onChange(field.key, value);
  }

  update(values) {
    this.values = values;
    this.fields.forEach(field => {
      const section = this.container.querySelector(`[data-key="${field.key}"]`);
      const control = this.controls.get(field.key);
      if (!section || !control) return;
      section.hidden = field.visible ? !field.visible(values) : false;
      const value = values[field.key];

      if (field.type === "cards") {
        control.querySelectorAll("button").forEach(button => {
          button.classList.toggle("active", button.dataset.value === value);
        });
      } else if (field.type === "select") {
        const options = typeof field.options === "function" ? field.options(values) : field.options;
        const currentOptions = [...control.options].map(option => option.value).join("\u0000");
        const nextOptions = options.map(option => String(option.value ?? option)).join("\u0000");
        if (currentOptions !== nextOptions) {
          control.replaceChildren();
          options.forEach(option => {
            const element = document.createElement("option");
            element.value = option.value ?? option;
            element.textContent = option.label ?? option;
            control.appendChild(element);
          });
        }
        control.value = value;
      } else if (field.type === "checkbox") {
        control.checked = Boolean(value);
      } else {
        control.value = value;
      }

      if (field.type === "range") {
        const output = section.querySelector(".setting-value");
        output.textContent = field.format ? field.format(value) : value;
        const progress = (value - field.min) / (field.max - field.min) * 100;
        control.style.background = `linear-gradient(to right, var(--accent) ${progress}%, #303844 ${progress}%)`;
      }
    });
  }

  dispose() {
    this.container.replaceChildren();
    this.controls.clear();
  }
}
