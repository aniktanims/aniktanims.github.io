/* Motion, interaction and the "order" game layer for every page. All content is in the HTML; this only animates it. */
/* ---------- the year count keeps itself current: if the calendar has moved past the build, every "14 years" on the page moves with it ---------- */
(function () {
  var built = window.MTA_YRS, now = new Date().getFullYear() - 2012, d = document;
  if (!built || now <= built) return;
  var re = new RegExp('\b' + built + '(?=\s*(years|yrs)\b)', 'gi');
  Array.prototype.forEach.call(d.querySelectorAll('[data-count="' + built + '"]'), function (e) { e.setAttribute('data-count', now); e.textContent = now; });
  var tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), n;
  while ((n = tw.nextNode())) { if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, now); re.lastIndex = 0; }
  Array.prototype.forEach.call(d.querySelectorAll('.ez-yrs b, .nums div:first-child b, .receipt .row:first-of-type span:last-child'), function (e) { if (e.textContent.trim() === String(built)) e.textContent = now; });
})();

(function () {
  'use strict';
  function T(n, p) { if (window.mtaTrack) window.mtaTrack(n, p); }
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var page = d.body.getAttribute('data-page') || '';
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- text splitting ---------- */
  $$('[data-chars]').forEach(function (h) {
    var txt = h.textContent.trim(), n = 0, words = txt.split(' ');
    h.textContent = '';
    var sr = el('span', 'sr'); sr.textContent = txt; h.appendChild(sr);
    words.forEach(function (word, wi) {
      var s = el('span', 'word'); s.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) { var c = el('span', 'ch'); c.textContent = ch; c.style.setProperty('--i', n++); s.appendChild(c); });
      h.appendChild(s);
      if (wi < words.length - 1) h.appendChild(d.createTextNode(' '));
    });
  });
  $$('[data-words]').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach(function (x, i) {
      var o = el('span', 'wd'), s = el('span'); s.textContent = x; s.style.setProperty('--i', i);
      o.appendChild(s); h.appendChild(o);
      if (i < words.length - 1) h.appendChild(d.createTextNode(' '));
    });
  });
  $$('#receipt > *').forEach(function (e, i) { e.style.setProperty('--i', i); });
  $$('.tags').forEach(function (t) { $$('span', t).forEach(function (s, i) { s.style.setProperty('--i', i); }); });

  /* ---------- opening: plays by itself ---------- */
  function go() { root.classList.add('on'); try { sessionStorage.setItem('mta-in', '1'); } catch (e) {} }
  var curtain = $('#curtain');
  if (curtain && root.classList.contains('intro')) {
    var lifted = false;
    var lift = function () {
      if (lifted) return; lifted = true;
      curtain.classList.add('up'); go();
      setTimeout(function () { curtain.remove(); root.classList.remove('intro'); }, 850);
    };
    setTimeout(lift, 1350);
  } else { if (curtain) curtain.remove(); go(); }

  /* ---------- scroll reveals ---------- */
  var revs = $$('[data-reveal],[data-words]');
  if (reduce || !('IntersectionObserver' in w)) revs.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target; t.classList.add('in'); io.unobserve(t);
        setTimeout(function () { t.style.setProperty('--d', '0s'); }, 1400);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revs.forEach(function (e) {
      var i = [].indexOf.call(e.parentNode.children, e);
      e.style.setProperty('--d', (Math.min(i, 5) % 4) * 0.08 + 's');
      io.observe(e);
    });
  }
  function whenSeen(node, fn, margin) {
    if (!node) return;
    if (!('IntersectionObserver' in w)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin || '0px 0px -25% 0px' });
    o.observe(node);
  }
  $$('[data-count]').forEach(function (e) {
    var end = +e.getAttribute('data-count'), suf = e.getAttribute('data-suffix') || '';
    if (reduce) return;
    whenSeen(e, function () {
      var t0 = null;
      requestAnimationFrame(function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1400);
        e.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(step);
      });
    }, '0px');
  });

  /* ---------- card visuals only run while on screen ---------- */
  if ('IntersectionObserver' in w) {
    var vio = new IntersectionObserver(function (es) { es.forEach(function (en) { en.target.classList.toggle('off', !en.isIntersecting); }); }, { rootMargin: '80px' });
    $$('.viz').forEach(function (v) { v.classList.add('off'); vio.observe(v); });
  }

  /* ---------- header, progress, timelines ---------- */
  var top = $('#top'), prog = $('#prog'), lastY = w.scrollY, vel = 0, dir = 1, ticking = false;
  var tls = $$('.tl').map(function (tl) { tl.appendChild(el('i', 'tl-dot')); return { tl: tl, items: $$('li', tl) }; });
  function frame() {
    ticking = false;
    var y = w.scrollY, h = root.scrollHeight - w.innerHeight, dy = y - lastY;
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? clamp(y / h, 0, 1) : 0) + ')';
    if (top) {
      top.classList.toggle('scrolled', y > 20);
      if (Math.abs(dy) > 4) top.classList.toggle('hide', dy > 0 && y > 320 && !root.classList.contains('menu-open'));
    }
    if (dy) { vel = dy; dir = dy > 0 ? 1 : -1; }
    lastY = y;
    var line = w.innerHeight * 0.62;
    tls.forEach(function (o) {
      var r = o.tl.getBoundingClientRect();
      o.tl.style.setProperty('--p', clamp((line - r.top) / r.height, 0, 1).toFixed(4));
      o.items.forEach(function (li) { li.classList.toggle('passed', li.getBoundingClientRect().top + 34 < line); });
    });
  }
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  w.addEventListener('resize', frame);
  frame();

  var burger = $('#burger');
  function menu(open) { root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (burger) {
    burger.addEventListener('click', function () { menu(!root.classList.contains('menu-open')); });
    $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  }

  /* ---------- reading timer (hero) ---------- */
  var tEl = $('#t'), tBar = $('#tb');
  if (tEl) { var secs = 0; setInterval(function () { secs++; tEl.textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'); tBar.style.width = Math.min(100, secs / 1.2) + '%'; }, 1000); }

  /* ---------- strip: scroll drives the speed and direction ---------- */
  var track = $('.strip-track');
  if (track && !reduce) {
    track.style.animation = 'none';
    var mx = 0, half = track.scrollWidth / 2, stripOn = true;
    var measure = function () { half = track.scrollWidth / 2; };
    w.addEventListener('resize', measure);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { stripOn = es[0].isIntersecting; }).observe(track.parentNode);
    (function loop() {
      if (stripOn && half) {
        mx -= dir * (0.7 + Math.min(40, Math.abs(vel)) * 0.45);
        if (mx <= -half) mx += half; if (mx > 0) mx -= half;
        track.style.transform = 'translate3d(' + mx.toFixed(1) + 'px,0,0)';
      }
      vel *= 0.92;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- effects canvas (confetti) ---------- */
  var fx, fctx, parts = [], fxOn = false;
  function burst(x, y, n, power) {
    if (reduce) return;
    if (!fx) { fx = el('canvas', 'fx'); fx.setAttribute('aria-hidden', 'true'); d.body.appendChild(fx); fctx = fx.getContext('2d'); }
    fx.width = w.innerWidth; fx.height = w.innerHeight;
    var cols = ['#0F5C45', '#D8402B', '#10201B', '#FFFFFF', '#7CE0B4'];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = (power || 9) * (0.35 + Math.random());
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (power || 9) * 0.5, r: 3 + Math.random() * 5, c: cols[i % cols.length], life: 1, rot: Math.random() * 6, vr: (Math.random() - .5) * .4 });
    }
    if (!fxOn) { fxOn = true; requestAnimationFrame(fxLoop); }
  }
  function fxLoop() {
    fctx.clearRect(0, 0, fx.width, fx.height);
    parts = parts.filter(function (p) { return p.life > 0 && p.y < fx.height + 40; });
    parts.forEach(function (p) {
      p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.011;
      fctx.save(); fctx.globalAlpha = clamp(p.life * 1.6, 0, 1); fctx.translate(p.x, p.y); fctx.rotate(p.rot);
      fctx.fillStyle = p.c; fctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); fctx.restore();
    });
    if (parts.length) requestAnimationFrame(fxLoop); else { fxOn = false; fctx.clearRect(0, 0, fx.width, fx.height); }
  }

  /* ---------- the order: explore the site, fill the receipt ---------- */
  var ITEMS = [
    ['p-home', 'Overview', 'Visit the overview', './'],
    ['p-about', 'Biography', 'Read the biography', 'about.html'],
    ['p-experience', 'Experience', 'See the experience', 'experience.html'],
    ['p-skills', 'Skills', 'Browse the skills', 'skills.html'],
    ['p-projects', 'Projects', 'Open the projects', 'projects.html'],
    ['p-faq', 'FAQ', 'Check the FAQ', 'faq.html'],
    ['s-work', 'Selected work', 'Scroll to selected work', './#work'],
    ['s-expertise', 'Expertise', 'Scroll to expertise', './#expertise'],
    ['s-career', 'Career timeline', 'Follow the career line', './#career'],
    ['s-contact', 'Contact', 'Reach the contact block', '#contact'],
    ['a-ship', 'Checkout widgets switched on', 'Switch on every checkout widget', './#work'],
    ['a-drag', 'Receipt handled', 'Drag the hero receipt', './'],
    ['a-skill', 'Skill searched', 'Search for a skill', 'skills.html'],
    ['a-filter', 'Projects filtered', 'Filter the projects', 'projects.html'],
    ['a-ask', 'Question asked', 'Ask the FAQ something', 'faq.html'],
    ['a-play', 'Orbit spun', 'Give the skill orbit a spin', './#orbits'],
    ['a-bugs', '10 bugs squashed', 'Squash 10 bugs', '']
  ];
  var KEY = 'mta-order', got = [];
  try { got = (JSON.parse(localStorage.getItem(KEY)) || []).filter(function (id) { return ITEMS.some(function (it) { return it[0] === id; }); }); } catch (e) { got = []; }
  var fresh = got.length === 0;
  var hud = el('button', 'hud', '<svg viewBox="0 0 34 34" aria-hidden="true"><circle class="trk" cx="17" cy="17" r="14"/><circle class="val" cx="17" cy="17" r="14"/></svg><span>Explore</span><b></b>');
  hud.type = 'button'; hud.setAttribute('aria-expanded', 'false'); hud.setAttribute('aria-controls', 'order');
  var panel = el('div', 'hud-panel'); panel.id = 'order'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Your order');
  var toastEl = el('div', 'toast'); toastEl.setAttribute('role', 'status');
  d.body.appendChild(toastEl); d.body.appendChild(panel); d.body.appendChild(hud);

  function renderHud() {
    var n = got.length, all = ITEMS.length;
    $('b', hud).textContent = n + '/' + all;
    hud.setAttribute('aria-label', 'Your order: ' + n + ' of ' + all + ' collected');
    $('.val', hud).style.strokeDashoffset = 88 - 88 * n / all;
    var h = '<h2>Your order</h2><p class="sub">Explore the site and it fills itself in.</p><hr>';
    ITEMS.forEach(function (it) {
      if (got.indexOf(it[0]) > -1) h += '<div class="row got"><span>' + it[1] + '</span><span>added</span></div>';
      else if (it[3]) h += '<a class="row" href="' + it[3] + '"><span>' + it[2] + '</span><span>open</span></a>';
      else h += '<div class="row"><span>' + it[2] + '</span><span>bonus</span></div>';
    });
    h += '<hr><div class="total"><span>Total</span><span>' + n + ' / ' + all + '</span></div>';
    if (n === all) h += '<p class="done">Order complete. The only thing left is to say hello.</p>';
    h += '<div class="hud-acts">';
    if (n === all) h += '<a href="https://www.linkedin.com/in/mostofatanimanik" rel="me">Say hello on LinkedIn</a>';
    if (!reduce) h += '<button type="button" data-act="bugs">Bonus round: squash bugs</button>';
    h += '<button type="button" class="quiet" data-act="reset">Start over</button></div>';
    panel.innerHTML = h;
  }
  function openPanel(o) { panel.classList.toggle('open', o); hud.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) toastEl.classList.remove('show'); }
  hud.addEventListener('click', function () { openPanel(!panel.classList.contains('open')); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (b) {
      if (b.getAttribute('data-act') === 'bugs') { openPanel(false); bugRound(); }
      else { got = []; save(); renderHud(); }
    } else if (e.target.closest('a')) openPanel(false);
  });
  d.addEventListener('click', function (e) { if (panel.classList.contains('open') && !e.target.closest('.hud-panel,.hud')) openPanel(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { openPanel(false); if (burger) menu(false); } });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) {} }

  var queue = [], toasting = false;
  function toast(msg) { queue.push(msg); if (!toasting) nextToast(); }
  function nextToast() {
    if (!queue.length) { toasting = false; return; }
    toasting = true; toastEl.textContent = queue.shift();
    if (!panel.classList.contains('open')) toastEl.classList.add('show');
    setTimeout(function () { toastEl.classList.remove('show'); setTimeout(nextToast, 380); }, queue.length ? 1500 : 2600);
  }
  function collect(id) {
    if (got.indexOf(id) > -1) return;
    var it = ITEMS.filter(function (x) { return x[0] === id; })[0]; if (!it) return;
    got.push(id); save(); renderHud(); T('game_collect', { item: id, collected: got.length, total: ITEMS.length }); if (got.length === ITEMS.length) T('game_complete', {});
    hud.classList.remove('bump'); void hud.offsetWidth; hud.classList.add('bump');
    if (fresh) { fresh = false; toast('Your order has started. Explore the site to fill it: 1/' + ITEMS.length); }
    else toast('+ ' + it[1] + ' added to your order  ' + got.length + '/' + ITEMS.length);
    if (got.length === ITEMS.length) setTimeout(function () {
      burst(w.innerWidth / 2, w.innerHeight * 0.45, 160, 15); openPanel(true);
    }, 700);
  }
  renderHud();
  setTimeout(function () { if (page && page !== '404') collect('p-' + page); }, root.classList.contains('intro') ? 2200 : 900);
  [['#work', 's-work'], ['#expertise', 's-expertise'], ['#career', 's-career'], ['#contact', 's-contact']].forEach(function (p) {
    whenSeen($(p[0]), function () { collect(p[1]); }, '0px 0px -45% 0px');
  });

  /* ---------- bonus round: bugs crawl over the page, squash them ---------- */
  var playing = false;
  var BUG = '<svg viewBox="0 0 54 54" aria-hidden="true"><g stroke="#10201B" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M14 20l-9-6M12 28H2M14 36l-9 6M40 20l9-6M42 28h10M40 36l9 6M22 9l-4-6M32 9l4-6"/></g><ellipse cx="27" cy="29" rx="13" ry="16" fill="#D8402B" stroke="#10201B" stroke-width="2.4"/><circle cx="27" cy="12" r="6.5" fill="#10201B"/><path d="M27 15v30" stroke="#10201B" stroke-width="2.4"/><circle cx="21.5" cy="25" r="2.6" fill="#10201B"/><circle cx="32.5" cy="25" r="2.6" fill="#10201B"/><circle cx="21.5" cy="35" r="2.6" fill="#10201B"/><circle cx="32.5" cy="35" r="2.6" fill="#10201B"/></svg>';
  function bugRound() {
    if (playing) return; playing = true;
    var score = 0, total = 25000, start = performance.now(), last = start, nextSpawn = 0, list = [], over = false;
    var bar = el('div', 'bugbar', '<span>Squashed <b id="bs">0</b></span><span id="bt">0:25</span><button type="button">Quit</button>');
    d.body.appendChild(bar); hud.style.translate = '0 140%';
    $('button', bar).addEventListener('click', end);
    function spawn() {
      var W = w.innerWidth, H = w.innerHeight, side = Math.floor(Math.random() * 4), x, y, tx, ty;
      if (side === 0) { x = -40; y = Math.random() * H; tx = W + 40; ty = Math.random() * H; }
      else if (side === 1) { x = W + 40; y = Math.random() * H; tx = -40; ty = Math.random() * H; }
      else if (side === 2) { x = Math.random() * W; y = -40; tx = Math.random() * W; ty = H + 40; }
      else { x = Math.random() * W; y = H + 40; tx = Math.random() * W; ty = -40; }
      var len = Math.hypot(tx - x, ty - y), sp = 120 + Math.random() * 130;
      var b = el('button', 'bug', BUG); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', 'Bug');
      var o = { e: b, x: x, y: y, ux: (tx - x) / len, uy: (ty - y) / len, sp: sp, ph: Math.random() * 6, dead: false };
      b.addEventListener('pointerdown', function (ev) {
        ev.preventDefault(); if (o.dead || over) return;
        o.dead = true; b.classList.add('dead'); score++; $('#bs', bar).textContent = score;
        burst(ev.clientX, ev.clientY, 12, 5);
        setTimeout(function () { b.remove(); }, 450);
      });
      d.body.appendChild(b); list.push(o);
    }
    function end() {
      if (over) return; over = true; playing = false;
      list.forEach(function (o) { o.e.remove(); }); bar.remove(); hud.style.translate = '';
      d.removeEventListener('keydown', esc);
      toast(score >= 10 ? 'Round over: ' + score + ' bugs squashed. Shipping it.' : 'Round over: ' + score + ' squashed. 10 earns the bonus item.');
      if (score >= 10) collect('a-bugs');
    }
    function esc(e) { if (e.key === 'Escape') end(); }
    d.addEventListener('keydown', esc);
    requestAnimationFrame(function loop(ts) {
      if (over) return;
      var dt = Math.min(50, ts - last) / 1000, el2 = ts - start; last = ts;
      if (el2 >= total) { end(); return; }
      var left = Math.ceil((total - el2) / 1000); $('#bt', bar).textContent = '0:' + String(left).padStart(2, '0');
      if (el2 >= nextSpawn) { spawn(); nextSpawn = el2 + Math.max(260, 620 - el2 / 60); }
      list = list.filter(function (o) {
        if (o.dead) return false;
        o.ph += dt * 7; var wob = Math.sin(o.ph) * 34;
        o.x += (o.ux * o.sp - o.uy * wob) * dt; o.y += (o.uy * o.sp + o.ux * wob) * dt;
        var ang = Math.atan2(o.uy * o.sp + o.ux * wob, o.ux * o.sp - o.uy * wob) * 180 / Math.PI + 90;
        o.e.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) rotate(' + ang.toFixed(0) + 'deg)';
        if (o.x < -80 || o.x > w.innerWidth + 80 || o.y < -80 || o.y > w.innerHeight + 80) { o.e.remove(); return false; }
        return true;
      });
      requestAnimationFrame(loop);
    });
  }
  $$('[data-bugs]').forEach(function (b) { if (reduce) b.hidden = true; else b.addEventListener('click', bugRound); });

  /* ---------- Checkout Studio: dashboard switches drive the checkout preview ---------- */
  $$('[data-cs]').forEach(function (cs) {
    var boxes = $$('input', cs), auto = !reduce, step = 0, tm;
    function set(box, on) {
      box.checked = on; box.parentNode.classList.toggle('is-on', on);
      var wdg = $('.cs-w[data-w="' + box.getAttribute('data-w') + '"]', cs);
      wdg.classList.remove('on'); if (on) { void wdg.offsetWidth; wdg.classList.add('on'); }
    }
    boxes.forEach(function (b) { set(b, reduce); });
    var time = $('[data-cs-time]', cs), left = 580;
    setInterval(function () { left = left > 0 ? left - 1 : 600; time.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); }, 1000);
    function play() {
      if (!auto) return;
      if (step < boxes.length) { set(boxes[step], true); step++; tm = setTimeout(play, 950); }
      else { tm = setTimeout(function () { boxes.forEach(function (b) { set(b, false); }); step = 0; tm = setTimeout(play, 900); }, 3200); }
    }
    whenSeen(cs, function () { tm = setTimeout(play, 500); }, '0px 0px -20% 0px');
    cs.addEventListener('pointerdown', function () { auto = false; clearTimeout(tm); });
    cs.addEventListener('keydown', function () { auto = false; clearTimeout(tm); });
    boxes.forEach(function (b) {
      b.addEventListener('change', function () {
        auto = false; clearTimeout(tm); set(b, b.checked);
        if (boxes.every(function (x) { return x.checked; })) { var r = cs.getBoundingClientRect(); burst(r.left + r.width * 0.7, r.top + r.height * 0.4, 70, 9); collect('a-ship'); }
      });
    });
  });

  /* ---------- brand mark: keeps changing what it is doing ---------- */
  var mark = $('#mark');
  if (mark && !reduce) {
    var scenes = $$('svg', mark), si = 0;
    setInterval(function () {
      if (d.hidden) return;
      var old = scenes[si]; si = (si + 1) % scenes.length;
      old.classList.remove('on'); old.classList.add('out');
      scenes[si].classList.remove('out'); scenes[si].classList.add('on');
      setTimeout(function () { old.classList.remove('out'); }, 600);
    }, 2600);
  }

  /* ---------- portrait: every skill takes a turn in the floating tiles ---------- */
  var port = $('.portrait[data-float]');
  if (port && !reduce) {
    var flist = [], fls = $$('.fl', port), fi = fls.length, fk = 0;
    try { flist = JSON.parse(port.getAttribute('data-float')); } catch (e) {}
    if (flist.length > fls.length) setInterval(function () {
      if (d.hidden) return;
      var f = fls[fk++ % fls.length], it = flist[fi++ % flist.length];
      f.classList.add('swap');
      setTimeout(function () { $('img', f).src = '/images/tech/' + it[1] + '.svg'; $('em', f).textContent = it[0]; f.classList.remove('swap'); }, 360);
    }, 1200);
  }

  /* ---------- hero receipt: drag it (or tap it) ---------- */
  var rc = $('#receipt');
  if (rc) {
    rc.addEventListener('dragstart', function (e) { e.preventDefault(); });
    if (fine && !reduce) {
      var sx, sy, on = false, moved = 0;
      rc.addEventListener('pointerdown', function (e) { if (e.button) return; on = true; sx = e.clientX; sy = e.clientY; moved = 0; rc.setPointerCapture(e.pointerId); rc.classList.add('dragging'); });
      rc.addEventListener('pointermove', function (e) {
        if (!on) return; var dx = e.clientX - sx, dy = e.clientY - sy; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        rc.style.translate = dx + 'px ' + dy + 'px'; rc.style.rotate = (-3 + clamp(dx * 0.05, -14, 14)) + 'deg';
      });
      var endDrag = function () { if (!on) return; on = false; rc.classList.remove('dragging'); rc.style.translate = ''; rc.style.rotate = ''; if (moved > 50) collect('a-drag'); };
      rc.addEventListener('pointerup', endDrag); rc.addEventListener('pointercancel', endDrag);
    } else {
      rc.addEventListener('click', function () { rc.classList.remove('wob'); void rc.offsetWidth; rc.classList.add('wob'); collect('a-drag'); });
    }
  }

  /* ---------- the stack, loose: logos with simple physics ---------- */
  var arena = $('#play');
  if (arena && !reduce) {
    var balls = [], AW = 0, AH = 0, playOn = false, held = null, hx = 0, hy = 0, pmx = -999, pmy = -999;
    arena.classList.add('live');
    var size = function () {
      var r = arena.getBoundingClientRect(); AW = r.width; AH = r.height;
      balls.forEach(function (b) { b.r = b.e.offsetWidth / 2; b.x = clamp(b.x, b.r, AW - b.r); b.y = clamp(b.y, b.r, AH - b.r); });
    };
    $$('li', arena).forEach(function (e, i) {
      var b = { e: e, r: e.offsetWidth / 2, x: 0, y: 0, vx: (Math.random() - .5) * 3, vy: (Math.random() - .5) * 3 };
      balls.push(b);
      e.addEventListener('pointerdown', function (ev) {
        ev.preventDefault(); held = b; e.classList.add('held'); e.setPointerCapture(ev.pointerId);
        var r = arena.getBoundingClientRect(); hx = ev.clientX - r.left; hy = ev.clientY - r.top;
      });
      e.addEventListener('pointermove', function (ev) {
        if (held !== b) return; var r = arena.getBoundingClientRect(); hx = ev.clientX - r.left; hy = ev.clientY - r.top;
      });
      var drop = function () { if (held === b) { held = null; e.classList.remove('held'); if (Math.hypot(b.vx, b.vy) > 6) collect('a-play'); } };
      e.addEventListener('pointerup', drop); e.addEventListener('pointercancel', drop);
    });
    size();
    balls.forEach(function (b, i) { var cols = Math.max(1, Math.floor(AW / (b.r * 2.4))); b.x = b.r * 1.3 + (i % cols) * b.r * 2.4; b.y = b.r * 1.3 + Math.floor(i / cols) * b.r * 2.4; });
    size();
    w.addEventListener('resize', size);
    arena.addEventListener('pointermove', function (ev) { var r = arena.getBoundingClientRect(); pmx = ev.clientX - r.left; pmy = ev.clientY - r.top; });
    arena.addEventListener('pointerleave', function () { pmx = pmy = -999; });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { var was = playOn; playOn = es[0].isIntersecting; if (playOn && !was) requestAnimationFrame(sim); }).observe(arena);
    else { playOn = true; requestAnimationFrame(sim); }
    function sim() {
      if (!playOn) return;
      var i, j, a, b, dx, dy, dist, min, nx, ny, p;
      for (i = 0; i < balls.length; i++) {
        a = balls[i];
        if (a === held) { a.vx = (hx - a.x) * 0.35; a.vy = (hy - a.y) * 0.35; }
        else {
          dx = a.x - pmx; dy = a.y - pmy; dist = Math.hypot(dx, dy);
          if (!held && dist < 120 && dist > 0) { a.vx += dx / dist * (120 - dist) * 0.012; a.vy += dy / dist * (120 - dist) * 0.012; }
          a.vx += (Math.random() - .5) * 0.06; a.vy += (Math.random() - .5) * 0.06 + vel * 0.004;
          a.vx *= 0.992; a.vy *= 0.992;
        }
        a.x += a.vx; a.y += a.vy;
        if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx) * .85; } else if (a.x > AW - a.r) { a.x = AW - a.r; a.vx = -Math.abs(a.vx) * .85; }
        if (a.y < a.r) { a.y = a.r; a.vy = Math.abs(a.vy) * .85; } else if (a.y > AH - a.r) { a.y = AH - a.r; a.vy = -Math.abs(a.vy) * .85; }
      }
      for (i = 0; i < balls.length; i++) for (j = i + 1; j < balls.length; j++) {
        a = balls[i]; b = balls[j]; dx = b.x - a.x; dy = b.y - a.y; dist = Math.hypot(dx, dy) || 0.01; min = a.r + b.r;
        if (dist < min) {
          nx = dx / dist; ny = dy / dist; p = (min - dist) / 2;
          if (a !== held) { a.x -= nx * p; a.y -= ny * p; } if (b !== held) { b.x += nx * p; b.y += ny * p; }
          var rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) { if (a !== held) { a.vx += rel * nx * .9; a.vy += rel * ny * .9; } if (b !== held) { b.vx -= rel * nx * .9; b.vy -= rel * ny * .9; } }
        }
      }
      for (i = 0; i < balls.length; i++) { a = balls[i]; a.e.style.transform = 'translate3d(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px,0) rotate(' + (a.x * 0.6).toFixed(0) + 'deg)'; }
      requestAnimationFrame(sim);
    }
  }

  /* ---------- skills: live search ---------- */
  var qs = $('#q-skills');
  if (qs) {
    var chips = $$('.tags span'), secs = $$('.sec[data-skillcat]'), sc = $('#skill-count'), sEmpty = $('#skill-empty'), allN = chips.length;
    qs.addEventListener('input', function () {
      var q = qs.value.trim().toLowerCase(), n = 0;
      chips.forEach(function (c) { var hit = !q || c.textContent.toLowerCase().indexOf(q) > -1; c.hidden = !hit; c.classList.toggle('hit', !!q && hit); if (hit) n++; });
      secs.forEach(function (s) { s.hidden = !$$('.tags span', s).some(function (c) { return !c.hidden; }); });
      sc.textContent = q ? n + ' of ' + allN + ' match' : allN + ' skills listed';
      sEmpty.hidden = n > 0;
      if (q.length > 1 && n) collect('a-skill');
    });
  }

  /* ---------- projects: filter + search, cards reshuffle ---------- */
  var pjs = $$('.pj');
  if (pjs.length && $('.filters')) {
    var qp = $('#q-proj'), fbtns = $$('.filters button'), groups = $$('.sec[data-group]'), pc = $('#proj-count'), pEmpty = $('#proj-empty'), curF = 'all';
    var apply = function () {
      var q = qp.value.trim().toLowerCase(), n = 0;
      pjs.forEach(function (c) {
        var ok = (curF === 'all' || c.getAttribute('data-cat') === curF || (curF === 'oss' && c.hasAttribute('data-oss'))) && (!q || c.textContent.toLowerCase().indexOf(q) > -1);
        c.hidden = !ok; if (ok) { n++; c.classList.add('in'); }
      });
      groups.forEach(function (g) { g.hidden = !$$('.pj', g).some(function (c) { return !c.hidden; }); if (!g.hidden) $$('[data-words]', g).forEach(function (h) { h.classList.add('in'); }); });
      pc.textContent = n === pjs.length ? n + ' projects' : n + ' of ' + pjs.length + ' shown';
      pEmpty.hidden = n > 0;
    };
    var shuffle = function (fn) {
      if (!d.startViewTransition || reduce) { fn(); return; }
      pjs.forEach(function (c, i) { c.style.viewTransitionName = 'pj' + i; });
      root.classList.add('vt-local');
      var t = d.startViewTransition(fn);
      t.finished.finally(function () { root.classList.remove('vt-local'); pjs.forEach(function (c) { c.style.viewTransitionName = ''; }); });
    };
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        curF = b.getAttribute('data-f');
        fbtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        shuffle(apply); if (curF !== 'all') collect('a-filter');
      });
    });
    qp.addEventListener('input', function () { apply(); if (qp.value.trim().length > 1) collect('a-filter'); });
  }

  /* ---------- faq: ask a question ---------- */
  var qf = $('#q-faq');
  if (qf) {
    var qa = $$('.faq details'), fc = $('#faq-count'), fEmpty = $('#faq-empty');
    qa.forEach(function (x, i) { if (i) x.open = false; });
    var stop = /^(the|a|an|is|are|was|does|do|did|he|his|him|what|who|where|how|of|to|in|on|and|for|has|have|can|i)$/;
    qf.addEventListener('input', function () {
      var terms = qf.value.toLowerCase().split(/[^a-z0-9+#.]+/).filter(function (t) { return t.length > 1 && !stop.test(t); }), n = 0;
      qa.forEach(function (x) {
        var txt = x.textContent.toLowerCase(), ok = !terms.length || terms.every(function (t) { return txt.indexOf(t) > -1; });
        x.hidden = !ok; if (ok) n++;
        if (terms.length) x.open = ok;
      });
      fc.textContent = terms.length ? n + ' of ' + qa.length + ' answers match' : qa.length + ' questions';
      fEmpty.hidden = n > 0;
      if (terms.length && n) collect('a-ask');
    });
  }

  /* ---------- pointer layer: desktop only ---------- */
  if (fine && !reduce) {
    var cur = el('div', 'cur'); cur.setAttribute('aria-hidden', 'true'); d.body.appendChild(cur);
    var px = -100, py = -100, cx = -100, cy = -100, moved2 = false;
    var chars = [], photo = $('.photo'), hero = $('.hero');
    var charHosts = $$('[data-chars]');
    w.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (!moved2) { moved2 = true; cx = px; cy = py; cur.classList.add('live'); }
      var t = e.target.closest ? e.target : null; if (!t) return;
      var lab = t.closest('[data-cursor]');
      cur.classList.toggle('lab', !!lab);
      if (lab) cur.setAttribute('data-label', lab.getAttribute('data-cursor'));
      cur.classList.toggle('act', !lab && !!t.closest('a,button,summary,label,input,.tags span,.focus li'));
      var spot = t.closest('.case,.pj');
      if (spot) { var r = spot.getBoundingClientRect(); spot.style.setProperty('--mx', (px - r.left) + 'px'); spot.style.setProperty('--my', (py - r.top) + 'px'); }
    }, { passive: true });
    d.addEventListener('pointerleave', function () { cur.classList.remove('live'); moved2 = false; });
    (function loop() {
      cx += (px - cx) * 0.2; cy += (py - cy) * 0.2;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      charHosts.forEach(function (h) {
        var hr = h.getBoundingClientRect();
        var near = py > hr.top - 160 && py < hr.bottom + 160 && hr.bottom > 0 && hr.top < w.innerHeight;
        if (!near && !h._hot) return;
        h._hot = near;
        $$('.ch', h).forEach(function (c) {
          if (!near) { c.style.translate = ''; c.style.color = ''; return; }
          var r = c.getBoundingClientRect(), dist = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2) + (parseFloat(c._l) || 0));
          var f = clamp(1 - dist / 170, 0, 1); c._l = -f * 16;
          c.style.translate = f ? '0 ' + (-f * 16).toFixed(1) + 'px' : '';
          c.style.color = f > 0.45 ? 'var(--green)' : '';
        });
      });
      requestAnimationFrame(loop);
    })();
    // tilt
    $$('.case,.pj').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, k = c.offsetWidth > 700 ? 2.5 : 6; c.style.transform = 'perspective(900px) rotateY(' + (x * k) + 'deg) rotateX(' + (-y * k) + 'deg) translateY(-3px)'; });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    // magnetic buttons
    $$('.btn,.links a,.hud').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px'; });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
    // portrait leans toward the pointer
    if (hero && photo) {
      hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; photo.style.transform = 'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg)'; });
      hero.addEventListener('pointerleave', function () { photo.style.transform = ''; });
    }
  }

  /* ---------- look inside: the rail drifts by itself until you take over, and can be dragged ---------- */
  var rail = $('#peekrail');
  if (rail) {
    var railAuto = !reduce, railSeen = false, down = false, sx = 0, sl = 0, moved = 0;
    whenSeen(rail, function () { railSeen = true; }, '0px');
    setInterval(function () {
      if (!railAuto || !railSeen || d.hidden) return;
      var card = $('.pk', rail), stepW = card.offsetWidth + 18, max = rail.scrollWidth - rail.clientWidth;
      rail.scrollTo({ left: rail.scrollLeft >= max - 4 ? 0 : Math.min(max, rail.scrollLeft + stepW), behavior: 'smooth' });
    }, 3200);
    ['wheel', 'touchstart', 'keydown', 'focusin'].forEach(function (ev) { rail.addEventListener(ev, function () { railAuto = false; }, { passive: true }); });
    rail.addEventListener('pointerenter', function () { railAuto = false; });
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    w.addEventListener('pointermove', function (e) { if (!down) return; moved = Math.abs(e.clientX - sx); if (moved > 4) rail.classList.add('drag'); rail.scrollLeft = sl - (e.clientX - sx); });
    w.addEventListener('pointerup', function () { down = false; setTimeout(function () { rail.classList.remove('drag'); }, 0); });
    rail.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); moved = 0; } }, true);
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ---------- orbit: three rings of skills circle the portrait; drag to spin, point to hold ---------- */
  var orbit = $('#orbit');
  if (orbit) {
    var rings = $$('.ring', orbit), read = $('#orbit-read'), base = [9, -6, 4], ang = [0, 40, 80], extra = 0, hold = false, live = false, last = 0, grab = false, pa = 0;
    var names = ['AI agents & models', 'Shopify & commerce', 'Full-stack & cloud'], idle = read.innerHTML;
    function say(n, r) { read.innerHTML = n ? '<b>' + n + '</b><span>' + names[r] + '</span>' : idle; }
    rings.forEach(function (r, i) {
      r.style.setProperty('--a', ang[i] + 'deg');
      $$('li', r).forEach(function (li) {
        li.addEventListener('pointerenter', function () { hold = true; r.classList.add('hot'); say(li.getAttribute('data-n'), i); });
        li.addEventListener('pointerleave', function () { hold = false; r.classList.remove('hot'); say(); });
        li.addEventListener('click', function () { $$('.ring li.hot', orbit).forEach(function (x) { x.classList.remove('hot'); }); li.classList.add('hot'); say(li.getAttribute('data-n'), i); });
      });
    });
    $$('.orbit-key li', orbit).forEach(function (k) {
      var r = rings[+k.getAttribute('data-r') - 1];
      k.addEventListener('pointerenter', function () { r.classList.add('hot'); }); k.addEventListener('pointerleave', function () { r.classList.remove('hot'); });
    });
    function pang(e) { var b = orbit.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; }
    orbit.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') return; grab = true; pa = pang(e); orbit.classList.add('spin'); });
    w.addEventListener('pointermove', function (e) {
      if (!grab) return; var a = pang(e), dl = a - pa; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; pa = a;
      extra = clamp(extra + dl * 14, -900, 900); if (Math.abs(extra) > 260) collect('a-play');
    });
    w.addEventListener('pointerup', function () { grab = false; orbit.classList.remove('spin'); });
    orbit.addEventListener('touchstart', function () { extra = 420; collect('a-play'); }, { passive: true });
    function tick(ts) {
      if (!live) return; var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      extra *= Math.pow(.25, dt); var k = hold && !grab ? 0 : 1;
      for (var i = 0; i < rings.length; i++) { ang[i] = (ang[i] + (base[i] * k + extra * (i % 2 ? -.7 : 1) * (1 - i * .15)) * dt) % 360; rings[i].style.setProperty('--a', ang[i].toFixed(2) + 'deg'); }
      requestAnimationFrame(tick);
    }
    if (!reduce) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !live) { live = true; last = 0; requestAnimationFrame(tick); } else if (!on) live = false; }).observe(orbit);
  }

  /* ---------- hero role: types itself, then the next one ---------- */
  var typer = $('#typer');
  if (typer && !reduce) {
    var roles = typer.getAttribute('data-roles').split('|'), ri = 0, ci = roles[0].length, del = true;
    setTimeout(function type() {
      var word = roles[ri]; ci += del ? -1 : 1; typer.textContent = word.slice(0, ci);
      var wait = del ? 34 : 62;
      if (!del && ci === word.length) { del = true; wait = 1900; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 260; }
      setTimeout(type, d.hidden ? 1000 : wait);
    }, 4200);
  }

  /* ---------- ask box: answers questions about him (from ask.json, or from the Gemini endpoint when one is set) ---------- */
  (function () {
    if (d.body.getAttribute('data-page') === '404') return;
    var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'askb'; btn.setAttribute('aria-expanded', 'false');
    var spark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2l1.9 5.6a3 3 0 0 0 1.9 1.9L19.4 11.4l-5.6 1.9a3 3 0 0 0-1.9 1.9L10 20.8l-1.9-5.6a3 3 0 0 0-1.9-1.9L.6 11.4l5.6-1.9a3 3 0 0 0 1.9-1.9z"/><path class="s2" d="M19 1l.8 2.2L22 4l-2.2.8L19 7l-.8-2.2L16 4l2.2-.8zM20 16l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>';
    btn.innerHTML = '<span class="av"><img src="https://github.com/aniktanims.png?size=120" alt="" width="40" height="40">' + spark + '<b>AI</b></span><span class="lb">Ask AI<em> about me</em></span>'; btn.setAttribute('aria-label', 'Ask AI about me');
    var box = d.createElement('section'); box.className = 'ask'; box.hidden = true; box.setAttribute('aria-label', 'Ask a question about Mostofa Tanim Anik');
    box.innerHTML = '<header><span class="ask-av"><img src="https://github.com/aniktanims.png?size=96" alt=""><i></i></span><div><b>Ask about Anik</b><small>' + (w.MTA_ASK ? 'AI assistant &middot; answers from this site' : 'Instant answers from this site') + '</small></div><button type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' +
      '<div class="ask-log" aria-live="polite"><div class="ask-hi"><img src="https://github.com/aniktanims.png?size=160" alt="" width="64" height="64"><b>Hi, I&rsquo;m Anik&rsquo;s AI assistant</b><span>Ask me anything about his work, skills, projects or experience.</span></div></div>' +
      '<div class="ask-sug"><button type="button">Does he work with AI?</button><button type="button">Shopify Plus experience?</button><button type="button">What do clients say?</button><button type="button">Biggest projects?</button><button type="button">How do I hire him?</button></div>' +
      '<form><input type="text" maxlength="300" placeholder="Ask anything about his work" aria-label="Your question" enterkeyhint="send" autocomplete="off"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg></button></form><p class="ask-foot">AI answers can be wrong. For anything important, message him directly.</p>';
    d.body.appendChild(btn); d.body.appendChild(box);
    var log = $('.ask-log', box), input = $('input', box), data = null, stop = /^(the|a|an|is|are|was|does|do|did|he|his|him|what|which|who|how|of|in|on|to|for|and|with|about|me|tell|has|have|any|you|your|can|i)$/;
    function toks(t) { return t.toLowerCase().replace(/[^a-z0-9+#. ]/g, ' ').split(/\s+/).filter(function (x) { return x.length > 1 && !stop.test(x); }); }
    function add(cls, html) { var p = d.createElement('p'); p.className = cls; p.innerHTML = html; log.appendChild(p); log.scrollTop = log.scrollHeight; return p; }
    function esc(t) { var s = d.createElement('span'); s.textContent = t; return s.innerHTML; }
    function rich(t) { return esc(t).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])|((?:www\.)?(?:linkedin\.com|github\.com|fiverr\.com)\/[\w\-\/]+|mostofatanimanik\.is-a\.dev[\w\-\/.]*[\w\/])/g, function (m, u, bare) { return '<a href="' + (u || 'https://' + bare) + '" target="_blank" rel="noopener">' + m.replace(/^https?:\/\/(www\.)?/, '') + '</a>'; }).replace(/\+1 346 306 2541/g, '<a href="https://wa.me/13463062541" target="_blank" rel="noopener">$&</a>'); }
    function local(q) {
      var qt = toks(q), best = null, bs = 0;
      data.forEach(function (it) {
        if (!it.t) it.t = toks(it.q + ' ' + it.a), it.h = toks(it.q);
        var sc = 0; qt.forEach(function (x) { if (it.h.indexOf(x) > -1) sc += 3; else if (it.t.indexOf(x) > -1) sc += 1; else if (it.t.some(function (y) { return y.indexOf(x) === 0 || x.indexOf(y) === 0 && y.length > 3; })) sc += .5; });
        sc = sc / Math.sqrt(it.h.length + 4); if (sc > bs) { bs = sc; best = it; }
      });
      return bs > .55 ? best.a : 'I could not find that on this site. Try asking about his skills, a project, a company he worked with, or message him on LinkedIn.';
    }
    function ask(q) {
      q = q.trim(); if (!q) return; box.classList.add('talk'); add('me', esc(q)); input.value = ''; T('ask_question', { question_length: q.length, words: q.split(/\s+/).length });
      var wait = add('it', '<span class="dots"><i></i><i></i><i></i></span>');
      var done = function (a) { setTimeout(function () { wait.innerHTML = rich(a); log.scrollTop = log.scrollHeight; }, 450); };
      var viaLocal = function () { (data ? Promise.resolve() : fetch('/ask.json').then(function (r) { return r.json(); }).then(function (j) { data = j; })).then(function () { done(local(q)); T('ask_answer', { answered_by: 'site' }); }).catch(function () { done('Something went wrong loading the answers. The FAQ page has the common ones.'); }); };
      if (w.MTA_ASK) fetch(w.MTA_ASK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: q }) }).then(function (r) { return r.json(); }).then(function (j) { if (j.a) { done(j.a); T('ask_answer', { answered_by: 'ai' }); } else viaLocal(); }).catch(viaLocal);
      else viaLocal();
    }
    function toggle(open) { T(open ? 'ask_open' : 'ask_close', {}); box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) setTimeout(function () { input.focus(); }, 200); }
    btn.addEventListener('click', function () { toggle(box.hidden); });
    $('header button', box).addEventListener('click', function () { toggle(false); btn.focus(); });
    d.addEventListener('pointerdown', function (e) { if (!box.hidden && !box.contains(e.target) && !btn.contains(e.target)) toggle(false); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle(false); btn.focus(); } });
    $('form', box).addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
    $$('.ask-sug button', box).forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
  })();

  /* ---------- phones: folded project copy opens on tap ---------- */
  $$('.pj-t > p:not(.kind)').forEach(function (p) { p.addEventListener('click', function () { p.classList.toggle('open'); }); });

  /* ---------- phones: floating buttons step aside while you read down, return when you scroll up ---------- */
  (function () {
    var ly = w.scrollY, acc = 0;
    w.addEventListener('scroll', function () {
      var y = w.scrollY, dy = y - ly; ly = y; acc = dy > 0 === acc > 0 ? acc + dy : dy;
      if (acc > 60 && y > 300) root.classList.add('reading'); else if (acc < -30 || y < 300) root.classList.remove('reading');
    }, { passive: true });
  })();
})();

