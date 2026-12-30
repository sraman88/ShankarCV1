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

// My side of the table: two queues come to me, I send each person to the matching role behind me.
// An illustration of the approach. It carries no hiring data.
{
  const canvas = document.getElementById('cv'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const ROLES = ['Data scientist', 'ML engineer', 'Data engineer', 'Analytics lead', 'BI developer'];
  // [queue, skill, role index]; no index means no match yet
  const VISITS = [
    ['in', 'Data engineer', 2], ['in', 'Analytics lead', 3], ['out', 'ML engineer', 1],
    ['out', 'Sales manager'], ['out', 'Data scientist', 0], ['out', 'BI developer', 4],
  ];
  const EACH = 3.3, LOOP = VISITS.length * EACH + 3.5, INK = '#111';
  const SKIN = ['#8d5a3a', '#c98f62', '#6f4429', '#b97c50', '#e0ac7e'];
  const start = performance.now() + (still.matches || scrollY > 40 ? 0 : 1900); // wait for the CV sheet
  let W = 0, H = 0, visible = true, frame = 0;

  const ease = p => { p = Math.min(1, Math.max(0, p)); return p * p * (3 - 2 * p); };
  const box = (x, y, w, h, r, fill, line) => {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) { ctx.strokeStyle = INK; ctx.lineWidth = line; ctx.stroke(); }
  };
  const dot = (x, y, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const text = (s, x, y, size = 14, fill = INK, align = 'left', weight = 650) => {
    ctx.font = `${weight} ${size}px "Schibsted Grotesk",sans-serif`; ctx.fillStyle = fill; ctx.textAlign = align; ctx.fillText(s, x, y);
  };
  function bubble(s, x, y, fill = '#fff', ink = INK) {
    ctx.font = '700 14px "Schibsted Grotesk",sans-serif';
    const w = ctx.measureText(s).width + 20, l = Math.min(Math.max(2, x - w / 2), W - w - 2);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x - 7, y - 2); ctx.lineTo(x + 7, y - 2); ctx.lineTo(x, y + 8); ctx.fill();
    box(l, y - 28, w, 28, 9, fill, 2.5);
    text(s, l + w / 2, y - 9, 14, ink, 'center', 700);
  }
  // Feet at x, y
  function person(x, y, k, shirt, skin, step) {
    const lift = Math.abs(Math.sin(step)) * 3 * k;
    ctx.strokeStyle = INK; ctx.lineWidth = 4 * k; ctx.lineCap = 'round';
    const s = Math.sin(step) * 5 * k;
    ctx.beginPath(); ctx.moveTo(x - 4 * k, y - 15 * k); ctx.lineTo(x - 4 * k + s, y); ctx.moveTo(x + 4 * k, y - 15 * k); ctx.lineTo(x + 4 * k - s, y); ctx.stroke();
    box(x - 10 * k, y - 38 * k - lift, 20 * k, 25 * k, 7 * k, shirt, 2);
    dot(x, y - 47 * k - lift, 8.5 * k, skin);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y - 48.5 * k - lift, 8.8 * k, Math.PI, 0); ctx.fill();
  }
  function me(x, y, k, lean, point) {
    // chair, shirt, arms, head with beard, then the table in front
    box(x - 25 * k, y - 62 * k, 50 * k, 60 * k, 12 * k, '#b85200');
    box(x - 22 * k, y - 52 * k, 44 * k, 56 * k, 15 * k, '#27375a');
    const tri = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([a, b]) => ctx.lineTo(x + a * k, y + b * k)); ctx.fill(); };
    tri([[-10, -54], [10, -54], [0, -14]], '#cfe2f7'); tri([[-3, -50], [3, -50], [4, -22], [0, -14], [-4, -22]], '#1d3f8f');
    ctx.lineCap = 'round'; ctx.lineWidth = 9 * k; ctx.strokeStyle = '#27375a';
    const arm = (sx, tx, ty) => { ctx.beginPath(); ctx.moveTo(sx, y - 34 * k); ctx.lineTo(tx, ty); ctx.stroke(); };
    arm(x - 19 * k, x - 34 * k, y - 10 * k);
    if (point > 0) arm(x + 19 * k, x + (30 + 14 * point) * k, y - (10 + 34 * point) * k); else arm(x + 19 * k, x + 32 * k, y - 10 * k);
    const hx = x + lean * 3 * k, hy = y - 74 * k;
    dot(hx - 17 * k, hy + 1 * k, 4 * k, '#9a623e'); dot(hx + 17 * k, hy + 1 * k, 4 * k, '#9a623e');
    ctx.fillStyle = '#a96d46'; ctx.beginPath(); ctx.ellipse(hx, hy, 17 * k, 21 * k, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a2320'; ctx.lineWidth = 4.6 * k; ctx.beginPath(); ctx.moveTo(hx + (lean - 8) * k, hy + 9 * k); ctx.quadraticCurveTo(hx + lean * k, hy + 3 * k, hx + (lean + 8) * k, hy + 9 * k); ctx.stroke();
    ctx.strokeStyle = '#5b2f1c'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(hx + lean * k, hy + 9 * k, 5 * k, .5, Math.PI - .5); ctx.stroke();
    for (const d of [-6.5, 6.5]) {
      dot(hx + (d + lean * 1.5) * k, hy - 3 * k, 2.1 * k, INK);
      ctx.strokeStyle = '#2a2320'; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.moveTo(hx + (d - 3.5 + lean * 1.5) * k, hy - 8.5 * k); ctx.lineTo(hx + (d + 3.5 + lean * 1.5) * k, hy - 8.5 * k); ctx.stroke();
    }
    box(x - 52 * k, y - 8 * k, 104 * k, 14 * k, 4 * k, '#fff', 2.5);
    box(x - 44 * k, y + 6 * k, 88 * k, 34 * k, 3 * k, '#fff', 2.5);
    text('Shankar', x, y + 28 * k, 14, INK, 'center', 750);
  }

  function draw(now) {
    const t = still.matches ? LOOP - .1 : Math.max(0, (now - start) / 1000) % LOOP;
    const small = W < 480, k = small ? .85 : 1.15;
    const cardW = small ? 112 : 168, cardX = W - cardW, top = 26, gap = 9, cardH = (H - top - gap * 4) / 5;
    const cx = small ? W * .43 : W * .47, cy = H * .56, near = 46 * k + 16, space = small ? 27 : 42;
    const lane = { in: H * .36, out: H * .93 }, desk = [cx - near - 6, cy + 34 * k];
    ctx.clearRect(0, 0, W, H);

    text('Inside the company', 0, lane.in - 74 * k, small ? 13 : 15);
    text('From the market', 0, lane.out - 74 * k, small ? 13 : 15);
    text(small ? 'Open roles' : 'Open roles behind me', cardX, 15, small ? 13 : 15);

    const filled = {}, moving = [], cur = Math.floor(t / EACH), since = t - cur * EACH, v = VISITS[cur];
    VISITS.forEach(([q, , role], i) => { if (role !== undefined && t >= i * EACH + 3) filled[role] = q; });
    ROLES.forEach((name, i) => {
      const y = top + i * (cardH + gap), f = filled[i], hot = v && v[2] === i && since > 1.05;
      box(cardX + 1.5, y, cardW - 3, cardH, 12, f === 'in' ? '#fff' : f === 'out' ? INK : hot ? '#ffc48a' : 'rgba(17,17,17,.12)', f || hot ? 2.5 : 0);
      text(name, cardX + 12, y + cardH / 2 - (f ? 3 : -5), small ? 13 : 16, f === 'out' ? '#fff' : INK, 'left', 700);
      if (f) text(f === 'in' ? 'From inside' : 'Hired', cardX + 12, y + cardH / 2 + 15, 13, f === 'out' ? '#fff' : INK, 'left', 500);
    });

    for (const q of ['in', 'out']) {
      const mine = VISITS.map((x, i) => [x, i]).filter(([x]) => x[0] === q);
      const gone = mine.reduce((n, [, i]) => n + ease((t - i * EACH) / .8), 0), walking = gone % 1 > .02 && gone % 1 < .98;
      const shirt = q === 'in' ? '#fff' : INK, head = cx - near - (small ? 22 : 62);
      for (let i = 9; i >= 0; i--) {
        const skin = SKIN[(i * 2 + (q === 'in' ? 0 : 1)) % 5], own = mine[i], s = own ? t - own[1] * EACH : -1;
        if (s <= 0) {
          const x = head - (i - gone) * space;
          ctx.globalAlpha = Math.min(1, Math.max(0, (x - 8 * k) / 12)); // fade in at the back of the queue
          person(x, lane[q], k, shirt, skin, walking ? t * 11 + i : 0);
          ctx.globalAlpha = 1; continue;
        }
        moving.push([own[0], s, shirt, skin, [head, lane[q]]]);
      }
    }
    const front = [];
    for (const [[, , role], s, shirt, skin, from] of moving) {
      if (s < 1.6) {
        const p = ease(s / .8);
        front.push(() => person(from[0] + (desk[0] - from[0]) * p, from[1] + (desk[1] - from[1]) * p, k, shirt, skin, s < .8 ? t * 11 : 0));
      } else if (s < 3) {
        const p = ease((s - 1.6) / 1.4), up = role === undefined ? 0 : top + role * (cardH + gap) + cardH / 2 < cy ? -1 : 1;
        if (role === undefined) { front.push(() => person(desk[0] - (desk[0] + 40) * p, desk[1] + (H * .7 - desk[1]) * p, k, shirt, skin, t * 11)); continue; }
        // Walk round the table, over or under me, to the matching role
        const ex = cardX + cardW * .6, ey = top + role * (cardH + gap) + cardH / 2 + 24 * k, my = up < 0 ? cy - 112 * k - 36 : cy + 108 * k;
        const rise = ease(p / .4), land = ease((p - .65) / .35), px = desk[0] + (ex - desk[0]) * ease((p - .28) / .72);
        const py = p < .5 ? desk[1] + (my - desk[1]) * rise : my + (ey - my) * land;
        front.push(() => person(px, py, k, shirt, skin, t * 11));
      }
    }
    const deciding = v && since > 1.05 && since < 3;
    me(cx, cy, k * 1.1, !v ? 0 : since < 1.05 ? -1 : v[2] === undefined ? -1 : 1, deciding && v[2] !== undefined ? ease((since - 1.05) / .3) : 0);
    front.forEach(f => f());
    if (v && since > .75 && since < 1.6) bubble(v[1], desk[0], desk[1] - 62 * k);
    if (deciding) bubble(v[2] === undefined ? "Not yet, let's keep in touch" : 'Come on in', cx + (small ? 6 : 10), cy - 112 * k, INK, '#fff');
  }

  function loop(now) { draw(now); frame = visible && !still.matches ? requestAnimationFrame(loop) : 0; }
  function kick() { cancelAnimationFrame(frame); frame = requestAnimationFrame(loop); }
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    draw(performance.now());
  }).observe(canvas);
  still.addEventListener('change', kick);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(canvas);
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
        { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' }).finished;
      await new Promise(r => setTimeout(r, 650));
      const h = sheet.offsetHeight, opt = { duration: 480, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' };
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
      ], { duration: 430, easing: 'ease-in-out', fill: 'forwards' }).finished;
      done();
      btn.animate([{ transform: 'none' }, { transform: 'translateY(6px)' }, { transform: 'none' }], { duration: 260 });
    };
    // Scrolling, clicking or typing skips straight to the button
    for (const e of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(e, done, { once: true, passive: true });
    run().catch(done);
  }
}

