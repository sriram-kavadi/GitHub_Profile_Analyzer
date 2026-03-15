/* ═══════════════════════════════════════════════════════════════
   repos.js  —  GitHub Profile Analyzer · Repositories Page
   Handles: Particle canvas · Card reveal · Search/sort · Lang colors
═══════════════════════════════════════════════════════════════ */

/* ── 1. Particle / Connected-Dot Canvas ───────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H;
  const COLORS = ['#8b5cf6', '#6d28d9', '#22d3ee', '#34d399', '#f472b6'];
  const COUNT  = 50;
  const MAX_D  = 115;
  const pts    = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) {
    pts.push({
      x:     Math.random() * window.innerWidth,
      y:     Math.random() * window.innerHeight,
      r:     Math.random() * 1.4 + 0.3,
      vx:    (Math.random() - 0.5) * 0.2,
      vy:    (Math.random() - 0.5) * 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.4 + 0.1,
    });
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx   = pts[i].x - pts[j].x;
        const dy   = pts[i].y - pts[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < MAX_D) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139,92,246,${0.045 * (1 - dist / MAX_D)})`;
          ctx.lineWidth   = 0.5;
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }

    pts.forEach(p => {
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


/* ── 2. Language Colour Map ───────────────────────────────────── */
const LANG_COLORS = {
  JavaScript:  '#f7df1e',
  TypeScript:  '#3178c6',
  Python:      '#3572a5',
  Java:        '#b07219',
  'C++':       '#f34b7d',
  C:           '#555555',
  'C#':        '#178600',
  Go:          '#00add8',
  Rust:        '#dea584',
  Ruby:        '#701516',
  PHP:         '#4f5d95',
  Swift:       '#ffac45',
  Kotlin:      '#a97bff',
  Dart:        '#00b4ab',
  HTML:        '#e34c26',
  CSS:         '#563d7c',
  Shell:       '#89e051',
  Vue:         '#41b883',
  Svelte:      '#ff3e00',
  Scala:       '#dc322f',
  Haskell:     '#5e5086',
  Elixir:      '#6e4a7e',
  Clojure:     '#db5855',
  R:           '#198ce7',
  MATLAB:      '#e16737',
  Lua:         '#000080',
  Perl:        '#0298c3',
  Vim:         '#199f4b',
  Nix:         '#7e7eff',
  Dockerfile:  '#384d54',
  default:     '#8b5cf6',
};

function getLangColor(lang) {
  return LANG_COLORS[lang] || LANG_COLORS.default;
}

/* Apply colours to all language dots */
document.querySelectorAll('[data-lang]').forEach(dot => {
  const lang  = dot.dataset.lang;
  dot.style.backgroundColor = getLangColor(lang);
  dot.style.boxShadow = `0 0 6px ${getLangColor(lang)}55`;
});


/* ── 3. Staggered Card Reveal (IntersectionObserver) ──────────── */
(function () {
  const cards = document.querySelectorAll('.repo-card');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0, 10);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  cards.forEach((card, i) => {
    card.dataset.delay = Math.min(i * 60, 480); // cap at 480ms
    observer.observe(card);
  });
})();


/* ── 4. Live Search Filter ────────────────────────────────────── */
(function () {
  const input     = document.getElementById('repo-search');
  const grid      = document.getElementById('repo-grid');
  const noResults = document.getElementById('no-results');
  const countEl   = document.getElementById('visible-count');
  if (!input) return;

  const cards     = Array.from(document.querySelectorAll('.repo-card'));
  const total     = cards.length;

  function filter() {
    const q = input.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach(card => {
      const name = (card.dataset.name || '').toLowerCase();
      const desc = (card.dataset.desc || '').toLowerCase();
      const lang = (card.dataset.language || '').toLowerCase();
      const match = !q || name.includes(q) || desc.includes(q) || lang.includes(q);

      card.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    if (countEl) countEl.textContent = visible;
    if (noResults) noResults.style.display = visible === 0 ? 'block' : 'none';
  }

  input.addEventListener('input', filter);
  filter(); // run on load to set initial count
})();


/* ── 5. Sort Repos ────────────────────────────────────────────── */
(function () {
  const select = document.getElementById('repo-sort');
  const grid   = document.getElementById('repo-grid');
  if (!select || !grid) return;

  select.addEventListener('change', () => {
    const val   = select.value;
    const cards = Array.from(grid.querySelectorAll('.repo-card'));

    cards.sort((a, b) => {
      if (val === 'stars') {
        return parseInt(b.dataset.stars || 0) - parseInt(a.dataset.stars || 0);
      }
      if (val === 'forks') {
        return parseInt(b.dataset.forks || 0) - parseInt(a.dataset.forks || 0);
      }
      if (val === 'newest') {
        return new Date(b.dataset.created) - new Date(a.dataset.created);
      }
      if (val === 'oldest') {
        return new Date(a.dataset.created) - new Date(b.dataset.created);
      }
      if (val === 'name') {
        return (a.dataset.name || '').localeCompare(b.dataset.name || '');
      }
      return 0;
    });

    cards.forEach(c => grid.appendChild(c));
  });
})();


/* ── 6. Active Nav Tab ────────────────────────────────────────── */
(function () {
  const reposTab = document.querySelector('.nav-tabs a[data-tab="repos"]');
  if (reposTab) reposTab.classList.add('active');
})();
