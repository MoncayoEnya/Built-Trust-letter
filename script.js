(function () {
  'use strict';
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total = slides.length, current = 0;
  var bar = document.getElementById('bar'), counter = document.getElementById('counter');
  var prev = document.getElementById('prev'), next = document.getElementById('next');
  var dotsWrap = document.getElementById('dots'), stage = document.getElementById('stage');
  var dots = [];

  slides.forEach(function (_, i) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'dot'; d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    d.addEventListener('click', function () { go(i); });
    dotsWrap.appendChild(d); dots.push(d);
  });

  function go(n) {
    if (n < 0 || n >= total) return;
    current = n;
    slides.forEach(function (s, i) {
      var active = i === n;
      s.classList.toggle('is-active', active);
      s.classList.toggle('is-before', i < n);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) { s.removeAttribute('inert'); s.scrollTop = 0; } else { s.setAttribute('inert', ''); }
    });
    dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === n ? 'true' : 'false'); });
    bar.style.width = ((n + 1) / total * 100) + '%';
    counter.textContent = (n + 1) + ' / ' + total;
    prev.disabled = n === 0; next.disabled = n === total - 1;
  }

  prev.addEventListener('click', function () { go(current - 1); });
  next.addEventListener('click', function () { go(current + 1); });
  document.querySelectorAll('[data-next]').forEach(function (b) {
    b.addEventListener('click', function () { go(current + 1); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') go(current + 1);
    else if (e.key === 'ArrowLeft') go(current - 1);
  });

  // swipe
  var sx = 0, sy = 0, tracking = false;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!tracking) return; tracking = false;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // promise cards
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('click', function () {
      c.setAttribute('aria-expanded', c.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
    });
  });

  // envelope
  var env = document.getElementById('envelope'), letter = document.getElementById('letter');
  var finalLine = document.getElementById('finalLine'), restart = document.getElementById('restart');
  env.addEventListener('click', function () {
    var open = env.getAttribute('aria-expanded') !== 'true';
    env.setAttribute('aria-expanded', open);
    letter.classList.toggle('show', open);
    letter.setAttribute('aria-hidden', open ? 'false' : 'true');
    finalLine.hidden = !open; restart.hidden = !open;
    if (open) document.dispatchEvent(new Event('letteropen'));
    if (open) setTimeout(function () { letter.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250);
  });

  function resetAll() {
    document.dispatchEvent(new Event('gamereset'));
    env.setAttribute('aria-expanded', 'false');
    letter.classList.remove('show'); letter.setAttribute('aria-hidden', 'true');
    finalLine.hidden = true; restart.hidden = true;
    document.querySelectorAll('.card').forEach(function (c) { c.setAttribute('aria-expanded', 'false'); });
  }
  restart.addEventListener('click', function () { resetAll(); go(0); });

  // optional soft sound (generated in-browser, off by default, no audio files)
  var soundBtn = document.getElementById('sound'), soundLabel = document.getElementById('soundLabel');
  var ctx = null, master = null, oscs = [], on = false;
  function startSound() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { soundLabel.textContent = 'Not supported'; return false; }
    if (!ctx) {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      [261.63, 329.63, 392.0, 523.25].forEach(function (f, i) { // soft C major pad
        var o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.05;
        l.frequency.value = 0.08 + i * 0.03; lg.gain.value = 0.025; l.connect(lg); lg.connect(g.gain);
        o.connect(g); g.connect(master); o.start(); l.start(); oscs.push(o, l);
      });
    }
    if (ctx.resume) ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 1.5);
    return true;
  }
  function stopSound() {
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  }
  soundBtn.addEventListener('click', function () {
    if (!on) { if (!startSound()) return; on = true; } else { stopSound(); on = false; }
    soundBtn.setAttribute('aria-pressed', on);
    soundLabel.textContent = on ? 'Sound on' : 'Sound off';
    soundBtn.setAttribute('aria-label', on ? 'Turn background sound off' : 'Turn soft background sound on');
  });

  go(0);
})();

