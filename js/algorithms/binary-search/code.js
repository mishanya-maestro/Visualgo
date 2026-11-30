export const sources = {
  javascript: {
    file: "binary-search.js",
    lines: [
      "function binarySearch(array, target) {",
      "  let left = 0;",
      "  let right = array.length - 1;",
      "  while (left <= right) {",
      "    const mid = Math.floor((left + right) / 2);",
      "    if (array[mid] === target) {",
      "      return mid;",
      "    }",
      "    if (array[mid] < target) {",
      "      left = mid + 1;",
      "    } else {",
      "      right = mid - 1;",
      "    }",
      "  }",
      "  return -1;",
      "}"
    ],
    map: { init: [2, 3], while: [4], calculate: [5], compare: [6], found: [7], "move-right": [9, 10], "move-left": [11, 12], "not-found": [15] }
  },
  python: {
    file: "binary_search.py",
    lines: [
      "def binary_search(array, target):",
      "    left, right = 0, len(array) - 1",
      "",
      "    while left <= right:",
      "        mid = (left + right) // 2",
      "        if array[mid] == target:",
      "            return mid",
      "",
      "        if array[mid] < target:",
      "            left = mid + 1",
      "        else:",
      "            right = mid - 1",
      "",
      "    return -1"
    ],
    map: { init: [2], while: [4], calculate: [5], compare: [6], found: [7], "move-right": [9, 10], "move-left": [11, 12], "not-found": [14] }
  },
  cpp: {
    file: "binary_search.cpp",
    lines: [
      "#include <vector>",
      "using namespace std;",
      "",
      "int binarySearch(const vector<int>& array, int target) {",
      "    int left = 0;",
      "    int right = array.size() - 1;",
      "",
      "    while (left <= right) {",
      "        int mid = left + (right - left) / 2;",
      "        if (array[mid] == target) return mid;",
      "",
      "        if (array[mid] < target) {",
      "            left = mid + 1;",
      "        } else {",
      "            right = mid - 1;",
      "        }",
      "    }",
      "    return -1;",
      "}"
    ],
    map: { init: [5, 6], while: [8], calculate: [9], compare: [10], found: [10], "move-right": [12, 13], "move-left": [14, 15], "not-found": [18] }
  }
};
