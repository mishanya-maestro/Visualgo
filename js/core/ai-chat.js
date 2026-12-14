import { askAssistant, isConnected } from "./ai-client.js";

const SUGGESTIONS = ["Объясни текущий шаг", "Почему такая сложность?", "Где это применяют?"];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Простая разметка ответа: блоки ```кода```, `код` и **жирный**.
// Собираем узлы через textContent, поэтому HTML из ответа не выполнится.
function formatAnswer(text) {
  const fragment = document.createDocumentFragment();
  text.split(/```/).forEach((part, index) => {
    if (index % 2) {
      fragment.appendChild(element("pre", "", part.replace(/^[\w+#-]*\n/, "").trimEnd()));
      return;
    }
    const content = part.trim();
    if (!content) return;
    const paragraph = element("p");
    content.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).forEach(piece => {
      if (/^`[^`]+`$/.test(piece)) paragraph.appendChild(element("code", "", piece.slice(1, -1)));
      else if (/^\*\*[^*]+\*\*$/.test(piece)) paragraph.appendChild(element("strong", "", piece.slice(2, -2)));
      else paragraph.append(piece);
    });
    fragment.appendChild(paragraph);
  });
  return fragment;
}

export class AiChat {
  // getContext() возвращает данные об открытом алгоритме и текущем шаге.
  constructor({ getContext }) {
    this.getContext = getContext;
    this.conversations = new Map(); // у каждого алгоритма своя переписка до перезагрузки страницы
    this.conversation = null;
    this.toggle = document.getElementById("ai-toggle");
    this.panel = document.getElementById("ai-panel");
    this.title = document.getElementById("ai-title");
    this.step = document.getElementById("ai-step");
    this.messages = document.getElementById("ai-messages");
    this.form = document.getElementById("ai-form");
    this.input = document.getElementById("ai-input");
    this.send = document.getElementById("ai-send");
    this.clear = document.getElementById("ai-clear");
    this.bindEvents();
  }

  bindEvents() {
    this.toggle.addEventListener("click", () => this.open());
    document.getElementById("ai-close").addEventListener("click", () => this.close());
    this.clear.addEventListener("click", () => {
      this.conversation.controller?.abort();
      this.conversation.controller = null;
      this.conversation.messages = [];
      this.render();
      this.input.focus();
    });
    this.form.addEventListener("submit", event => {
      event.preventDefault();
      if (this.conversation.controller) this.conversation.controller.abort();
      else this.ask(this.input.value);
    });
    this.input.addEventListener("input", () => this.updateForm());
    this.input.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
      event.preventDefault();
      if (!this.conversation.controller) this.ask(this.input.value);
    });
    this.panel.addEventListener("keydown", event => {
      if (event.key === "Escape") this.close();
    });
  }

  setAlgorithm(algorithm) {
    if (!this.conversations.has(algorithm.id)) this.conversations.set(algorithm.id, { messages: [], controller: null });
    this.conversation = this.conversations.get(algorithm.id);
    this.title.textContent = algorithm.name;
    this.input.value = "";
    this.toggle.hidden = !this.panel.hidden;
    this.render();
  }

  setStep(index, total) {
    this.step.textContent = `ШАГ ${index} / ${total}`;
  }

  hide() {
    this.panel.hidden = true;
    this.toggle.hidden = true;
  }

  open() {
    this.panel.hidden = false;
    this.toggle.hidden = true;
    this.render();
    this.input.focus();
  }

  close() {
    this.panel.hidden = true;
    this.toggle.hidden = false;
    this.toggle.focus();
  }

  async ask(text) {
    const question = text.trim();
    const conversation = this.conversation;
    if (!question || conversation.controller) return;
    // Вопросы без ответа в историю не отправляем.
    const history = conversation.messages.filter(message => message.answered);
    const userMessage = { role: "user", text: question, answered: false };
    conversation.messages.push(userMessage);
    this.input.value = "";

    if (!isConnected()) {
      conversation.messages.push({ role: "notice", text: "ИИ пока не подключён. Скоро здесь можно будет получить ответ." });
      this.render();
      return;
    }

    const controller = new AbortController();
    conversation.controller = controller;
    this.render();
    try {
      const answer = await askAssistant({ question, history, context: this.getContext(), signal: controller.signal });
      if (conversation.controller !== controller) return;
      userMessage.answered = true;
      conversation.messages.push({ role: "assistant", text: answer, answered: true });
    } catch (error) {
      if (conversation.controller !== controller) return;
      conversation.messages.push({
        role: "notice",
        text: controller.signal.aborted ? "Ответ остановлен." : `Не получилось получить ответ. ${error.message}. Попробуйте ещё раз.`
      });
    } finally {
      if (conversation.controller === controller) {
        conversation.controller = null;
        // Пока ждали ответ, могли открыть другой алгоритм — его переписку не трогаем.
        if (this.conversation === conversation) this.render();
      }
    }
  }

  render() {
    const { messages, controller } = this.conversation;
    this.messages.replaceChildren();
    if (!messages.length) this.messages.appendChild(this.createWelcome());
    messages.forEach(message => {
      const bubble = element("div", `ai-message ${message.role}`);
      if (message.role === "assistant") bubble.appendChild(formatAnswer(message.text));
      else bubble.textContent = message.text;
      this.messages.appendChild(bubble);
    });
    if (controller) {
      const typing = element("div", "ai-message assistant ai-typing");
      typing.setAttribute("aria-label", "ИИ отвечает");
      typing.append(element("i"), element("i"), element("i"));
      this.messages.appendChild(typing);
    }
    this.clear.hidden = !messages.length;
    this.updateForm();
    this.messages.scrollTop = this.messages.scrollHeight;
  }

  createWelcome() {
    const welcome = element("div", "ai-welcome");
    welcome.appendChild(element("p", "", "Спросите что угодно об этом алгоритме. ИИ увидит текущий шаг, настройки и код на экране."));
    SUGGESTIONS.forEach(text => {
      const button = element("button", "ai-suggestion", text);
      button.type = "button";
      button.addEventListener("click", () => {
        this.ask(text);
        this.input.focus();
      });
      welcome.appendChild(button);
    });
    return welcome;
  }

  updateForm() {
    const pending = Boolean(this.conversation.controller);
    this.send.textContent = pending ? "■" : "↑";
    this.send.setAttribute("aria-label", pending ? "Остановить ответ" : "Отправить");
    this.send.disabled = !pending && !this.input.value.trim();
    this.input.style.height = "auto";
    this.input.style.height = `${Math.min(this.input.scrollHeight + 2, 120)}px`;
  }
}
