// Единственное место, которое знает про API. Пока url пустой, чат честно пишет, что ИИ не подключён.
// Ожидается формат OpenAI-совместимых API: POST { model, messages } -> { choices: [{ message: { content } }] }.
// Для другого формата достаточно поменять askAssistant().
//
// Не вписывайте сюда секретный ключ: сайт статический, и любой посетитель увидит его в исходниках.
const API = {
  url: "",
  model: ""
};

const HISTORY_LIMIT = 10;

export const isConnected = () => Boolean(API.url);

function buildSystemPrompt(context) {
  return [
    "Ты помощник на сайте Visualgo, где алгоритмы показывают по шагам. Отвечай по-русски, коротко и понятно для новичка.",
    "Отвечай на вопросы про алгоритм, который сейчас открыт, и опирайся на данные ниже.",
    "",
    `Алгоритм: ${context.name}. Время: ${context.time}. Память: ${context.memory}.`,
    `Описание: ${context.description}`,
    `Настройки визуализации: ${JSON.stringify(context.settings)}`,
    `Текущий шаг ${context.stepIndex} из ${context.stepTotal}: ${context.stepText}`,
    `Выражение шага: ${context.stepCode}`,
    `Состояние: ${context.state}`,
    "",
    `Код на экране (${context.language}):`,
    context.source
  ].join("\n");
}

// history — прошлые сообщения [{ role: "user" | "assistant", text }]. Возвращает текст ответа.
export async function askAssistant({ question, history, context, signal }) {
  const response = await fetch(API.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: API.model,
      messages: [
        { role: "system", content: buildSystemPrompt(context) },
        ...history.slice(-HISTORY_LIMIT).map(({ role, text }) => ({ role, content: text })),
        { role: "user", content: question }
      ]
    })
  });
  if (!response.ok) throw new Error(`Сервер ответил ошибкой ${response.status}`);
  const data = await response.json();
  const answer = data.choices?.[0]?.message?.content;
  if (!answer) throw new Error("Пришёл пустой ответ");
  return answer;
}