/* ---------- header name: cycles through the name, the initials and the job titles, letter by letter ---------- */
(function () {
  'use strict';
  var bw = document.getElementById('bw'); if (!bw) return;
  var words = bw.getAttribute('data-w').split('|'), els = [], cur = 0;
  bw.textContent = '';
  words.forEach(function (w, k) {
    var s = document.createElement('span'); if (k) s.className = 'alt';
    w.split('').forEach(function (ch, i) { var c = document.createElement('i'); c.textContent = ch; c.style.setProperty('--i', i); s.appendChild(c); });
    bw.appendChild(s); els.push(s);
  });
  requestAnimationFrame(function () { els[0].classList.add('on'); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function () {
    if (document.hidden) return;
    var o = els[cur]; o.classList.remove('on'); o.classList.add('out');
    setTimeout(function () { o.classList.remove('out'); }, 900);
    cur = (cur + 1) % els.length; els[cur].classList.add('on');
  }, 3200);
})();

/* ---------- for whoever opens developer tools: the resume, as console tables ---------- */
(function () {
  'use strict';
  if (/bot|crawl|spider|lighthouse/i.test(navigator.userAgent) || !window.console || !console.table) return;
  var big = 'font:800 28px/1.2 system-ui;color:#0F5C45', tag = 'background:#10201B;color:#F0B429;padding:3px 10px;border-radius:99px;font:700 12px system-ui', h = 'font:700 14px system-ui;color:#D8402B;padding-top:8px', dim = 'color:#6b7a75;font:12px system-ui';
  fetch('/cv.json').then(function (r) { return r.json(); }).then(function (cv) {
    console.log('%cMostofa Tanim Anik', big);
    console.log('%cSenior Software Engineer%c  %c14 yrs%c  %c' + cv.n[0] + ' skills%c  %c' + cv.n[2] + ' projects%c  %c5.0 Fiverr Pro', tag, '', tag, '', tag, '', tag, '', tag);
    console.log('%cYou opened the console, so you are my kind of person. Here is the resume without the animations.', dim);
    console.log('%c— Experience', h); console.table(cv.experience);
    console.log('%c— Skills: ' + cv.n[0] + ' in ' + cv.n[1] + ' areas', h); console.table(cv.skills);
    console.log('%c— Selected projects', h); console.table(cv.projects);
    console.log('%c— Say hello', h); console.table(cv.contact);
    console.log('%cTry it:%c  mta.hire()   mta.resume()   mta.ask("does he know Shopify Functions?")', 'font:700 12px system-ui;color:#0F5C45', 'font:12px monospace');
    window.mta = {
      hire: function () { window.open(cv.contact[0].Link, '_blank'); return 'Opening WhatsApp. Good choice.'; },
      resume: function () { window.open(cv.contact[4].Link, '_blank'); return 'One PDF, coming up.'; },
      ask: function (q) { return fetch(window.MTA_ASK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: String(q) }) }).then(function (r) { return r.json(); }).then(function (x) { console.log('%cAI%c ' + (x.a || 'No answer this time.'), tag, 'font:13px system-ui'); }); }
    };
    if (window.mtaTrack) { var seenDev = false; window.addEventListener('resize', function () { if (!seenDev && window.outerWidth - window.innerWidth > 200) { seenDev = true; window.mtaTrack('devtools_open', {}); } }); }
  }).catch(function () {});
})();

