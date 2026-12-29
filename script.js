// Leadership hires, one dot per hire
{
  const levels = [
    ['VP', { OpenText: 2 }],
    ['Senior director', { OpenText: 3, Target: 2 }],
    ['Director', { OpenText: 3, Target: 4, BrowserStack: 1 }],
    ['Principal engineer', { Target: 10 }],
    ['Senior engineering manager', { BrowserStack: 1 }],
  ];
  document.getElementById('lv').innerHTML = levels.map(([name, by]) => {
    const dots = Object.entries(by).flatMap(([co, n]) => Array(n).fill(`<i title="${name}, ${co}"></i>`));
    const where = Object.entries(by).map(([co, n]) => `${co} ${n}`).join(', ');
    return `<div class="lv"><span>${name}</span><div>${dots.join('')}<small>${where}</small></div><strong>${dots.length}</strong></div>`;
  }).join('');
}

// Redeploy-or-hire model
{
  const $ = id => document.getElementById(id);
  const ROLES = 48, canvas = $('cv'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, inside = 14, start = performance.now(), visible = true, frame = 0;
  // Fixed shuffle, so redeployed and hired roles are mixed across the grid
  const order = [...Array(ROLES).keys()].sort((a, b) => (a * 29) % 53 - (b * 29) % 53);

  function calc() {
    const mix = +$('mix').value / 100, red = +$('red').value, hire = +$('hir').value;
    inside = Math.round(ROLES * mix);
    $('mixo').textContent = Math.round(mix * 100) + '%';
    $('redo').textContent = red;
    $('hiro').textContent = hire;
    // Headline figures use the same whole number of people that is drawn
    $('avg').textContent = Math.round((inside * red + (ROLES - inside) * hire) / ROLES) + ' days';
    $('sav').textContent = (inside * (hire - red)).toLocaleString('en-IN');
  }

  function draw(now) {
    const t = still.matches ? 99 : ((now - start) / 1000) % 9;
    const cols = 6, rows = 8, gridW = Math.min(W * .42, 270), gx = W - gridW, top = 26;
    const step = Math.min(gridW / cols, (H - top) / rows), size = step * .78, x0 = W - step * cols + (step - size) / 2;
    const src = { in: [36, top + (H - top) * .24], out: [36, top + (H - top) * .76] };
    ctx.clearRect(0, 0, W, H);
    ctx.font = '600 14px "Schibsted Grotesk",sans-serif';
    ctx.fillStyle = '#111';
    ctx.textAlign = 'left';
    ctx.fillText('Open roles', x0, 14);
    ctx.fillText('Inside: ' + inside, 0, src.in[1] - 48);
    ctx.fillText('Market: ' + (ROLES - inside), 0, src.out[1] - 48);

    for (const [key, n] of [['in', inside], ['out', ROLES - inside]]) {
      const [cx, cy] = src[key];
      ctx.fillStyle = 'rgba(17,17,17,.12)';
      ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.fill();
      ctx.fillStyle = key === 'in' ? '#fff' : '#111';
      for (let i = 0; i < Math.min(n, 19); i++) {
        const a = i * 2.4, r = 6.2 * Math.sqrt(i);
        ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 4, 0, 7); ctx.fill();
      }
    }
    order.forEach((slot, i) => {
      const own = i < inside, x = x0 + (slot % cols) * step, y = top + Math.floor(slot / cols) * step;
      ctx.fillStyle = 'rgba(17,17,17,.12)';
      ctx.beginPath(); ctx.roundRect(x, y, size, size, 5); ctx.fill();
      // Internal moves land first, hires follow
      const go = own ? .3 + i * .06 : 1.2 + (i - inside) * .09;
      const p = Math.min(1, Math.max(0, (t - go) / (own ? 1 : 1.9)));
      if (!p) return;
      ctx.fillStyle = own ? '#fff' : '#111';
      if (p === 1) { ctx.beginPath(); ctx.roundRect(x, y, size, size, 5); ctx.fill(); return; }
      const e = p * p * (3 - 2 * p), [sx, sy] = src[own ? 'in' : 'out'];
      const ax = sx, ex = x + size / 2, ey = y + size / 2, mx = (ax + gx) / 2;
      const bz = (a, b, c, d) => (1 - e) ** 3 * a + 3 * (1 - e) ** 2 * e * b + 3 * (1 - e) * e * e * c + e ** 3 * d;
      ctx.beginPath(); ctx.arc(bz(ax, mx, mx, ex), bz(sy, sy, ey, ey), 6, 0, 7); ctx.fill();
    });
  }

  function loop(now) { draw(now); frame = visible && !still.matches ? requestAnimationFrame(loop) : 0; }
  function kick() { cancelAnimationFrame(frame); frame = requestAnimationFrame(loop); }

  const sizeWatch = new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    draw(performance.now());
  });
  for (const id of ['mix', 'red', 'hir']) $(id).addEventListener('input', () => {
    calc();
    if (id === 'mix') start = performance.now() - 2500;
    kick();
  });
  still.addEventListener('change', kick);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(canvas);
  calc();
  sizeWatch.observe(canvas);
  document.fonts?.ready.then(kick);
}

