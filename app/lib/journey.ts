import * as THREE from "three";
import { createTunnel } from "./tunnel";
import { createCloth } from "./cloth";

export function createJourney(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  data: ArrayBuffer,
) {
  const family = getComputedStyle(canvas).getPropertyValue("--font-syne");
  const tunnel = createTunnel(family);
  const cloth = createCloth(family, data);
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x0a0a0b, 0);
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const smooth = THREE.MathUtils.smoothstep;
  let lastPose = -1;
  let width = 0,
    height = 0,
    time = 0,
    frame = 0,
    lastDraw = 0;

  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    lastPose = -1;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio, 1.65);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    tunnel.resize(width / height, width, ratio);
    cloth.resize(width / height);
  }

  function render(now: number) {
    frame = 0;
    const light = smooth(time, 0.45, 1.65);
    const pop = smooth(time, 10.55, 10.96);
    canvas.style.visibility = light === 0 ? "hidden" : "visible";
    if (!light) return;
    const fall = THREE.MathUtils.clamp((time - 12.85) / 4.2, 0, 1);
    // Avoid re-rendering the stationary cloth on each scroll tick.
    if (pop === 1 && lastPose === fall) return;
    lastPose = pop === 1 ? fall : -1;
    canvas.classList.toggle("studio", fall > 0);
    renderer.clear();
    if (pop < 1) {
      tunnel.draw(renderer, time, light, now / 1000);
      // The point clouds keep moving even when the scroll position is still.
      frame = requestAnimationFrame(idle);
    }
    if (pop > 0) {
      renderer.clearDepth();
      cloth.draw(renderer, pop, fall);
    }
    lastDraw = now;
  }
  function idle(now: number) {
    if (now - lastDraw >= 1000 / 30) render(now);
    else frame = requestAnimationFrame(idle);
  }
  function draw(position: number) {
    time = position;
    cancelAnimationFrame(frame);
    render(performance.now());
  }
  function dispose() {
    cancelAnimationFrame(frame);
    tunnel.dispose();
    cloth.dispose();
    renderer.dispose();
  }
  return { resize, draw, dispose };
}
