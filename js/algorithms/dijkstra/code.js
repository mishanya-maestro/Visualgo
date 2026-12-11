export const sources = {
  javascript: {
    file: "dijkstra.js",
    lines: [
      "function dijkstra(graph, start) {",
      "  const dist = {};",
      "  for (const v in graph) dist[v] = Infinity;",
      "  dist[start] = 0;",
      "  const pq = new MinHeap();",
      "  pq.push([0, start]);",
      "  while (pq.size > 0) {",
      "    const [d, u] = pq.pop();",
      "    if (d > dist[u]) continue;",
      "    for (const [v, w] of graph[u]) {",
      "      if (dist[u] + w < dist[v]) {",
      "        dist[v] = dist[u] + w;",
      "        pq.push([dist[v], v]);",
      "      }",
      "    }",
      "  }",
      "  return dist;",
      "}"
    ],
    map: { init: [2, 3, 4, 5, 6], pop: [7, 8], skip: [9], relax: [11, 12, 13], "no-relax": [10, 11], done: [17] }
  },
  python: {
    file: "dijkstra.py",
    lines: [
      "import heapq",
      "",
      "def dijkstra(graph, start):",
      "    dist = {v: float(\"inf\") for v in graph}",
      "    dist[start] = 0",
      "    pq = [(0, start)]",
      "    while pq:",
      "        d, u = heapq.heappop(pq)",
      "        if d > dist[u]:",
      "            continue",
      "        for v, w in graph[u]:",
      "            if dist[u] + w < dist[v]:",
      "                dist[v] = dist[u] + w",
      "                heapq.heappush(pq, (dist[v], v))",
      "    return dist"
    ],
    map: { init: [4, 5, 6], pop: [7, 8], skip: [9, 10], relax: [12, 13, 14], "no-relax": [11, 12], done: [15] }
  },
  cpp: {
    file: "dijkstra.cpp",
    lines: [
      "#include <vector>",
      "#include <queue>",
      "#include <climits>",
      "using namespace std;",
      "using P = pair<long long, int>;",
      "",
      "vector<long long> dijkstra(const vector<vector<pair<int, int>>>& g, int s) {",
      "    vector<long long> dist(g.size(), LLONG_MAX);",
      "    priority_queue<P, vector<P>, greater<P>> pq;",
      "    dist[s] = 0;",
      "    pq.push({0, s});",
      "    while (!pq.empty()) {",
      "        auto [d, u] = pq.top(); pq.pop();",
      "        if (d > dist[u]) continue;",
      "        for (auto [v, w] : g[u]) {",
      "            if (dist[u] + w < dist[v]) {",
      "                dist[v] = dist[u] + w;",
      "                pq.push({dist[v], v});",
      "            }",
      "        }",
      "    }",
      "    return dist;",
      "}"
    ],
    map: { init: [8, 9, 10, 11], pop: [12, 13], skip: [14], relax: [16, 17, 18], "no-relax": [15, 16], done: [22] }
  }
};
