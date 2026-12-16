import * as THREE from "three";
import outlines from "./finaleOutlines.json";

// “& unforgettable” as one line of shaped Syne ExtraBold (800). The data
// preserves the font's kerning and counters without loading a second font.
function drawContour(path: THREE.Path, [start, ...segments]: number[][]) {
  path.moveTo(start[0], start[1]);
  for (const [x, y, endX, endY] of segments) {
    if (endX === undefined) path.lineTo(x, y);
    else path.quadraticCurveTo(x, y, endX, endY);
  }
  path.closePath();
}

export function createFinaleText() {
  const shapes = outlines.map(([outline, ...holes]) => {
    const shape = new THREE.Shape();
    drawContour(shape, outline);
    for (const hole of holes) {
      const counter = new THREE.Path();
      drawContour(counter, hole);
      shape.holes.push(counter);
    }
    return shape;
  });

  // Work in the font's design units. Inset the bevel to retain the spacing
  // between adjacent letters. The front surface is the cloth's z = 0 plane.
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    curveSegments: 6,
    depth: 340,
    bevelThickness: 10,
    bevelSize: 8,
    bevelOffset: -8,
    bevelSegments: 3,
  });
  geometry.center();
  const scale = 2 / (geometry.boundingBox!.max.x - geometry.boundingBox!.min.x);
  geometry.scale(scale, scale, scale);
  geometry.translate(0, 0, -geometry.boundingBox!.max.z);

  // One draw call for the whole wordmark. The bevel transitions from the
  // pale face to a darker edge according to the slope of each facet.
  geometry.clearGroups();
  const normals = geometry.getAttribute("normal");
  const colors = new THREE.BufferAttribute(
    new Float32Array(normals.count * 3),
    3,
  );
  const ivory = new THREE.Color(0xfffdf7);
  const graphite = new THREE.Color(0x83858b);
  const shade = new THREE.Color();
  for (let i = 0; i < normals.count; i++) {
    shade.lerpColors(graphite, ivory, Math.abs(normals.getZ(i)));
    colors.setXYZ(i, shade.r, shade.g, shade.b);
  }
  geometry.setAttribute("color", colors);
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.1,
    roughness: 0.35,
  });
  const letters = new THREE.Mesh(geometry, material);
  letters.castShadow = letters.receiveShadow = true;
  const group = new THREE.Group();
  group.add(letters);

  return {
    group,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
