export const sources = {
  javascript: {
    file: "two-pointers.js",
    lines: [
      "function pairWithSum(a, target) {",
      "  let left = 0, right = a.length - 1;",
      "  while (left < right) {",
      "    const sum = a[left] + a[right];",
      "    if (sum === target) return [left, right];",
      "    if (sum < target) left++;",
      "    else right--;",
      "  }",
      "  return null;",
      "}",
      "",
      "function longestWindow(a, limit) {",
      "  let left = 0, sum = 0, best = 0;",
      "  for (let right = 0; right < a.length; right++) {",
      "    sum += a[right];",
      "    while (sum > limit) {",
      "      sum -= a[left];",
      "      left++;",
      "    }",
      "    best = Math.max(best, right - left + 1);",
      "  }",
      "  return best;",
      "}"
    ],
    map: {
      "pair-init": [2], "pair-compare": [3, 4], "pair-found": [5], "pair-inc-left": [6], "pair-dec-right": [7], "pair-not-found": [9],
      "window-init": [13], "window-expand": [14, 15], "window-shrink": [16, 17, 18], "window-record": [20], "window-done": [22]
    }
  },
  python: {
    file: "two_pointers.py",
    lines: [
      "def pair_with_sum(a, target):",
      "    left, right = 0, len(a) - 1",
      "    while left < right:",
      "        s = a[left] + a[right]",
      "        if s == target:",
      "            return left, right",
      "        if s < target:",
      "            left += 1",
      "        else:",
      "            right -= 1",
      "    return None",
      "",
      "",
      "def longest_window(a, limit):",
      "    left = total = best = 0",
      "    for right in range(len(a)):",
      "        total += a[right]",
      "        while total > limit:",
      "            total -= a[left]",
      "            left += 1",
      "        best = max(best, right - left + 1)",
      "    return best"
    ],
    map: {
      "pair-init": [2], "pair-compare": [3, 4], "pair-found": [5, 6], "pair-inc-left": [7, 8], "pair-dec-right": [9, 10], "pair-not-found": [11],
      "window-init": [15], "window-expand": [16, 17], "window-shrink": [18, 19, 20], "window-record": [21], "window-done": [22]
    }
  },
  cpp: {
    file: "two_pointers.cpp",
    lines: [
      "#include <vector>",
      "#include <algorithm>",
      "using namespace std;",
      "",
      "pair<int, int> pairWithSum(const vector<int>& a, int target) {",
      "    int left = 0, right = a.size() - 1;",
      "    while (left < right) {",
      "        int sum = a[left] + a[right];",
      "        if (sum == target) return {left, right};",
      "        if (sum < target) left++;",
      "        else right--;",
      "    }",
      "    return {-1, -1};",
      "}",
      "",
      "int longestWindow(const vector<int>& a, int limit) {",
      "    int left = 0, sum = 0, best = 0;",
      "    for (int right = 0; right < (int)a.size(); right++) {",
      "        sum += a[right];",
      "        while (sum > limit) sum -= a[left++];",
      "        best = max(best, right - left + 1);",
      "    }",
      "    return best;",
      "}"
    ],
    map: {
      "pair-init": [6], "pair-compare": [7, 8], "pair-found": [9], "pair-inc-left": [10], "pair-dec-right": [11], "pair-not-found": [13],
      "window-init": [17], "window-expand": [18, 19], "window-shrink": [20], "window-record": [21], "window-done": [23]
    }
  }
};
