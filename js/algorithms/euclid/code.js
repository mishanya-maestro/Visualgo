export const sources = {
  javascript: {
    file: "euclid.js",
    lines: [
      "function gcd(a, b) {",
      "  while (b !== 0) {",
      "    [a, b] = [b, a % b];",
      "  }",
      "  return a;",
      "}",
      "",
      "function extGcd(a, b) {",
      "  if (b === 0) return [a, 1, 0];",
      "  const [g, x1, y1] = extGcd(b, a % b);",
      "  const x = y1;",
      "  const y = x1 - Math.floor(a / b) * y1;",
      "  return [g, x, y];",
      "}"
    ],
    map: { "gcd-init": [1], "gcd-step": [2, 3], "gcd-done": [5], "ext-init": [8], "ext-down": [10], "ext-base": [9], "ext-up": [11, 12, 13], "ext-done": [13] }
  },
  python: {
    file: "euclid.py",
    lines: [
      "def gcd(a, b):",
      "    while b != 0:",
      "        a, b = b, a % b",
      "    return a",
      "",
      "",
      "def ext_gcd(a, b):",
      "    if b == 0:",
      "        return a, 1, 0",
      "    g, x1, y1 = ext_gcd(b, a % b)",
      "    x = y1",
      "    y = x1 - (a // b) * y1",
      "    return g, x, y"
    ],
    map: { "gcd-init": [1], "gcd-step": [2, 3], "gcd-done": [4], "ext-init": [7], "ext-down": [10], "ext-base": [8, 9], "ext-up": [11, 12, 13], "ext-done": [13] }
  },
  cpp: {
    file: "euclid.cpp",
    lines: [
      "int gcd(int a, int b) {",
      "    while (b != 0) {",
      "        int r = a % b;",
      "        a = b;",
      "        b = r;",
      "    }",
      "    return a;",
      "}",
      "",
      "int extGcd(int a, int b, int& x, int& y) {",
      "    if (b == 0) { x = 1; y = 0; return a; }",
      "    int x1, y1;",
      "    int g = extGcd(b, a % b, x1, y1);",
      "    x = y1;",
      "    y = x1 - (a / b) * y1;",
      "    return g;",
      "}"
    ],
    map: { "gcd-init": [1], "gcd-step": [2, 3, 4, 5], "gcd-done": [7], "ext-init": [10], "ext-down": [12, 13], "ext-base": [11], "ext-up": [14, 15, 16], "ext-done": [16] }
  }
};
