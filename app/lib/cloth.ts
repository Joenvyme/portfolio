import * as THREE from "three";
import { gunzipSync } from "three/examples/jsm/libs/fflate.module.js";
import { createFinaleText } from "./finaleText";

// Vertex order matches scripts/bake-cloth.mjs and PlaneGeometry (top down).
const columns = 96,
  rows = 72;
const stride = (columns + 1) * (rows + 1) * 3;
const smooth = THREE.MathUtils.smoothstep;

function decode(bytes: ArrayBuffer) {
  const packed = gunzipSync(new Uint8Array(bytes));
  const poses = new Int16Array(packed.length / 2);
  if (poses.length !== 55 * stride) throw new Error("Invalid cloth mesh");
  for (let i = 0; i < poses.length; i++) {
    poses[i] = packed[i] | (packed[i + poses.length] << 8);
    if (i >= stride) poses[i] += poses[i - stride];
  }
  for (let i = 3; i < poses.length; i++) poses[i] += poses[i - 3];
  return poses;
}

// Interlaced threads share the printed surface's UVs, so both the grain and
// the pigment follow the same folds all the way to the ground.
function weave() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 384;
  const ctx = tile.getContext("2d")!;
  const pixels = ctx.createImageData(384, 384);
  let seed = 812;
  const noise = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
  const yarn = Array.from({ length: 128 }, () => noise());
  for (let y = 0; y < 384; y++)
    for (let x = 0; x < 384; x++) {
      const i = 4 * (y * 384 + x);
      const a = Math.floor(y / 6),
        b = Math.floor(x / 6);
      const cross = (a + b) % 2;
      const thread = (cross ? x : y) % 6;
      const strand = cross ? yarn[b] : yarn[64 + a];
      const value =
        236 +
        16 * Math.sin(((thread + 0.5) * Math.PI) / 6) +
        18 * strand +
        23 * noise() -
        (thread === 0 ? 20 : 0);
      pixels.data[i] = value;
      pixels.data[i + 1] = value - 1;
      pixels.data[i + 2] = value - 5;
      pixels.data[i + 3] = 255;
    }
  ctx.putImageData(pixels, 0, 0);
  return tile;
}

export function createCloth(family: string, data: ArrayBuffer) {
  const poses = decode(data);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 18);
  const text = createFinaleText();
  text.group.position.y = -0.43;
  const label = document.createElement("canvas");
  label.width = 3072;
  label.height = 2304;
  const ctx = label.getContext("2d")!;
  const tile = weave();
  const print = new THREE.CanvasTexture(label);
  print.colorSpace = THREE.SRGBColorSpace;
  print.anisotropy = 4;
  const heightMap = new THREE.CanvasTexture(tile);
  heightMap.wrapS = heightMap.wrapT = THREE.RepeatWrapping;
  heightMap.repeat.set(8, 6);
  const material = new THREE.MeshPhysicalMaterial({
    map: print,
    bumpMap: heightMap,
    bumpScale: 0.0005,
    side: THREE.DoubleSide,
    roughness: 0.88,
    sheen: 0.24,
    sheenColor: new THREE.Color(0xfffcf6),
    sheenRoughness: 0.76,
    transparent: true,
    shadowSide: THREE.DoubleSide,
  });
  // Compress bright highlights and attenuate the light in the folds as
  // they settle on the floor. Keep the hanging fabric close to paper white.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float floorLight;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        floorLight = mix(.13, 1., smoothstep(-1.11, -.57, position.y));
      `,
      );
    shader.fragmentShader =
      "varying float floorLight;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        outgoingLight *= floorLight;
        vec3 highlight = max(outgoingLight - .8, vec3(0.));
        outgoingLight = min(outgoingLight, vec3(.8)) + .2 * (1.-exp(-5.*highlight));
        #include <opaque_fragment>
      `,
      );
  };
  const mesh = new THREE.PlaneGeometry(2.84, 2.13, columns, rows);
  const cloth = new THREE.Mesh(mesh, material);
  cloth.frustumCulled = false;
  cloth.castShadow = cloth.receiveShadow = true;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.ShadowMaterial({ opacity: 0.34 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.095;
  floor.receiveShadow = true;
  const key = new THREE.DirectionalLight(0xfffcf7, 2.75);
  key.position.set(-2.2, 3.8, 3.1);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  Object.assign(key.shadow.camera, {
    left: -2,
    right: 2,
    top: 2,
    bottom: -2,
    near: 1,
    far: 10,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0002;
  key.shadow.normalBias = 0.0022;
  const rim = new THREE.DirectionalLight(0xdce6ff, 1.3);
  rim.position.set(1, 1, -0.8);
  scene.add(
    key,
    rim,
    new THREE.HemisphereLight(0xfffefa, 0xb5b3bc, 1.65),
    cloth,
    text.group,
    floor,
  );
  let aspect = 1,
    initialWidth = 2.42;
  let previous = -1;
  function pose(frame: number) {
    if (frame === previous) return;
    previous = frame;
    const a = Math.floor(frame) * stride,
      b = Math.min(a + stride, poses.length - stride);
    const blend = frame % 1;
    const vertex = mesh.attributes.position;
    for (let i = 0; i < stride; i++)
      vertex.array[i] =
        (poses[a + i] * (1 - blend) + poses[b + i] * blend) / 12000;
    vertex.needsUpdate = true;
    mesh.computeVertexNormals();
  }
  return {
    resize(ratio: number) {
      aspect = ratio;
      initialWidth = Math.min(2.42, 1.78 * aspect);
      ctx.fillStyle = ctx.createPattern(tile, "repeat")!;
      ctx.fillRect(0, 0, label.width, label.height);
      ctx.font = `800 300px ${family}, sans-serif`;
      const word = ctx.measureText("obvious");
      const size = (initialWidth * label.width) / 2.84;
      const scale = Math.min((0.88 * size) / word.width, size / aspect / 520);
      ctx.save();
      ctx.translate(label.width / 2, label.height / 2);
      ctx.scale(scale, scale);
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = "#151518";
      ctx.fillText(
        "obvious",
        -word.width / 2,
        (word.actualBoundingBoxAscent - word.actualBoundingBoxDescent) / 2,
      );
      ctx.restore();
      print.needsUpdate = true;
    },
    draw(renderer: THREE.WebGLRenderer, pop: number, fall: number) {
      // Let the eye linger when the hem catches on the lettering.
      const frame =
        24 * smooth(fall, 0, 0.49) +
        9 * smooth(fall, 0.43, 0.7) +
        21 * smooth(fall, 0.65, 1);
      renderer.shadowMap.needsUpdate = frame !== previous;
      pose(frame);
      const reveal = smooth(fall, 0.12, 0.8);
      const settle = smooth(fall, 0.62, 1);
      const width =
        THREE.MathUtils.lerp(initialWidth, 2.5, reveal) - 0.27 * settle;
      const aim = -0.49 * reveal + 0.04 * settle;
      camera.left = -(camera.right = width / 2);
      camera.bottom = -(camera.top = width / 2 / aspect);
      camera.position.set(
        -1.22 * reveal + 1.86 * settle,
        aim + reveal * 1.41,
        5,
      );
      camera.lookAt(0, aim, 0);
      camera.updateProjectionMatrix();
      material.opacity = pop;
      text.group.visible = floor.visible = fall > 0;
      renderer.render(scene, camera);
    },
    dispose() {
      mesh.dispose();
      material.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      text.dispose();
      key.shadow.dispose();
      print.dispose();
      heightMap.dispose();
    },
  };
}
