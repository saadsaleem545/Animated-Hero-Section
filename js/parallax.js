// 2D Parallax + Center Warrior Slash Action & Crimson Arc
const brushText = document.getElementById('brush-text');
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
const pointerNDC = new THREE.Vector2(99, 99);
const raycaster = new THREE.Raycaster();

let isHovered = false;
let slashActive = 0;
let slashPhase = 0;

window.addEventListener('mousemove', (event) => {
  mouse.targetX = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.targetY = -(event.clientY / window.innerHeight) * 2 + 1;

  pointerNDC.x = mouse.targetX;
  pointerNDC.y = mouse.targetY;
});

window.addEventListener('mouseleave', () => {
  pointerNDC.set(99, 99);
  isHovered = false;
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsedTime = clock.getElapsedTime();
  const {
    scene,
    camera,
    renderer,
    backdropGlow,
    smokePlanes,
    slashArc,
    getCharacterMesh,
    particleSystem,
    particlePositions,
    particleSpeeds,
    particleCount,
  } = window.heroSceneState;

  // Smooth 2D Lerp
  mouse.x += (mouse.targetX - mouse.x) * 0.06;
  mouse.y += (mouse.targetY - mouse.y) * 0.06;

  // Subtle 2D Camera Shift
  camera.position.x = mouse.x * 0.14;
  camera.position.y = mouse.y * 0.1;
  camera.position.z = 5;
  camera.lookAt(camera.position.x, camera.position.y, 0);

  // Crimson Backlight Pool Subtle 2D Shift & Pulse
  if (backdropGlow) {
    backdropGlow.position.x = -mouse.x * 0.12;
    backdropGlow.position.y = -0.35 - mouse.y * 0.08;
    const pulse = 1 + Math.sin(elapsedTime * 1.2) * 0.03;
    backdropGlow.scale.set(pulse, pulse, 1);
  }

  // Drifting Shadow / Smoke Layers
  if (smokePlanes) {
    smokePlanes.forEach((puff) => {
      puff.mesh.position.x =
        puff.baseX +
        Math.sin(elapsedTime * puff.speed + puff.phase) * 0.45 -
        mouse.x * 0.14;
    });
  }

  const characterMesh = getCharacterMesh ? getCharacterMesh() : null;

  // Detect Hover Over Center Warrior
  isHovered = false;
  if (
    characterMesh &&
    characterMesh.visible &&
    Math.abs(pointerNDC.x) <= 1 &&
    Math.abs(pointerNDC.y) <= 1
  ) {
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObject(characterMesh, false);
    isHovered = hits.length > 0;
  }

  document.body.style.cursor = isHovered ? 'pointer' : '';

  // Update Slash Strike Blend & Cadence
  slashActive += ((isHovered ? 1 : 0) - slashActive) * 0.15;
  if (slashActive > 0.02) {
    slashPhase += delta * 6.8;
  } else {
    slashPhase = 0;
  }

  const rawSin = Math.sin(slashPhase);
  const wave = (rawSin > 0 ? Math.pow(rawSin, 0.6) : rawSin * 0.3) * slashActive;

  if (characterMesh) {
    characterMesh.position.x = mouse.x * 0.1 + wave * 0.22;
    characterMesh.position.y =
      -0.28 +
      mouse.y * 0.06 +
      Math.sin(elapsedTime * 1.1) * 0.025 -
      Math.max(0, wave) * 0.1;
    characterMesh.position.z = 0.55 + Math.max(0, wave) * 0.32;
    characterMesh.rotation.set(0, 0, -wave * 0.16);
  }

  // Crimson Slash Arc Trigger on Center Character Hover
  if (slashArc) {
    if (isHovered && characterMesh && wave > 0.08) {
      slashArc.visible = true;
      slashArc.position.set(
        characterMesh.position.x + 0.2,
        characterMesh.position.y + 0.3,
        characterMesh.position.z + 0.25
      );
      slashArc.scale.set(1.15, 1.15, 1);
      slashArc.material.opacity = Math.min(0.95, wave * 1.2);
    } else {
      slashArc.material.opacity *= 0.78;
      if (slashArc.material.opacity < 0.02) {
        slashArc.visible = false;
      }
    }
  }

  // Background Typography Opposite 2D Parallax
  if (brushText) {
    const textOffsetX = -mouse.x * 20;
    const textOffsetY = mouse.y * 14;
    brushText.style.transform = `translate(calc(-50% + ${textOffsetX}px), calc(-50% + ${textOffsetY}px))`;
  }

  // Rising Ember Particles
  for (let i = 0; i < particleCount; i++) {
    const idx = i * 3;
    particlePositions[idx + 1] += particleSpeeds[i].y;
    particlePositions[idx] += Math.sin(elapsedTime + i) * 0.0018;

    if (particlePositions[idx + 1] > 3.2) {
      particlePositions[idx + 1] = -3.2;
      particlePositions[idx] = (Math.random() - 0.5) * 8;
    }
  }
  particleSystem.geometry.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

animate();