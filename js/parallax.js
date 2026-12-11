// 2D Parallax + Slow-Motion VIP Entrance + Warrior Slash Action & Crimson Arc
const brushText = document.getElementById('brush-text');
const line1 = brushText ? brushText.querySelector('.line-1') : null;
const line2 = brushText ? brushText.querySelector('.line-2') : null;

const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
const pointerNDC = new THREE.Vector2(99, 99);
const raycaster = new THREE.Raycaster();

let isHovered = false;
let slashActive = 0;
let slashPhase = 0;

// Slow-motion timing so every beat is clearly visible
const startTimeMs = performance.now();
const introDuration = 3.8; // 3.8 seconds slow reveal

const clamp01 = (val) => Math.min(1, Math.max(0, val));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

if (brushText) {
  brushText.style.opacity = '0';
}
if (line1) {
  line1.style.display = 'inline-block';
}
if (line2) {
  line2.style.display = 'inline-block';
}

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
  const introElapsed = (performance.now() - startTimeMs) / 1000;

  const introProgress = clamp01(introElapsed / introDuration);
  const heroEase = easeOutQuart(introProgress);

  // Slow staggered beats: "SHADOW" first, then "RONIN"
  const beat1Ease = easeOutCubic(clamp01((introElapsed - 0.15) / 1.8));
  const beat2Ease = easeOutCubic(clamp01((introElapsed - 0.65) / 2.0));

  // Slow two-step slash flashes during reveal
  const flash1 =
    introElapsed > 0.55 && introElapsed < 1.65
      ? Math.sin(((introElapsed - 0.55) / 1.1) * Math.PI)
      : 0;
  const flash2 =
    introElapsed > 1.45 && introElapsed < 2.65
      ? Math.sin(((introElapsed - 1.45) / 1.2) * Math.PI)
      : 0;
  const entranceSlash = Math.max(flash1, flash2 * 0.85);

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
  mouse.x += (mouse.targetX - mouse.x) * 0.065;
  mouse.y += (mouse.targetY - mouse.y) * 0.065;

  // Subtle 2D Camera Shift + slow zoom settle
  const introCamZ = 5.45 - heroEase * 0.45;
  camera.position.x = mouse.x * 0.16;
  camera.position.y = mouse.y * 0.11;
  camera.position.z = introCamZ;
  camera.lookAt(camera.position.x, camera.position.y, 0);

  // Crimson Backlight Pool Pulse + Entrance Surge
  if (backdropGlow) {
    backdropGlow.position.x = -mouse.x * 0.14;
    backdropGlow.position.y = -0.35 - mouse.y * 0.09;
    const idlePulse = 1 + Math.sin(elapsedTime * 1.35) * 0.035;
    const surge = 1 + entranceSlash * 0.14;
    const scaleVal = idlePulse * surge * (0.75 + 0.25 * heroEase);
    backdropGlow.scale.set(scaleVal, scaleVal, 1);
  }

  // Drifting Shadow / Smoke Layers
  if (smokePlanes) {
    smokePlanes.forEach((puff) => {
      puff.mesh.position.x =
        puff.baseX +
        Math.sin(elapsedTime * puff.speed + puff.phase) * 0.48 -
        mouse.x * 0.15;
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

  // Slow Hover Slash Cadence (3.2 instead of 7.2)
  slashActive += ((isHovered ? 1 : 0) - slashActive) * 0.1;
  if (slashActive > 0.02) {
    slashPhase += delta * 3.2;
  } else {
    slashPhase = 0;
  }

  const rawSin = Math.sin(slashPhase);
  const hoverWave = (rawSin > 0 ? Math.pow(rawSin, 0.58) : rawSin * 0.3) * slashActive;

  // Center Warrior Entrance + Idle Float + Hover Strike
  if (characterMesh) {
    const riseOffset = (1 - heroEase) * -0.68;
    const introScale = 0.88 + heroEase * 0.12;
    const breathe = Math.sin(elapsedTime * 1.15) * 0.028;

    characterMesh.scale.set(introScale, introScale, 1);
    characterMesh.position.x =
      mouse.x * 0.11 + hoverWave * 0.24 + entranceSlash * 0.1;
    characterMesh.position.y =
      -0.28 + riseOffset + mouse.y * 0.065 + breathe - Math.max(0, hoverWave) * 0.1;
    characterMesh.position.z =
      0.55 + Math.max(0, hoverWave) * 0.34 + entranceSlash * 0.12;
    characterMesh.rotation.set(
      0,
      0,
      -hoverWave * 0.17 - flash1 * 0.06 + flash2 * 0.05
    );
  }

  // Crimson Slash Arc Trigger (Hover or Slow Two-Beat Entrance)
  if (slashArc) {
    if (isHovered && characterMesh && hoverWave > 0.08) {
      slashArc.visible = true;
      slashArc.position.set(
        characterMesh.position.x + 0.22,
        characterMesh.position.y + 0.32,
        characterMesh.position.z + 0.28
      );
      slashArc.rotation.z = -0.15;
      slashArc.scale.set(1.18, 1.18, 1);
      slashArc.material.opacity = Math.min(0.96, hoverWave * 1.25);
    } else if (entranceSlash > 0.05) {
      slashArc.visible = true;
      const isSecondHit = flash2 >= flash1;
      slashArc.position.set(
        isSecondHit ? -0.15 : 0.2,
        isSecondHit ? -0.1 : 0.22,
        1.15
      );
      slashArc.rotation.z = isSecondHit ? 0.35 : -0.25;
      const s = 1.25 + entranceSlash * 0.25;
      slashArc.scale.set(isSecondHit ? -s : s, s, 1);
      slashArc.material.opacity = entranceSlash * 0.9;
    } else {
      slashArc.material.opacity *= 0.85;
      if (slashArc.material.opacity < 0.02) {
        slashArc.visible = false;
      }
    }
  }

  // Background Typography ("SHADOW" & "RONIN") Slow Entrance + Parallax
  if (brushText) {
    const textOffsetX = -mouse.x * 22;
    const textOffsetY = mouse.y * 15;
    const containerBlur = ((1 - heroEase) * 7).toFixed(1);

    brushText.style.opacity = String(Math.min(1, heroEase * 1.15));
    brushText.style.filter = `blur(${containerBlur}px)`;
    brushText.style.transform = `translate(calc(-50% + ${textOffsetX}px), calc(-50% + ${textOffsetY}px))`;

    if (line1) {
      const l1X = (1 - beat1Ease) * -45;
      const l1Scale = 0.94 + beat1Ease * 0.06;
      line1.style.opacity = String(beat1Ease);
      line1.style.transform = `translateX(${l1X}px) scale(${l1Scale})`;
    }

    if (line2) {
      const l2X = (1 - beat2Ease) * 45;
      const l2Scale = 0.94 + beat2Ease * 0.06;
      line2.style.opacity = String(beat2Ease);
      line2.style.transform = `translateX(${l2X}px) scale(${l2Scale})`;
    }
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