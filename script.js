// Dinakshie Priyasad, "A Star Chart".
// Films, dramas and photos are plain arrays below; edit them to update the site.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

  /* ---------- loader ---------- */
  const loader = $('#loader');
  let done = false;
  function finishLoader() {
    if (done) return;
    done = true;
    loader.classList.add('off');
    document.body.classList.add('ready');
    setTimeout(() => loader.classList.add('gone'), reduce ? 0 : 1100);
  }
  $('#skip').addEventListener('click', finishLoader);
  if (reduce) finishLoader();
  else {
    const line = $('#dLine'), stars = $$('#dStars circle'), pct = $('#pct');
    let loaded = document.readyState === 'complete';
    addEventListener('load', () => (loaded = true));
    const t0 = performance.now();
    (function step(now) {
      if (done) return;
      let p = clamp((now - t0) / 2400);
      if (!loaded && now - t0 < 5000) p = Math.min(p, 0.9);
      line.style.strokeDashoffset = 100 - p * 100;
      stars.forEach((s, i) => s.classList.toggle('lit', p >= i / stars.length));
      pct.textContent = Math.round(p * 100);
      if (p > 0.55) loader.classList.add('named');
      if (p < 1) return requestAnimationFrame(step);
      setTimeout(finishLoader, 800);
    })(t0);
    setTimeout(finishLoader, 7000); // background tabs pause animation frames
  }

  /* ---------- sky: twinkling stars, cursor constellation, shooting stars ---------- */
  const sky = $('#sky'), ctx = sky.getContext('2d');
  let W, H, stars = [], shooting = [], mouse = null;
  function sizeSky() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    sky.width = W * d; sky.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(220, (W * H) / 6500));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.4 + 0.3, depth: Math.random() * 0.25 + 0.04,
      phase: Math.random() * 6.28,
    }));
    if (reduce) drawSky(0);
  }
  function drawSky(t) {
    ctx.clearRect(0, 0, W, H);
    const near = [];
    for (const s of stars) {
      const y = (((s.y - scrollY * s.depth) % H) + H) % H;
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t / 900 + s.phase));
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.29); ctx.fill();
      if (mouse && Math.hypot(s.x - mouse.x, y - mouse.y) < 140) near.push([s.x, y]);
    }
    if (mouse) {
      ctx.strokeStyle = '#e9c77b';
      near.forEach(([x, y], i) => {
        ctx.globalAlpha = 0.55 * (1 - Math.hypot(x - mouse.x, y - mouse.y) / 140);
        ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(x, y);
        if (near[i + 1]) ctx.lineTo(...near[i + 1]);
        ctx.stroke();
      });
    }
    shooting = shooting.filter(s => s.life > 0);
    for (const s of shooting) {
      if (s.delay > 0) { s.delay--; continue; }
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
      g.addColorStop(0, '#fff3d6'); g.addColorStop(1, 'transparent');
      ctx.globalAlpha = clamp(s.life / 30);
      ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12); ctx.stroke();
      ctx.lineWidth = 1;
      s.x += s.vx; s.y += s.vy; s.life--;
    }
    ctx.globalAlpha = 1;
  }
  sizeSky();
  addEventListener('resize', sizeSky);
  if (!reduce) (function loop(t) { drawSky(t); requestAnimationFrame(loop); })(0);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; });
  document.addEventListener('pointerleave', () => (mouse = null));

  const wishes = ['Wish sent.', 'That one was a bright one.', 'The sky heard you.', 'Keep it a secret.'];
  let wishCount = 0;
  function makeWish() {
    for (let i = 0; i < 9; i++) {
      const v = 9 + Math.random() * 7;
      shooting.push({ x: Math.random() * W * 0.9, y: Math.random() * H * 0.45, vx: v, vy: v * 0.5, life: 55, delay: i * 5 });
    }
    $('#wishMsg').textContent = wishes[wishCount++ % wishes.length];
  }
  $('#wishBtn').addEventListener('click', makeWish);
  $('#heroWish').addEventListener('click', makeWish);

  /* ---------- hero tilt ---------- */
  const astro = $('#astro');
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $('#home').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      astro.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 9}deg)`;
    });
  }

  /* ---------- reveal + counters ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0.1 });
  $$('.reveal').forEach(el => io.observe(el));
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    if (reduce) return;
    const el = e.target, end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const t0 = performance.now();
    (function tick(t) {
      const p = clamp((t - t0) / 1400);
      el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- orbit ---------- */
  const worlds = [
    ['Acting', 'She debuted at two in Apaye Thathpara 84,000, a film directed by her father. Her first major role came in 2009 with the television drama Wassana Sihinaya.'],
    ['Presenting', 'Alongside her acting, Dinakshie works as a television presenter.'],
    ['Studies', 'From Holy Family Convent to the maths stream at Royal Institute, on to a Higher Diploma in Industrial Studies from The Open University of Sri Lanka.'],
    ['Family', 'The eldest of three sisters, all actresses, born to a film director and a producer. She is married to actor Saranga Disasekara.'],
  ];
  const planets = $$('.planet'), card = $('#planetCard');
  function showWorld(i) {
    planets.forEach((p, n) => { p.classList.toggle('on', n === i); p.setAttribute('aria-pressed', n === i); });
    $('#pTitle').textContent = worlds[i][0];
    $('#pText').textContent = worlds[i][1];
    card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  }
  planets.forEach((p, i) => p.addEventListener('click', () => showWorld(i)));
  showWorld(0);
  // Slow orbit that pauses while the pointer or keyboard focus is on it.
  const system = $('#system');
  let orbit = -20, paused = false;
  const placePlanets = () => planets.forEach((p, i) => p.style.setProperty('--a', orbit + i * 90 + 'deg'));
  ['pointerenter', 'focusin'].forEach(t => system.addEventListener(t, () => (paused = true)));
  ['pointerleave', 'focusout'].forEach(t => system.addEventListener(t, () => (paused = false)));
  planets.forEach(p => (p.style.transition = 'box-shadow .3s, background .3s'));
  placePlanets();
  if (!reduce) setInterval(() => { if (!paused && !document.hidden) { orbit += 0.35; placePlanets(); } }, 40);

  /* ---------- film constellation ---------- */
  const films = [
    [1992, 'Apaye Thathpara 84,000', "as Malini's baby daughter"],
    [2013, 'Double Trouble', 'as Theja'],
    [2015, 'Me Wage Adarayak', 'as Serina'],
    [2016, 'Ran Dedunnak', "as Roshan's sister"],
    [2016, 'Zoom', 'as Naduli Stella Cooray'],
    [2020, 'Suparna', 'as Sumali'],
    [2023, 'Yaaluwoda? Yaaluida?', 'as Ramani'],
    [2024, 'Visal Adare', 'as Saara'],
    [2024, 'Mandara', 'as Kavi'],
    [2024, 'Wishma', 'as Natasha'],
    [2025, 'Rosa Adare', 'as Sachini'],
    [2025, 'Clarence: Rhythm of the Guitar', 'as Indrani Perera'],
    [2026, 'Mr. Missis', 'as Anjali Sooriyabandara'],
    [2026, 'Seeni', 'as Nimmi'],
    [2026, 'Dharmaduddhaya 2', ''],
    ['Soon', 'Cricket Sadu', 'not yet released'],
  ];
  const heights = [330, 150, 290, 110, 250, 370, 180, 80, 270, 390, 220, 90, 320, 160, 370, 100];
  const pts = films.map((_, i) => [50 + i * (1100 / (films.length - 1)), heights[i]]);
  const map = $('#starmap'), NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, parent = map) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.append(el);
    return el;
  };
  const d = 'M' + pts.map(p => p.join(' ')).join(' L');
  make('path', { class: 'base', d });
  const trail = make('path', { class: 'done', d });
  const total = trail.getTotalLength();
  trail.style.strokeDasharray = total;
  const lengths = pts.reduce((acc, p, i) => {
    acc.push(i ? acc[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0);
    return acc;
  }, []);
  const starEls = films.map((f, i) => {
    const [x, y] = pts[i];
    const g = make('g', { class: 'star', tabindex: 0, role: 'button', 'aria-label': `${f[1]}, ${f[0]}` });
    make('circle', { class: 'hit', cx: x, cy: y, r: 30 }, g);
    make('circle', { class: 'pulse', cx: x, cy: y, r: 8 }, g);
    make('path', { d: `M${x} ${y - 11}Q${x + 2} ${y - 2} ${x + 11} ${y}Q${x + 2} ${y + 2} ${x} ${y + 11}Q${x - 2} ${y + 2} ${x - 11} ${y}Q${x - 2} ${y - 2} ${x} ${y - 11}Z` }, g);
    make('text', { x, y: y + 40 }, g).textContent = f[0];
    g.addEventListener('click', () => { stopTravel(); showFilm(i); });
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stopTravel(); showFilm(i); }
    });
    return g;
  });
  let film = 0, travelling = null;
  const scroller = $('#chartScroll');
  function showFilm(i) {
    film = (i + films.length) % films.length;
    starEls.forEach((s, n) => { s.classList.toggle('on', n === film); s.classList.toggle('seen', n < film); });
    trail.style.strokeDashoffset = total - lengths[film];
    const [year, title, role] = films[film];
    $('#fYear').textContent = year;
    $('#fTitle').textContent = title;
    $('#fRole').textContent = role;
    // keep the chosen star in view on narrow screens without moving the page
    const x = (pts[film][0] / 1200) * map.getBoundingClientRect().width;
    scroller.scrollTo({ left: x - scroller.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  const travelBtn = $('#travel');
  function stopTravel() {
    clearInterval(travelling);
    travelling = null;
    travelBtn.textContent = '▶ Travel the chart';
    travelBtn.setAttribute('aria-pressed', 'false');
  }
  travelBtn.addEventListener('click', () => {
    if (travelling) return stopTravel();
    showFilm(film + 1);
    travelling = setInterval(() => showFilm(film + 1), 1700);
    travelBtn.textContent = '❚❚ Pause';
    travelBtn.setAttribute('aria-pressed', 'true');
  });
  $('#fPrev').addEventListener('click', () => { stopTravel(); showFilm(film - 1); });
  $('#fNext').addEventListener('click', () => { stopTravel(); showFilm(film + 1); });
  showFilm(0);

  /* ---------- television globe ---------- */
  const note = 'One of her television dramas.';
  const dramas = [
    ['Sandagiri Pawwa', 'The lead, a teacher who rises out of extreme poverty. She has called it her most challenging role.'],
    ['Wassana Sihinaya', 'Her first major acting role, in 2009, from the novel by Upul Shantha Sannasgala.'],
    ['Hithata Wahal Weemi', 'She plays Nimmi in this adaptation of a popular picture story, directed by Mohan Niyaz.'],
    ['Take Care', 'As Menaka, 2024.'],
    ['Pirimi Lamai', 'As Nora, 2024.'],
    ['Wes', 'As Sanjana, 2018.'],
    ...['Ammawarune', 'Baddata Saha Kuliyata', 'Chanchala Rekha', 'Gemunu Maharaja', 'Husma Wetena Mal', 'Konkala Doni', 'Mini Gan Dela', 'Nirasha', 'Oba Enna Awith Yanna', 'Paradeese', 'Patti Gedara', 'Piyavi', 'Roda Thune Manamali', 'Yaya 4'].map(t => [t, note]),
  ];
  const globe = $('#globe');
  let rotY = 0, rotX = -0.15, vel = 0.0035, held = false, start = null, moved = 0, chosen = 0;
  const tags = dramas.map(([title], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = title;
    globe.append(b);
    // spread evenly over a sphere (golden angle)
    const y = 1 - ((i + 0.5) / dramas.length) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    b.point = [Math.cos(a) * r, y, Math.sin(a) * r];
    b.addEventListener('click', () => { if (moved < 8) pickDrama(i); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) pickDrama(i); });
    return b;
  });
  function pickDrama(i) {
    chosen = i;
    held = true;
    tags.forEach((t, n) => { t.classList.toggle('on', n === i); t.setAttribute('aria-pressed', n === i); });
    $('#dTitle').textContent = dramas[i][0];
    $('#dText').textContent = dramas[i][1];
    placeTags();
  }
  function placeTags() {
    const small = globe.clientWidth < 500;
    const rx = globe.clientWidth * (small ? 0.29 : 0.36), ry = globe.clientHeight * (small ? 0.45 : 0.42);
    tags.forEach((t, i) => {
      const [x, y, z] = t.point;
      const x1 = x * Math.cos(rotY) + z * Math.sin(rotY), z1 = z * Math.cos(rotY) - x * Math.sin(rotY);
      const y1 = y * Math.cos(rotX) - z1 * Math.sin(rotX), z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
      const depth = (z2 + 1) / 2;
      t.style.transform = `translate(-50%, -50%) translate(${x1 * rx}px, ${y1 * ry}px) scale(${small ? 0.55 + depth * 0.42 : 0.62 + depth * 0.5})`;
      t.style.opacity = i === chosen ? 1 : 0.18 + depth * 0.82;
      t.style.zIndex = i === chosen ? 200 : Math.round(depth * 100);
    });
  }
  globe.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; moved = 0; held = false; });
  addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.007;
    rotX = clamp(rotX - dy * 0.004, -0.8, 0.8);
    vel = clamp(dx * 0.0015, -0.04, 0.04);
    start = [e.clientX, e.clientY];
    placeTags();
  });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => (start = null)));
  pickDrama(0);
  held = false;
  let globeVisible = false;
  new IntersectionObserver(([e]) => (globeVisible = e.isIntersecting)).observe(globe);
  addEventListener('resize', placeTags);
  document.fonts?.ready.then(placeTags);
  if (!reduce) (function spin() {
    if (globeVisible && !start && !held) {
      vel += ((vel < 0 ? -0.0035 : 0.0035) - vel) * 0.03;
      rotY += vel;
      placeTags();
    }
    requestAnimationFrame(spin);
  })();

  /* ---------- photo deck ---------- */
  const photos = [
    ['orange', 'On the staircase', 'Dinakshie in a black shirt and orange skirt on a staircase'],
    ['saree', 'Golden hour', 'Dinakshie in profile, wearing a pastel saree in sunlight'],
    ['2016', 'In red, 2016', 'Dinakshie in a red saree'],
    ['diploma', 'Diploma day', 'Dinakshie holding her diploma'],
    ['journey', 'Between flights', 'Dinakshie sitting in an airport lounge'],
    ['lights', 'December lights', 'A Christmas tree glowing behind holly-print fabric'],
  ];
  const deck = $('#deck');
  const cards = photos.map(([file, , alt]) => {
    const el = document.createElement('figure');
    el.className = 'card';
    el.innerHTML = `<img src="assets/img/${file}.jpg" alt="${alt}" loading="lazy" draggable="false">`;
    deck.append(el);
    return el;
  });
  let top = 0, busy = false;
  function layoutDeck() {
    cards.forEach((c, i) => {
      const n = (i - top + cards.length) % cards.length;
      c.style.setProperty('--n', Math.min(n, 3));
      c.style.zIndex = cards.length - n;
      c.style.opacity = n > 3 ? 0 : 1;
      c.style.transform = '';
      c.setAttribute('aria-hidden', n !== 0);
    });
    $('#cCap').textContent = photos[top][1];
  }
  function flick(dir) {
    if (busy) return;
    busy = true;
    const c = cards[top];
    c.style.transform = `translate(${dir * 130}%, -20px) rotate(${dir * 22}deg)`;
    c.style.opacity = 0;
    setTimeout(() => { top = (top + 1) % cards.length; layoutDeck(); busy = false; }, reduce ? 0 : 280);
  }
  function back() {
    if (busy) return;
    top = (top - 1 + cards.length) % cards.length;
    layoutDeck();
  }
  let drag = null;
  deck.addEventListener('pointerdown', e => {
    if (busy) return;
    drag = { x: e.clientX, dx: 0, el: cards[top] };
    drag.el.classList.add('drag');
    deck.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x;
    drag.el.style.transform = `translateX(${drag.dx}px) rotate(${drag.dx * 0.06}deg)`;
  });
  ['pointerup', 'pointercancel'].forEach(t => deck.addEventListener(t, () => {
    if (!drag) return;
    const { dx, el } = drag;
    drag = null;
    el.classList.remove('drag');
    if (Math.abs(dx) > 80) flick(Math.sign(dx));
    else el.style.transform = '';
  }));
  $('#cNext').addEventListener('click', () => flick(1));
  $('#cPrev').addEventListener('click', back);
  layoutDeck();

  /* ---------- scroll: compass, journey line, active nav ---------- */
  const needle = $('#compass i'), points = $('#points'), items = $$('li', points);
  const links = $$('#nav a'), targets = links.map(a => $(a.getAttribute('href')));
  function onScroll() {
    needle.style.rotate = (scrollY / (document.documentElement.scrollHeight - innerHeight || 1)) * 720 + 'deg';
    const r = points.getBoundingClientRect(), mark = innerHeight * 0.65;
    points.style.setProperty('--fill', clamp((mark - r.top) / r.height) * 100 + '%');
    items.forEach(li => li.classList.toggle('passed', li.getBoundingClientRect().top < mark));
    let on = -1;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * 0.4) on = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === on));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- menu ---------- */
  const nav = $('#nav'), menu = $('#menu');
  function openMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  }
  menu.addEventListener('click', () => openMenu(!nav.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => openMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
})();
