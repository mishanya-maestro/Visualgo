const map = {
  init: [1, 2], "union-start": [9, 10], "find-step": [4, 6], "find-root": [5], compress: [6],
  "union-same": [11], "union-link": [12, 13, 14], done: [1, 2]
};

export const sources = {
  javascript: {
    file: "dsu.js",
    lines: [
      "const parent = Array.from({ length: n }, (_, i) => i);",
      "const size = new Array(n).fill(1);",
      "",
      "function find(x) {",
      "  if (parent[x] === x) return x;",
      "  return parent[x] = find(parent[x]); // сжатие путей",
      "}",
      "",
      "function union(a, b) {",
      "  a = find(a); b = find(b);",
      "  if (a === b) return;",
      "  if (size[a] < size[b]) [a, b] = [b, a]; // по размеру",
      "  parent[b] = a;",
      "  size[a] += size[b];",
      "}"
    ],
    map
  },
  python: {
    file: "dsu.py",
    lines: [
      "parent = list(range(n))",
      "size = [1] * n",
      "",
      "def find(x):",
      "    if parent[x] == x: return x",
      "    parent[x] = find(parent[x])  # сжатие путей",
      "    return parent[x]",
      "",
      "def union(a, b):",
      "    a, b = find(a), find(b)",
      "    if a == b: return",
      "    if size[a] < size[b]: a, b = b, a  # по размеру",
      "    parent[b] = a",
      "    size[a] += size[b]"
    ],
    map
  },
  cpp: {
    file: "dsu.cpp",
    lines: [
      "vector<int> parent(n), sz(n, 1);",
      "iota(parent.begin(), parent.end(), 0);",
      "",
      "int find(int x) {",
      "    if (parent[x] == x) return x;",
      "    return parent[x] = find(parent[x]); // сжатие путей",
      "}",
      "",
      "void unite(int a, int b) {",
      "    a = find(a); b = find(b);",
      "    if (a == b) return;",
      "    if (sz[a] < sz[b]) swap(a, b); // по размеру",
      "    parent[b] = a;",
      "    sz[a] += sz[b];",
      "}"
    ],
    map
  }
};
