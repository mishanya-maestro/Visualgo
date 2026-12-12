import { createSteps, DEFAULT_WORDS } from "./algorithm.js";
import { createView } from "./view.js";
import { getStatePanels } from "./panels.js";
import { sources } from "./code.js";

export const trieAlgorithm = {
  id: "trie",
  number: "11",
  shortName: "TRIE",
  name: "Бор (префиксное дерево)",
  category: "СТРОКИ",
  visualizationTitle: "Бор · общие префиксы хранятся один раз",
  legend: [],
  accent: "#9fa8ff",
  accentSoft: "rgba(159, 168, 255, 0.13)",
  intro: {
    title: "Общий префикс.",
    subtitle: "Общий путь.",
    description: "Посмотрите, как слова складываются в дерево по буквам: одинаковые начала слов делят одни и те же вершины, а поиск слова — это просто спуск по его буквам."
  },
  defaults: { mode: "insert", words: DEFAULT_WORDS, query: "car" },
  settings: [
    {
      key: "mode", type: "cards", label: "РЕЖИМ",
      options: [
        { value: "insert", label: "Вставка слов", description: "insert · O(|s|)", icon: "trie-insert-icon" },
        { value: "search", label: "Поиск слова", description: "search · O(|s|)", icon: "trie-search-icon" }
      ]
    },
    {
      key: "words", type: "text", label: "СЛОВА",
      placeholder: DEFAULT_WORDS,
      hint: "До 8 слов через запятую, в каждом до 7 букв"
    },
    {
      key: "query", type: "text", label: "ИСКОМОЕ СЛОВО", placeholder: "car",
      hint: "Попробуйте полное слово, префикс (ca) и отсутствующее слово",
      visible: settings => settings.mode === "search"
    }
  ],
  complexity: { time: "O(|s|)", memory: "O(Σ|s|)" },
  principles: [
    { title: "Буква — ребро", text: "Каждое ребро подписано буквой. Путь от корня до вершины читается как префикс, общий для всех слов в её поддереве." },
    { title: "Метка конца слова", text: "Слово «car» — префикс «cart», поэтому вершине нужен флаг end: без него нельзя отличить слово от начала другого слова." },
    { title: "Счётчик префиксов", text: "Если при вставке увеличивать cnt в каждой вершине пути, бор сразу отвечает, сколько слов начинается с данного префикса." }
  ],
  phases: {
    "insert-init": { kicker: "ПУСТОЙ БОР", caption: "ТОЛЬКО КОРЕНЬ", icon: "→" },
    "insert-start": { kicker: "НОВОЕ СЛОВО", caption: "НАЧИНАЕМ С КОРНЯ", icon: "→" },
    "insert-new": { kicker: "СОЗДАЁМ ВЕРШИНУ", caption: "РЕБРА С БУКВОЙ НЕТ", icon: "+" },
    "insert-walk": { kicker: "ОБЩИЙ ПРЕФИКС", caption: "РЕБРО УЖЕ ЕСТЬ", icon: "↓" },
    "insert-end": { kicker: "КОНЕЦ СЛОВА", caption: "СТАВИМ МЕТКУ end", icon: "✓" },
    "insert-done": { kicker: "БОР ПОСТРОЕН", caption: "ВСЕ СЛОВА ВСТАВЛЕНЫ", icon: "✓" },
    "search-init": { kicker: "НАЧИНАЕМ ПОИСК", caption: "СПУСКАЕМСЯ ОТ КОРНЯ", icon: "→" },
    "search-step": { kicker: "СЛЕДУЮЩАЯ БУКВА", caption: "РЕБРО НАЙДЕНО", icon: "↓" },
    "search-fail": { kicker: "РЕБРА НЕТ", caption: "СЛОВА НЕТ В БОРЕ", icon: "×" },
    "search-done": { kicker: "ЗАПРОС ПРОЧИТАН", caption: "ПРОВЕРЯЕМ МЕТКУ end", icon: "?" }
  },
  sources,
  createSteps,
  createView,
  getStatePanels
};
