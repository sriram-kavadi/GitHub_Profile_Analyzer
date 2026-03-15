/* ═══════════════════════════════════════════════════════════════
   languages.js  —  GitHub Profile Analyzer · Languages Page
   Handles: Particles · Card reveal · Progress bars · Charts
═══════════════════════════════════════════════════════════════ */

/* ── 0. Chart.js global defaults ─────────────────────────────── */
if (typeof Chart !== 'undefined') {
  Chart.defaults.color                        = '#71717a';
  Chart.defaults.font.family                  = "'JetBrains Mono', monospace";
  Chart.defaults.font.size                    = 11;
  Chart.defaults.borderColor                  = 'rgba(255,255,255,0.05)';
  Chart.defaults.plugins.legend.display       = false;
  Chart.defaults.plugins.tooltip.backgroundColor = '#18181c';
  Chart.defaults.plugins.tooltip.borderColor     = 'rgba(139,92,246,0.35)';
  Chart.defaults.plugins.tooltip.borderWidth     = 1;
  Chart.defaults.plugins.tooltip.padding         = 10;
  Chart.defaults.plugins.tooltip.cornerRadius    = 8;
  Chart.defaults.plugins.tooltip.titleColor      = '#e4e4e7';
  Chart.defaults.plugins.tooltip.bodyColor       = '#a1a1aa';
}

/* ── 1. Language colour map (comprehensive) ───────────────────── */
const LANG_COLORS = {
  JavaScript:  '#f7df1e', TypeScript:  '#3178c6', Python:     '#3572a5',
  Java:        '#b07219', 'C++':       '#f34b7d', C:          '#555555',
  'C#':        '#178600', Go:          '#00add8', Rust:        '#dea584',
  Ruby:        '#701516', PHP:         '#4f5d95', Swift:       '#ffac45',
  Kotlin:      '#a97bff', Dart:        '#00b4ab', HTML:        '#e34c26',
  CSS:         '#563d7c', Shell:       '#89e051', Bash:        '#89e051',
  Vue:         '#41b883', Svelte:      '#ff3e00', Scala:       '#dc322f',
  Haskell:     '#5e5086', Elixir:      '#6e4a7e', Clojure:     '#db5855',
  R:           '#198ce7', Lua:         '#000080', MATLAB:      '#e16737',
  Perl:        '#0298c3', PowerShell:  '#012456', Dockerfile:  '#384d54',
  Makefile:    '#427819', Nix:         '#7e7eff', Assembly:    '#6e4c13',
  default:     '#8b5cf6',
};
function lc(lang) { return LANG_COLORS[lang] || LANG_COLORS.default; }
window.LANG_COLORS = LANG_COLORS;
window.lc = lc;

/* ── 2. Particle Canvas ───────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  const COLORS = ['#8b5cf6', '#22d3ee', '#f472b6', '#34d399', '#fbbf24'];
  const pts    = [];

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 46; i++) pts.push({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 1.3 + 0.3,
    vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
    color: COLORS[i % COLORS.length],
    alpha: Math.random() * 0.35 + 0.08,
  });

  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 110) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139,92,246,${0.04 * (1 - d / 110)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha; ctx.fill(); ctx.globalAlpha = 1;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    });
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ── 3. Apply lang colours to all [data-lang] elements ────────── */
function paintLangDots() {
  document.querySelectorAll('[data-lang]').forEach(el => {
    const color = lc(el.dataset.lang);
    el.style.backgroundColor = color;
    el.style.boxShadow = `0 0 7px ${color}88`;
  });
  /* color text accents */
  document.querySelectorAll('[data-lang-text]').forEach(el => {
    const color = lc(el.dataset.langText);
    el.style.background = `linear-gradient(135deg, ${color} 0%, ${color}bb 100%)`;
  });
  /* progress bar fills */
  document.querySelectorAll('[data-lang-fill]').forEach(el => {
    el.style.backgroundColor = lc(el.dataset.langFill);
    el.style.boxShadow = `0 0 8px ${lc(el.dataset.langFill)}55`;
  });
  /* set CSS accent variable on each lang-card */
  document.querySelectorAll('.lang-card[data-accent]').forEach(el => {
    el.style.setProperty('--lc-accent', el.dataset.accent);
  });
}
paintLangDots();