/* ---------- "Are you a recruiter?": asked once, under the header. Yes opens the one-glance page, No closes it, silence lets it fade. ---------- */
(function () {
  'use strict';
  var d = document, page = d.body.getAttribute('data-page'), K = 'mta-rq';
  if (page === 'recruiter' || page === '404' || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return;
  try { if (localStorage.getItem(K)) return; } catch (e) { return; }
  var el = d.createElement('div'); el.className = 'rq'; el.setAttribute('role', 'status');
  el.innerHTML = '<i aria-hidden="true"></i><span>Are you a recruiter?</span><small>see everything in one glance</small><button type="button">Yes</button><button type="button">No</button>';
  var tm, T = function (n, p) { if (window.mtaTrack) window.mtaTrack(n, p); };
  function close(why) { clearTimeout(tm); el.classList.remove('in'); setTimeout(function () { el.remove(); }, 600); if (why !== 'timeout') try { localStorage.setItem(K, why); } catch (e) {} T('recruiter_prompt', { answer: why }); }
  setTimeout(function () {
    d.body.appendChild(el); void el.offsetWidth; el.classList.add('in'); T('recruiter_prompt', { answer: 'shown' });
    tm = setTimeout(function () { close('timeout'); }, 15000);
  }, d.documentElement.classList.contains('intro') ? 5200 : 1800);
  var b = el.querySelectorAll('button');
  b[0].addEventListener('click', function () { close('yes'); setTimeout(function () { location.href = '/recruiter.html'; }, 150); });
  b[1].addEventListener('click', function () { close('no'); });
})();

/* ---------- analytics events ----------
   Every interaction is pushed to window.dataLayer and, when they are loaded, sent to Google Analytics 4 and Microsoft Clarity.
   No typed text, names or contact details are ever sent: only what was used and how far the visitor got. */
(function () {
  'use strict';
  var w = window, d = document, page = (d.body && d.body.getAttribute('data-page')) || '', t0 = Date.now(), seen = {};
  w.dataLayer = w.dataLayer || [];
  function track(name, p) {
    p = p || {}; p.page_name = page;
    /* two fields every event carries, so reports read plainly: which family it belongs to and the one thing it was about */
    p.event_group = /^contact|resume|repo_|outbound/.test(name) ? 'Contact and downloads' : /^ask_/.test(name) ? 'AI assistant' : /^recruiter/.test(name) ? 'Recruiter mode' : /^game|explore|bug_|orbit|peek|receipt|demo/.test(name) ? 'Play and explore' : /^project|section|recommendation|faq|skills/.test(name) ? 'Content viewed' : /search|filter/.test(name) ? 'Search and filter' : /scroll|engaged|page_|text_copy/.test(name) ? 'Reading' : /vitals|error|not_found/.test(name) ? 'Site health' : 'Navigation';
    var dk = ['channel', 'project', 'section', 'card', 'question', 'suggestion', 'filter', 'item', 'answer', 'answered_by', 'label', 'target', 'repo', 'host', 'box', 'to', 'percent', 'seconds', 'widget', 'viewport'];
    for (var i = 0; i < dk.length; i++) if (p[dk[i]] !== undefined && p[dk[i]] !== '') { p.detail = String(p[dk[i]]); break; }
    if (!p.detail) p.detail = page || 'page'; /* never empty, or reports show (not set) */
    /* GA4 reads source, medium, campaign, term and content as where the visitor came from: never use them as field names here */
    try {
      w.dataLayer.push(Object.assign({ event: name }, p));
      if (typeof w.gtag === 'function') w.gtag('event', name, p);
      if (typeof w.clarity === 'function') w.clarity('event', name);
    } catch (e) {}
  }
  function once(key, name, p) { if (seen[key]) return; seen[key] = 1; track(name, p); }
  w.mtaTrack = track;
  function txt(el) { return (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function area(el) { var s = el.closest('header.top,footer,.contact,.hero,.ask,.hud,[id]'); return s ? (s.id || s.className.split(' ')[0]) : 'page'; }

  track('page_ready', { referrer_host: d.referrer ? d.referrer.split('/')[2] || '' : 'direct', viewport: w.innerWidth < 600 ? 'phone' : w.innerWidth < 1100 ? 'tablet' : w.innerWidth < 1900 ? 'desktop' : 'large', lang: (navigator.language || '').slice(0, 5), returning: (function () { try { var r = localStorage.getItem('mta-seen'); localStorage.setItem('mta-seen', '1'); return r ? 'yes' : 'no'; } catch (e) { return 'unknown'; } })() });
  if (page === '404') track('not_found', { path: location.pathname.slice(0, 80) });

  /* clicks: links, buttons, cards */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a,button,summary,.pj-t > p'); if (!a) return;
    var href = a.getAttribute && a.getAttribute('href') || '', where = area(a);
    if (a.tagName === 'A') {
      if (/wa\.me|whatsapp/.test(href)) track('contact_click', { channel: 'whatsapp', area: where });
      else if (/linkedin\.com/.test(href)) track('contact_click', { channel: /recommendations/.test(href) ? 'linkedin_recommendations' : 'linkedin', area: where });
      else if (/fiverr\.com/.test(href)) track('contact_click', { channel: 'fiverr', area: where });
      else if (/github\.com\/aniktanims\/?$/.test(href)) track('contact_click', { channel: 'github', area: where });
      else if (/github\.com/.test(href)) track('repo_click', { repo: href.split('/').slice(3, 5).join('/').slice(0, 80), area: where });
      else if (/\.pdf($|\?)/.test(href)) track('resume_download', { area: where });
      else if (/llms(-full)?\.txt/.test(href)) track('llms_click', { file: href });
      else if (a.classList.contains('rsw')) track('recruiter_toggle', { to: a.getAttribute('aria-checked') === 'true' ? 'off' : 'on' });
      else if (a.classList.contains('pk')) track('peek_click', { card: txt(a.querySelector('.pk-n') || a) });
      else if (a.classList.contains('skn')) track('skills_count_click', {});
      else if (a.classList.contains('mw')) track('project_click', { project: txt(a.querySelector('b,h3') || a) });
      else if (/^https?:/.test(href) && href.indexOf(location.host) < 0) track('outbound_click', { host: href.split('/')[2], area: where });
      else if (href.charAt(0) === '#') track('anchor_click', { target: href.slice(1), label: txt(a), area: where });
      else if (a.closest('.nav')) track('nav_click', { label: txt(a) });
      else if (a.closest('footer')) track('footer_click', { label: txt(a) });
      else if (a.classList.contains('btn')) track('cta_click', { label: txt(a), area: where });
      else track('link_click', { label: txt(a), to: href.slice(0, 60), area: where });
    } else if (a.tagName === 'SUMMARY') track('faq_toggle', { question: txt(a) });
    else if (a.tagName === 'P') track('project_text_expand', {});
    else if (a.id === 'burger') track('menu_toggle', {});
    else if (a.closest('.filters')) track('project_filter', { filter: txt(a) });
    else if (a.closest('.ask-sug')) track('ask_suggestion', { suggestion: txt(a) });
    else if (a.closest('.cs')) track('demo_toggle', { demo: 'checkout_studio' });
    else if (a.hasAttribute('data-bugs')) track('bug_game_start', {});
    else if (a.classList.contains('hud') || a.closest('.hud')) track('explore_open', {});
    else if (!a.classList.contains('askb') && !a.closest('.ask')) track('button_click', { label: txt(a), area: where });
  }, true);
  d.addEventListener('change', function (e) { var i = e.target; if (i.matches && i.matches('.cs input')) track('demo_toggle', { demo: 'checkout_studio', widget: i.getAttribute('data-w'), on: i.checked }); });

  /* searches: only that a search happened, how long the query was and how many results it left */
  ['q-skills', 'q-proj', 'q-faq'].forEach(function (id) {
    var el = d.getElementById(id), tm; if (!el) return;
    el.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { if (el.value.trim().length > 1) track('site_search', { box: id.slice(2), query_length: el.value.trim().length }); }, 1200); });
  });

  /* scroll depth */
  var marks = [25, 50, 75, 90, 100], maxd = 0;
  w.addEventListener('scroll', function () {
    var h = d.documentElement.scrollHeight - w.innerHeight; if (h < 200) return;
    var pc = Math.round(w.scrollY / h * 100); if (pc > maxd) maxd = pc;
    marks.forEach(function (m) { if (pc >= m) once('sd' + m, 'scroll_depth', { percent: m }); });
  }, { passive: true });

  /* sections and projects seen */
  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return; var el = en.target; io.unobserve(el);
        if (el.classList.contains('pj') || el.classList.contains('mw') || el.classList.contains('case')) track('project_view', { project: txt(el.querySelector('h3,b') || el) });
        else if (el.classList.contains('rec')) track('recommendation_view', {});
        else track('section_view', { section: el.id || txt(el.querySelector('h2') || el) });
      });
    }, { threshold: 0.4 });
    Array.prototype.forEach.call(d.querySelectorAll('main section[id], main section.sec, .contact, .pj, .mw, .case, .rec, .orbit, .numbers'), function (el) { io.observe(el); });
  }

  /* orbit and peek rail */
  var orb = d.getElementById('orbit'); if (orb) orb.addEventListener('pointerdown', function () { once('orb', 'orbit_spin', {}); });
  var rail = d.getElementById('peekrail'); if (rail) { rail.addEventListener('pointerdown', function () { once('rail', 'peek_drag', {}); }); }
  var rc = d.getElementById('receipt'); if (rc) rc.addEventListener('pointerdown', function () { once('rc', 'receipt_drag', {}); });

  /* engaged time, text copies, printing, tab visibility */
  [10, 30, 60, 120, 300, 600].forEach(function (s) { setTimeout(function () { if (!d.hidden) track('engaged_time', { seconds: s }); }, s * 1000); });
  d.addEventListener('copy', function () { track('text_copy', { length: String(w.getSelection ? w.getSelection() : '').length }); });
  w.addEventListener('beforeprint', function () { track('page_print', {}); });
  w.addEventListener('pagehide', function () { track('page_leave', { seconds: Math.round((Date.now() - t0) / 1000), max_scroll: maxd }); });
  w.addEventListener('error', function (e) { once('err' + e.lineno, 'js_error', { message: String(e.message).slice(0, 100), line: e.lineno || 0 }); });

  /* web vitals */
  try {
    var lcp = 0, cls = 0, inp = 0;
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { lcp = x.startTime; }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { if (!x.hadRecentInput) cls += x.value; }); }).observe({ type: 'layout-shift', buffered: true });
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { if (x.duration > inp) inp = x.duration; }); }).observe({ type: 'event', buffered: true, durationThreshold: 40 }); } catch (e) {}
    d.addEventListener('visibilitychange', function () { if (d.hidden) once('vit', 'web_vitals', { lcp_ms: Math.round(lcp), cls: Math.round(cls * 1000) / 1000, inp_ms: Math.round(inp) }); });
  } catch (e) {}
})();
