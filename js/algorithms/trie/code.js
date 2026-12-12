export const sources = {
  javascript: {
    file: "trie.js",
    lines: [
      "class Node {",
      "  constructor() { this.next = {}; this.end = false; this.cnt = 0; }",
      "}",
      "",
      "const root = new Node();",
      "",
      "function insert(word) {",
      "  let v = root;",
      "  for (const ch of word) {",
      "    if (!v.next[ch]) v.next[ch] = new Node();",
      "    v = v.next[ch];",
      "    v.cnt++;",
      "  }",
      "  v.end = true;",
      "}",
      "",
      "function search(word) {",
      "  let v = root;",
      "  for (const ch of word) {",
      "    if (!v.next[ch]) return false;",
      "    v = v.next[ch];",
      "  }",
      "  return v.end;",
      "}"
    ],
    map: {
      "insert-init": [5], "insert-start": [7, 8], "insert-new": [9, 10, 11, 12], "insert-walk": [9, 11, 12], "insert-end": [14], "insert-done": [5],
      "search-init": [17, 18], "search-step": [19, 21], "search-fail": [20], "search-done": [23]
    }
  },
  python: {
    file: "trie.py",
    lines: [
      "class Node:",
      "    def __init__(self):",
      "        self.next = {}",
      "        self.end = False",
      "        self.cnt = 0",
      "",
      "root = Node()",
      "",
      "def insert(word):",
      "    v = root",
      "    for ch in word:",
      "        if ch not in v.next:",
      "            v.next[ch] = Node()",
      "        v = v.next[ch]",
      "        v.cnt += 1",
      "    v.end = True",
      "",
      "def search(word):",
      "    v = root",
      "    for ch in word:",
      "        if ch not in v.next:",
      "            return False",
      "        v = v.next[ch]",
      "    return v.end"
    ],
    map: {
      "insert-init": [7], "insert-start": [9, 10], "insert-new": [11, 12, 13, 14, 15], "insert-walk": [11, 14, 15], "insert-end": [16], "insert-done": [7],
      "search-init": [18, 19], "search-step": [20, 23], "search-fail": [21, 22], "search-done": [24]
    }
  },
  cpp: {
    file: "trie.cpp",
    lines: [
      "struct Node {",
      "    int next[26];",
      "    bool end = false;",
      "    int cnt = 0;",
      "    Node() { fill(next, next + 26, -1); }",
      "};",
      "vector<Node> t(1);",
      "",
      "void insert(const string& s) {",
      "    int v = 0;",
      "    for (char ch : s) {",
      "        int c = ch - 'a';",
      "        if (t[v].next[c] == -1) {",
      "            t[v].next[c] = t.size();",
      "            t.emplace_back();",
      "        }",
      "        v = t[v].next[c];",
      "        t[v].cnt++;",
      "    }",
      "    t[v].end = true;",
      "}",
      "",
      "bool search(const string& s) {",
      "    int v = 0;",
      "    for (char ch : s) {",
      "        int c = ch - 'a';",
      "        if (t[v].next[c] == -1) return false;",
      "        v = t[v].next[c];",
      "    }",
      "    return t[v].end;",
      "}"
    ],
    map: {
      "insert-init": [7], "insert-start": [9, 10], "insert-new": [11, 12, 13, 14, 15, 17, 18], "insert-walk": [11, 12, 17, 18], "insert-end": [20], "insert-done": [7],
      "search-init": [23, 24], "search-step": [25, 26, 28], "search-fail": [27], "search-done": [30]
    }
  }
};