// How I operate: a role travels through the system, picks up a person and feeds the next plan
{
  const sys = document.getElementById('sys'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg', el = id => document.getElementById('s-' + id);
  const add = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return parent.appendChild(n); };
  const svg = add('svg', { 'aria-hidden': 'true' }, sys), wires = add('g', {}, svg);
  const tokens = add('g', {}, add('svg', { 'aria-hidden': 'true', class: 'top' }, sys)); // above the boxes
  const defs = add('defs', {}, svg);
  for (const [id, fill] of [['tip', '#111'], ['tip-lead', '#e06400']])
    add('path', { d: 'M0 0L10 5L0 10z', style: `fill:${fill};stroke:none;animation:none` }, add('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 26, markerHeight: 26, markerUnits: 'userSpaceOnUse', orient: 'auto' }, defs));
  const NAMES = ['dir', 'req', 'plan', 'in', 'out', 'match', 'start', 'rev', 'team'];
  let P = {}, F = {};

  function layout() {
    // Offsets, not rects, so a lifted card does not move its lines
    const at = {};
    for (const n of NAMES) {
      const e = el(n); let x = 0, y = 0;
      for (let q = e; q && q !== sys; q = q.offsetParent) { x += q.offsetLeft; y += q.offsetTop; }
      at[n] = { l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight, x: x + e.offsetWidth / 2, y: y + e.offsetHeight / 2 };
    }
    const { dir, req, plan, match, start, rev, team } = at, wide = plan.l > req.r;
    const down = (a, b, x = b.x) => `M${x} ${a.b}V${b.t}`;
    const side = (a, b) => { const m = (a.r + b.l) / 2; return `M${a.r} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.l} ${b.y}`; };
    const drop = (a, b) => { const m = (a.b + b.t) / 2; return `M${a.x} ${a.b}C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.t}`; };
    const go = wide ? side : drop;
    const d = {
      dir1: down(dir, req), a: go(req, plan), in1: go(plan, at.in), out1: go(plan, at.out),
      in2: go(at.in, match), out2: go(at.out, match), b: go(match, start), team1: `M${rev.x} ${team.t}V${rev.b}`,
      c: wide ? `M${start.x} ${start.b}V${rev.y - 16}Q${start.x} ${rev.y} ${start.x - 16} ${rev.y}H${rev.r}` : drop(start, rev),
      loop: wide ? `M${rev.l} ${rev.y}H${plan.x + 16}Q${plan.x} ${rev.y} ${plan.x} ${rev.y - 16}V${plan.b}`
        : `M${rev.r} ${rev.y}h8q16 0 16 -16V${plan.y + 16}q0 -16 -16 -16H${plan.r}`,
    };
    if (wide) Object.assign(d, { dir2: down(dir, plan), dir3: down(dir, match), team2: `M${req.x} ${team.t}V${req.b}` });
    wires.replaceChildren(); P = {}; F = {};
    for (const k in d) {
      const lead = /dir|team/.test(k);
      P[k] = add('path', { d: d[k], class: 'wire pipe' + (lead ? ' lead-line' : '') }, wires);
      F[k] = add('path', { d: d[k], class: 'wire fill', pathLength: 1, 'stroke-dashoffset': 1 }, wires);
      add('path', { d: d[k], class: 'wire dash', 'marker-end': `url(#tip${lead ? '-lead' : ''})` }, wires);
    }
  }

  // Tokens: a role card, a person from each queue, and a pulse
  const role = g => add('rect', { x: -11, y: -11, width: 22, height: 22, rx: 6, fill: '#ff8a1f', stroke: '#111', 'stroke-width': 3 }, g);
  const person = (g, shirt, dx = 0) => {
    add('rect', { x: dx - 9, y: -3, width: 18, height: 18, rx: 6, fill: shirt, stroke: '#111', 'stroke-width': 2.5 }, g);
    add('circle', { cx: dx, cy: -10, r: 7, fill: '#a96d46', stroke: '#111', 'stroke-width': 2 }, g);
  };
  const make = f => { const g = add('g', {}, tokens); f(g); return g; };
  const T = {
    role: make(role), role2: make(role), inside: make(g => person(g, '#fff')), market: make(g => person(g, '#111')),
    placedIn: make(g => { role(g); person(g, '#fff', 17); }), placedOut: make(g => { role(g); person(g, '#111', 17); }),
  };
  for (const k of ['p1', 'p2', 'p3']) T[k] = make(g => add('circle', { r: 8, fill: '#e06400', stroke: '#111', 'stroke-width': 2.5 }, g));

  // [start, end, token, path] and [start, end, box]. Seconds.
  const MOVES = [
    [.5, 1.3, 'p1', 'dir1'], [.5, 1.3, 'p2', 'dir2'], [.5, 1.3, 'p3', 'dir3'],
    [2.1, 2.8, 'role', 'a'], [3.7, 4.4, 'role', 'in1'], [3.7, 4.4, 'role2', 'out1'],
    [5.2, 5.9, 'inside', 'in2'], [5.2, 5.9, 'market', 'out2'], [7, 7.7, 'placed', 'b'],
    [8.5, 9.4, 'p1', 'c'], [8.5, 9.4, 'p2', 'team1'], [8.5, 9.4, 'p3', 'team2'], [10.3, 11.4, 'p1', 'loop'],
  ];
  const LIT = [[0, 1, 'dir'], [1.3, 2.4, 'req'], [2.8, 4, 'plan'], [4.4, 5.5, 'in'], [4.4, 5.5, 'out'], [5.9, 7.3, 'match'], [7.7, 8.8, 'start'], [8.1, 9.2, 'team'], [9.4, 10.6, 'rev'], [11.4, 12.4, 'plan']];
  const LOOP = 12.6;
  let from = 0, frame = 0;
  function tick(now) {
    const s = (now - from) / 1000, t = s % LOOP, inside = Math.floor(s / LOOP) % 2 === 0; // the route alternates
    for (const k in T) T[k].style.display = 'none';
    for (const [a, b, , path] of MOVES) if (F[path]) {
      const p = Math.min(1, Math.max(0, (t - a) / (b - a))); // the trail stays filled until the round ends
      F[path].setAttribute('stroke-dashoffset', 1.001 - p * p * (3 - 2 * p));
      F[path].style.opacity = Math.min(1, (LOOP - t) / .5);
    }
    for (const [a, b, name, path] of MOVES) {
      if (t < a || t > b || !P[path]) continue;
      const p = (t - a) / (b - a), e = p * p * (3 - 2 * p), at = P[path].getPointAtLength(P[path].getTotalLength() * e);
      const g = T[name === 'placed' ? (inside ? 'placedIn' : 'placedOut') : name];
      g.style.display = ''; g.setAttribute('transform', `translate(${at.x} ${at.y}) scale(${sys.clientWidth > 700 ? 2 : 1.5})`);
    }
    for (const n of NAMES) el(n).classList.toggle('on', LIT.some(([a, b, m]) => m === n && t >= a && t < b));
    frame = requestAnimationFrame(tick);
  }
  for (const k in T) T[k].style.display = 'none';
  new ResizeObserver(layout).observe(sys);
  document.fonts?.ready.then(layout);
  let paused = 0;
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting && !still.matches) { from = performance.now() - paused; frame = requestAnimationFrame(tick); }
    else if (from) paused = performance.now() - from;
  }).observe(sys);
}

