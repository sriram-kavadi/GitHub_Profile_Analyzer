/* ─────────────────────────────────────────────────────────────
   profile.js  —  GitHub Profile Analyzer · Profile Page
   Handles: Particle canvas · Count-up animation · Active nav
───────────────────────────────────────────────────────────── */

/* ── 1. Particle / Connected-Dot Canvas ───────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H;
  const COLORS  = ['#8b5cf6', '#6d28d9', '#22d3ee', '#34d399', '#f472b6'];
  const COUNT   = 55;
  const MAX_D   = 120;
  const particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x:     Math.random() * window.innerWidth,
      y:     Math.random() * window.innerHeight,
      r:     Math.random() * 1.5 + 0.3,
      vx:    (Math.random() - 0.5) * 0.22,
      vy:    (Math.random() - 0.5) * 0.22,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.45 + 0.1,
    });
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < MAX_D) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139,92,246,${0.05 * (1 - dist / MAX_D)})`;
          ctx.lineWidth   = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Dots
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    requestAnimationFrame(loop);
  }
  loop();
})();


/* ── 2. Count-Up Animation ────────────────────────────────────── */
(function () {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const DURATION = 1600; // ms

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCount(el) {
    const target  = parseInt(el.dataset.count, 10);
    const suffix  = el.dataset.suffix || '';
    const start   = performance.now();

    function tick(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION, 1);
      const value    = Math.floor(easeOutExpo(progress) * target);
      el.textContent = value.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Trigger when stat cards enter the viewport
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target.querySelector('[data-count]');
        if (el) animateCount(el);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.stat-card').forEach(card => observer.observe(card));
})();


/* ── 3. Active Nav Tab Highlight ──────────────────────────────── */
(function () {
  const tabs = document.querySelectorAll('.nav-tabs a');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  // Mark Profile tab active on load
  const profileTab = document.querySelector('.nav-tabs a[href="#profile"]');
  if (profileTab) profileTab.classList.add('active');
})();


/* ── 4. Staggered Card Reveal on Load ─────────────────────────── */
(function () {
  document.querySelectorAll('.stat-card, .details-panel, .profile-header').forEach((el, i) => {
    el.style.animationDelay = `${i * 0.07}s`;
  });
})();
