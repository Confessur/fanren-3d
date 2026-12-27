import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// =========================================================================
// 1. Scene Themes & Camera Presets
// =========================================================================
const SCENE_THEMES = {
  xianjing_night: { bg: 0x050816, fog: 0x070b1e, hemiSky: 0x7dd3fc, hemiGnd: 0x1e1b4b, rim: 0x38bdf8 },
  sunset_peak:    { bg: 0x180914, fog: 0x220c1a, hemiSky: 0xfdba74, hemiGnd: 0x2e1065, rim: 0xf43f5e },
  jade_mist:      { bg: 0x041416, fog: 0x061d20, hemiSky: 0x5eead4, hemiGnd: 0x0f172a, rim: 0x14b8a6 },
  crimson_moon:   { bg: 0x16050b, fog: 0x200711, hemiSky: 0xfb7185, hemiGnd: 0x1a040d, rim: 0xfb7185 },
};

const CAMERA_PRESETS = {
  default: { pos: [0, 2.35, 6.4], target: [0, 1.95, 0] },
  closeup: { pos: [0, 2.75, 3.6], target: [0, 2.55, 0] },
  low:     { pos: [1.5, 1.05, 5.1], target: [0, 2.25, 0] },
  top:     { pos: [0, 6.2, 4.4], target: [0, 1.1, 0] },
};

// =========================================================================
// 2. Three.js Renderer, Camera, Controls & Lighting
// =========================================================================
const canvas = document.getElementById('sceneCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(SCENE_THEMES.xianjing_night.bg);
scene.fog = new THREE.FogExp2(SCENE_THEMES.xianjing_night.fog, 0.048);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 2.35, 6.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1.95, 0);
controls.minDistance = 2.6;
controls.maxDistance = 12.5;
controls.maxPolarAngle = Math.PI * 0.56;
controls.minPolarAngle = Math.PI * 0.12;

// Three-point Xianxia cinematic lighting
const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b4b, 0.9);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.1);
keyLight.position.set(4.5, 7.5, 5.5);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0xf43f5e, 14, 18, 1.6);
rimLight.position.set(-3.2, 3.8, -2.5);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0xfbbf24, 9, 16, 1.6);
fillLight.position.set(3.4, 2.2, 2.8);
scene.add(fillLight);

const underGlow = new THREE.PointLight(0x38bdf8, 8, 10, 1.5);
underGlow.position.set(0, 0.4, 0);
scene.add(underGlow);

// =========================================================================
// 3. Procedural Bagua Formation Texture (High-Res 1024x1024)
// =========================================================================
function createBaguaTexture(primaryHex, secondaryHex) {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = primaryHex;
  ctx.fillStyle = primaryHex;
  ctx.shadowColor = primaryHex;
  ctx.shadowBlur = 18;

  // Concentric magic circles
  const radii = [470, 442, 378, 354, 260, 238, 145];
  radii.forEach((r, i) => {
    ctx.beginPath();
    ctx.lineWidth = i % 2 === 0 ? 4 : 2;
    if (i === 2 || i === 5) ctx.setLineDash([16, 12]);
    else ctx.setLineDash([]);
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Octagram star lines
  ctx.strokeStyle = secondaryHex;
  ctx.shadowColor = secondaryHex;
  ctx.lineWidth = 2.5;
  for (let rot = 0; rot < 2; rot++) {
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = (i * Math.PI) / 2 + (rot * Math.PI) / 4;
      const x = cx + Math.cos(a) * 354;
      const y = cy + Math.sin(a) * 354;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Bagua Trigrams around the outer ring
  const trigrams = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];
  ctx.font = 'bold 54px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = secondaryHex;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * 408, cy + Math.sin(angle) * 408);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(trigrams[i], 0, 0);
    ctx.restore();
  }

  // 24 radial rune ticks
  ctx.strokeStyle = primaryHex;
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 444, cy + Math.sin(a) * 444);
    ctx.lineTo(cx + Math.cos(a) * 468, cy + Math.sin(a) * 468);
    ctx.stroke();
  }

  // Center Taiji / Spiritual Core emblem
  ctx.strokeStyle = secondaryHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 60, 60, -Math.PI / 2, Math.PI / 2);
  ctx.arc(cx, cy + 60, 60, -Math.PI / 2, Math.PI / 2, true);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// 4. 3D White Jade Lotus Platform + Bagua Arrays + Floating Spirit Stones
// =========================================================================
const platformGroup = new THREE.Group();
scene.add(platformGroup);

const jadeMat = new THREE.MeshPhysicalMaterial({
  color: 0xeaf4ff,
  roughness: 0.22,
  metalness: 0.08,
  clearcoat: 0.85,
  clearcoatRoughness: 0.15,
  emissive: 0x162447,
  emissiveIntensity: 0.35,
});

const goldTrimMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  roughness: 0.24,
  metalness: 0.88,
  emissive: 0x78350f,
  emissiveIntensity: 0.3,
});

// Layered White Jade Dais
const daisTop = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.22, 48), jadeMat);
daisTop.position.y = 0.05;
platformGroup.add(daisTop);

const daisMid = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.38, 0.26, 48), jadeMat);
daisMid.position.y = -0.18;
platformGroup.add(daisMid);

const goldRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.035, 16, 64), goldTrimMat);
goldRing1.rotation.x = Math.PI / 2;
goldRing1.position.y = 0.14;
platformGroup.add(goldRing1);

const goldRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.04, 16, 64), goldTrimMat);
goldRing2.rotation.x = Math.PI / 2;
goldRing2.position.y = -0.06;
platformGroup.add(goldRing2);

// 16 Sculpted 3D Lotus Petals around the dais
const petalShape = new THREE.Shape();
petalShape.moveTo(0, 0);
petalShape.bezierCurveTo(0.42, 0.25, 0.48, 0.85, 0, 1.32);
petalShape.bezierCurveTo(-0.48, 0.85, -0.42, 0.25, 0, 0);
const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
  depth: 0.06,
  bevelEnabled: true,
  bevelThickness: 0.03,
  bevelSize: 0.025,
  bevelSegments: 3,
});
petalGeo.translate(0, 0, -0.03);