// Outside-work pictures move only while they are on screen
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new IntersectionObserver(all => all.forEach(({ target: s, isIntersecting: on }) => {
    s.classList.toggle('idle', !on);
    if (on && !still.matches) s.unpauseAnimations(); else s.pauseAnimations();
  }));
  document.querySelectorAll('.out4 svg').forEach(s => seen.observe(s));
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

// Recommendations: each person walks in, opens an envelope, and their letter unfolds
{
  const post = document.getElementById('post'), stage = post.querySelector('.stage'), who = post.querySelector('.who'), ctl = post.querySelector('.ctl');
  const letters = [...post.querySelectorAll('.letter')], house = post.querySelector('.walkers');
  const btn = Object.fromEntries([...ctl.children].map(b => [b.dataset.a, b]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const shirts = ['#ff8a1f', '#3ddc97', '#b9a4f4', '#ffc23d', '#5cc8e8', '#f59ab5'];
  const leg = side => `<g class="th ${side}"><path d="M62 116V150"/><g class="sh"><path d="M62 150V186H74"/></g></g>`;
  const walkers = shirts.map(fill => {
    house.insertAdjacentHTML('beforeend', `<svg class="walker" viewBox="0 0 142.5 190"><g fill="none" stroke="#111" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${leg('b')}${leg('f')}<g class="bodyb"><path class="ar" d="M62 70L52 92L60 110"/><path d="M50 62Q62 54 74 62L76 118H48Z" fill="${fill}"/><circle cx="64" cy="34" r="17" fill="#fff"/><path d="M73 32V35" stroke-width="4"/><path class="slip" d="M94 78H128V98H94Z" fill="#fff" stroke-width="3"/><path d="M88 76H134V108H88Z" fill="#ffe3c4" stroke-width="4"/><path class="flap" d="M88 76L111 94L134 76Z" fill="#fff" stroke-width="4"/><path d="M66 72L78 96L92 98"/></g></g></svg>`);
    return house.lastElementChild;
  });
  letters.forEach((l, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = l.querySelector('b').textContent;
    b.onclick = () => { bring(); show(i); };
    who.append(b);
  });
  const tabs = [...who.children];
  let now = -1, first = 0, run = 0, left = 0, total = 1, reading = false, paused = false, seen = false, over = false, every = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const play = (el, frames, opt) => el.animate(frames, { fill: 'both', ...opt }).finished.catch(() => {});

  // Where the letter sits when it is still folded inside the envelope
  function folded(i) {
    const l = letters[i].getBoundingClientRect(), e = walkers[i].getBoundingClientRect(), k = e.width / 142.5;
    const s = 46 * k / l.width;
    return `translate(${e.left + 111 * k - l.left - l.width / 2}px,${e.top + 72 * k - l.top - l.height / 2}px) scale(${s})`;
  }
  async function walk(i, from, to, ms) {
    const w = walkers[i];
    w.classList.add('on', 'walking');
    await play(w, { transform: [`translateX(${from}px)`, `translateX(${to}px)`] }, { duration: ms });
    w.classList.remove('walking');
  }
  async function leave(i) {
    const w = walkers[i];
    await play(letters[i], [{ transform: 'none', clipPath: 'inset(-20px)' }, { transform: 'none', clipPath: 'inset(36% 0)', offset: .4 }, { transform: folded(i), clipPath: 'inset(36% 0)' }], { duration: 480, easing: 'ease-in' });
    letters[i].classList.remove('on'); w.classList.remove('open');
    walk(i, 0, stage.clientWidth, 1500).then(() => { if (now !== i) w.classList.remove('on'); });
  }
  async function show(i, polite) {
    const me = ++run, old = now;
    now = i; reading = false;
    tabs.forEach((t, k) => { t.toggleAttribute('aria-current', k === i); if (k === i) t.setAttribute('aria-current', 'true'); t.style.setProperty('--t', 0); });
    if (polite && old >= 0 && old !== i) { await leave(old); if (me !== run) return; }
    else [...letters, ...walkers].forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.classList.remove('on', 'open', 'walking'); });
    const w = walkers[i];
    w.getAnimations().forEach(a => a.cancel());
    await walk(i, -w.getBoundingClientRect().right + stage.getBoundingClientRect().left, 0, 1500);
    if (me !== run) return;
    w.classList.add('open');
    await wait(480);
    if (me !== run) return;
    letters[i].classList.add('on');
    await play(letters[i], [{ transform: folded(i), clipPath: 'inset(36% 0)' }, { transform: 'none', clipPath: 'inset(36% 0)', offset: .55 }, { transform: 'none', clipPath: 'inset(-20px)' }], { duration: 950, easing: 'ease-out' });
    if (me !== run) return;
    letters[i].getAnimations().forEach(a => a.cancel());
    total = left = 2500 + letters[i].textContent.split(/\s+/).length * 270;
    reading = true;
  }
  // On phones the letter sits below the buttons, so bring both into view
  function bring() { if (innerWidth <= 760) ctl.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  const step = d => show((now + d + letters.length) % letters.length, true);
  btn.next.onclick = () => { bring(); step(1); };
  btn.prev.onclick = () => { bring(); step(-1); };
  btn.pause.onclick = () => { paused = !paused; btn.pause.textContent = paused ? 'Play' : 'Pause'; };
  btn.all.onclick = () => { set(!every); bring(); if (!every) show(Math.max(first, now)); };
  function set(on) {
    every = on; run++; reading = false;
    post.classList.toggle('every', on); post.classList.toggle('live', !on);
    btn.all.textContent = on ? 'One letter at a time' : 'Show all letters';
    [...letters, ...walkers].forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.classList.remove('on', 'open', 'walking'); });
    if (!on) { first = Math.max(0, now); now = -1; }
  }
  // Time to read, held while the pointer is on the letter, the tab is hidden or the section is off screen
  setInterval(() => {
    if (!reading || every) return;
    if (!paused && !over && seen && !document.hidden) left -= 200;
    tabs[now].style.setProperty('--t', 1 - Math.max(0, left) / total);
    if (left <= 0) { reading = false; step(1); }
  }, 200);
  const box = post.querySelector('.letters');
  box.onpointerenter = e => { over = e.pointerType === 'mouse'; };
  box.onpointerleave = () => { over = false; };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && now < 0 && !every) show(first); }, { threshold: .3 }).observe(stage);
  const mode = () => { who.hidden = ctl.hidden = still.matches; set(still.matches); };
  still.addEventListener('change', mode);
  mode();
}
