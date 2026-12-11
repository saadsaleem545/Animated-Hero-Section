// Core Three.js Scene Setup (Center Warrior with Dark/Crimson Theme Match)
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setClearColor(0x000000, 0);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;

// Lighting for Atmosphere
const ambientLight = new THREE.AmbientLight(0xc8d2dc, 0.28);
scene.add(ambientLight);

const crimsonBacklight = new THREE.PointLight(0xd62839, 5.2, 12);
crimsonBacklight.position.set(0, -0.25, -1.8);
scene.add(crimsonBacklight);

const rimLight = new THREE.DirectionalLight(0xc82828, 0.95);
rimLight.position.set(-2.2, 2.5, 2.5);
scene.add(rimLight);

// Crimson Ambient Glow Pool Behind Warrior
const glowCanvas = document.createElement('canvas');
glowCanvas.width = 256;
glowCanvas.height = 256;
const glowCtx = glowCanvas.getContext('2d');
const glowGrad = glowCtx.createRadialGradient(128, 145, 12, 128, 145, 122);
glowGrad.addColorStop(0, 'rgba(205, 32, 46, 0.50)');
glowGrad.addColorStop(0.5, 'rgba(135, 18, 30, 0.22)');
glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
glowCtx.fillStyle = glowGrad;
glowCtx.fillRect(0, 0, 256, 256);

const glowTexture = new THREE.CanvasTexture(glowCanvas);
const backdropGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(8.5, 6.5),
  new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
backdropGlow.position.set(0, -0.35, -1.5);
scene.add(backdropGlow);

// Soft Drifting Smoke Layers
const smokeCanvas = document.createElement('canvas');
smokeCanvas.width = 128;
smokeCanvas.height = 128;
const smokeCtx = smokeCanvas.getContext('2d');
const smokeGrad = smokeCtx.createRadialGradient(64, 64, 8, 64, 64, 58);
smokeGrad.addColorStop(0, 'rgba(14, 22, 32, 0.34)');
smokeGrad.addColorStop(0.6, 'rgba(10, 14, 20, 0.16)');
smokeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
smokeCtx.fillStyle = smokeGrad;
smokeCtx.fillRect(0, 0, 128, 128);

const smokeTexture = new THREE.CanvasTexture(smokeCanvas);
const smokePlanes = [];

for (let i = 0; i < 6; i++) {
  const puff = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 3.6),
    new THREE.MeshBasicMaterial({
      map: smokeTexture,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  puff.position.set(
    (Math.random() - 0.5) * 7.5,
    -1.0 + (Math.random() - 0.5) * 2.2,
    -0.8 - Math.random() * 0.8
  );
  scene.add(puff);
  smokePlanes.push({
    mesh: puff,
    baseX: puff.position.x,
    speed: 0.16 + Math.random() * 0.12,
    phase: Math.random() * Math.PI * 2,
  });
}

// Sharp Crimson Sword Slash Arc Overlay
const slashCanvas = document.createElement('canvas');
slashCanvas.width = 256;
slashCanvas.height = 256;
const slashCtx = slashCanvas.getContext('2d');
slashCtx.clearRect(0, 0, 256, 256);

slashCtx.save();
slashCtx.translate(128, 128);
slashCtx.rotate(-0.35);
const slashGrad = slashCtx.createLinearGradient(-110, 0, 110, 0);
slashGrad.addColorStop(0, 'rgba(235, 30, 45, 0)');
slashGrad.addColorStop(0.25, 'rgba(235, 30, 45, 0.8)');
slashGrad.addColorStop(0.55, 'rgba(255, 235, 235, 0.95)');
slashGrad.addColorStop(0.8, 'rgba(205, 25, 35, 0.75)');
slashGrad.addColorStop(1, 'rgba(235, 30, 45, 0)');

slashCtx.beginPath();
slashCtx.moveTo(-110, 25);
slashCtx.quadraticCurveTo(0, -32, 110, -18);
slashCtx.quadraticCurveTo(0, -12, -110, 25);
slashCtx.closePath();
slashCtx.fillStyle = slashGrad;
slashCtx.fill();
slashCtx.restore();

const slashTexture = new THREE.CanvasTexture(slashCanvas);
const slashArc = new THREE.Mesh(
  new THREE.PlaneGeometry(3.0, 3.0),
  new THREE.MeshBasicMaterial({
    map: slashTexture,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
slashArc.position.set(0, 0, 0.85);
slashArc.visible = false;
scene.add(slashArc);

// Center Character Plane (Moody Slate-Steel Tone)
const textureLoader = new THREE.TextureLoader();
let centerChar = null;

textureLoader.load('./assets/character2.png', (texture) => {
  texture.minFilter = THREE.LinearFilter;
  const aspect = texture.image.width / texture.image.height || 0.75;
  const height = 4.2;
  const width = height * aspect;

  const geometry = new THREE.PlaneGeometry(width, height);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    color: 0xa8b2be,
    transparent: true,
    opacity: 0.98,
    alphaTest: 0.05,
    depthWrite: true,
  });

  centerChar = new THREE.Mesh(geometry, material);
  centerChar.position.set(0, -0.28, 0.55);
  scene.add(centerChar);
});

// Rising Ember Particles
const particleCount = 160;
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
const particleSpeeds = [];

for (let i = 0; i < particleCount; i++) {
  const idx = i * 3;
  particlePositions[idx] = (Math.random() - 0.5) * 9;
  particlePositions[idx + 1] = (Math.random() - 0.5) * 6;
  particlePositions[idx + 2] = (Math.random() - 0.5) * 3 - 0.4;

  particleSpeeds.push({
    x: (Math.random() - 0.5) * 0.004,
    y: Math.random() * 0.008 + 0.003,
  });
}

particleGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(particlePositions, 3)
);

const spriteCanvas = document.createElement('canvas');
spriteCanvas.width = 16;
spriteCanvas.height = 16;
const spriteCtx = spriteCanvas.getContext('2d');
const gradient = spriteCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
gradient.addColorStop(0, 'rgba(225, 50, 60, 0.95)');
gradient.addColorStop(0.4, 'rgba(180, 30, 40, 0.45)');
gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
spriteCtx.fillStyle = gradient;
spriteCtx.fillRect(0, 0, 16, 16);

const particleTexture = new THREE.CanvasTexture(spriteCanvas);
const particleMaterial = new THREE.PointsMaterial({
  size: 0.05,
  map: particleTexture,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particleSystem);

// Shared State for parallax.js
window.heroSceneState = {
  scene,
  camera,
  renderer,
  backdropGlow,
  smokePlanes,
  slashArc,
  getCharacterMesh: () => centerChar,
  particleSystem,
  particlePositions,
  particleSpeeds,
  particleCount,
};

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});