const lotusMat = new THREE.MeshPhysicalMaterial({
  color: 0xfdf2f8,
  roughness: 0.25,
  metalness: 0.05,
  clearcoat: 0.7,
  emissive: 0xf43f5e,
  emissiveIntensity: 0.22,
  transparent: true,
  opacity: 0.94,
});

for (let ring = 0; ring < 2; ring++) {
  const count = ring === 0 ? 10 : 14;
  const radius = ring === 0 ? 1.82 : 2.15;
  const tilt = ring === 0 ? 0.82 : 1.12;
  const scale = ring === 0 ? 0.72 : 0.92;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + ring * 0.22;
    const petal = new THREE.Mesh(petalGeo, lotusMat);
    petal.scale.setScalar(scale);
    petal.position.set(Math.cos(angle) * radius, -0.22 - ring * 0.08, Math.sin(angle) * radius);
    petal.rotation.order = 'YXZ';
    petal.rotation.y = -angle + Math.PI / 2;
    petal.rotation.x = tilt;
    platformGroup.add(petal);
  }
}

// Multi-layer Rotating Bagua Formation Planes
const baguaMatOuter = new THREE.MeshBasicMaterial({
  map: createBaguaTexture('#f43f5e', '#fbbf24'),
  transparent: true,
  opacity: 0.82,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const baguaOuter = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 7.8), baguaMatOuter);
baguaOuter.rotation.x = -Math.PI / 2;
baguaOuter.position.y = -0.34;
scene.add(baguaOuter);

const baguaMatInner = new THREE.MeshBasicMaterial({
  map: createBaguaTexture('#fbbf24', '#f43f5e'),
  transparent: true,
  opacity: 0.62,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const baguaInner = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), baguaMatInner);
baguaInner.rotation.x = -Math.PI / 2;
baguaInner.position.y = 0.18;
scene.add(baguaInner);

// Vertical Halo Ring behind the character
const backHaloMat = new THREE.MeshBasicMaterial({
  map: createBaguaTexture('#fbbf24', '#f43f5e'),
  transparent: true,
  opacity: 0.32,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const backHalo = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), backHaloMat);
backHalo.position.set(0, 2.35, -1.25);
scene.add(backHalo);

// Floating Crystal Spirit Pillars around the sanctuary
const crystalMat = new THREE.MeshPhysicalMaterial({
  color: 0xbae6fd,
  roughness: 0.12,
  metalness: 0.15,
  transmission: 0.4,
  emissive: 0x38bdf8,
  emissiveIntensity: 0.45,
});
const floatingPillars = [];
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2 + 0.35;
  const dist = 4.6 + (i % 2) * 0.9;
  const h = 1.2 + (i % 3) * 0.55;
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crystalMat);
  mesh.scale.set(0.8, h * 1.9, 0.8);
  mesh.position.set(Math.cos(a) * dist, 1.3 + (i % 3) * 0.6, Math.sin(a) * dist);
  scene.add(mesh);
  floatingPillars.push({ mesh, baseY: mesh.position.y, phase: i * 1.1, angle: a, dist });
}

