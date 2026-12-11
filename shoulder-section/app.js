// Preloader + Staggered VIP Entrance + Warrior Parallax + Crimson Embers
(function initPreloaderAndEntrance() {
  const preloader = document.getElementById('ronin-preloader');
  const bar = document.querySelector('.preloader-slash-bar');
  const percentEl = document.getElementById('preloader-percent');
  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));
  const revealFrame = document.querySelector('.reveal-frame');

  let entranceStarted = false;

  function triggerEntrance() {
    if (entranceStarted) return;
    entranceStarted = true;

    if (revealFrame) {
      setTimeout(() => {
        revealFrame.classList.add('is-visible');
      }, 120);
    }

    revealItems.forEach((el, idx) => {
      setTimeout(() => {
        el.classList.add('is-visible');
      }, 180 + idx * 110);
    });
  }

  if (!preloader || !bar || !percentEl) {
    triggerEntrance();
    return;
  }

  let progress = 0;
  let pageLoaded = document.readyState === 'complete';
  let finished = false;

  function updateUI(val) {
    const clamped = Math.min(100, Math.max(0, Math.round(val)));
    bar.style.width = clamped + '%';
    percentEl.textContent = String(clamped).padStart(2, '0') + '%';
  }

  function finishPreloader() {
    if (finished) return;
    finished = true;
    updateUI(100);

    setTimeout(() => {
      preloader.classList.add('is-done');
      triggerEntrance();
    }, 220);
  }

  window.addEventListener('load', () => {
    pageLoaded = true;
  });

  // Safety cap so it never hangs
  setTimeout(finishPreloader, 2200);

  const timer = setInterval(() => {
    if (finished) {
      clearInterval(timer);
      return;
    }

    if (!pageLoaded) {
      progress += (86 - progress) * 0.12 + 1.5;
      if (progress > 88) progress = 88;
    } else {
      progress += (100 - progress) * 0.28 + 6;
    }

    updateUI(progress);

    if (pageLoaded && progress >= 99.2) {
      clearInterval(timer);
      finishPreloader();
    }
  }, 45);
})();

// Warrior Mouse Parallax
const warriorImg = document.getElementById('warrior-img');
window.addEventListener('mousemove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  if (warriorImg) {
    warriorImg.style.transform = `translate(${nx * 12}px, ${ny * 8}px)`;
  }
});

// Floating Crimson Ember Particles
const canvas = document.getElementById('ember-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let w = canvas ? (canvas.width = window.innerWidth) : 0;
let h = canvas ? (canvas.height = window.innerHeight) : 0;

window.addEventListener('resize', () => {
  if (!canvas) return;
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
});

const embers = Array.from({ length: 65 }, () => ({
  x: Math.random() * (w || window.innerWidth),
  y: Math.random() * (h || window.innerHeight),
  r: Math.random() * 1.8 + 0.6,
  vy: -(Math.random() * 0.45 + 0.15),
  vx: (Math.random() - 0.5) * 0.25,
  alpha: Math.random() * 0.6 + 0.2,
}));

function drawEmbers() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, w, h);
  for (const p of embers) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y < -10) {
      p.y = h + 10;
      p.x = Math.random() * w;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(214, 40, 57, ${p.alpha})`;
    ctx.fill();
  }
  requestAnimationFrame(drawEmbers);
}

drawEmbers();