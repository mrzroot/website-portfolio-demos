// Hero motion for the portfolio: a ghost shell types portfolio commands (whoami, projects, stack, ls); the pointer sets the typing pace, a click presses Enter.
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  hero.style.position = 'relative';
  hero.style.isolation = 'isolate';
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, t = 0;
  const color = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // --- subject-specific state and drawing ---
  const script = [
    ['whoami', 'python developer · automation builder'],
    ['projects', 'awesome-persian  video-downloader  printbridge  agentforge'],
    ['stack', 'python  flask  django  vue  sqlite'],
    ['cat developer.py', 'class Developer:'],
    ['ls', 'about/  projects/  stack/  contact/  developer.py'],
  ];
  const log = []; // finished lines: { s, out, flash }
  let cmd = 0, typed = 0, pause = 0;

  function enter() {
    const [c, out] = script[cmd];
    log.push({ s: '$ ' + c, out: false, flash: 0 }, { s: out, out: true, flash: 40 });
    while (log.length > 14) log.shift();
    cmd = (cmd + 1) % script.length; typed = 0; pause = 50;
  }

  function draw() {
    const fg = color('--text', '#e7ecf3'), prompt = color('--cyan', '#22d3ee'), ok = color('--green', '#4ade80'), dim = color('--dim', '#657189');
    const rtl = document.documentElement.dir === 'rtl';
    ctx.clearRect(0, 0, w, h);
    // pointer toward the inline end types faster; idle it types at a calm pace
    const pace = pointer.inside ? 0.08 + (rtl ? 1 - pointer.x : pointer.x) * 0.5 : 0.18;
    if (pause > 0) pause--;
    else if ((typed += pace) >= script[cmd][0].length + 6) enter();
    const fs = w < 600 ? 11 : 13, lh = fs * 1.7;
    ctx.font = `${fs}px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
    ctx.textBaseline = 'alphabetic';
    // shell runs bottom-up on the inline-end side, so history scrolls up under the real terminal
    const x = rtl ? Math.max(12, w * 0.04) : Math.max(12, w * 0.56), y0 = h - Math.max(16, h * 0.04);
    const cur = '$ ' + script[cmd][0].slice(0, Math.floor(typed));
    const lines = [...log, { s: cur, out: false, flash: 0, live: true }];
    lines.forEach((ln, i) => {
      const y = y0 - (lines.length - 1 - i) * lh;
      if (y < fs) return;
      ctx.globalAlpha = ln.live ? 0.3 : ln.out ? 0.14 + ln.flash / 40 * 0.3 : 0.2;
      ctx.fillStyle = ln.out ? (ln.flash ? ok : dim) : fg;
      if (!ln.out) { ctx.fillStyle = prompt; ctx.fillText('$', x, y); ctx.fillStyle = fg; ctx.fillText(ln.s.slice(1), x + ctx.measureText('$').width, y); }
      else ctx.fillText(ln.s, x, y);
      if (ln.flash) ln.flash--;
      if (ln.live && (t >> 5) % 2 === 0) ctx.fillRect(x + ctx.measureText(ln.s).width + 2, y - fs + 2, fs * 0.6, fs); // blinking block caret
    });
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    t++; draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; pointer.inside = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  // a click presses Enter: the half-typed command runs at once and prints its output
  hero.addEventListener('pointerdown', () => { if (pause === 0) enter(); if (reduced.matches) draw(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { draw(); start(); });
  enter(); enter(); typed = 7; pause = 0; // pre-fill a little history so the static frame reads as a shell
  resize(); start();
})();