// =========================================================================
// 5. Starfield & Rising Spiritual Qi Particles (3D GPU Points)
// =========================================================================
function createSoftParticleTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const particleTex = createSoftParticleTexture();
const qiCount = 420;
const qiPositions = new Float32Array(qiCount * 3);
const qiSpeeds = new Float32Array(qiCount);
for (let i = 0; i < qiCount; i++) {
  const r = 0.8 + Math.random() * 6.8;
  const theta = Math.random() * Math.PI * 2;
  qiPositions[i * 3] = Math.cos(theta) * r;
  qiPositions[i * 3 + 1] = Math.random() * 7.2 - 0.5;
  qiPositions[i * 3 + 2] = Math.sin(theta) * r;
  qiSpeeds[i] = 0.28 + Math.random() * 0.65;
}
const qiGeo = new THREE.BufferGeometry();
qiGeo.setAttribute('position', new THREE.BufferAttribute(qiPositions, 3));
const qiMat = new THREE.PointsMaterial({
  size: 0.16,
  map: particleTex,
  color: 0xfbbf24,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const qiPoints = new THREE.Points(qiGeo, qiMat);
scene.add(qiPoints);

// =========================================================================
// 6. Dual Engine Stage:
//    (A) 3D CG Seamless Holographic Sanctuary Mesh (Custom GLSL Shader)
//    (B) True 360° 3D Showcase + GLB/GLTF Drag-and-Drop Loader
// =========================================================================
const cgGroup = new THREE.Group();
scene.add(cgGroup);

const texLoader = new THREE.TextureLoader();
const textureCache = new Map();

// Slightly curved 3D cylindrical ribbon plane for subtle 3D depth parallax
function createCurvedPortraitGeometry(width = 2.75, height = 3.66, curveDepth = 0.22) {
  const geo = new THREE.PlaneGeometry(width, height, 32, 32);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const nx = x / (width * 0.5);
    pos.setZ(i, -nx * nx * curveDepth);
  }
  geo.computeVertexNormals();
  return geo;
}

const cgShaderMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  uniforms: {
    uMap: { value: null },
    uAccent: { value: new THREE.Color(0xf43f5e) },
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uReveal: { value: 1.0 },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPos;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 p = position;
      // Gentle silk-like breathing wave near bottom & edges
      float edgeFactor = smoothstep(0.25, 1.0, abs(uv.x - 0.5) * 2.0) * (1.0 - uv.y);
      p.z += sin(uTime * 1.9 + uv.y * 5.0 + uv.x * 4.0) * 0.045 * edgeFactor;
      vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
      vViewPos = -mvPosition.xyz;
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform sampler2D uMap;
    uniform vec3 uAccent;
    uniform float uTime;
    uniform float uPulse;
    uniform float uReveal;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPos;

    void main() {
      vec4 tex = texture2D(uMap, vUv);
      vec3 col = tex.rgb;

      // Protect center silhouette (especially glossy black hair) while melting pure-black background into 3D space
      vec2 centered = (vUv - vec2(0.5, 0.52)) * vec2(1.15, 0.92);
      float radial = length(centered);
      float coreProtect = 1.0 - smoothstep(0.24, 0.46, radial);

      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float maxC = max(col.r, max(col.g, col.b));
      float signal = max(luma, maxC * 0.95);

      float bgOuter = smoothstep(0.055, 0.165, signal);
      float bgCore  = smoothstep(0.025, 0.075, signal);
      float bgMask  = mix(bgOuter, max(bgOuter, bgCore), coreProtect);

      // Soft mystical edge & bottom mist fade onto the 3D white jade lotus dais
      float edgeX   = smoothstep(0.0, 0.13, vUv.x) * smoothstep(1.0, 0.87, vUv.x);
      float edgeTop = smoothstep(1.0, 0.91, vUv.y);
      float edgeBot = smoothstep(0.0, 0.16, vUv.y);
      float frameMask = edgeX * edgeTop * edgeBot;

      float alpha = clamp(bgMask * frameMask, 0.0, 1.0);

      // Subtle rim glow along outer translucent aura
      float rimEdge = smoothstep(0.10, 0.48, bgOuter) * (1.0 - smoothstep(0.48, 0.92, bgOuter)) * (1.0 - coreProtect * 0.65);
      col += uAccent * rimEdge * (0.36 + uPulse * 0.75);

      // Summon / breakthrough shimmer sweep
      float sweep = smoothstep(uReveal - 0.18, uReveal, vUv.y) * (1.0 - smoothstep(uReveal, uReveal + 0.06, vUv.y));
      col += uAccent * sweep * 1.35;
      alpha *= smoothstep(vUv.y - 0.08, vUv.y + 0.08, uReveal + 0.08);

      // Breakthrough golden aura boost
      col += uAccent * uPulse * 0.2;

      if (alpha < 0.015) discard;
      gl_FragColor = vec4(col, alpha);
    }
  `,
});

const cgMesh = new THREE.Mesh(createCurvedPortraitGeometry(), cgShaderMat);
cgMesh.position.set(0, 2.08, 0);
cgGroup.add(cgMesh);

// Mode B: True 360° 3D Model Group (Procedural Xianxia Spirit Reliquary + Custom GLB slot)
const model3dGroup = new THREE.Group();
model3dGroup.visible = false;
scene.add(model3dGroup);

let customGlbRoot = null;
const defaultReliquary = new THREE.Group();
model3dGroup.add(defaultReliquary);

function buildDefault3DReliquary() {
  // Procedural 3D Zhangtian Spirit Bottle + Orbiting Sword Array centerpiece when no GLB is loaded yet
  const bottleMat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    roughness: 0.14,
    metalness: 0.25,
    clearcoat: 1.0,
    emissive: 0x065f46,
    emissiveIntensity: 0.55,
  });
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.45, 0.04),
    new THREE.Vector2(0.62, 0.35),
    new THREE.Vector2(0.56, 0.82),
    new THREE.Vector2(0.24, 1.18),
    new THREE.Vector2(0.20, 1.56),
    new THREE.Vector2(0.32, 1.72),
    new THREE.Vector2(0.26, 1.78),
  ];
  const bottle = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), bottleMat);
  bottle.position.y = 1.05;
  defaultReliquary.add(bottle);

  const coreOrb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 2),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.4, metalness: 0.4, roughness: 0.1 })
  );
  coreOrb.position.y = 3.25;
  defaultReliquary.add(coreOrb);

  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * 0.26, 0.025, 16, 64), goldTrimMat);
    ring.position.y = 2.05;
    ring.rotation.set(i * 0.7, i * 0.9, 0);
    ring.userData.spin = 0.5 + i * 0.3;
    defaultReliquary.add(ring);
  }
}
buildDefault3DReliquary();

// =========================================================================
// 7. Eight Signature 3D Orbiting Artifacts (One Unique 3D Rig Per Character)
// =========================================================================
const artifactGroup = new THREE.Group();
scene.add(artifactGroup);

function clearGroup(grp) {
  while (grp.children.length > 0) {
    const ch = grp.children[0];
    grp.remove(ch);
  }
}

function make3DSword(colorHex, accentHex) {
  const g = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.75,
    metalness: 0.85,
    roughness: 0.15,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    metalness: 0.9,
    roughness: 0.2,
    emissive: accentHex,
    emissiveIntensity: 0.35,
  });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.02), bladeMat);
  blade.position.y = 0.45;
  g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.24, 4), bladeMat);
  tip.position.y = 1.14;
  tip.rotation.y = Math.PI / 4;
  g.add(tip);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.06), guardMat);
  guard.position.y = -0.14;
  g.add(guard);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 12), guardMat);
  hilt.position.y = -0.3;
  g.add(hilt);
  return g;
}

function make3DButterfly(colorHex) {
  const g = new THREE.Group();
  const wingMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const wGeo = new THREE.CircleGeometry(0.14, 6);
  const leftW = new THREE.Mesh(wGeo, wingMat);
  leftW.position.x = -0.11;
  leftW.scale.set(1.2, 0.85, 1);
  const rightW = new THREE.Mesh(wGeo, wingMat);
  rightW.position.x = 0.11;
  rightW.scale.set(1.2, 0.85, 1);
  g.add(leftW, rightW);
  g.userData = { leftW, rightW };
  return g;
}

let activeArtifactUpdater = () => {};

function buildCharacterArtifacts(charSpec) {
  clearGroup(artifactGroup);
  const c1 = new THREE.Color(charSpec.primary_color);
  const c2 = new THREE.Color(charSpec.secondary_color);
  const type = charSpec.artifact_type;

  if (type === 'zhuque_ring' || type === 'rose_rings') {
    const rMat1 = new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.9, metalness: 0.85, roughness: 0.15 });
    const rMat2 = new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.18 });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.038, 16, 80), rMat1);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.025, 16, 80), rMat2);
    ringA.position.y = 2.05;
    ringB.position.y = 2.15;
    ringA.rotation.set(0.45, 0.2, 0.35);
    ringB.rotation.set(-0.5, 0.3, -0.4);
    artifactGroup.add(ringA, ringB);

    const orbs = [];
    for (let i = 0; i < 4; i++) {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? c2 : c1 })
      );
      artifactGroup.add(orb);
      orbs.push(orb);
    }
    activeArtifactUpdater = (t, boost) => {
      ringA.rotation.z = t * (0.9 + boost * 2.2);
      ringB.rotation.z = -t * (0.7 + boost * 1.8);
      orbs.forEach((o, i) => {
        const a = t * (1.3 + boost * 2.5) + (i * Math.PI) / 2;
        o.position.set(Math.cos(a) * 1.95, 2.05 + Math.sin(a * 2) * 0.55, Math.sin(a) * 1.95);
      });
    };
    return;
  }

  if (type === 'frost_swords' || type === 'violet_swords') {
    const count = type === 'frost_swords' ? 6 : 4;
    const swords = [];
    for (let i = 0; i < count; i++) {
      const sw = make3DSword(c1, c2);
      sw.scale.setScalar(0.82);
      artifactGroup.add(sw);
      swords.push(sw);
    }
    activeArtifactUpdater = (t, boost) => {
      swords.forEach((sw, i) => {
        const a = t * (0.75 + boost * 2.4) + (i / count) * Math.PI * 2;
        const radius = 2.05 + Math.sin(t * 2 + i) * 0.18;
        sw.position.set(Math.cos(a) * radius, 2.15 + Math.sin(t * 1.6 + i * 1.2) * 0.38, Math.sin(a) * radius);
        sw.rotation.y = -a;
        sw.rotation.z = 0.25 + boost * 0.45;
      });
    };
    return;
  }

  if (type === 'jade_lotus') {
    const lotuses = [];
    const lMat = new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.9, roughness: 0.2 });
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      for (let p = 0; p < 6; p++) {
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 5), lMat);
        const pa = (p / 6) * Math.PI * 2;
        pet.position.set(Math.cos(pa) * 0.14, 0, Math.sin(pa) * 0.14);
        pet.rotation.z = -Math.cos(pa) * 0.65;
        pet.rotation.x = Math.sin(pa) * 0.65;
        g.add(pet);
      }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: c2 }));
      g.add(core);
      artifactGroup.add(g);
      lotuses.push(g);
    }
    activeArtifactUpdater = (t, boost) => {
      lotuses.forEach((l, i) => {
        const a = t * (0.65 + boost * 2.0) + (i / 3) * Math.PI * 2;
        l.position.set(Math.cos(a) * 1.95, 1.85 + Math.sin(t * 1.8 + i * 2) * 0.45, Math.sin(a) * 1.95);
        l.rotation.y = t * 1.4;
      });
    };
    return;
  }

  if (type === 'peach_petals') {
    const petals = [];
    const pGeo = new THREE.CircleGeometry(0.09, 5);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffb3c6, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      m.scale.set(1.25, 0.75, 1);
      m.userData = {
        angle: Math.random() * Math.PI * 2,
        radius: 1.2 + Math.random() * 2.2,
        y: Math.random() * 4.5,
        speed: 0.35 + Math.random() * 0.5,
      };
      artifactGroup.add(m);
      petals.push(m);
    }
    activeArtifactUpdater = (t, boost) => {
      petals.forEach((p, i) => {
        const d = p.userData;
        const a = d.angle + t * (0.45 + boost * 1.6);
        const y = ((d.y - t * (0.4 + boost * 0.9)) % 4.5 + 4.5) % 4.5 + 0.3;
        p.position.set(Math.cos(a) * d.radius, y, Math.sin(a) * d.radius);
        p.rotation.set(t * 1.6 + i, t * 1.1, i);
      });
    };
    return;
  }

  if (type === 'silver_crescent') {
    const crescents = [];
    const sMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x93c5fd, emissiveIntensity: 0.95, metalness: 0.95, roughness: 0.1 });
    for (let i = 0; i < 2; i++) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 12, 32, Math.PI * 1.15), sMat);
      artifactGroup.add(arc);
      crescents.push(arc);
    }
    activeArtifactUpdater = (t, boost) => {
      crescents.forEach((c, i) => {
        const a = t * (1.1 + boost * 2.6) + i * Math.PI;
        c.position.set(Math.cos(a) * 1.9, 2.2 + Math.sin(t * 2 + i) * 0.35, Math.sin(a) * 1.9);
        c.rotation.set(0.4, -a, t * 2.2);
      });
    };
    return;
  }

  // jade_butterflies
  const flies = [];
  for (let i = 0; i < 6; i++) {
    const b = make3DButterfly(i % 2 === 0 ? c1 : c2);
    artifactGroup.add(b);
    flies.push(b);
  }
  activeArtifactUpdater = (t, boost) => {
    flies.forEach((b, i) => {
      const a = t * (0.85 + boost * 1.8) + (i / 6) * Math.PI * 2;
      const rad = 1.65 + Math.sin(t * 1.5 + i) * 0.45;
      b.position.set(Math.cos(a) * rad, 1.95 + Math.sin(t * 2.4 + i * 1.3) * 0.65, Math.sin(a) * rad);
      b.rotation.y = -a;
      const flap = Math.sin(t * 15 + i * 2) * 0.85;
      b.userData.leftW.rotation.y = flap;
      b.userData.rightW.rotation.y = -flap;
    });
  };
}

// =========================================================================
// 8. 3D Breakthrough Lightning & Spirit Pillar FX
// =========================================================================
const fxGroup = new THREE.Group();
scene.add(fxGroup);

const pillarGeo = new THREE.CylinderGeometry(1.65, 1.85, 11, 32, 1, true);
const pillarMat = new THREE.MeshBasicMaterial({
  color: 0xfde047,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const spiritPillar = new THREE.Mesh(pillarGeo, pillarMat);
spiritPillar.position.y = 5.0;
fxGroup.add(spiritPillar);

const lightningBolts = [];
let fxEnergy = 0;
let fxTimer = 0;

function spawnLightning() {
  for (let b = 0; b < 4; b++) {
    const pts = [];
    const angle = Math.random() * Math.PI * 2;
    const rad = 1.2 + Math.random() * 1.4;
    let x = Math.cos(angle) * rad;
    let z = Math.sin(angle) * rad;
    for (let s = 0; s <= 12; s++) {
      const y = 7.5 - s * 0.62;
      pts.push(new THREE.Vector3(x + (Math.random() - 0.5) * 0.55, y, z + (Math.random() - 0.5) * 0.55));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: b % 2 === 0 ? 0xfef08a : 0xc084fc, transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    fxGroup.add(line);
    lightningBolts.push({ line, life: 0.35 + Math.random() * 0.35 });
  }
}

function triggerVisualFX(kind) {
  if (kind === 'breakthrough') {
    fxEnergy = 1.6;
    fxTimer = 2.6;
    cgShaderMat.uniforms.uPulse.value = 1.2;
    spawnLightning();
    setTimeout(spawnLightning, 260);
    setTimeout(spawnLightning, 580);
  } else if (kind === 'summon') {
    cgShaderMat.uniforms.uReveal.value = 0.0;
    fxEnergy = 0.9;
    fxTimer = 1.2;
  } else if (kind === 'artifact' || kind === 'elixir') {
    fxEnergy = 1.1;
    fxTimer = 1.8;
    cgShaderMat.uniforms.uPulse.value = 0.8;
  } else {
    fxEnergy = 0.6;
    fxTimer = 1.0;
  }
}

// =========================================================================
// 9. Character Switching, Theme Switching & GLB Upload
// =========================================================================
let currentPayload = null;
let autoRotate = true;
let camTween = null;

function applyTheme(themeKey) {
  const th = SCENE_THEMES[themeKey] || SCENE_THEMES.xianjing_night;
  scene.background.setHex(th.bg);
  scene.fog.color.setHex(th.fog);
  hemiLight.color.setHex(th.hemiSky);
  hemiLight.groundColor.setHex(th.hemiGnd);
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === themeKey);
  });
}

function loadCharacterVisuals(charSpec) {
  const c1 = new THREE.Color(charSpec.primary_color);
  const c2 = new THREE.Color(charSpec.secondary_color);

  rimLight.color.copy(c1);
  fillLight.color.copy(c2);
  underGlow.color.copy(c1);
  lotusMat.emissive.copy(c1);
  crystalMat.emissive.copy(c1);
  qiMat.color.copy(c2);
  cgShaderMat.uniforms.uAccent.value.copy(c1);
  document.documentElement.style.setProperty('--accent', charSpec.primary_color);

  // Refresh Bagua textures with character palette
  baguaMatOuter.map = createBaguaTexture(charSpec.primary_color, charSpec.secondary_color);
  baguaMatOuter.needsUpdate = true;
  baguaMatInner.map = createBaguaTexture(charSpec.secondary_color, charSpec.primary_color);
  baguaMatInner.needsUpdate = true;
  backHaloMat.map = createBaguaTexture(charSpec.secondary_color, charSpec.primary_color);
  backHaloMat.needsUpdate = true;

  buildCharacterArtifacts(charSpec);

  const imgUrl = `./assets/characters/${charSpec.image_file}`;
  if (textureCache.has(imgUrl)) {
    cgShaderMat.uniforms.uMap.value = textureCache.get(imgUrl);
    cgShaderMat.uniforms.uReveal.value = 0.0;
  } else {
    texLoader.load(imgUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      textureCache.set(imgUrl, tex);
      cgShaderMat.uniforms.uMap.value = tex;
      cgShaderMat.uniforms.uReveal.value = 0.0;
    });
  }
}

function setViewMode(mode) {
  const isCG = mode === 'cg3d';
  cgGroup.visible = isCG;
  model3dGroup.visible = !isCG;
  document.getElementById('btnModeCG').classList.toggle('active', isCG);
  document.getElementById('btnMode3D').classList.toggle('active', !isCG);
}

const gltfLoader = new GLTFLoader();
function loadLocalGlbFile(file) {
  const url = URL.createObjectURL(file);
  gltfLoader.load(
    url,
    (gltf) => {
      if (customGlbRoot) model3dGroup.remove(customGlbRoot);
      defaultReliquary.visible = false;
      const root = gltf.scene;
      // Auto-normalize height to ~3.4 units standing cleanly on top of the lotus dais
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 3.4 / maxDim;
      root.scale.setScalar(scale);

      const box2 = new THREE.Box3().setFromObject(root);
      const center = new THREE.Vector3();
      box2.getCenter(center);
      root.position.set(-center.x, 0.16 - box2.min.y, -center.z);

      customGlbRoot = root;
      model3dGroup.add(root);
      setViewMode('model3d');
      triggerVisualFX('summon');
      document.getElementById('quoteText').textContent = `✨ 已成功将 3D 模型「${file.name}」请上白玉莲台！可 360° 自由旋转观赏。`;
      URL.revokeObjectURL(url);
    },
    undefined,
    (err) => {
      console.error(err);
      document.getElementById('quoteText').textContent = `❌ 加载 3D 模型失败：请确认文件是标准 .glb 或 .gltf 格式。`;
      URL.revokeObjectURL(url);
    }
  );
}

// =========================================================================
// 10. UI Binding & Dual-Mode Data Engine (Local Python API + GitHub Pages Static Mode)
// =========================================================================
const STATIC_STORAGE_KEY = 'fanren3d_state_v1';
let staticMode = false;
let staticCatalog = null;
let staticState = null;

function clampVal(v, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

function xpForLevelLocal(level) {
  return Math.floor(60 + (level - 1) * 45 + (level - 1) ** 2 * 5);
}

function realmForLevelLocal(level) {
  const realms = staticCatalog.realms;
  let chosen = realms[0];
  for (const r of realms) {
    if (level >= r.min_level) chosen = r;
  }
  return chosen;
}

function fmtNowLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function addDiaryLocal(actor, charName, text) {
  staticState.diary = staticState.diary || [];
  staticState.diary.unshift({ time: fmtNowLocal(), actor, character: charName, text });
  if (staticState.diary.length > 25) staticState.diary.length = 25;
}

function applyXpLocal(prog, amount, charName, events) {
  const oldRealm = realmForLevelLocal(prog.level).name;
  prog.xp = (prog.xp || 0) + amount;
  let leveled = false;
  while (prog.xp >= xpForLevelLocal(prog.level)) {
    prog.xp -= xpForLevelLocal(prog.level);
    prog.level += 1;
    leveled = true;
  }
  const newRealm = realmForLevelLocal(prog.level).name;
  if (newRealm !== oldRealm) {
    events.push(`⚡ 渡劫突破！${charName} 冲破瓶颈，晋阶【${newRealm}】！`);
    return true;
  }
  if (leveled) {
    events.push(`✨ 修为精进！${charName} 升至第 ${prog.level} 重！`);
  }
  return false;
}

function buildStaticPayload(message = '', events = [], fx = 'none', ok = true) {
  try {
    localStorage.setItem(STATIC_STORAGE_KEY, JSON.stringify(staticState));
  } catch (_) {}
  const activeId = staticState.active_character;
  const prog = staticState.characters[activeId];
  return {
    ok,
    message,
    events,
    fx,
    state: staticState,
    active_realm: realmForLevelLocal(prog.level),
    active_xp_max: xpForLevelLocal(prog.level),
    characters: staticCatalog.characters,
    realms: staticCatalog.realms,
    treasures: staticCatalog.treasures,
  };
}

async function initStaticEngine() {
  const [catRes, stRes] = await Promise.all([
    fetch('./data/catalog.json'),
    fetch('./data/state.json'),
  ]);
  staticCatalog = await catRes.json();
  const defaultState = await stRes.json();
  let saved = null;
  try {
    const raw = localStorage.getItem(STATIC_STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (_) {}
  staticState = (saved && saved.characters && saved.active_character) ? saved : defaultState;
  // Ensure every character exists in saved state
  for (const c of staticCatalog.characters) {
    if (!staticState.characters[c.id] && defaultState.characters[c.id]) {
      staticState.characters[c.id] = defaultState.characters[c.id];
    }
  }
  staticMode = true;
  return buildStaticPayload();
}

function handleStaticCall(path, body = {}) {
  const charMap = Object.fromEntries(staticCatalog.characters.map(c => [c.id, c]));
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

  if (path === '/api/state') {
    return buildStaticPayload();
  }
  if (path === '/api/select') {
    const cid = body.character;
    const spec = charMap[cid];
    if (!spec) return buildStaticPayload('未找到该角色', [], 'none', false);
    staticState.active_character = cid;
    staticState.characters[cid].quote = rand(spec.quotes);
    addDiaryLocal('道友', spec.name, `仙光流转，迎请【${spec.name} · ${spec.alias}】登临白玉莲台。`);
    return buildStaticPayload(`已切换至【${spec.name}】（${spec.sect} · 本命法宝：${spec.artifact}）`, [], 'summon', true);
  }
  if (path === '/api/theme') {
    staticState.scene_theme = body.theme || 'xianjing_night';
    return buildStaticPayload(`已切换洞府天象`, [], 'aura', true);
  }
  if (path === '/api/tick') {
    const hours = body.hours || 4;
    const cid = staticState.active_character;
    const spec = charMap[cid];
    const prog = staticState.characters[cid];
    const events = [];
    prog.spirit = clampVal(prog.spirit + 12);
    prog.focus = clampVal(prog.focus + 6);
    const xpGain = 22 + Math.floor(Math.random() * 14);
    const broke = applyXpLocal(prog, xpGain, spec.name, events);
    prog.quote = rand(spec.quotes);
    const msg = `洞府聚灵阵运转 ${hours} 时辰，${spec.name} 吐纳天地灵气，修为 +${xpGain}。`;
    addDiaryLocal('聚灵阵', spec.name, msg);
    return buildStaticPayload(msg, events, broke ? 'breakthrough' : 'meditate', true);
  }
  if (path === '/api/action') {
    const action = body.action;
    const actor = body.actor || '道友';
    const cid = staticState.active_character;
    const spec = charMap[cid];
    const prog = staticState.characters[cid];
    const events = [];
    let xpGain = 20;
    let fx = 'aura';
    let msg = '';

    if (action === 'elixir') {
      prog.spirit = clampVal(prog.spirit + 26);
      prog.affinity = clampVal(prog.affinity + 8);
      prog.focus = clampVal(prog.focus + 6);
      xpGain = 32; fx = 'elixir';
      msg = `${actor} 奉上一枚温润灵丹，${spec.name} 灵力 +26、修为 +${xpGain}！`;
      prog.quote = rand(spec.quotes);
    } else if (action === 'meditate') {
      prog.spirit = clampVal(prog.spirit + 34);
      prog.focus = clampVal(prog.focus + 18);
      prog.affinity = clampVal(prog.affinity + 12);
      xpGain = 26; fx = 'meditate';
      msg = `${actor} 与 ${spec.name} 在聚灵阵中共坐吐纳，心境通明、羁绊 +12、修为 +${xpGain}。`;
      prog.quote = rand(spec.quotes);
    } else if (action === 'spar') {
      prog.spirit = clampVal(prog.spirit - 10);
      prog.focus = clampVal(prog.focus + 10);
      prog.affinity = clampVal(prog.affinity + 10);
      xpGain = 42; fx = 'artifact';
      msg = `${spec.name} 祭出本命法宝【${spec.artifact}】演练仙诀，灵光漫天，修为 +${xpGain}！`;
      prog.quote = rand(spec.quotes);
    } else if (action === 'talk') {
      prog.affinity = clampVal(prog.affinity + 16);
      prog.focus = clampVal(prog.focus + 8);
      xpGain = 18; fx = 'petals';
      const q = rand(spec.quotes);
      prog.quote = q;
      msg = `${spec.name} 轻声言道：${q}（道心羁绊 +16）`;
    } else if (action === 'explore') {
      prog.spirit = clampVal(prog.spirit - 12);
      xpGain = 36; fx = 'artifact';
      const owned = new Set(staticState.treasures || []);
      const unowned = staticCatalog.treasures.filter(t => !owned.has(t.id));
      const pool = (unowned.length && Math.random() < 0.72) ? unowned : staticCatalog.treasures;
      const picked = rand(pool);
      if (!owned.has(picked.id)) {
        staticState.treasures = [...owned, picked.id];
        msg = `${spec.name} 深入虚天秘境，竟寻得稀世奇珍 ${picked.icon}【${picked.name}】！`;
        events.push(`🎁 获得新法宝：${picked.icon} ${picked.name} — ${picked.lore}`);
      } else {
        xpGain += 24;
        msg = `${spec.name} 游历秘境再遇 ${picked.icon}【${picked.name}】，炼化灵气转化为 +${xpGain} 修为！`;
      }
    } else if (action === 'breakthrough') {
      const curRealm = realmForLevelLocal(prog.level).name;
      let need = Math.max(1, xpForLevelLocal(prog.level) - prog.xp);
      let lvl = prog.level + 1;
      while (lvl < 25 && realmForLevelLocal(lvl).name === curRealm) {
        need += xpForLevelLocal(lvl);
        lvl += 1;
      }
      xpGain = need;
      prog.spirit = 100;
      prog.focus = 100;
      fx = 'breakthrough';
      msg = `天劫云聚！${actor} 引动天地灵气灌顶，助 ${spec.name} 冲击更高境界！`;
    }

    const broke = applyXpLocal(prog, xpGain, spec.name, events);
    if (broke) fx = 'breakthrough';
    addDiaryLocal(actor, spec.name, msg);
    return buildStaticPayload(msg, events, fx, true);
  }
  return buildStaticPayload();
}

async function apiCall(path, body = null) {
  if (staticMode) {
    return handleStaticCall(path, body || {});
  }
  try {
    const res = await fetch(path, body ? {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    } : { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Non-JSON response');
    return await res.json();
  } catch (_) {
    // Seamlessly switch to pure static GitHub Pages browser engine!
    if (!staticCatalog) await initStaticEngine();
    return handleStaticCall(path, body || {});
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let lastCharId = null;

function renderUI(data) {
  currentPayload = data;
  const st = data.state;
  const activeId = st.active_character;
  const chars = data.characters;
  const activeSpec = chars.find(c => c.id === activeId) || chars[0];
  const prog = st.characters[activeId];

  if (lastCharId !== activeId) {
    lastCharId = activeId;
    loadCharacterVisuals(activeSpec);
  }
  applyTheme(st.scene_theme || 'xianjing_night');

  // Roster
  const rosterEl = document.getElementById('rosterList');
  rosterEl.innerHTML = chars.map(c => {
    const cp = st.characters[c.id];
    const isActive = c.id === activeId;
    return `
      <div class="roster-card ${isActive ? 'active' : ''}" data-char="${c.id}">
        <img class="roster-avatar" src="./assets/characters/${c.image_file}" alt="${escapeHtml(c.name)}" />
        <div>
          <div class="roster-name">
            <span>${escapeHtml(c.name)}</span>
            <span class="roster-tag">第${cp.level}重</span>
          </div>
          <div class="roster-sub">${escapeHtml(c.alias)}</div>
          <div class="roster-sub">⚔️ ${escapeHtml(c.artifact)}</div>
        </div>
      </div>
    `;
  }).join('');

  rosterEl.querySelectorAll('.roster-card').forEach(el => {
    el.addEventListener('click', () => handleSelectCharacter(el.dataset.char));
  });

  // Active Character Panel
  document.getElementById('charName').textContent = activeSpec.name;
  document.getElementById('charRealm').textContent = `${data.active_realm.name} · 第${prog.level}重`;
  document.getElementById('charAlias').textContent = activeSpec.alias;
  document.getElementById('charSect').textContent = activeSpec.sect;
  document.getElementById('charArtifact').textContent = activeSpec.artifact;
  document.getElementById('charBio').textContent = activeSpec.bio;

  const xpPct = Math.min(100, Math.round((prog.xp / Math.max(1, data.active_xp_max)) * 100));
  document.getElementById('statXpText').textContent = `${prog.xp} / ${data.active_xp_max}`;
  document.getElementById('barXp').style.width = `${xpPct}%`;
  document.getElementById('statSpiritText').textContent = `${prog.spirit}%`;
  document.getElementById('barSpirit').style.width = `${prog.spirit}%`;
  document.getElementById('statAffText').textContent = `${prog.affinity}%`;
  document.getElementById('barAff').style.width = `${prog.affinity}%`;
  document.getElementById('statFocusText').textContent = `${prog.focus}%`;
  document.getElementById('barFocus').style.width = `${prog.focus}%`;

  // Quote & Toast
  const quoteEl = document.getElementById('quoteText');
  quoteEl.textContent = data.message || prog.quote || activeSpec.quotes[0];

  const evEl = document.getElementById('eventLine');
  if (data.events && data.events.length) {
    evEl.textContent = data.events.join('  |  ');
    evEl.classList.remove('hidden');
  } else {
    evEl.classList.add('hidden');
  }

  // Diary
  document.getElementById('tabDiary').innerHTML = (st.diary || []).map(d => `
    <div class="diary-row">
      <div class="diary-meta">${escapeHtml(d.time)} · ${escapeHtml(d.character)}</div>
      <div>${escapeHtml(d.text)}</div>
    </div>
  `).join('');

  // Treasures
  const ownedSet = new Set(st.treasures || []);
  document.getElementById('treasureCount').textContent = ownedSet.size;
  document.getElementById('tabTreasures').innerHTML = data.treasures.map(t => {
    const owned = ownedSet.has(t.id);
    return `
      <div class="treasure-row ${owned ? '' : 'locked'}">
        <div class="diary-meta">${owned ? t.icon : '❓'} ${owned ? escapeHtml(t.name) : '未寻得法宝'}</div>
        <div>${owned ? escapeHtml(t.lore) : '派遣道侣前往虚天秘境寻宝即可获得。'}</div>
      </div>
    `;
  }).join('');

  if (data.fx && data.fx !== 'none') {
    triggerVisualFX(data.fx);
  }
}

async function handleSelectCharacter(charId) {
  const data = await apiCall('/api/select', { character: charId });
  renderUI(data);
}

async function handleAction(action) {
  const data = await apiCall('/api/action', { action, actor: '大哥' });
  renderUI(data);
}

// Button listeners
document.querySelectorAll('.act-btn[data-action]').forEach(btn => {
  btn.addEventListener('click', () => handleAction(btn.dataset.action));
});

document.getElementById('btnTick').addEventListener('click', async () => {
  const data = await apiCall('/api/tick', { hours: 4 });
  renderUI(data);
});

document.querySelectorAll('.theme-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const data = await apiCall('/api/theme', { theme: btn.dataset.theme });
    renderUI(data);
  });
});

document.querySelectorAll('.mini-btn[data-cam]').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = CAMERA_PRESETS[btn.dataset.cam] || CAMERA_PRESETS.default;
    camTween = {
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
  });
});

document.getElementById('btnModeCG').addEventListener('click', () => setViewMode('cg3d'));
document.getElementById('btnMode3D').addEventListener('click', () => setViewMode('model3d'));

document.getElementById('btnAutoRotate').addEventListener('click', (e) => {
  autoRotate = !autoRotate;
  e.currentTarget.classList.toggle('active', autoRotate);
});

document.getElementById('btnHideUI').addEventListener('click', () => {
  document.body.classList.add('pure-mode');
  document.getElementById('btnShowUI').classList.remove('hidden');
});

document.getElementById('btnShowUI').addEventListener('click', () => {
  document.body.classList.remove('pure-mode');
  document.getElementById('btnShowUI').classList.add('hidden');
});

document.querySelectorAll('.sub-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sub-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const id = btn.dataset.tab;
    document.getElementById('tabDiary').classList.toggle('active', id === 'diary');
    document.getElementById('tabTreasures').classList.toggle('active', id === 'treasures');
  });
});

// GLB file upload & drag-drop
const glbInput = document.getElementById('glbInput');
document.getElementById('btnUploadGlb').addEventListener('click', () => glbInput.click());
glbInput.addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) loadLocalGlbFile(f);
});

const dropOverlay = document.getElementById('dropOverlay');
window.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropOverlay.classList.remove('hidden');
});
window.addEventListener('dragleave', (e) => {
  if (e.relatedTarget === null) dropOverlay.classList.add('hidden');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dropOverlay.classList.add('hidden');
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (f && (f.name.toLowerCase().endsWith('.glb') || f.name.toLowerCase().endsWith('.gltf'))) {
    loadLocalGlbFile(f);
  }
});

// Subtle mouse parallax
const mouseNDC = { x: 0, y: 0 };
window.addEventListener('pointermove', (e) => {
  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =========================================================================
// 11. Main 60fps 3D Animation Loop
// =========================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;

  // Smooth camera preset tween
  if (camTween) {
    camera.position.lerp(camTween.pos, 0.08);
    controls.target.lerp(camTween.target, 0.08);
    if (camera.position.distanceTo(camTween.pos) < 0.04) camTween = null;
  }

  // Gentle auto-orbit
  if (autoRotate && !camTween) {
    if (cgGroup.visible) {
      // Elegant cinema sway in CG mode so the character always faces viewer with rich 3D parallax
      const targetX = Math.sin(t * 0.32) * 1.45 + mouseNDC.x * 0.45;
      camera.position.x += (targetX - camera.position.x) * 0.025;
      camera.lookAt(controls.target);
    } else {
      controls.autoRotate = true;
      controls.autoRotateSpeed = 1.4;
    }
  } else {
    controls.autoRotate = false;
  }
  controls.update();

  // FX decay
  if (fxTimer > 0) {
    fxTimer = Math.max(0, fxTimer - dt);
  } else {
    fxEnergy = Math.max(0, fxEnergy - dt * 1.2);
  }

  // Bagua arrays spin
  const spinBoost = 1 + fxEnergy * 2.5;
  baguaOuter.rotation.z = t * 0.16 * spinBoost;
  baguaInner.rotation.z = -t * 0.34 * spinBoost;
  backHalo.rotation.z = t * 0.12 * spinBoost;

  // Character breathing & shader uniforms
  cgShaderMat.uniforms.uTime.value = t;
  cgShaderMat.uniforms.uPulse.value = Math.max(0, cgShaderMat.uniforms.uPulse.value - dt * 0.7);
  if (cgShaderMat.uniforms.uReveal.value < 1.0) {
    cgShaderMat.uniforms.uReveal.value = Math.min(1.0, cgShaderMat.uniforms.uReveal.value + dt * 1.45);
  }
  cgMesh.position.y = 2.08 + Math.sin(t * 1.55) * 0.055;
  // Soft billboard yaw toward camera so 3D rotation never exposes a flat side edge
  const camYaw = Math.atan2(camera.position.x, camera.position.z);
  cgMesh.rotation.y = camYaw * 0.85 + mouseNDC.x * 0.06;

  // Default 3D reliquary motion
  if (defaultReliquary.visible) {
    defaultReliquary.rotation.y = t * 0.4;
    defaultReliquary.children.forEach(ch => {
      if (ch.userData.spin) {
        ch.rotation.x += dt * ch.userData.spin;
        ch.rotation.y += dt * ch.userData.spin * 0.7;
      }
    });
  }

  // Floating spirit stone pillars
  floatingPillars.forEach(p => {
    p.mesh.position.y = p.baseY + Math.sin(t * 1.1 + p.phase) * 0.25;
    p.mesh.rotation.y = t * 0.4 + p.phase;
  });

  // Rising Qi particles
  const posAttr = qiGeo.attributes.position;
  for (let i = 0; i < qiCount; i++) {
    let y = posAttr.getY(i) + dt * qiSpeeds[i] * (1 + fxEnergy * 2.8);
    if (y > 6.8) y = -0.3;
    posAttr.setY(i, y);
  }
  posAttr.needsUpdate = true;
  qiPoints.rotation.y = t * 0.08;

  // Orbiting 3D artifacts
  activeArtifactUpdater(t, fxEnergy);

  // Breakthrough pillar & lightning bolts
  pillarMat.opacity = fxTimer > 0 && fxEnergy > 1.0 ? Math.min(0.42, fxTimer * 0.22) : Math.max(0, pillarMat.opacity - dt * 0.8);
  spiritPillar.rotation.y = t * 2.2;
  for (let i = lightningBolts.length - 1; i >= 0; i--) {
    const b = lightningBolts[i];
    b.life -= dt;
    b.line.material.opacity = Math.max(0, b.life * 2.5);
    if (b.life <= 0) {
      fxGroup.remove(b.line);
      b.line.geometry.dispose();
      b.line.material.dispose();
      lightningBolts.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

// Boot
apiCall('/api/state').then(renderUI);
animate();
