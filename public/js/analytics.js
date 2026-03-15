/* ═══════════════════════════════════════════════════════════════
   analytics.js  —  GitHub Profile Analyzer · Analytics Dashboard
   Handles: Particles · Count-up · IntersectionObserver · Charts
═══════════════════════════════════════════════════════════════ */

/* ── 0. Global chart defaults ─────────────────────────────────── */
if (typeof Chart !== 'undefined') {
  Chart.defaults.color          = '#71717a';
  Chart.defaults.font.family    = "'JetBrains Mono', monospace";
  Chart.defaults.font.size      = 11;
  Chart.defaults.borderColor    = 'rgba(255,255,255,0.05)';
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.plugins.tooltip.backgroundColor = '#18181c';
  Chart.defaults.plugins.tooltip.borderColor     = 'rgba(139,92,246,0.35)';
  Chart.defaults.plugins.tooltip.borderWidth     = 1;
  Chart.defaults.plugins.tooltip.padding         = 10;
  Chart.defaults.plugins.tooltip.cornerRadius    = 8;
  Chart.defaults.plugins.tooltip.titleColor      = '#e4e4e7';
  Chart.defaults.plugins.tooltip.bodyColor       = '#a1a1aa';
}

/* ── 1. Particle Canvas ───────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');
  let W, H;
  const COLORS = ['#8b5cf6', '#6d28d9', '#22d3ee', '#fbbf24', '#f472b6'];
  const COUNT  = 48;
  const MAX_D  = 110;
  const pts    = [];

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) pts.push({
    x: Math.random() * innerWidth,  y: Math.random() * innerHeight,
    r: Math.random() * 1.4 + 0.3,
    vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
    color: COLORS[i % COLORS.length],
    alpha: Math.random() * 0.38 + 0.08,
  });

  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < MAX_D) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(139,92,246,${0.04 * (1 - d / MAX_D)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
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


/* ── 2. Count-Up Animation ────────────────────────────────────── */
function countUp(el) {
  const target   = parseInt(el.dataset.count, 10);
  if (isNaN(target)) return;
  const suffix   = el.dataset.suffix  || '';
  const duration = 1800;
  const start    = performance.now();
  function easeOut(t) { return 1 - Math.pow(2, -10 * t); }
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(easeOut(p) * target).toLocaleString() + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}


/* ── 3. IntersectionObserver – reveal + count-up ──────────────── */
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || 0, 10);
      setTimeout(() => {
        el.classList.add('visible');
        el.querySelectorAll('[data-count]').forEach(countUp);
      }, delay);
      obs.unobserve(el);
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.stat-card, .chart-card, .top-repo-card').forEach((el, i) => {
    el.dataset.delay = Math.min(i * 70, 420);
    obs.observe(el);
  });
})();


/* ── 4. Language colour map ───────────────────────────────────── */
const LANG_COLORS = {
  JavaScript:'#f7df1e', TypeScript:'#3178c6', Python:'#3572a5',
  Java:'#b07219', 'C++':'#f34b7d', C:'#555555', 'C#':'#178600',
  Go:'#00add8', Rust:'#dea584', Ruby:'#701516', PHP:'#4f5d95',
  Swift:'#ffac45', Kotlin:'#a97bff', Dart:'#00b4ab', HTML:'#e34c26',
  CSS:'#563d7c', Shell:'#89e051', Vue:'#41b883', Svelte:'#ff3e00',
  Scala:'#dc322f', Haskell:'#5e5086', Elixir:'#6e4a7e', R:'#198ce7',
  Lua:'#000080', MATLAB:'#e16737', default:'#8b5cf6',
};
function lc(lang) { return LANG_COLORS[lang] || LANG_COLORS.default; }

/* Paint language dots */
document.querySelectorAll('[data-lang]').forEach(d => {
  d.style.backgroundColor = lc(d.dataset.lang);
  d.style.boxShadow = `0 0 6px ${lc(d.dataset.lang)}66`;
});


