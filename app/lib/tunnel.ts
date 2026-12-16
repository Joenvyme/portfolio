import * as THREE from "three";

const stride = 15.4;
const readDistance = 4.15;
const fov = 62;
const { sin, cos, PI } = Math;

// One bend between each pair of phrases. The rings and the camera use the
// same centre line so that the lens stays inside the tunnel at every scroll speed.
function centre(s: number) {
  const phase = ((s - 12) * PI) / stride;
  return new THREE.Vector3(
    3.65 * sin(phase) + 0.45 * cos(2 * phase),
    1.65 * cos(1.5 * phase) + 0.54 * sin(2.3 * phase),
    -s,
  );
}

function placeCamera(camera: THREE.PerspectiveCamera, s: number) {
  const phase = ((s - 10.5) * PI) / stride;
  camera.position.copy(centre(s));
  camera.position.x += 0.58 * cos(phase * 2);
  camera.position.y += 0.4 * sin(phase * 2);
  camera.lookAt(centre(s + readDistance));
  camera.rotateZ(0.26 * cos(phase) - 0.16 * sin(phase * 2));
}

function makeShell() {
  const length = 76;
  const geometry = new THREE.PlaneGeometry(1, 1, 160, 480);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const s = uv.getY(i) * length - 8;
    const a = uv.getX(i) * 2 * PI;
    const r =
      3.15 +
      0.34 * sin(3 * a + s * 0.41) +
      0.21 * cos(5 * a - s * 0.28) +
      0.17 * cos(s * 0.62);
    const p = centre(s);
    position.setXYZ(i, p.x + r * cos(a), p.y + r * sin(a), p.z);
  }

  // Draw every contour analytically on the inside wall. A narrow bright core
  // and a wider grazing light share the same distance field, including at the seam.
  const material = new THREE.ShaderMaterial({
    side: THREE.FrontSide,
    uniforms: { travel: { value: 0 }, intensity: { value: 0 } },
    transparent: true,
    vertexShader: `
      varying vec2 surface;
      varying vec3 eye;
      void main() {
        surface = uv;
        vec4 v = modelViewMatrix * vec4(position,1.);
        eye = v.xyz;
        gl_Position = projectionMatrix * v;
      }
    `,
    fragmentShader: `
      varying vec2 surface;
      varying vec3 eye;
      uniform float travel;
      uniform float intensity;
      void main() {
        float s = surface.y * 76. - 8.;
        float angle = surface.x * 6.2831853;
        float z = s - travel;
        float ring = (s + .36 * sin(angle*2. + s*.26) + .17*cos(angle*3. - s*.35)) / .43;
        float gap = abs(fract(ring + .5)-.5);
        float px = max(.001, length(vec2(dFdx(ring), dFdy(ring))));
        float d = gap / px;
        float facing = .5+.5*cos(angle*2. - s*.24 + travel*.44);
        float streak = pow(facing, 5.);
        float sweep = .5+.5*cos(angle - z*.59 + travel*.27);
        float shine = .20 + 1.14*streak + .91*pow(sweep, 8.);
        float contour = (1.-smoothstep(.15, 1.4, d)) * .76;
        float halo = .19*exp(-d*.30) + .09*exp(-d*.053);
        float depth = length(eye);
        float fog = exp(-.0058 * depth * depth);
        float light = (contour + halo) * shine * (1.-smoothstep(.18,.58,px))
                     + .082 * streak + .04 * sweep;
        gl_FragColor = vec4(vec3(.037 + light*fog), intensity);
      }
    `,
  });
  return new THREE.Mesh(geometry, material);
}

function makePhrase(lines: string[], family: string, index: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = `600 260px ${family}, sans-serif`;
  ctx.font = font;
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width));
  canvas.width = Math.ceil(width + 140);
  canvas.height = lines.length * 248 + 120;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fffefa";
  ctx.shadowBlur = 40;
  ctx.shadowColor = "#000";
  lines.forEach((line, i) =>
    ctx.fillText(line, canvas.width / 2, 270 + 248 * i),
  );
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, canvas.height / canvas.width),
    material,
  );
  const station = 10.5 + stride * index;
  const pose = new THREE.PerspectiveCamera();
  placeCamera(pose, station);
  mesh.position.copy(centre(station + readDistance));
  mesh.quaternion.copy(pose.quaternion);
  mesh.rotateZ(index ? -0.035 : 0.035);
  mesh.renderOrder = 1;
  const distance = mesh.position.distanceTo(pose.position);
  const frame = 2 * distance * Math.tan((fov * PI) / 360);

  return {
    mesh,
    resize(aspect: number) {
      // Fixed size in world space. Only the viewport changes the typesetting.
      mesh.scale.setScalar(
        Math.min(frame * aspect * (index ? 0.74 : 0.68), index ? 5.7 : 5.1),
      );
    },
    update(s: number, light: number) {
      const remaining = station + readDistance - s;
      const smooth = THREE.MathUtils.smoothstep;
      material.opacity =
        light * smooth(remaining, 0.06, 0.95) * (1 - smooth(remaining, 6, 12));
      mesh.visible = material.opacity > 0;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      map.dispose();
    },
  };
}

export function createTunnel(family: string) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.04, 48);
  const shell = makeShell();
  const signs = [
    makePhrase(["I turn ideas"], family, 0),
    makePhrase(["into interfaces", "that feel"], family, 1),
  ];
  scene.add(shell, ...signs.map((sign) => sign.mesh));

  return {
    resize(aspect: number) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      signs.forEach((sign) => sign.resize(aspect));
    },
    draw(renderer: THREE.WebGLRenderer, time: number, light: number) {
      // Slow down to read each sign, then accelerate straight through its plane.
      const beat = (time - 2.08) / 2.2;
      const s = 10.5 + stride * beat - 2.19 * sin(2 * PI * beat);
      placeCamera(camera, s);
      shell.material.uniforms.travel.value = s;
      shell.material.uniforms.intensity.value = light;
      signs.forEach((sign) => sign.update(s, light));
      renderer.render(scene, camera);
    },
    dispose() {
      shell.geometry.dispose();
      shell.material.dispose();
      signs.forEach((sign) => sign.dispose());
    },
  };
}
