import { dfsAlgorithm } from "../algorithms/dfs/index.js";
import { bfsAlgorithm } from "../algorithms/bfs/index.js";
import { binarySearchAlgorithm } from "../algorithms/binary-search/index.js";

const algorithms = [dfsAlgorithm, bfsAlgorithm, binarySearchAlgorithm];
const requiredMethods = ["createSteps", "createView", "getStatePanels"];

function validateAlgorithm(algorithm) {
  if (!algorithm.id || !algorithm.name || !algorithm.shortName) {
    throw new Error("Алгоритму нужны id, name и shortName");
  }
  requiredMethods.forEach(method => {
    if (typeof algorithm[method] !== "function") {
      throw new Error(`${algorithm.id}: отсутствует метод ${method}()`);
    }
  });
  if (!algorithm.sources || !Object.keys(algorithm.sources).length) {
    throw new Error(`${algorithm.id}: добавьте хотя бы один источник в sources`);
  }
  return algorithm;
}

const validatedAlgorithms = algorithms.map(validateAlgorithm);
const algorithmMap = new Map(validatedAlgorithms.map(algorithm => [algorithm.id, algorithm]));
if (algorithmMap.size !== validatedAlgorithms.length) {
  throw new Error("Идентификаторы алгоритмов должны быть уникальными");
}

export function getAlgorithms() {
  return [...validatedAlgorithms];
}

export function getAlgorithm(id) {
  const algorithm = algorithmMap.get(id);
  if (!algorithm) throw new Error(`Неизвестный алгоритм: ${id}`);
  return algorithm;
}
