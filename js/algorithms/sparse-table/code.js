export const sources = {
  javascript: {
    file: "sparse-table.js",
    lines: [
      "function build(a) {",
      "  const n = a.length;",
      "  const LOG = Math.floor(Math.log2(n)) + 1;",
      "  const st = [a.slice()];",
      "  for (let k = 1; k < LOG; k++) {",
      "    st[k] = [];",
      "    for (let i = 0; i + (1 << k) <= n; i++)",
      "      st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);",
      "  }",
      "  return st;",
      "}",
      "",
      "function query(st, l, r) {",
      "  const k = Math.floor(Math.log2(r - l + 1));",
      "  return Math.min(st[k][l], st[k][r - (1 << k) + 1]);",
      "}"
    ],
    map: {
      "build-init": [1, 2, 3, 4], "build-cell": [5, 7, 8], "build-done": [10],
      "query-init": [13], "query-log": [14], "query-blocks": [15], "query-done": [15]
    }
  },
  python: {
    file: "sparse_table.py",
    lines: [
      "def build(a):",
      "    n = len(a)",
      "    LOG = n.bit_length()",
      "    st = [a[:]]",
      "    for k in range(1, LOG):",
      "        prev, half = st[k - 1], 1 << (k - 1)",
      "        st.append([min(prev[i], prev[i + half])",
      "                   for i in range(n - (1 << k) + 1)])",
      "    return st",
      "",
      "def query(st, l, r):",
      "    k = (r - l + 1).bit_length() - 1",
      "    return min(st[k][l], st[k][r - (1 << k) + 1])"
    ],
    map: {
      "build-init": [1, 2, 3, 4], "build-cell": [5, 6, 7, 8], "build-done": [9],
      "query-init": [11], "query-log": [12], "query-blocks": [13], "query-done": [13]
    }
  },
  cpp: {
    file: "sparse_table.cpp",
    lines: [
      "int n, LOG;",
      "vector<vector<int>> st;",
      "",
      "void build(const vector<int>& a) {",
      "    n = a.size(); LOG = __lg(n) + 1;",
      "    st.assign(LOG, vector<int>(n));",
      "    st[0] = a;",
      "    for (int k = 1; k < LOG; k++)",
      "        for (int i = 0; i + (1 << k) <= n; i++)",
      "            st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);",
      "}",
      "",
      "int query(int l, int r) {",
      "    int k = __lg(r - l + 1);",
      "    return min(st[k][l], st[k][r - (1 << k) + 1]);",
      "}"
    ],
    map: {
      "build-init": [5, 6, 7], "build-cell": [8, 9, 10], "build-done": [4],
      "query-init": [13], "query-log": [14], "query-blocks": [15], "query-done": [15]
    }
  }
};
