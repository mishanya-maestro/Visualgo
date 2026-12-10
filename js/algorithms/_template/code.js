export const sources = {
  javascript: {
    file: "sum.js",
    lines: [
      "function sum(count) {",
      "  let total = 0;",
      "  for (let number = 1; number <= count; number++) {",
      "    total += number;",
      "  }",
      "  return total;",
      "}"
    ],
    map: {
      init: [2],
      add: [3, 4],
      done: [6]
    }
  }
};
