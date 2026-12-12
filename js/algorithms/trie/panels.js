export function getStatePanels(step) {
  const node = step.current !== null && step.current !== undefined ? step.nodes[step.current] : null;
  const prefix = node ? step.path.slice(1).map(id => step.nodes[id].ch).join("") : "";
  const first = {
    label: "ТЕКУЩАЯ ВЕРШИНА",
    meta: node ? `глубина ${step.path.length - 1}` : "—",
    variant: "trie-vars",
    items: node
      ? [
          { value: node.id === 0 ? "корень" : `v = ${node.id}`, title: "Номер вершины" },
          { value: `«${prefix || "ε"}»`, title: "Префикс, который читается от корня" },
          { value: `cnt = ${node.id === 0 ? step.nodes[0].cnt : node.cnt}`, title: "Сколько слов проходит через вершину" },
          { value: `end = ${node.end ? "да" : "нет"}`, title: "Заканчивается ли здесь слово" }
        ]
      : [{ value: `${step.nodes.length} вершин`, title: "Всего вершин вместе с корнем" }]
  };
  if (step.mode === "search") {
    return [first, {
      label: "СЛОВА В БОРЕ",
      meta: `${step.words.length} шт.`,
      variant: "trie-vars",
      items: step.words.map(word => ({ value: word, title: word.startsWith(step.query.slice(0, Math.max(0, step.index))) ? "Подходит по пройденному префиксу" : "" })),
      emptyText: "—"
    }];
  }
  return [first, {
    label: "ВСТАВЛЕННЫЕ СЛОВА",
    meta: `${step.inserted.length} из ${step.words.length}`,
    variant: "trie-vars",
    items: step.inserted.map(word => ({ value: word, title: "Слово уже в боре" })),
    emptyText: "Пока ни одного"
  }];
}
