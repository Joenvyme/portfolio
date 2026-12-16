import * as THREE from "three";
import { createTunnel } from "./tunnel";
import { createSatin } from "./satin";

export function createJourney(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x0a0a0b, 0);
  renderer.autoClear = false;
  const family = getComputedStyle(canvas).getPropertyValue("--font-syne");
  const tunnel = createTunnel(family);
  const satin = createSatin(family);
  let width = 0,
    height = 0;

  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(width, height, false);
    tunnel.resize(width / height);
    satin.resize(width, height);
  }

  function draw(time: number, light: number, pop: number, lift: number) {
    const hidden = light === 0 && (pop === 0 || lift === 1);
    canvas.style.visibility = hidden ? "hidden" : "visible";
    if (hidden) return;
    renderer.clear();
    if (light > 0 && pop < 1) tunnel.draw(renderer, time, light);
    if (pop > 0 && lift < 1) {
      renderer.clearDepth();
      satin.draw(renderer, pop, lift);
    }
  }

  function dispose() {
    tunnel.dispose();
    satin.dispose();
    renderer.dispose();
  }
  return { resize, draw, dispose };
}
