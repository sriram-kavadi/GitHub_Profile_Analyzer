/* ═══════════════════════════════════════════════════════════════
   error.js  —  GitHub Profile Analyzer · Animated Error Page
   Handles: Particle canvas · Typed terminal · Glitch trigger
═══════════════════════════════════════════════════════════════ */


/* ── 1. Particle Canvas ───────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H;
  /* Red-dominant palette to match error theme */
  const COLORS = ['#ef4444', '#f472b6', '#8b5cf6', '#f87171', '#fbbf24'];
  const pts    = [];
  const COUNT  = 55;
  const MAX_D  = 115;

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) pts.push({
    x:     Math.random() * innerWidth,
    y:     Math.random() * innerHeight,
    r:     Math.random() * 1.4 + 0.3,
    vx:    (Math.random() - 0.5) * 0.22,
    vy:    (Math.random() - 0.5) * 0.22,
    color: COLORS[i % COLORS.length],
    alpha: Math.random() * 0.38 + 0.07,
  });

  function loop() {
    ctx.clearRect(0, 0, W, H);

    /* Connection lines */
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < MAX_D) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(239,68,68,${0.04 * (1 - d / MAX_D)})`;
          ctx.lineWidth   = 0.5;
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }

    /* Dots */
    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha;
      ctx.fill();     ctx.globalAlpha = 1;

      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    });

    requestAnimationFrame(loop);
  }
  loop();
})();


/* ── 2. Typed Terminal Simulation ─────────────────────────────── */
(function () {
  const lines = [
    { type: 'cmd', text: 'gh api /users/unknown_user_404' },
    { type: 'err', text: 'Error: Not Found (HTTP 404)'    },
    { type: 'cmd', text: 'curl -s https://api.github.com/users/...' },
    { type: 'err', text: 'Response: {"message":"Not Found"}'        },
    { type: 'cmd', text: 'echo "User does not exist"'    },
    { type: 'out', text: 'User does not exist'           },
    { type: 'cmd', text: '' /* cursor line */            },
  ];

  const body = document.getElementById('terminal-body');
  if (!body) return;

  body.innerHTML = '';
  let lineIdx = 0;
  let charIdx = 0;
  let delay   = 600;

  function typeNext() {
    if (lineIdx >= lines.length) return;
    const line = lines[lineIdx];
    const div  = document.createElement('div');
    div.className = 't-line';

    if (line.type === 'cmd') {
      div.innerHTML = `<span class="t-prompt">~$</span><span class="t-cmd"></span>`;
      body.appendChild(div);
      const cmdEl = div.querySelector('.t-cmd');

      if (!line.text) {
        /* cursor-only line */
        cmdEl.innerHTML = ' <span class="t-cursor"></span>';
        return;
      }

      let ci = 0;
      function typeChar() {
        if (ci < line.text.length) {
          cmdEl.textContent = ' ' + line.text.slice(0, ++ci);
          setTimeout(typeChar, 38 + Math.random() * 28);
        } else {
          lineIdx++;
          charIdx = 0;
          setTimeout(typeNext, 160);
        }
      }
      setTimeout(typeChar, delay);
      delay = 0;

    } else {
      /* output / error line appears instantly */
      const cls  = line.type === 'err' ? 't-err' : 't-out';
      div.innerHTML = `<span class="${cls}">${escapeHtml(line.text)}</span>`;
      body.appendChild(div);
      lineIdx++;
      setTimeout(typeNext, 120);
    }
  }
  typeNext();

  function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
})();


/* ── 3. Random Glitch Burst (extra intensity every ~8s) ────────── */
(function () {
  const glitchEl = document.querySelector('.glitch-text');
  if (!glitchEl) return;

  setInterval(() => {
    glitchEl.classList.add('glitch-burst');
    setTimeout(() => glitchEl.classList.remove('glitch-burst'), 300);
  }, 8000 + Math.random() * 4000);
})();


/* ── 4. Quip Rotation ─────────────────────────────────────────── */
(function () {
  const quips = [
    'even the best developers encounter bugs.',
    'this is not the profile you are looking for.',
    'git blame: user not found in remote repository.',
    '/* TODO: find this user somehow */',
    'throw new Error("ProfileNotFoundException")',
    'console.error("oops, who dis?")',
    'sudo find / -name "${username}" — no results.',
  ];

  const el = document.querySelector('.terminal-quip .quip-text');
  if (!el) return;

  let idx = 0;
  el.textContent = quips[0];

  setInterval(() => {
    idx = (idx + 1) % quips.length;
    el.style.opacity = '0';
    setTimeout(() => {
      el.textContent  = quips[idx];
      el.style.opacity = '1';
    }, 300);
  }, 4500);
})();
