/* cn3 · shared/deck.js — the deck runtime used by every class.
   A class page only needs:   <script>Deck.start({ cls: 14 })</script>
   Responsibilities: build the chrome (caption, counter, chevrons, progress bar, side menu), turn every
   [data-s] element into a Reveal fragment, fill dividers + title timeline, drive captions, replay (R). */
window.Deck = (function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n) { return String(n).padStart(2, '0'); };

  var CHROME = '' +
    '<div class="foot">' +
    '<button class="mbtn" id="mbtn" title="সব slide (M)" aria-label="Menu"><i></i><i></i><i></i></button>' +
    '<div class="cap"><i></i><span id="cap"></span></div>' +
    '<span class="count" id="count"></span>' +
    '<button class="chev" id="prev" aria-label="Back"><svg viewBox="0 0 16 16"><polyline points="10,3 5,8 10,13"/></svg></button>' +
    '<button class="chev" id="next" aria-label="Next"><svg viewBox="0 0 16 16"><polyline points="6,3 11,8 6,13"/></svg></button>' +
    '</div><div class="bar" id="bar"></div><div class="scrim" id="scrim"></div>' +
    '<nav class="menu" id="menu"><div class="mh" id="mh"></div><div id="mlist"></div><div id="mclasses"></div></nav>';

  function start(opts) {
    var cls = opts.cls, C = window.COURSE;
    document.body.insertAdjacentHTML('beforeend', CHROME);
    document.getElementById('mh').textContent = 'CLASS ' + cls + ' · ALL SLIDES';

    /* diagrams (<seq>, <fsm>, <plot>, <win>, bit rows) */
    window.Diagrams.init();

    /* title timeline from the course map */
    document.querySelectorAll('.tl[data-fill]').forEach(function (tl) {
      var curCh = C.classes.filter(function (c) { return c.n === cls; })[0].ch;
      tl.innerHTML = C.classes.filter(function (c) { return c.ch === curCh; }).map(function (c) {
        var now = c.n === cls;
        return '<div class="n' + (now ? ' now' : '') + '"><div class="c">Class ' + c.n + (now ? ' <span class="today">আজ</span>' : '') + '</div><div class="t">' + c.short + '</div></div>';
      }).join('');
    });

    /* step markup → Reveal fragments */
    document.querySelectorAll('[data-s]').forEach(function (el) {
      el.classList.add('fragment');
      el.setAttribute('data-fragment-index', el.getAttribute('data-s'));
    });

    /* practice cards */
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.q button'); if (!b) return;
      e.stopPropagation();
      var q = b.closest('.q'); q.classList.toggle('open');
      b.textContent = q.classList.contains('open') ? 'Hide answer' : 'Show answer';
    });

    var slides = [].slice.call(document.querySelectorAll('.reveal .slides > section'));
    var titleOf = function (s) { return (s.querySelector('h2') || s.querySelector('h1')).textContent.replace(/\s+/g, ' ').trim(); };

    /* divider lists */
    slides.forEach(function (s, i) {
      if (!s.classList.contains('divider')) return;
      var ol = s.querySelector('.plist'), h = '';
      for (var j = i + 1; j < slides.length && !slides[j].classList.contains('divider'); j++)
        h += '<li><span>' + pad(j + 1) + '</span>' + titleOf(slides[j]) + '</li>';
      ol.innerHTML = h;
    });

    /* menu */
    var menu = document.getElementById('menu'), scrim = document.getElementById('scrim'), mlist = document.getElementById('mlist');
    var lastPart = null, mh = '';
    slides.forEach(function (s, i) {
      var part = s.dataset.part || 'Introduction';
      if (part !== lastPart) { mh += '<div class="sec">' + part + '</div>'; lastPart = part; }
      mh += '<button data-i="' + i + '"><span>' + pad(i + 1) + '</span>' + titleOf(s) + '</button>';
    });
    mlist.innerHTML = mh;
    document.getElementById('mclasses').innerHTML = C.classes.map(function (c, i) {
        var head = (i === 0 || C.classes[i - 1].ch !== c.ch) ? '<div class="sec">' + C.chapters[c.ch] + '</div>' : '';
        return head + '<a class="cl' + (c.n === cls ? ' on' : '') + '" href="../' + c.slug + '/index.html"><span>' + c.n + '</span>' + c.short + '</a>';
      }).join('') + '<a class="cl" href="../../index.html"><span>⌂</span>Course home</a>';
    mlist.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Reveal.slide(+b.dataset.i, 0, -1); closeMenu();
    });
    function openMenu() { menu.classList.add('open'); scrim.classList.add('open'); }
    function closeMenu() { menu.classList.remove('open'); scrim.classList.remove('open'); }
    function toggleMenu() { menu.classList.contains('open') ? closeMenu() : openMenu(); }
    document.getElementById('mbtn').onclick = toggleMenu;
    scrim.onclick = closeMenu;

    /* replay (R) */
    var replayTimer = null;
    function replay() {
      var f = Reveal.getIndices().f;
      if (f == null || f < 0) return;
      clearTimeout(replayTimer);
      Reveal.navigateFragment(-1);
      var i = 0;
      var step = function () { Reveal.navigateFragment(i); if (i++ < f) replayTimer = setTimeout(step, reduced ? 0 : 420); };
      replayTimer = setTimeout(step, reduced ? 0 : 300);
    }

    /* animations when a step appears */
    function animate(frags) {
      frags.forEach(function (fr) {
        var draws = fr.classList.contains('draw') ? [fr] : [].slice.call(fr.querySelectorAll('.draw'));
        draws.forEach(function (d) { d.classList.add('drawing'); setTimeout(function () { d.classList.remove('drawing'); }, reduced ? 0 : 650); });
        if (reduced) return;
        [].slice.call(fr.querySelectorAll('.dot')).forEach(function (dot) {
          var am = dot.querySelector('animateMotion'); if (!am) return;
          var dur = parseFloat(am.getAttribute('dur')) * 1000;
          dot.classList.add('run');
          try { am.beginElement(); } catch (e) {}
          clearTimeout(dot._t); dot._t = setTimeout(function () { dot.classList.remove('run'); }, dur + 120);
        });
      });
    }

    /* chrome state */
    var capEl = document.getElementById('cap'), countEl = document.getElementById('count'), bar = document.getElementById('bar');
    var stepCounts = [], totalSteps = 1;
    function computeSteps() {
      stepCounts = slides.map(function (s) {
        var set = {}; [].forEach.call(s.querySelectorAll('.fragment'), function (f) { set[f.getAttribute('data-fragment-index')] = 1; });
        return Object.keys(set).length;
      });
      totalSteps = stepCounts.reduce(function (a, n) { return a + n + 1; }, 0);
    }
    function setCaption(t) {
      if (capEl.textContent === t) return;
      if (reduced) { capEl.textContent = t; return; }
      capEl.classList.add('swap');
      clearTimeout(capEl._t); capEl._t = setTimeout(function () { capEl.textContent = t; capEl.classList.remove('swap'); }, 150);
    }
    function update() {
      var cur = Reveal.getCurrentSlide(); if (!cur) return;
      var h = Reveal.getIndices().h, f = Reveal.getIndices().f; if (f == null) f = -1;
      var cap = cur.dataset.cap || '', best = -1;
      [].forEach.call(cur.querySelectorAll('.fragment.visible[data-cap]'), function (el) {
        var k = +el.getAttribute('data-fragment-index'); if (k >= best) { best = k; cap = el.dataset.cap; }
      });
      setCaption(cap);
      var lis = [].slice.call(cur.querySelectorAll('.bul li')), vis = lis.filter(function (l) { return l.classList.contains('visible'); });
      var last = vis[vis.length - 1];
      lis.forEach(function (l) { l.classList.toggle('cur', l === last); l.classList.toggle('past', vis.indexOf(l) > -1 && l !== last); });
      countEl.textContent = pad(h + 1) + ' / ' + pad(slides.length);
      var before = 0; for (var i = 0; i < h; i++) before += stepCounts[i] + 1;
      var pos = before + (f + 1);
      bar.style.width = (totalSteps > 1 ? pos / (totalSteps - 1) * 100 : 100) + '%';
      document.getElementById('prev').disabled = (h === 0 && f < 0);
      document.getElementById('next').disabled = (h === slides.length - 1 && f >= stepCounts[h] - 1);
      document.body.classList.toggle('dark', cur.classList.contains('dark'));
      [].forEach.call(mlist.querySelectorAll('button'), function (b) { b.classList.toggle('on', +b.dataset.i === h); });
    }
    document.getElementById('prev').onclick = function () { Reveal.prev(); };
    document.getElementById('next').onclick = function () { Reveal.next(); };

    Reveal.initialize({
      hash: true, fragmentInURL: true, respondToHashChanges: true,
      width: 1280, height: 720, margin: 0.03, center: false,
      controls: false, progress: false, slideNumber: false, overview: false, scrollActivationWidth: null,
      transition: reduced ? 'none' : 'fade', backgroundTransition: reduced ? 'none' : 'fade', transitionSpeed: 'fast',
      keyboard: { 77: toggleMenu, 82: replay, 27: closeMenu }
    }).then(function () {
      computeSteps(); update();
      Reveal.on('slidechanged', update);
      Reveal.on('fragmentshown', function (e) { animate(e.fragments || [e.fragment]); update(); });
      Reveal.on('fragmenthidden', update);
    });
  }
  return { start: start };
})();
