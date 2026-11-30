import { GraphRenderer } from "./graph-renderer.js";
import { graphPresets } from "../../data/graphs.js";

export function createGraphView({ container, onSettingChange }) {
  container.innerHTML = `
    <div class="graph-grid"></div>
    <svg class="graph-svg" viewBox="0 0 720 420" role="img" aria-label="Интерактивный граф для визуализации алгоритма"></svg>
    <div class="graph-note"><span class="mouse-icon"></span> Нажмите на вершину, чтобы начать с неё</div>
  `;
  const svg = container.querySelector("svg");
  const renderer = new GraphRenderer(svg, name => onSettingChange("startNode", name));

  return {
    render(step, { settings, playing }) {
      renderer.render(graphPresets[settings.preset], step, playing);
    },
    dispose() {
      container.replaceChildren();
    }
  };
}
