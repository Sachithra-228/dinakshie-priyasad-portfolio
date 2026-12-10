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

  /* ---------- photo ribbon ---------- */
  const ribbon = $('#ribbon');
  const rows = [
    ['kitchen-smile', 'premiere', 'orange', 'lakeside', 'saree', 'mv-yahamin', 'lilac', 'laugh'],
    ['mv-ra-ahase', 'white-dress', 'evening', '2016', 'fairy-lights', 'profile', 'sarees', 'mv-aya'],
  ].map(names => {
    const row = document.createElement('div');
    row.innerHTML = names.map(n => `<img src="assets/img/${n}.jpg" alt="" loading="lazy">`).join('');
    ribbon.append(row);
    return row;
  });
  function moveRibbon() {
    if (reduce) return;
    const r = ribbon.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
    rows.forEach((row, i) => {
      const room = Math.max(row.scrollWidth - innerWidth, 0);
      row.style.transform = `translateX(${-(i ? 1 - p : p) * room}px)`;
    });
  }
  addEventListener('scroll', moveRibbon, { passive: true });
  addEventListener('load', moveRibbon);
  moveRibbon();

  /* ---------- her world: panels ---------- */
  const panels = $$('.panel');
  function openPanel(panel) {
    panels.forEach(p => { p.classList.toggle('on', p === panel); p.setAttribute('aria-expanded', p === panel); });
  }
  panels.forEach(p => {
    p.addEventListener('click', () => openPanel(p));
    p.addEventListener('focus', () => openPanel(p));
    p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') openPanel(p); });
  });

  /* ---------- cinema: 3D poster carousel ---------- */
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
  const hues = [38, 205, 340, 265, 170, 15, 290, 225, 35, 320, 350, 195, 250, 25, 5, 145];
  const flow = $('#flow'), reel = $('#reel');
  // Each poster gets its own small constellation, the same on every visit.
  function posterArt(seed) {
    let n = seed * 7919 + 13;
    const rnd = () => (n = (n * 48271) % 2147483647) / 2147483647;
    const pts = Array.from({ length: 6 }, (_, i) => [35 + i * 40 + rnd() * 22, 105 + rnd() * 150]);
    const mx = 80 + rnd() * 110, my = 135 + rnd() * 60, mr = 26 + rnd() * 30;
    return `<svg viewBox="0 0 270 405" aria-hidden="true">
      <circle class="orbit-c" cx="${mx}" cy="${my}" r="${mr + 26}"/><circle class="orbit-c" cx="${mx}" cy="${my}" r="${mr + 58}"/>
      <circle class="moon-c" cx="${mx}" cy="${my}" r="${mr}"/>
      <polyline class="lines" points="${pts.map(p => p.join(',')).join(' ')}"/>
      ${pts.map(p => `<circle class="dot" cx="${p[0]}" cy="${p[1]}" r="${2 + rnd() * 3}"/>`).join('')}
    </svg>`;
  }
  const posters = films.map(([year, title], i) => {
    const el = document.createElement('div');
    el.className = 'poster';
    el.style.setProperty('--h', hues[i]);
    el.innerHTML = `${posterArt(i + 1)}<span class="inner"><small>Dinakshie Priyasad</small><span><strong>${title}</strong><em>${year}</em></span></span>`;
    flow.append(el);
    return el;
  });
  const ticks = films.map(([year, title], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `${title}, ${year}`);
    b.addEventListener('click', () => { stopTravel(); showFilm(i); });
    reel.append(b);
    return b;
  });
  let film = 0, travelling = null;
  function showFilm(i) {
    film = (i + films.length) % films.length;
    const gap = Math.min(190, innerWidth * 0.3);
    posters.forEach((el, n) => {
      const off = n - film, far = Math.abs(off), side = Math.sign(off);
      el.style.transform = `translateX(${off ? side * (gap * 0.55 + far * gap * 0.55) : 0}px) translateZ(${off ? -170 - far * 55 : 60}px) rotateY(${-side * 42}deg)`;
      el.style.zIndex = 50 - far;
      el.style.opacity = far > 4 ? 0 : 1;
      el.style.pointerEvents = far > 4 ? 'none' : 'auto';
      el.classList.toggle('on', n === film);
    });
    ticks.forEach((t, n) => t.classList.toggle('on', n === film));
    const [year, title, role] = films[film];
    $('#bigYear').textContent = year;
    $('#fTitle').textContent = title;
    $('#fRole').textContent = role;
  }
  const travelBtn = $('#travel');
  function stopTravel() {
    clearInterval(travelling);
    travelling = null;
    travelBtn.textContent = '▶ Play the reel';
    travelBtn.setAttribute('aria-pressed', 'false');
  }
  travelBtn.addEventListener('click', () => {
    if (travelling) return stopTravel();
    showFilm(film + 1);
    travelling = setInterval(() => showFilm(film + 1), 1600);
    travelBtn.textContent = '❚❚ Pause';
    travelBtn.setAttribute('aria-pressed', 'true');
  });
  $('#fPrev').addEventListener('click', () => { stopTravel(); showFilm(film - 1); });
  $('#fNext').addEventListener('click', () => { stopTravel(); showFilm(film + 1); });
  flow.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    stopTravel();
    showFilm(film + (e.key === 'ArrowRight' ? 1 : -1));
  });
  // Drag to move; a press without movement picks the poster.
  let grab = null;
  flow.addEventListener('pointerdown', e => {
    grab = { x: e.clientX, from: film, moved: false, poster: posters.indexOf(e.target.closest('.poster')) };
    flow.setPointerCapture(e.pointerId);
    stopTravel();
  });
  flow.addEventListener('pointermove', e => {
    if (!grab) return;
    const dx = e.clientX - grab.x;
    if (Math.abs(dx) > 8) grab.moved = true;
    const next = clamp(grab.from - Math.round(dx / 75), 0, films.length - 1);
    if (next !== film) showFilm(next);
  });
  flow.addEventListener('pointerup', () => {
    if (grab && !grab.moved && grab.poster >= 0) showFilm(grab.poster);
    grab = null;
  });
  flow.addEventListener('pointercancel', () => (grab = null));
  addEventListener('resize', () => showFilm(film));
  showFilm(2);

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

  /* ---------- gallery + viewer ---------- */
  // [file, caption, group, width, height]
  const photos = [
    ['2016', 'In red, 2016', 'portrait', 800, 1200],
    ['lakeside', 'By the water, with Saranga', 'moment', 1280, 720],
    ['kitchen-smile', 'Something sweet', 'portrait', 399, 720],
    ['mv-ra-ahase', 'Ra Ahase', 'screen', 1280, 645],
    ['orange', 'On the staircase', 'portrait', 360, 640],
    ['fairy-lights', 'Under the fairy lights', 'moment', 1125, 1500],
    ['premiere', 'An evening in yellow', 'moment', 1280, 720],
    ['saree', 'Golden hour', 'portrait', 360, 640],
    ['mv-yahamin', 'Yahamin Duka Kiyaganna', 'screen', 1280, 720],
    ['diploma', 'Diploma day', 'moment', 1100, 1467],
    ['lilac', 'Lilac morning', 'portrait', 399, 720],
    ['laugh', 'All smiles', 'portrait', 724, 720],
    ['red-carpet', 'On the red carpet', 'moment', 360, 640],
    ['mv-aya', 'Aya Enathura', 'screen', 1174, 720],
    ['night-out', 'Everyone in the frame', 'moment', 1125, 1500],
    ['white-dress', 'In the kitchen', 'portrait', 399, 720],
    ['on-stage', 'At the microphone', 'moment', 399, 352],
    ['evening', 'Evening out', 'moment', 1280, 720],
    ['journey', 'Between flights', 'portrait', 1100, 1331],
    ['profile', 'Caught mid-laugh', 'portrait', 1280, 720],
    ['mv-unuhuma', 'Unuhuma', 'screen', 450, 272],
    ['sarees', 'Saree twins', 'moment', 360, 640],
    ['lights', 'December lights', 'moment', 360, 640],
  ];
  const gallery = $('#gallery');
  const shotIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    shotIO.unobserve(e.target);
  }), { rootMargin: '0px 0px -40px 0px' });
  const shots = photos.map(([file, caption, group, w, h], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shot';
    b.dataset.group = group;
    b.innerHTML = `<img src="assets/img/${file}.jpg" alt="${caption}" width="${w}" height="${h}" loading="lazy"><span>${caption}</span>`;
    b.addEventListener('click', () => openPhoto(i));
    gallery.append(b);
    shotIO.observe(b);
    return b;
  });
  $$('#chips button').forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.f;
    $$('#chips button').forEach(c => c.setAttribute('aria-pressed', c === chip));
    shots.forEach(s => { s.hidden = f !== 'all' && s.dataset.group !== f; });
  }));

  const box = $('#box'), boxBody = $('#boxBody');
  let current = 0;
  function openPhoto(i) {
    current = i;
    const [file, caption, , w, h] = photos[i];
    box.classList.remove('video');
    boxBody.innerHTML = `<figure><img ${h > w ? 'class="tall" ' : ''}src="assets/img/${file}.jpg" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
    if (!box.open) box.showModal();
  }
  function step(dir) {
    const visible = shots.map((s, i) => (s.hidden ? -1 : i)).filter(i => i >= 0);
    const at = visible.indexOf(current);
    openPhoto(visible[(at + dir + visible.length) % visible.length]);
  }
  $('#boxPrev').addEventListener('click', () => step(-1));
  $('#boxNext').addEventListener('click', () => step(1));
  $('#boxX').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => (boxBody.innerHTML = ''));
  box.addEventListener('keydown', e => {
    if (box.classList.contains('video')) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  $$('[data-video]').forEach(m => m.addEventListener('click', () => {
    const id = m.dataset.video, title = m.dataset.title;
    box.classList.add('video');
    boxBody.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><p>${title} · <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>`;
    box.showModal();
  }));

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