// Detailed CV sheet: shown first, rolls up like a newspaper, slides into the button.
// It never blocks the page, and is skipped for reduced motion or a restored scroll position.
{
  const btn = document.getElementById('cvbtn'), sheet = document.getElementById('sheet');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && scrollY < 40 && !location.hash && sheet.animate) {
    const page = sheet.querySelector('.page'), tube = sheet.querySelector('.tube');
    const done = () => { sheet.remove(); btn.classList.remove('wait'); };
    const run = async () => {
      btn.classList.add('wait');
      sheet.classList.add('go');
      await sheet.animate([{ transform: 'translateY(60vh) rotate(5deg)' }, { transform: 'none' }],
        { duration: 550, easing: 'cubic-bezier(.2,.9,.3,1)' }).finished;
      await new Promise(r => setTimeout(r, 1600));
      const h = sheet.offsetHeight, opt = { duration: 850, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' };
      tube.style.opacity = 1;
      page.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], opt);
      await tube.animate([{ transform: 'none' }, { transform: `translateY(${-h}px)` }], opt).finished;
      const from = tube.getBoundingClientRect(), to = btn.querySelector('.roll').getBoundingClientRect();
      const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
      const s = to.width / from.width, base = `translateY(${-h}px)`;
      await tube.animate([
        { transform: `${base} scale(1)` },
        { transform: `translate(${dx * .55}px,${dy * .5 - 70 - h}px) rotate(-14deg) scale(${(1 + s) / 2})`, offset: .5 },
        { transform: `translate(${dx}px,${dy - h}px) scale(${s})` },
      ], { duration: 700, easing: 'ease-in-out', fill: 'forwards' }).finished;
      done();
      btn.animate([{ transform: 'none' }, { transform: 'translateY(6px)' }, { transform: 'none' }], { duration: 260 });
    };
    // Scrolling, clicking or typing skips straight to the button
    for (const e of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(e, done, { once: true, passive: true });
    run().catch(done);
  }
}

// Scroll ride, current nav link, and the job shown on the Experience rail
{
  const root = document.documentElement;
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const parts = links.map(a => document.querySelector(a.hash));
  const jobs = [...document.querySelectorAll('.jobs>li')], bars = [...document.querySelectorAll('.rail i')];
  let queued = false;
  function update() {
    queued = false;
    root.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
    const at = parts.findLastIndex(el => el.getBoundingClientRect().top < innerHeight * .4);
    links.forEach((a, i) => a.classList.toggle('here', i === at && parts[i].getBoundingClientRect().bottom > 90));
    const k = Math.max(0, jobs.findLastIndex(el => el.getBoundingClientRect().top < 340));
    bars.forEach((b, i) => b.classList.toggle('on', i === k));
    document.getElementById('railname').textContent = jobs[k].dataset.n;
    document.getElementById('railyear').textContent = jobs[k].dataset.y;
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
}
