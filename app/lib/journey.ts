import * as THREE from "three";

// The camera travels through a stack of undulating contour lines. A separate
// orthographic pass turns the flat typography into a falling sheet.
export function createJourney(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x0a0a0b, 0);
  renderer.autoClear = false;
  const tunnel = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 75);
  const positions: number[] = [];
  const colours: number[] = [];
  const tau = Math.PI * 2;
  for (let ring = 0; ring < 175; ring++) {
    const z = ring * 0.58;
    for (let i = 0; i < 144; i++) {
      for (const angle of [i, i + 1]) {
        const a = (angle / 144) * tau;
        const wave =
          Math.sin(3 * a + z * 0.34) + 0.55 * Math.cos(5 * a - z * 0.22);
        const r = 3.2 + wave * 0.42 + Math.sin(z * 0.6) * 0.22;
        positions.push(
          r * Math.cos(a) + 1.15 * Math.sin(z * 0.23),
          r * Math.sin(a) + 0.78 * Math.cos(z * 0.27),
          -z + Math.sin(2 * a + z * 0.24) * 0.72,
        );
        const light =
          0.38 + 0.25 * Math.cos(2 * a + z * 0.21) + 0.15 * Math.sin(z * 0.76);
        const mix = (1 + Math.cos(a - z * 0.13)) / 2;
        colours.push(
          light * (0.53 + 0.47 * mix),
          light * 0.75,
          light * (1 - 0.34 * mix),
        );
      }
    }
  }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  lines.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  const wire = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
  });
  tunnel.add(new THREE.LineSegments(lines, wire));
  tunnel.fog = new THREE.FogExp2(0x0a0a0b, 0.066);

  const label = document.createElement("canvas");
  const ctx = label.getContext("2d")!;
  const texture = new THREE.CanvasTexture(label);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.PlaneGeometry(2, 2, 128, 64);
  const fabric = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { paper: { value: texture }, drop: { value: 0 } },
    vertexShader: `
      uniform float drop;
      varying vec2 coord;
      varying float shade;
      void main() {
        coord = uv;
        vec3 p = position;
        float t = drop;
        float fold = 22.0 * uv.x + 2.4 * uv.y + 4.0 * t;
        float bend = sin(t * 3.14159);
        float release = 0.22 * cos(uv.x * 5.2) + 0.09 * sin(fold);
        p.y -= 2.75 * t * t + bend * (release + 0.25 * uv.y);
        p.x += bend * (0.035 * sin(fold) - 0.12 * p.x * uv.y);
        p.z += bend * 0.19 * cos(fold);
        shade = 1.0 - bend * (0.25 + 0.18 * cos(fold) + 0.07 * sin(fold * 2.0));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D paper;
      varying vec2 coord;
      varying float shade;
      void main() {
        gl_FragColor = texture2D(paper, coord) * vec4(vec3(shade), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const overlay = new THREE.Scene();
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  flat.position.z = 2;
  const veil = new THREE.Mesh(sheet, fabric);
  overlay.add(veil);

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(width, height, false);
    // Three allocates immutable texture storage on the first upload.
    texture.dispose();
    const density = Math.min(2, 2560 / Math.max(width, height));
    label.width = width * density;
    label.height = height * density;
    ctx.fillStyle = "#f5f4f0";
    ctx.fillRect(0, 0, label.width, label.height);
    const family = getComputedStyle(canvas).getPropertyValue("--font-syne");
    ctx.font = `800 200px ${family}, sans-serif`;
    const word = ctx.measureText("obvious");
    const scale = Math.min(
      (label.width * 0.9) / word.width,
      label.height / 390,
    );
    ctx.translate(label.width / 2, label.height / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#0a0a0b";
    ctx.fillText(
      "obvious",
      -word.width / 2,
      (word.actualBoundingBoxAscent - word.actualBoundingBoxDescent) / 2,
    );
    texture.needsUpdate = true;
  }

  function draw(travel: number, light: number, pop: number, drop: number) {
    const hidden = light === 0 && (pop === 0 || drop === 1);
    canvas.style.visibility = hidden ? "hidden" : "visible";
    if (hidden) return;
    renderer.clear();
    if (light > 0) {
      camera.position.z = 2 - travel * 61;
      camera.rotation.z = travel * 1.16;
      wire.opacity = light;
      renderer.render(tunnel, camera);
    }
    if (pop > 0 && drop < 1) {
      renderer.clearDepth();
      veil.scale.set(pop, pop, 1);
      fabric.uniforms.drop.value = drop;
      renderer.render(overlay, flat);
    }
  }

  function dispose() {
    [lines, wire, sheet, texture, fabric, renderer].forEach((item) =>
      item.dispose(),
    );
  }

  return { resize, draw, dispose };
}