/* ── 5. Build Charts ──────────────────────────────────────────── */
(function () {
  if (typeof Chart === 'undefined') return;

  /* ── helpers ─────────────────────────────────────────────────── */
  function gradient(ctx, h, top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0,   top);
    g.addColorStop(1,   bottom);
    return g;
  }

  /* ── CHART 1: Stars vs Forks bar ─────────────────────────────── */
  const barCanvas = document.getElementById('chart-stars-forks');
  if (barCanvas) {
    const names  = JSON.parse(barCanvas.dataset.names  || '[]');
    const stars  = JSON.parse(barCanvas.dataset.stars  || '[]');
    const forks  = JSON.parse(barCanvas.dataset.forks  || '[]');
    const bctx   = barCanvas.getContext('2d');

    new Chart(bctx, {
      type: 'bar',
      data: {
        labels: names,
        datasets: [
          {
            label: 'Stars',
            data: stars,
            backgroundColor: ctx => gradient(ctx.chart.ctx, ctx.chart.height,
              'rgba(139,92,246,0.85)', 'rgba(109,40,217,0.2)'),
            borderRadius: 6,
            borderSkipped: false,
            barPercentage: 0.5,
            categoryPercentage: 0.7,
          },
          {
            label: 'Forks',
            data: forks,
            backgroundColor: ctx => gradient(ctx.chart.ctx, ctx.chart.height,
              'rgba(34,211,238,0.75)', 'rgba(34,211,238,0.15)'),
            borderRadius: 6,
            borderSkipped: false,
            barPercentage: 0.5,
            categoryPercentage: 0.7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        animation: { duration: 1100, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            display: true,
            labels: { color: '#a1a1aa', boxWidth: 10, boxHeight: 10, borderRadius: 3, padding: 18 },
          },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { maxRotation: 35, color: '#52525b', font: { size: 10 } },
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#52525b' },
            beginAtZero: true,
          },
        },
      },
    });
  }

  /* ── CHART 2: Repo creation timeline (line) ───────────────────── */
  const lineCanvas = document.getElementById('chart-timeline');
  if (lineCanvas) {
    const labels = JSON.parse(lineCanvas.dataset.labels || '[]');
    const counts = JSON.parse(lineCanvas.dataset.counts || '[]');
    const lctx   = lineCanvas.getContext('2d');
    const areaGrad = lctx.createLinearGradient(0, 0, 0, 280);
    areaGrad.addColorStop(0,   'rgba(139,92,246,0.35)');
    areaGrad.addColorStop(0.7, 'rgba(139,92,246,0.04)');
    areaGrad.addColorStop(1,   'transparent');

    new Chart(lctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Repos Created',
          data: counts,
          borderColor: '#8b5cf6',
          borderWidth: 2.5,
          pointBackgroundColor: '#8b5cf6',
          pointBorderColor: '#09090b',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.42,
          fill: true,
          backgroundColor: areaGrad,
        }],
      },
      options: {
        responsive: true,
        animation: { duration: 1200, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.parsed.y} ${ctx.parsed.y === 1 ? 'repo' : 'repos'}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#52525b', maxTicksLimit: 8, maxRotation: 30 },
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#52525b', stepSize: 1 },
            beginAtZero: true,
          },
        },
      },
    });
  }

  /* ── CHART 3: Language donut ──────────────────────────────────── */
  const donutCanvas = document.getElementById('chart-languages');
  if (donutCanvas) {
    const rawLangs  = JSON.parse(donutCanvas.dataset.langs  || '{}');
    const langNames = Object.keys(rawLangs);
    const langVals  = Object.values(rawLangs);
    const colors    = langNames.map(l => lc(l));
    const dctx      = donutCanvas.getContext('2d');

    new Chart(dctx, {
      type: 'doughnut',
      data: {
        labels: langNames,
        datasets: [{
          data: langVals,
          backgroundColor: colors.map(c => c + 'cc'),
          borderColor:     colors.map(c => c + '44'),
          borderWidth: 2,
          hoverBorderColor: colors,
          hoverBorderWidth: 3,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        cutout: '72%',
        animation: { duration: 1200, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct   = ((ctx.parsed / total) * 100).toFixed(1);
                return ` ${ctx.label}: ${pct}%`;
              },
            },
          },
        },
      },
    });

    /* build legend */
    const legendEl = document.getElementById('lang-legend');
    if (legendEl) {
      const total = langVals.reduce((a, b) => a + b, 0);
      legendEl.innerHTML = langNames.map((name, i) => {
        const pct = ((langVals[i] / total) * 100).toFixed(1);
        return `
          <span class="legend-item">
            <span class="legend-dot" style="background:${colors[i]};box-shadow:0 0 6px ${colors[i]}66"></span>
            ${name} <span style="color:#a1a1aa;margin-left:4px">${pct}%</span>
          </span>`;
      }).join('');
    }
  }

  /* ── CHART 4: Stars distribution scatter / bubble ─────────────── */
  const bubbleCanvas = document.getElementById('chart-bubble');
  if (bubbleCanvas) {
    const names  = JSON.parse(bubbleCanvas.dataset.names  || '[]');
    const stars  = JSON.parse(bubbleCanvas.dataset.stars  || '[]');
    const forks  = JSON.parse(bubbleCanvas.dataset.forks  || '[]');
    const bctx   = bubbleCanvas.getContext('2d');

    const data = names.map((_, i) => ({
      x: stars[i]  || 0,
      y: forks[i]  || 0,
      r: Math.min(Math.sqrt((stars[i] || 1)) * 2.2 + 4, 28),
    }));

    new Chart(bctx, {
      type: 'bubble',
      data: {
        datasets: [{
          label: 'Repositories',
          data,
          backgroundColor: 'rgba(139,92,246,0.45)',
          borderColor:     'rgba(167,139,250,0.7)',
          borderWidth: 1.5,
          hoverBackgroundColor: 'rgba(167,139,250,0.7)',
        }],
      },
      options: {
        responsive: true,
        animation: { duration: 1200, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => {
                const i = ctx.dataIndex;
                return [
                  ` ${names[i] || 'Repo'}`,
                  ` Stars: ${ctx.parsed.x.toLocaleString()}`,
                  ` Forks: ${ctx.parsed.y.toLocaleString()}`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: '★ Stars', color: '#52525b' },
            grid:  { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#52525b' },
            beginAtZero: true,
          },
          y: {
            title: { display: true, text: '⑂ Forks', color: '#52525b' },
            grid:  { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#52525b' },
            beginAtZero: true,
          },
        },
      },
    });
  }
})();


/* ── 6. Active Nav Tab ────────────────────────────────────────── */
(function () {
  const tab = document.querySelector('.nav-tabs a[data-tab="analytics"]');
  if (tab) tab.classList.add('active');
})();
