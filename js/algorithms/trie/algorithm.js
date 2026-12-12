export const DEFAULT_WORDS = "car, cat, cart, dog, do, dot, care";
const MAX_WORDS = 8;
const MAX_LENGTH = 7;

export function parseWords(text) {
  const words = String(text ?? "")
    .toLowerCase()
    .split(/[\s,;]+/)
    .map(word => word.replace(/[^a-zа-яё]/g, "").slice(0, MAX_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_WORDS);
  return words.length ? words : DEFAULT_WORDS.split(", ");
}

function plural(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const wordsWord = count => plural(count, "слово", "слова", "слов");
const nodesWord = count => plural(count, "вершина", "вершины", "вершин");

export function createSteps(settings) {
  const mode = settings.mode === "search" ? "search" : "insert";
  const words = parseWords(settings.words);
  const query = String(settings.query ?? "").toLowerCase().replace(/[^a-zа-яё]/g, "").slice(0, MAX_LENGTH) || "car";
  const nodes = [{ id: 0, parent: -1, ch: "", end: 0, cnt: 0 }];
  const steps = [];
  const childOf = (v, ch) => nodes.find(node => node.parent === v && node.ch === ch);

  let word = "";
  let index = -1;
  let current = 0;
  let path = [0];
  let status = null;
  const inserted = [];

  const snapshot = (phase, text, code, extra = {}) => steps.push({
    phase, text, code, mode, words, query,
    nodes: nodes.map(node => ({ ...node })),
    word, index, current, path: [...path], status,
    inserted: [...inserted], ...extra
  });

  function insert(w, silent) {
    word = w;
    current = 0;
    path = [0];
    index = -1;
    nodes[0].cnt += 1;
    if (!silent) snapshot("insert-start",
      `Вставляем слово «${w}». Начинаем с корня и идём по буквам: если ребра с нужной буквой нет — создаём новую вершину.`,
      `insert("${w}")`);
    for (let i = 0; i < w.length; i += 1) {
      index = i;
      const ch = w[i];
      let next = childOf(current, ch);
      const created = !next;
      if (created) {
        next = { id: nodes.length, parent: current, ch, end: 0, cnt: 0 };
        nodes.push(next);
      }
      next.cnt += 1;
      current = next.id;
      path.push(current);
      if (!silent) {
        if (created) snapshot("insert-new",
          `Буквы «${ch}» среди детей нет — создаём вершину ${next.id}. Теперь путь от корня читается как «${w.slice(0, i + 1)}».`,
          `next['${ch}'] = new Node()  // вершина ${next.id}`);
        else snapshot("insert-walk",
          `Ребро «${ch}» уже есть — префикс «${w.slice(0, i + 1)}» встречался раньше. Просто переходим в вершину ${next.id}, новых вершин не нужно.`,
          `v = v.next['${ch}']  // вершина ${next.id}`);
      }
    }
    nodes[current].end += 1;
    index = w.length;
    inserted.push(w);
    if (!silent) snapshot("insert-end",
      `Буквы закончились. Помечаем вершину ${current} как конец слова — так бор отличает «${w}» от простого префикса более длинных слов.`,
      `v.end = true`);
  }

  if (mode === "insert") {
    snapshot("insert-init",
      `Бор пуст — есть только корень. Вставим ${words.length} ${wordsWord(words.length)}: ${words.join(", ")}. Общие префиксы будут храниться один раз.`,
      "root = new Node()");
    words.forEach(w => insert(w, false));
    word = "";
    index = -1;
    current = null;
    path = [];
    const letters = words.reduce((sum, w) => sum + w.length, 0);
    snapshot("insert-done",
      `Бор построен: ${nodes.length - 1} ${nodesWord(nodes.length - 1)} на ${letters} ${plural(letters, "букву", "буквы", "букв")} во всех словах — общие префиксы сэкономили ${letters - (nodes.length - 1)}. Каждая вставка заняла O(длины слова).`,
      `// ${nodes.length} вершин вместе с корнем`);
    return steps;
  }

  words.forEach(w => insert(w, true));
  word = query;
  current = 0;
  path = [0];
  index = -1;
  snapshot("search-init",
    `Бор уже построен из слов: ${words.join(", ")}. Ищем «${query}»: спускаемся от корня по буквам запроса.`,
    `search("${query}")`);

  for (let i = 0; i < query.length; i += 1) {
    index = i;
    const ch = query[i];
    const next = childOf(current, ch);
    if (!next) {
      status = "missing";
      snapshot("search-fail",
        `Из вершины ${current} нет ребра «${ch}». Значит, ни одно слово не начинается с «${query.slice(0, i + 1)}» — слова «${query}» в боре нет.`,
        `if (!v.next['${ch}']) return false`, { result: false });
      return steps;
    }
    current = next.id;
    path.push(current);
    snapshot("search-step",
      `Есть ребро «${ch}» — переходим в вершину ${current}. Через неё проходит ${next.cnt} ${wordsWord(next.cnt)} с префиксом «${query.slice(0, i + 1)}».`,
      `v = v.next['${ch}']  // cnt = ${next.cnt}`);
  }

  index = query.length;
  const node = nodes[current];
  status = node.end ? "found" : "prefix";
  snapshot("search-done",
    node.end
      ? `Дошли до конца запроса, и вершина ${current} помечена как конец слова — «${query}» есть в боре. Ещё ${node.cnt} ${wordsWord(node.cnt)} начинается с этого префикса (включая само слово).`
      : `Дошли до конца запроса, но вершина ${current} не помечена как конец слова. «${query}» — только префикс: с него начинается ${node.cnt} ${wordsWord(node.cnt)}, а самого слова нет.`,
    `return v.end  // ${node.end ? "true" : "false"}`,
    { result: Boolean(node.end) });
  return steps;
}