/* ── 4. IntersectionObserver — reveal cards + bars ─────────────── */
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || 0, 10);
      setTimeout(() => {
        el.classList.add('visible');
        /* animate progress bars inside this card / section */
        el.querySelectorAll('[data-fill-pct]').forEach(bar => {
          bar.style.width = bar.dataset.fillPct + '%';
        });
      }, delay);
      obs.unobserve(el);
    });
  }, { threshold: 0.08 });

  /* stat cards, chart cards, lang cards */
  document.querySelectorAll('.top-lang-card, .chart-card, .lang-card').forEach((el, i) => {
    el.dataset.delay = Math.min(i * 55, 500);
    obs.observe(el);
  });

  /* horizontal bar rows in chart (parent already visible on load) */
  const hbarSection = document.querySelector('.chart-card.hbar-card');
  if (hbarSection) {
    hbarSection.addEventListener('transitionend', () => {
      hbarSection.querySelectorAll('[data-fill-pct]').forEach(bar => {
        bar.style.width = bar.dataset.fillPct + '%';
      });
    }, { once: true });
  }
})();


/* ── 5. Top lang card: colour the name text ───────────────────── */
(function () {
  const nameEl = document.querySelector('.top-lang-name .lang-color-text');
  const langEl = document.getElementById('top-lang-id');
  if (nameEl && langEl) {
    const color = lc(langEl.value);
    nameEl.style.background = `linear-gradient(135deg, ${color}, ${color}99)`;
    nameEl.style.webkitBackgroundClip = 'text';
    nameEl.style.webkitTextFillColor  = 'transparent';
    nameEl.style.backgroundClip       = 'text';
  }
})();


/* ── 6. Build Charts ──────────────────────────────────────────── */
(function () {
  if (typeof Chart === 'undefined') return;

  /* ── Chart A: Donut ─────────────────────────────────────────── */
  const donutEl = document.getElementById('chart-donut');
  if (donutEl) {
    const rawData = JSON.parse(donutEl.dataset.langs || '{}');
    const names   = Object.keys(rawData);
    const vals    = Object.values(rawData);
    const colors  = names.map(n => lc(n));

    new Chart(donutEl.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: names,
        datasets: [{
          data: vals,
          backgroundColor: colors.map(c => c + 'cc'),
          borderColor:     colors.map(c => c + '44'),
          borderWidth: 2,
          hoverBorderColor:  colors,
          hoverBorderWidth:  3,
          hoverOffset: 7,
        }],
      },
      options: {
        responsive: true,
        cutout: '74%',
        animation: { duration: 1300, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct   = ((ctx.parsed / total) * 100).toFixed(1);
                return ` ${ctx.label}: ${ctx.parsed} repo${ctx.parsed !== 1 ? 's' : ''} (${pct}%)`;
              },
            },
          },
        },
      },
    });

    /* Build donut legend */
    const legendEl = document.getElementById('donut-legend');
    if (legendEl) {
      const total = vals.reduce((a, b) => a + b, 0);
      legendEl.innerHTML = names.map((name, i) => {
        const pct = ((vals[i] / total) * 100).toFixed(1);
        return `<span class="legend-item">
          <span class="legend-dot" style="background:${colors[i]};box-shadow:0 0 6px ${colors[i]}66"></span>
          ${name}&nbsp;<span style="color:#a1a1aa">${pct}%</span>
        </span>`;
      }).join('');
    }
  }

  /* ── Chart B: Polar Area ────────────────────────────────────── */
  const polarEl = document.getElementById('chart-polar');
  if (polarEl) {
    const rawData = JSON.parse(polarEl.dataset.langs || '{}');
    const names   = Object.keys(rawData);
    const vals    = Object.values(rawData);
    const colors  = names.map(n => lc(n));

    new Chart(polarEl.getContext('2d'), {
      type: 'polarArea',
      data: {
        labels: names,
        datasets: [{
          data: vals,
          backgroundColor: colors.map(c => c + '99'),
          borderColor:     colors.map(c => c + 'cc'),
          borderWidth: 1.5,
        }],
      },
      options: {
        responsive: true,
        animation: { duration: 1300, easing: 'easeOutQuart' },
        scales: {
          r: {
            grid:     { color: 'rgba(255,255,255,0.05)' },
            ticks:    { backdropColor: 'transparent', color: '#52525b', font: { size: 9 } },
            pointLabels: { color: '#71717a', font: { size: 10 } },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.label}: ${ctx.parsed.r} repo${ctx.parsed.r !== 1 ? 's' : ''}`,
            },
          },
        },
      },
    });
  }
})();


/* ── 7. Active nav tab ────────────────────────────────────────── */
(function () {
  const tab = document.querySelector('.nav-tabs a[data-tab="languages"]');
  if (tab) tab.classList.add('active');
})();
