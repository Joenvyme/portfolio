import * as THREE from "three";

// Sample the actual typeface once. Jitter inside cells of equal area keeps
// the counters open and the thin strokes readable without a solid text layer.
function sampleType(lines: string[], family: string, index: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = `700 160px ${family}, sans-serif`;
  ctx.font = font;
  const metrics = lines.map((line) => ctx.measureText(line));
  const leading = 154;
  const ascent = metrics[0].actualBoundingBoxAscent;
  const descent = metrics[metrics.length - 1].actualBoundingBoxDescent;
  const widths = metrics.map(
    (m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
  );
  const w = (canvas.width = Math.ceil(Math.max(...widths)));
  const h = (canvas.height = Math.ceil(
    ascent + descent + leading * (lines.length - 1),
  ));
  ctx.font = font;
  lines.forEach((line, i) => {
    ctx.fillText(
      line,
      (w - widths[i]) / 2 + metrics[i].actualBoundingBoxLeft,
      ascent + i * leading,
    );
  });

  const mask = ctx.getImageData(0, 0, w, h).data;
  let ink = 0;
  for (let i = 3; i < mask.length; i += 4) ink += mask[i] / 255;
  const step = Math.sqrt(Math.max(ink, 1) / 24500);
  const positions: number[] = [];
  const seeds: number[] = [];
  // Keep the same star field on remount and when scrolling in reverse.
  let state = 0x173ed + index;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const px = x + step * (0.1 + 0.8 * random());
      const py = y + step * (0.1 + 0.8 * random());
      if (
        px >= w ||
        py >= h ||
        mask[4 * (Math.floor(py) * w + Math.floor(px)) + 3] < 128
      )
        continue;
      positions.push(px / w - 0.5, (h / 2 - py) / w, (random() - 0.5) * 0.003);
      seeds.push(random(), random(), random(), random());
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 4));
  return { geometry, spacing: step / w, height: h / w };
}

const vertexShader = `
  attribute vec4 seed;
  uniform float assembly;
  uniform float burst;
  uniform float clock;
  uniform float opacity;
  uniform float spacing;
  varying float intensity;
  varying vec2 direction;
  varying float stretch;

  void main() {
    float phase = 6.283185 * seed.x;
    float time = clock * (.37 + seed.w * .58) + phase;
    // A soft wave of arrivals moves through the phrase. Each grain follows
    // its own spiral, accelerating towards the stroke then settling into it.
    float delay = .34 * seed.z + .16 * (position.x + .5);
    float loose = 1. - smoothstep(delay, delay + .50, assembly);
    float angle = phase + 1.75 * loose + .32 * sin(time);
    float radius = (.14 + .85 * sqrt(seed.y)) * loose;
    vec3 p = position;
    p.xy += radius * vec2(cos(angle),sin(angle));
    p.z += loose * (seed.w - .56) * 1.32;
    // A few grains continually detach and drift just beyond the silhouette.
    float stray = smoothstep(.895, 1., seed.w) * (.55 + .45 * sin(time*1.6));
    float orbit = .00055 + stray * (.025 + .19 * seed.z);
    p += orbit * vec3(sin(time*1.3),cos(time),sin(time*.88));

    vec2 ray = normalize(vec2(position.x*.63,position.y) + .24 * vec2(cos(phase),sin(phase)));
    float trigger = .09 * seed.y + .12 * abs(position.x);
    float release = clamp((burst - trigger) / (1. - trigger),0.,1.);
    float explosive = 1. - pow(1. - release, 1.55);
    float speed = .11 + 1.1 * seed.z * seed.z;
    p.xy += ray * speed * explosive;
    p.z += explosive * (1.15 * seed.y - .45);
    vec4 view = modelViewMatrix * vec4(p,1.);
    gl_Position = projectionMatrix * view;

    float focus = (1.-loose) * (1.-stray) * (1.-smoothstep(.0,.11,release));
    float flicker = .45 + .55 * pow(.5+.5*sin(time*3.1),3.);
    float shine = .3 + .7 * seed.w;
    float cloud = (.18 + .62 * shine) * flicker;
    float flash = smoothstep(.0,.025,release) * (1.-smoothstep(.025,.24,release));
    intensity = opacity * mix(cloud, .94, focus) * (1.+flash) * (1.-smoothstep(.54,1.,release));
    float perspective = clamp(-modelViewMatrix[3].z / max(.05,-view.z), .6, 2.7);
    float diameter = mix(.7 + 1.5 * seed.z, 1.85 + .8 * seed.w, focus);
    stretch = 1. + 6. * smoothstep(.94,1.,seed.w) * smoothstep(.0,.1,release) * (1.-release);
    direction = normalize((modelViewMatrix * vec4(ray,0.,0.)).xy);
    gl_PointSize = min(32., max(1.25, diameter * spacing * perspective) * stretch);
  }
`;

const fragmentShader = `
  varying float intensity;
  varying vec2 direction;
  varying float stretch;
  void main() {
    vec2 q = gl_PointCoord * 2. - 1.;
    q.y *= -1.;
    float radial = dot(q,direction);
    float lateral = dot(q,vec2(direction.y,-direction.x)) * stretch;
    float r2 = radial*radial + lateral*lateral;
    float alpha = (1.-smoothstep(.12,1.,r2)) * intensity;
    gl_FragColor = vec4(1.,.992,.975,alpha);
  }
`;

export function createParticleType(
  lines: string[],
  family: string,
  index: number,
) {
  const group = new THREE.Group();
  const { geometry, spacing, height } = sampleType(lines, family, index);
  const uniforms = {
    assembly: { value: 0 },
    burst: { value: 0 },
    clock: { value: 0 },
    opacity: { value: 0 },
    spacing: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 2;

  // Dim only the tunnel immediately behind the converging particles.
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, height + 0.52),
    new THREE.ShaderMaterial({
      uniforms: { amount: { value: 0 } },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
      varying vec2 at;
      void main(){
        at = uv*2.-1.;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: `
      uniform float amount;
      varying vec2 at;
      void main(){
        float fade = 1.-smoothstep(.12,1.,dot(at,at));
        gl_FragColor = vec4(.016,.016,.018,fade * amount);
      }
    `,
    }),
  );
  shade.renderOrder = 1;
  group.add(shade, points);

  return {
    group,
    update(
      assembly: number,
      burst: number,
      clock: number,
      opacity: number,
      pixelWidth: number,
    ) {
      group.visible = opacity > 0 && burst < 1;
      uniforms.assembly.value = assembly;
      uniforms.burst.value = burst;
      uniforms.clock.value = clock;
      uniforms.opacity.value = opacity;
      uniforms.spacing.value = Math.min(3, spacing * pixelWidth);
      shade.material.uniforms.amount.value =
        0.88 *
        opacity *
        assembly *
        (1 - THREE.MathUtils.smoothstep(burst, 0, 0.4));
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      shade.geometry.dispose();
      shade.material.dispose();
    },
  };
}