(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var stars = [].slice.call(document.querySelectorAll('.star')), got = 0;
  var starEl = $('starCount'), found = $('found');
  function showStars() { starEl.textContent = '\u2726 ' + got + '/' + stars.length; }
  stars.forEach(function (s) {
    s.addEventListener('click', function () { got++; s.classList.add('got'); showStars(); });
  });

  var pace = $('pace'), out = $('paceOut');
  var words = ['Slow and steady', 'No rush', 'Still no rush', 'Take all the time you need', 'One day at a time \u2661'];
  pace.addEventListener('input', function () { out.textContent = words[pace.value]; });

  var cards = [].slice.call(document.querySelectorAll('.card')), seen = {}, cm = $('cardMeter');
  cards.forEach(function (c, i) {
    c.addEventListener('click', function () {
      seen[i] = true; var n = Object.keys(seen).length;
      cm.textContent = n === 4 ? 'Understanding goes both ways \u2661' : 'Tap each card \u2661 (' + n + ' of 4 opened)';
    });
  });

  var turn = $('turn'), chapter = $('chapter');
  turn.addEventListener('click', function () { chapter.hidden = false; turn.hidden = true; });

  var pts = [].slice.call(document.querySelectorAll('.point')), bm = $('buildMeter');
  function updatePts() {
    var n = pts.filter(function (p) { return p.getAttribute('aria-pressed') === 'true'; }).length;
    bm.textContent = n === 4 ? 'Built together \u2661' : 'Tap each one to build it together (' + n + ' of 4)';
  }
  pts.forEach(function (p) {
    p.addEventListener('click', function () {
      p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); updatePts();
    });
  });

  document.addEventListener('letteropen', function () {
    found.hidden = false;
    found.textContent = got === stars.length ? 'You found all ' + got + ' stars \u2661' : 'You found ' + got + ' of ' + stars.length + ' stars. Go back and look for the rest?';
    for (var i = 0; i < 16; i++) {
      var h = document.createElement('span');
      h.className = 'heart-fall'; h.textContent = '\u2661';
      h.style.left = Math.random() * 96 + 'vw'; h.style.fontSize = (14 + Math.random() * 14) + 'px';
      h.style.animationDuration = (3 + Math.random() * 2.5) + 's'; h.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.appendChild(h);
      setTimeout(function (el) { el.remove(); }.bind(null, h), 6500);
    }
  });

  document.addEventListener('gamereset', function () {
    got = 0; showStars(); found.hidden = true;
    stars.forEach(function (s) { s.classList.remove('got'); });
    pace.value = 0; out.textContent = words[0];
    seen = {}; cm.textContent = 'Tap each card \u2661 (0 of 4 opened)';
    chapter.hidden = true; turn.hidden = false;
    pts.forEach(function (p) { p.setAttribute('aria-pressed', 'false'); }); updatePts();
  });
})();

(function () {
  'use strict';
  var bq = document.getElementById('bouquet'), closeBtn = document.getElementById('bqClose');
  var again = document.getElementById('bqAgain'), total = document.querySelectorAll('.star').length, shown = false;
  function open() { bq.hidden = false; closeBtn.focus(); }
  function close() { bq.hidden = true; }
  function allFound() { return document.querySelectorAll('.star.got').length === total; }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.star') && allFound() && !shown) { shown = true; setTimeout(open, 700); }
    var s = e.target.closest('.sticker');
    if (s) {
      s.classList.remove('wiggle'); void s.offsetWidth; s.classList.add('wiggle');
      var b = document.createElement('span'); b.className = 'bubble'; b.textContent = s.getAttribute('data-say');
      s.appendChild(b); setTimeout(function () { b.remove(); }, 1200);
    }
  });
  closeBtn.addEventListener('click', close);
  bq.addEventListener('click', function (e) { if (e.target === bq) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  again.addEventListener('click', open);
  document.addEventListener('letteropen', function () { again.hidden = !allFound(); });
  document.addEventListener('gamereset', function () { shown = false; again.hidden = true; close(); });
})();

(function () {
  'use strict';
  var svg = document.getElementById('bqSvg');
  if (!svg) return;
  svg.addEventListener('click', function (e) {
    var r = svg.getBoundingClientRect(), k = 300 / r.width;
    var x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    for (var i = 0; i < 5; i++) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      p.setAttribute('class', 'fp'); p.setAttribute('cx', x + (Math.random() * 30 - 15)); p.setAttribute('cy', y);
      p.setAttribute('rx', 4); p.setAttribute('ry', 6); p.setAttribute('fill', i % 2 ? '#E3A0A6' : '#FFF7F1');
      p.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); p.style.setProperty('--d', (Math.random() * .4) + 's');
      p.style.animationIterationCount = '1'; p.style.animationDuration = '2.6s';
      svg.appendChild(p); setTimeout(function (el) { el.remove(); }.bind(null, p), 3200);
    }
  });
})();
