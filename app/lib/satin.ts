import * as THREE from "three";

// A travelling gust picks up the far corner first. Evaluate the same fabric
// surface at adjacent points to get continuous normals even on the curled hem.
// The entire deformation is a function of scroll, including on the way back.
const vertexShader = `
  uniform float lift;
  uniform vec2 span;
  varying vec2 coord;
  varying vec3 eye;
  varying vec3 normalView;
  varying vec3 warp;
  varying float valley;

  vec3 cloth(vec2 uv) {
    vec2 p = (uv * 2. - 1.) * span;
    float t = lift;
    float lag = .14*(1.-uv.x) + .09*(1.-uv.y);
    float billow = smoothstep(.0,.32,t - lag*.66);
    float corner = smoothstep(.0,.94,t-lag);
    float u = p.x - .56*p.y;
    float v = p.y + .46*p.x;
    float wave = v*3.1 - t*7.7;
    // Curved ridges, smaller ripples and the loose edge travel at different speeds.
    float fold = 7.6*u + 1.43*sin(1.64*v-3.1*t + .74*u) + .78*cos(2.62*u+v-4.*t) + 2.7*t;
    float fine = 2.26*fold + 1.87*sin(v*1.95 + 2.8*t);
    float hem = exp(-uv.y*5.5);
    float ripple = 15.*p.x - 4.1*p.y + 2.8*sin(u*2.7 + 4.*t) - 7.*t;
    float flap = 5.3*p.x + wave*.72 - 5.*t;
    float depth = .138*sin(fold) + .037*sin(fine) + .011*sin(3.2*fold + 2.6*v)
                + .19*cos(wave + u*.9) + .16*hem*sin(flap)
                + (.016+.052*hem)*sin(ripple) + .006*sin(2.4*ripple+v*5.);
    vec3 sheet = vec3(p, 0.);
    sheet.x += billow * (.032*cos(fold) - .14*p.x + .027*sin(fine*.5) + .095*hem*cos(flap));
    sheet.y += billow * (.16*sin(wave*.84 + u) + .065*cos(fold) + .11*hem*cos(flap) + .05*hem*sin(ripple));
    sheet.z = billow * (depth + .29*sin(v*1.74 + u*1.37 - 4.2*t));
    // Gather the fabric along the diagonal, leaving a trailing, rolling hem.
    float roll = smoothstep(.23,.72,t) * exp(-uv.y*4.);
    sheet.z -= roll * (.36 + .23*sin(flap));
    sheet.y += roll * (.36+.12*cos(flap));
    sheet.x += span.x * (.72*corner + .92*t*t*t);
    sheet.y += span.y * (2.1*corner + 1.23*t*t*t);
    return sheet;
  }
  void main() {
    coord = uv;
    vec3 p = cloth(uv);
    vec3 du = cloth(uv+vec2(.0006,0.)) - p;
    vec3 dv = cloth(uv+vec2(0.,.0006)) - p;
    normalView = normalize(normalMatrix * cross(du,dv));
    warp = normalize(normalMatrix * dv);
    vec4 view = modelViewMatrix * vec4(p,1.);
    eye = -view.xyz;
    valley = p.z;
    gl_Position = projectionMatrix * view;
  }
`;

const fragmentShader = `
  uniform sampler2D ink;
  uniform float pop;
  uniform float lift;
  varying vec2 coord;
  varying vec3 eye;
  varying vec3 normalView;
  varying vec3 warp;
  varying float valley;

  // Brushed highlights stretch along the direction of the silk fibres.
  float softbox(vec3 n, vec3 w, vec3 v, vec3 l, vec2 gloss) {
    vec3 h = normalize(v + normalize(l));
    vec3 weft = normalize(cross(w, n));
    vec2 slope = vec2(dot(h, weft),dot(h,w));
    return exp(-dot(gloss, slope*slope)) * smoothstep(.0,.48,dot(n,h));
  }
  void main() {
    vec3 n = normalize(normalView) * (gl_FrontFacing ? 1. : -1.);
    vec3 v = normalize(eye);
    vec3 w = normalize(warp);
    vec3 key = normalize(vec3(-.84,1.,.52));
    float diffuse = max(0.,dot(n,key));
    float rim = pow(1.-clamp(dot(n,v),0.,1.), 3.);
    float broad = softbox(n,w,v,key,vec2(10.,3.));
    float strip = softbox(n,w,v,vec3(1.,-.24,.51),vec2(68.,5.));
    float top = softbox(n,w,v,vec3(-.5,.87,-.4),vec2(85.,13.));
    float bounce = smoothstep(-.52,.23,valley);
    vec3 silk = mix(vec3(.11,.105,.116),vec3(.68,.655,.61),.38*bounce+.62*diffuse);
    silk += .18*rim + .38*broad + .40*strip + .48*top;
    silk *= .52 + .54*bounce;
    float edge = min(min(coord.x,1.-coord.x), min(coord.y,1.-coord.y));
    silk *= 1. - .12 * smoothstep(.004, .006, edge)*(1. - smoothstep(.006, .008, edge));
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837))));
    silk *= .965 + .07*grain;
    vec3 ivory = vec3(.919,.905,.866);
    vec3 colour = mix(ivory, silk, smoothstep(0.,.21,lift));
    float letters = texture2D(ink,(coord-.5)*(1.+.42*(1.-pop))+.5).a * (1.-smoothstep(.0,.125,lift));
    gl_FragColor = vec4(mix(colour,vec3(.003),letters),smoothstep(.0,.74,pop));
    #include <colorspace_fragment>
  }
`;

export function createSatin(family: string) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 12);
  const label = document.createElement("canvas");
  const ctx = label.getContext("2d")!;
  const ink = new THREE.CanvasTexture(label);
  const geometry = new THREE.PlaneGeometry(2, 2, 240, 168);
  const uniforms = {
    ink: { value: ink },
    pop: { value: 0 },
    lift: { value: 0 },
    span: { value: new THREE.Vector2() },
  };
  const fabric = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    uniforms,
    vertexShader,
    fragmentShader,
  });
  const sheet = new THREE.Mesh(geometry, fabric);
  sheet.frustumCulled = false;
  scene.add(sheet);

  return {
    resize(width: number, height: number) {
      const aspect = width / height;
      const span = uniforms.span.value
        .set(aspect, 1)
        .divideScalar(Math.sqrt(aspect));
      camera.aspect = aspect;
      camera.position.z = span.y / Math.tan(Math.PI / 10);
      camera.updateProjectionMatrix();

      ink.dispose();
      const density = Math.min(2, 2560 / Math.max(width, height));
      label.width = width * density;
      label.height = height * density;
      ctx.font = `800 200px ${family}, sans-serif`;
      const word = ctx.measureText("obvious");
      const scale = Math.min(
        (label.width * 0.9) / word.width,
        label.height / 390,
      );
      ctx.translate(label.width / 2, label.height / 2);
      ctx.scale(scale, scale);
      ctx.fillText(
        "obvious",
        -word.width / 2,
        (word.actualBoundingBoxAscent - word.actualBoundingBoxDescent) / 2,
      );
      ink.needsUpdate = true;
    },
    draw(renderer: THREE.WebGLRenderer, pop: number, lift: number) {
      uniforms.lift.value = lift;
      uniforms.pop.value = pop;
      renderer.render(scene, camera);
    },
    dispose() {
      ink.dispose();
      fabric.dispose();
      geometry.dispose();
    },
  };
}
