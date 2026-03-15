/* ─────────────────────────────────────────────────────────────
   main.js  —  GitHub Profile Analyzer
   Handles: Particle canvas · Scroll reveal · Active nav link
───────────────────────────────────────────────────────────── */

/* ── 1. Particle Canvas ───────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H;
  const particles = [];
  const COLORS = ['#8b5cf6', '#6d28d9', '#22d3ee', '#34d399'];
  const COUNT  = 65;
  const MAX_DIST = 130;

  /* Resize canvas to fill viewport */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Seed particles */
  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x:     Math.random() * window.innerWidth,
      y:     Math.random() * window.innerHeight,
      r:     Math.random() * 1.6 + 0.4,
      vx:    (Math.random() - 0.5) * 0.25,
      vy:    (Math.random() - 0.5) * 0.25,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.15,
    });
  }

  /* Draw loop */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* Connection lines between nearby particles */
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAX_DIST) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139,92,246,${0.06 * (1 - dist / MAX_DIST)})`;
          ctx.lineWidth   = 0.6;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    /* Particle dots + movement */
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;

      p.x += p.vx;
      p.y += p.vy;

      /* Wrap edges */
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    requestAnimationFrame(draw);
  }

  draw();
})();


/* ── 2. Scroll Reveal — Feature Cards ────────────────────────── */
(function () {
  const cards = document.querySelectorAll('.card');
  if (!cards.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0, 10);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  cards.forEach((card, i) => {
    card.dataset.delay = i * 120;   /* stagger: 0ms, 120ms, 240ms … */
    observer.observe(card);
  });
})();


/* ── 3. Active Nav Link on Scroll ─────────────────────────────── */
(function () {
  const links    = document.querySelectorAll('.nav-links a');
  const sectionIds = ['hero', 'features', 'about'];
  const sections = sectionIds.map(id => document.getElementById(id));

  function updateActive() {
    let current = 'hero';
    sections.forEach(s => {
      if (s && window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive(); /* run once on load */
})();
