import * as THREE from "three";
import { createParticleType } from "./particleType";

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

const smooth = THREE.MathUtils.smoothstep;

// Progress advances with native scrolling, but forward movement stops long
// enough to read. A second clock keeps the suspended type alive at rest.
function stationAt(time: number) {
  return (
    -5 +
    15.5 * smooth(time, 0, 2.95) +
    stride * smooth(time, 4.87, 7.16) +
    14 * smooth(time, 9.12, 11.38)
  );
}

function makePhrase(lines: string[], family: string, index: number) {
  const type = createParticleType(lines, family, index);
  const station = 10.5 + stride * index;
  const pose = new THREE.PerspectiveCamera();
  placeCamera(pose, station);
  const anchor = centre(station + readDistance);
  const distance = anchor.distanceTo(pose.position);
  const frame = 2 * distance * Math.tan((fov * PI) / 360);
  const start = index ? 5.65 : 1.35;
  const arrival = index ? 7.16 : 2.95;
  const release = index ? 9.12 : 4.87;
  let pixels = 0;
  let scale = 1;

  return {
    mesh: type.group,
    resize(aspect: number, pixelWidth: number) {
      scale = Math.min(
        frame * aspect * (index ? 0.81 : 0.76),
        index ? 6.1 : 5.7,
      );
      pixels = (pixelWidth * scale) / (frame * aspect);
    },
    update(time: number, clock: number, light: number) {
      const assembly = smooth(time, start, arrival);
      const burst = THREE.MathUtils.clamp((time - release) / 0.92, 0, 1);
      const opacity = light * smooth(time, start - 0.34, start + 0.6);
      type.update(assembly, burst, clock, opacity, pixels);
      const { group } = type;
      if (!group.visible) return;
      const t = clock * 0.82 + index * 3.1 + time * 0.26;
      group.position.copy(anchor);
      group.quaternion.copy(pose.quaternion);
      group.scale.setScalar(scale);
      group.translateX(0.026 * scale * sin(t));
      group.translateY(0.023 * scale * cos(t * 0.85));
      group.translateZ(0.13 * sin(t * 0.71));
      group.rotateX(0.075 * sin(t * 0.57));
      group.rotateY(0.092 * cos(t * 0.62));
      group.rotateZ(0.029 * sin(t * 0.82));
    },
    dispose: type.dispose,
  };
}

function dustField() {
  const dots = new THREE.BufferGeometry();
  const data = [];
  for (let i = 0; i < 3200; i++) {
    const s = i * 0.016 - 5;
    const c = centre(s);
    const r = 2.75 * Math.sqrt((i * 0.41421356237) % 1);
    data.push(c.x + r * cos(2.4 * i), c.y + r * sin(2.4 * i), -s);
  }
  dots.setAttribute("position", new THREE.Float32BufferAttribute(data, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      clock: { value: 0 },
      light: { value: 0 },
      density: { value: 1 },
    },
    vertexShader: `
      uniform float clock,light,density;
      varying float brightness;
      void main(){
        float phase = position.x*47. + position.z*64.;
        vec3 p = position + .065*vec3(sin(phase+clock),cos(phase-clock*.7),sin(phase+clock*.45));
        vec4 eye = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*eye;
        float d = -eye.z;
        gl_PointSize = density * clamp(6./max(.1,d),1.35,5.);
        brightness = (.32+.26*sin(clock+phase))*light*smoothstep(.15,1.,d)*(1.-smoothstep(4.,14.,d));
      }
    `,
    fragmentShader: `
      varying float brightness;
      void main(){
        gl_FragColor=vec4(vec3(1.),brightness*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));
      }
    `,
  });
  const points = new THREE.Points(dots, material);
  points.renderOrder = 1;
  return points;
}

export function createTunnel(family: string) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.04, 48);
  const shell = makeShell();
  const dust = dustField();
  const signs = [
    makePhrase(["I turn ideas"], family, 0),
    makePhrase(["into interfaces", "that feel real"], family, 1),
  ];
  scene.add(shell, dust, ...signs.map((sign) => sign.mesh));

  return {
    resize(aspect: number, width: number, ratio: number) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      dust.material.uniforms.density.value = ratio;
      signs.forEach((sign) => sign.resize(aspect, width * ratio));
    },
    draw(
      renderer: THREE.WebGLRenderer,
      time: number,
      light: number,
      clock: number,
    ) {
      const s = stationAt(time);
      placeCamera(camera, s);
      shell.material.uniforms.travel.value = s + 0.38 * sin(clock * 0.56);
      shell.material.uniforms.intensity.value = light;
      dust.material.uniforms.clock.value = clock;
      dust.material.uniforms.light.value = light;
      signs.forEach((sign) => sign.update(time, clock, light));
      renderer.render(scene, camera);
    },
    dispose() {
      shell.geometry.dispose();
      shell.material.dispose();
      dust.geometry.dispose();
      dust.material.dispose();
      signs.forEach((sign) => sign.dispose());
    },
  };
}
