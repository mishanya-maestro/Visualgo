import { createWeightedGraph } from "../_shared/weighted-graph.js";
import { dijkstraGraphs } from "./graphs.js";

export function createView({ container, onSettingChange }) {
  const wrapper = document.createElement("div");
  wrapper.className = "dijkstra-stage";
  container.replaceChildren(wrapper);
  const graphView = createWeightedGraph(wrapper, {
    onSelectNode: name => onSettingChange("startNode", name),
    nodeHint: "Начать с вершины"
  });
  const note = document.createElement("div");
  note.className = "dijkstra-note";
  note.innerHTML = '<span class="mouse-icon"></span> Нажмите на вершину, чтобы начать с неё';
  container.appendChild(note);

  return {
    render(step) {
      const graph = dijkstraGraphs[step.preset];
      const done = new Set(step.done);
      const queued = new Set(step.queue.map(([, v]) => v));
      const nodeClasses = {};
      const nodeBadges = {};
      Object.keys(graph.nodes).forEach(name => {
        nodeBadges[name] = step.dist[name] === Infinity ? "∞" : step.dist[name];
        if (done.has(name)) nodeClasses[name] = "done";
        else if (queued.has(name)) nodeClasses[name] = "queued";
      });
      if (step.neighbor) nodeClasses[step.neighbor] = "neighbor";
      if (step.current) nodeClasses[step.current] = "current";

      const edgeClasses = {};
      step.tree.forEach(key => (edgeClasses[key] = "tree"));
      if (step.activeEdge) edgeClasses[step.activeEdge] = step.edgeResult;
      graphView.render(graph, { nodeClasses, nodeBadges, edgeClasses });
    },
    dispose() {
      graphView.dispose();
      container.replaceChildren();
    }
  };
}
