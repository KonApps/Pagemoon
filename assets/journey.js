// The journey of the chosen book: bands of pixel art that pass at different speeds behind a vehicle.
(() => {
  const root = new URL('journey/', document.currentScript.src);
  const canvas = document.querySelector('.scene canvas');
  const button = document.querySelector('.pause');
  const place = document.getElementById('place');
  const inputs = [...document.querySelectorAll('[name=book]')];
  const c = canvas.getContext('2d');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 600, H = 350, LOOP = 1770, SPEED = 60;
  let scenes, world, ready, request = 0, frame = 0;
  let t = 0, last = 0, seen = true, paused = calm.matches;
  const cache = new Map();
  const old = document.createElement('canvas');
  old.width = W;
  old.height = H;

  const image = (name) => {
    if (!cache.has(name)) {
      const picture = new Image();
      picture.src = new URL(name + '.webp', root);
      cache.set(name, picture.decode().then(() => picture));
    }
    return cache.get(name);
  };

  async function show(name) {
    const mine = ++request;
    const night = dark.matches ? 'night' : 'day';
    scenes ??= fetch(new URL('scenes.json', root)).then((r) => r.json());
    const { seats, [night]: art } = (await scenes)[name];
    const load = async (part) => ({ ...part, image: await image(part.src) });
    const [strips, sprites, riders] = await Promise.all([
      Promise.all(art.strips.map(load)),
      Promise.all(Object.entries(art.sprites).map(async ([key, s]) => [key, await load(s)])),
      image('riders-' + name),
    ]);
    if (mine !== request) return;
    ready = { strips, sprites: Object.fromEntries(sprites), riders, seats, night: night === 'night' };
    world = name;
    draw();
    run();
  }

  function band({ image, y, w, h, f, v, repeat, pulse }, road) {
    const shift = v * t - f * road;
    if (pulse) c.globalAlpha = 0.72 + 0.28 * Math.sin(t * 2.4);
    if (repeat) {
      const sink = f > 1 ? Math.round((t * 4) % 360) : 0;
      let x = shift % w;
      if (x > 0) x -= w;
      for (; x < W; x += w) {
        c.drawImage(image, Math.round(x), y + sink, w, h);
        if (sink) c.drawImage(image, Math.round(x), y + sink - 360, w, h);
      }
    } else c.drawImage(image, Math.round(shift), y, w, h);
    c.globalAlpha = 1;
  }

  function sprite(s, n, dy) {
    if (!s) return;
    const columns = s.columns ?? 1;
    const i = Math.floor(n) % (s.frames ?? 1);
    c.drawImage(s.image, (i % columns) * s.w, Math.floor(i / columns) * s.h, s.w, s.h, s.x, Math.round(s.y + dy), s.w, s.h);
  }

  function landscape(road) {
    for (const strip of ready.strips) if (!strip.over) band(strip, road);
  }

  function draw() {
    if (!ready) return;
    const { strips, sprites, riders, seats, night } = ready;
    const distance = t * SPEED;
    const road = distance % LOOP;
    const ship = world === 'sea' || world === 'space';
    const zoom = ship ? 1.08 : 1.22;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, W, H);
    c.setTransform(zoom, 0, 0, zoom, ship ? -24 : -60, ship ? -12 : -54);
    // The drawn road starts again after three stretches; the old view fades into the new one.
    const seam = distance > LOOP && road < 26;
    if (seam) {
      landscape(road + LOOP);
      const copy = old.getContext('2d');
      copy.clearRect(0, 0, W, H);
      copy.drawImage(canvas, 0, 0);
    }
    landscape(road);
    if (seam) {
      c.save();
      c.resetTransform();
      c.globalAlpha = 1 - road / 26;
      c.drawImage(old, 0, 0);
      c.restore();
    }
    if (night) {
      c.fillStyle = '#13194277';
      c.fillRect(0, 0, W, H);
    }
    const bob = ship ? Math.sin(t * 2) * (world === 'sea' ? 3 : 4) : Math.sin(distance / 4);
    const go = sprites['go-front'] ? 'go' : 'idle';
    const n = world === 'sea' ? ((t / Math.PI) % 1) * 24 : world === 'space' ? ((t * 14) / (2 * Math.PI)) * 6 : distance / 6;
    sprite(sprites[go + '-back'], n, bob);
    seats.forEach(([x, y], i) => {
      const blink = (t + i) % 4 < 0.16 ? 64 : 0;
      c.drawImage(riders, blink, i * 72, 64, 72, Math.round(x - 26.6), Math.round(y + bob - 58), 53, 60);
    });
    sprite(sprites[go + '-front'], n, bob);
    for (const strip of strips) if (strip.over) band(strip, road);
  }

  function tick(now) {
    frame = 0;
    t += Math.min(0.064, (now - last) / 1000);
    last = now;
    draw();
    run();
  }
  function run() {
    if (frame || paused || !seen || !ready || document.hidden) return;
    frame = requestAnimationFrame((now) => {
      if (now - last > 100) last = now;
      tick(now);
    });
  }

  function choose() {
    const book = inputs.find((input) => input.checked);
    const title = book.closest('.book').querySelector('b').textContent;
    place.textContent = `${title} crosses ${book.dataset.place}.`;
    show(book.dataset.world).catch(() => undefined);
  }

  for (const input of inputs) {
    input.addEventListener('change', () => {
      choose();
      input.closest('.book').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    });
  }
  const name = () => (button.textContent = paused ? 'Play' : 'Pause');
  button.hidden = false;
  name();
  button.addEventListener('click', () => {
    paused = !paused;
    name();
    run();
  });
  dark.addEventListener('change', choose);
  document.addEventListener('visibilitychange', run);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    run();
  }).observe(canvas);
  choose();
})();
