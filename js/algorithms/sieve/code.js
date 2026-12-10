export const sources = {
  javascript: {
    file: "sieve.js",
    lines: [
      "function sieve(n) {",
      "  const isPrime = new Array(n + 1).fill(true);",
      "  isPrime[0] = isPrime[1] = false;",
      "  for (let p = 2; p * p <= n; p++) {",
      "    if (!isPrime[p]) continue;",
      "    for (let m = p * p; m <= n; m += p) {",
      "      isPrime[m] = false;",
      "    }",
      "  }",
      "  const primes = [];",
      "  for (let i = 2; i <= n; i++) {",
      "    if (isPrime[i]) primes.push(i);",
      "  }",
      "  return primes;",
      "}"
    ],
    map: { init: [2, 3], skip: [4, 5], prime: [4, 5], mark: [6, 7], stop: [4], done: [10, 11, 12, 13, 14] }
  },
  python: {
    file: "sieve.py",
    lines: [
      "def sieve(n):",
      "    is_prime = [True] * (n + 1)",
      "    is_prime[0] = is_prime[1] = False",
      "",
      "    p = 2",
      "    while p * p <= n:",
      "        if is_prime[p]:",
      "            for m in range(p * p, n + 1, p):",
      "                is_prime[m] = False",
      "        p += 1",
      "",
      "    return [i for i in range(2, n + 1) if is_prime[i]]"
    ],
    map: { init: [2, 3, 5], skip: [6, 7], prime: [6, 7], mark: [8, 9], stop: [6], done: [12] }
  },
  cpp: {
    file: "sieve.cpp",
    lines: [
      "#include <vector>",
      "using namespace std;",
      "",
      "vector<int> sieve(int n) {",
      "    vector<bool> isPrime(n + 1, true);",
      "    isPrime[0] = isPrime[1] = false;",
      "",
      "    for (int p = 2; p * p <= n; p++) {",
      "        if (!isPrime[p]) continue;",
      "        for (int m = p * p; m <= n; m += p)",
      "            isPrime[m] = false;",
      "    }",
      "",
      "    vector<int> primes;",
      "    for (int i = 2; i <= n; i++)",
      "        if (isPrime[i]) primes.push_back(i);",
      "    return primes;",
      "}"
    ],
    map: { init: [5, 6], skip: [8, 9], prime: [8, 9], mark: [10, 11], stop: [8], done: [14, 15, 16, 17] }
  }
};
