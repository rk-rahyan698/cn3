/* cn3 · shared/diagrams.js
   Declarative SVG diagram components. Write a custom tag in a slide, it is replaced by an inline <svg>
   before Reveal starts. Every child that has an  s="N"  attribute becomes build step N (fade-in, lines draw
   themselves, a dot travels along data arrows).  See docs/components.md for the full reference.

     <seq>   timeline / sequence diagram   children: <msg> <pkt> <note> <brace>
     <win>   row of sequence-number cells (sliding window)
     <fsm>   finite-state machine          children: <st> <ed>
     <plot>  line chart                    children: <ser> <hl> <vl> <pt> <zone>
     .brow[data-bits]  binary rows (checksum slides)
*/
(function () {
  'use strict';

  var DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <marker id="ah"  viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#141414"/></marker>
    <marker id="ahB" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#3b6ea5"/></marker>
    <marker id="ahR" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#b4533f"/></marker>
    <marker id="ahG" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#4a7c4e"/></marker>
    <marker id="ahg" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#a8a69f"/></marker>
  </defs>
  <symbol id="stack5" viewBox="0 0 120 150">
    <rect x="1" y="1"   width="118" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <rect x="1" y="31"  width="118" height="28" rx="6" fill="#161616"/>
    <rect x="1" y="61"  width="118" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <rect x="1" y="91"  width="118" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <rect x="1" y="121" width="118" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <text x="60" y="19"  text-anchor="middle" style="font-size:12px">application</text>
    <text x="60" y="49"  text-anchor="middle" style="font-size:12px;font-weight:600;fill:#fff">transport</text>
    <text x="60" y="79"  text-anchor="middle" style="font-size:12px">network (IP)</text>
    <text x="60" y="109" text-anchor="middle" style="font-size:12px">data link</text>
    <text x="60" y="139" text-anchor="middle" style="font-size:12px">physical</text>
  </symbol>
  <symbol id="stack3" viewBox="0 0 90 90">
    <rect x="1" y="1"  width="88" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <rect x="1" y="31" width="88" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <rect x="1" y="61" width="88" height="28" rx="6" fill="#fff" stroke="#141414" stroke-width="1.5"/>
    <text x="45" y="19" text-anchor="middle" style="font-size:11px">network</text>
    <text x="45" y="49" text-anchor="middle" style="font-size:11px">data link</text>
    <text x="45" y="79" text-anchor="middle" style="font-size:11px">physical</text>
  </symbol>
</svg>`;

  /* ---------- helpers ---------- */
  var A = function (el, n, d) { return el.hasAttribute(n) ? el.getAttribute(n) : d; };
  var N = function (el, n, d) { return el.hasAttribute(n) ? parseFloat(el.getAttribute(n)) : d; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var escA = function (s) { return esc(s).replace(/"/g, '&quot;'); };
  var f = function (v) { return Math.round(v * 10) / 10; };
  var COLOR = { r: 'tR', b: 'tB', g: 'tG', m: 'm' };
  var LINE = { r: 'lR', b: 'lB', k: 'ln', g: 'lG', m: 'lg' };
  var HEAD = { r: 'url(#ahR)', b: 'url(#ahB)', k: 'url(#ah)', g: 'url(#ahG)', m: 'url(#ahg)' };

  /* *bold red* inside a label */
  function rich(s) { return esc(s).replace(/\*([^*]+)\*/g, '<tspan class="b tR">$1</tspan>'); }

  /* group with optional build step + caption */
  function G(inner, el, extra) {
    var s = el && el.hasAttribute && el.hasAttribute('s') ? ' data-s="' + el.getAttribute('s') + '"' : '';
    var c = el && el.hasAttribute && el.hasAttribute('cap') ? ' data-cap="' + escA(el.getAttribute('cap')) + '"' : '';
    return '<g' + s + c + (extra || '') + '>' + inner + '</g>';
  }

  /* multi-line text block centred on (x,y); a line that is just "-" becomes a rule */
  function block(lines, x, y, anchor, cls, lh) {
    lh = lh || 14;
    var cw = /\bsq\b/.test(cls) ? 7.8 : 6.9;
    var out = '', n = lines.length, maxw = 0;
    lines.forEach(function (t) { maxw = Math.max(maxw, t.length); });
    lines.forEach(function (t, i) {
      var yy = y + (i - (n - 1) / 2) * lh + 3.5;
      if (t === '-') {
        var w = maxw * cw;
        var x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
        out += '<path class="ln" style="stroke-width:1" d="M' + f(x0) + ',' + f(yy - 4) + ' h' + f(w) + '"/>';
      } else {
        out += '<text x="' + f(x) + '" y="' + f(yy) + '" text-anchor="' + anchor + '" class="' + cls + '">' + rich(t) + '</text>';
      }
    });
    return out;
  }

  function mount(el, svg) {
    var d = document.createElement('div');
    d.innerHTML = svg;
    el.replaceWith(d.firstElementChild);
  }

  /* =====================================================================
     <seq hosts="Sender|Receiver" rows="8" rowh="34" w="600" ml="120" mr="120" time>
       <msg  s f t y dy l k lost hl lp cap>          arrow between hosts (k: d data=blue, a ack=ink, g grey)
       <pkt  s f t y dy tx l k cap>               parallelogram (packet occupying tx rows of the link)
       <note s h y l c side cap>                  text beside a lifeline (c: r b g m)
       <brace s y dy l h side c>                  vertical bracket beside a lifeline
     ===================================================================== */
  function seq(el) {
    var hosts = A(el, 'hosts', 'Sender|Receiver').split('|');
    var n = hosts.length, W = N(el, 'w', 600), rowh = N(el, 'rowh', 34);
    var mL = N(el, 'ml', 120), mR = N(el, 'mr', 120), top = 46;
    var kids = Array.prototype.slice.call(el.querySelectorAll('*'));
    var rows = N(el, 'rows', 0);
    if (!rows) kids.forEach(function (c) { rows = Math.max(rows, N(c, 'y', 0) + Math.max(N(c, 'dy', 1), 0) + N(c, 'tx', 0) + 0.6); });
    var H = top + rows * rowh + 22;
    var xs = hosts.map(function (_, i) { return n === 1 ? W / 2 : mL + i * (W - mL - mR) / (n - 1); });
    var Y = function (r) { return top + r * rowh; };
    var out = '';
    hosts.forEach(function (h, i) {
      out += '<text x="' + f(xs[i]) + '" y="22" text-anchor="middle" class="b">' + esc(h) + '</text>' +
             '<path class="ln" d="M' + f(xs[i]) + ',32 V' + f(H - 6) + '"/>';
    });
    if (el.hasAttribute('time')) out += '<text x="' + f(xs[0] - 12) + '" y="' + f(H - 8) + '" text-anchor="end" class="sq" style="fill:#6e6d69">time ↓</text>';

    kids.forEach(function (c) {
      var tag = c.tagName, g = '';
      if (tag === 'MSG') {
        var fr = N(c, 'f', 0), to = N(c, 't', 1), y = N(c, 'y', 0), dy = N(c, 'dy', 1);
        var x1 = xs[fr], x2 = xs[to], y1 = Y(y), y2 = Y(y + dy);
        var lost = c.hasAttribute('lost'), k = A(c, 'k', 'd'), hl = c.hasAttribute('hl');
        var col = hl ? 'r' : k === 'a' ? 'k' : k === 'g' ? 'm' : 'b';
        var t = lost ? 0.55 : 1, ex = x1 + (x2 - x1) * t, ey = y1 + (y2 - y1) * t;
        var d = 'M' + f(x1) + ',' + f(y1) + ' L' + f(ex) + ',' + f(ey);
        g += '<path class="' + LINE[lost ? 'r' : col] + ' draw' + (k === 'g' ? ' dash' : '') + '" pathLength="1" d="' + d + '"' + (lost ? '' : ' marker-end="' + HEAD[col] + '"') + '/>';
        if (lost) g += '<text x="' + f(ex + (x2 > x1 ? 8 : -8)) + '" y="' + f(ey + 6) + '" text-anchor="middle" class="b tR" style="font-size:19px">✕</text>';
        var lab = A(c, 'l', '');
        if (lab) {
          var lpf = N(c, 'lp', 0.5), mx = x1 + (ex - x1) * lpf, my = y1 + (ey - y1) * lpf;
          g += '<text x="' + f(mx) + '" y="' + f(my - 7) + '" text-anchor="middle" class="sq halo ' + (hl ? 'tR' : k === 'a' ? '' : k === 'g' ? 'm' : 'tB') + '">' + rich(lab) + '</text>';
        }
        if (k !== 'g') g += '<circle class="dot" r="5"><animateMotion dur="' + (A(c, 'dur', '0.9')) + 's" fill="freeze" begin="indefinite" path="' + d + '"/></circle>';
      } else if (tag === 'PKT') {
        var pf = N(c, 'f', 0), pt = N(c, 't', 1), py = N(c, 'y', 0), pdy = N(c, 'dy', 1), tx = N(c, 'tx', 0.4);
        var ax = xs[pf], bx = xs[pt];
        var pk = A(c, 'k', 'd'), cls = c.hasAttribute('hl') ? 'pktR' : pk === 'a' ? 'pktA' : 'pkt';
        g += '<path class="' + cls + '" d="M' + f(ax) + ',' + f(Y(py)) + ' L' + f(ax) + ',' + f(Y(py + tx)) + ' L' + f(bx) + ',' + f(Y(py + pdy + tx)) + ' L' + f(bx) + ',' + f(Y(py + pdy)) + ' Z"/>';
        var pl = A(c, 'l', '');
        if (pl) g += '<text x="' + f((ax + bx) / 2) + '" y="' + f(Y(py + pdy / 2 + tx / 2) - 2) + '" text-anchor="middle" class="sq halo">' + rich(pl) + '</text>';
        g += '<circle class="dot" r="5"><animateMotion dur="1s" fill="freeze" begin="indefinite" path="M' + f(ax) + ',' + f(Y(py + tx / 2)) + ' L' + f(bx) + ',' + f(Y(py + pdy + tx / 2)) + '"/></circle>';
      } else if (tag === 'NOTE') {
        var h = N(c, 'h', 0), ny = N(c, 'y', 0), side = A(c, 'side', h === 0 ? 'l' : 'r');
        var col2 = COLOR[A(c, 'c', '')] || '';
        var nx = xs[h] + (side === 'l' ? -11 : 11);
        g += '<circle cx="' + f(xs[h]) + '" cy="' + f(Y(ny)) + '" r="3" fill="#141414"/>';
        g += block(A(c, 'l', '').split('|'), nx, Y(ny), side === 'l' ? 'end' : 'start', 'sq halo ' + col2, 15);
      } else if (tag === 'BRACE') {
        var bh = N(c, 'h', 0), by = N(c, 'y', 0), bdy = N(c, 'dy', 1), bs = A(c, 'side', 'l');
        var bx2 = xs[bh] + (bs === 'l' ? -N(c, 'off', 66) : N(c, 'off', 66)), sg = bs === 'l' ? 1 : -1;
        var bc = A(c, 'c', 'r');
        g += '<path class="' + LINE[bc] + '" d="M' + f(bx2 + 5 * sg) + ',' + f(Y(by)) + ' H' + f(bx2) + ' V' + f(Y(by + bdy)) + ' H' + f(bx2 + 5 * sg) + '"/>';
        g += '<text x="' + f(bx2 - 7 * sg) + '" y="' + f(Y(by + bdy / 2) + 4) + '" text-anchor="' + (bs === 'l' ? 'end' : 'start') + '" class="sq b ' + COLOR[bc] + '">' + esc(A(c, 'l', '')) + '</text>';
      } else return;
      out += G(g, c);
    });
    mount(el, '<svg viewBox="0 0 ' + W + ' ' + f(H) + '" class="seqsvg">' + out + '</svg>');
  }

  /* =====================================================================
     <win cells="aaassuunn" start="0" n="4" base="3" next="5" legend="a s u n" bl="send_base" nl="nextseqnum" s>
       cell codes: a ACKed · s sent-not-ACKed · u usable · n not usable · r received out-of-order
     ===================================================================== */
  var LEG = { a: 'already ACKed', s: 'sent, not yet ACKed ("in-flight")', u: 'usable, not yet sent', n: 'not usable', r: 'received out-of-order (buffered)', d: 'received & ACKed' };
  var CELL = { a: 'cA', s: 'cS', u: 'cU', n: 'cN', r: 'cR', d: 'cA' };
  function win(el) {
    var cells = A(el, 'cells', ''), L = cells.length, start = N(el, 'start', 0);
    var cw = N(el, 'cw', 34), gap = 3, step = cw + gap;
    var lab = A(el, 'labels', null), labels = lab ? lab.split(',') : null;
    var W = Math.max(N(el, 'w', 460), L * step + 60), x0 = (W - L * step + gap) / 2, yC = 46;
    var base = el.hasAttribute('base') ? N(el, 'base', 0) : null, nxt = el.hasAttribute('next') ? N(el, 'next', 0) : null, n = N(el, 'n', 0);
    var out = '';
    if (base !== null && n > 0) {
      var xa = x0 + (base - start) * step, xb = x0 + (base - start + n - 1) * step + cw;
      out += '<path class="lB" d="M' + f(xa) + ',' + (yC - 8) + ' V' + (yC - 14) + ' H' + f(xb) + ' V' + (yC - 8) + '"/>' +
             '<text x="' + f((xa + xb) / 2) + '" y="' + (yC - 22) + '" text-anchor="middle" class="mi b tB">' + esc(A(el, 'wl', 'window size N = ' + n)) + '</text>';
    }
    for (var i = 0; i < L; i++) {
      var ch = cells[i], x = x0 + i * step;
      out += '<rect x="' + f(x) + '" y="' + yC + '" width="' + cw + '" height="34" rx="6" class="' + (CELL[ch] || 'cN') + '"/>' +
             '<text x="' + f(x + cw / 2) + '" y="' + (yC + 22) + '" text-anchor="middle" class="mi">' + esc(labels ? labels[i] : start + i) + '</text>';
    }
    var yM = yC + 34, hasM = false;
    var mark = function (idx, text, cls) {
      var cx = x0 + (idx - start) * step + cw / 2;
      hasM = true;
      return '<path d="M' + f(cx) + ',' + (yM + 5) + ' l-6,10 h12 z" fill="#141414"/><text x="' + f(cx) + '" y="' + (yM + 29) + '" text-anchor="middle" class="mi b ' + (cls || '') + '">' + esc(text) + '</text>';
    };
    if (base !== null && A(el, 'bl', 'send_base')) out += mark(base, A(el, 'bl', 'send_base'), 'tB');
    if (nxt !== null) out += mark(nxt, A(el, 'nl', 'nextseqnum'), 'tR');
    var yL = yM + (hasM ? 48 : 18), legend = A(el, 'legend', '').split(' ').filter(Boolean);
    legend.forEach(function (c, i) {
      out += '<rect x="' + f(x0) + '" y="' + (yL + i * 21 - 10) + '" width="13" height="13" rx="3" class="' + CELL[c] + '"/><text x="' + f(x0 + 20) + '" y="' + (yL + i * 21) + '" class="mi" style="font-size:11.5px">' + esc(LEG[c]) + '</text>';
    });
    var H = yL + (legend.length ? legend.length * 21 : 0) + 6;
    mount(el, '<svg viewBox="0 0 ' + f(W) + ' ' + f(H) + '" class="winsvg">' + G(out, el) + '</svg>');
  }

  /* =====================================================================
     <fsm w="680" h="300">
       <st id x y l="Wait for call|from above" w h init s>
       <ed from to l="event|-|action" bend loop="t|b|l|r" ls="l|r|t|b" lx ly lp c s cap>
       <lb x y l a c s>                            free text label
     ===================================================================== */
  function clip(o, dx, dy) {
    var hw = o.w / 2, hh = o.h / 2, t = Math.min(dx === 0 ? 1e9 : hw / Math.abs(dx), dy === 0 ? 1e9 : hh / Math.abs(dy));
    return { x: o.x + dx * t, y: o.y + dy * t };
  }
  function fsm(el) {
    var W = N(el, 'w', 640), H = N(el, 'h', 300), st = {}, kids = Array.prototype.slice.call(el.querySelectorAll('*')), out = '';
    kids.forEach(function (c) {
      if (c.tagName === 'LB') {   /* free label: <lb x y l="a|b" c="r|b|g|m" a="start|middle|end" s> */
        out += G(block(A(c, 'l', '').split('|'), N(c, 'x', 0), N(c, 'y', 0), A(c, 'a', 'middle'), 'sl ' + (c.hasAttribute('c') ? COLOR[A(c, 'c', 'm')] : '') + ' b'), c);
        return;
      }
      if (c.tagName !== 'ST') return;
      var o = { id: A(c, 'id', ''), x: N(c, 'x', 0), y: N(c, 'y', 0), w: N(c, 'w', 140), h: N(c, 'h', 48), l: A(c, 'l', '') };
      st[o.id] = o;
      var lines = o.l.split('|'), g = '<rect x="' + f(o.x - o.w / 2) + '" y="' + f(o.y - o.h / 2) + '" width="' + o.w + '" height="' + o.h + '" rx="10" class="o"/>';
      lines.forEach(function (t, i) { g += '<text x="' + f(o.x) + '" y="' + f(o.y + (i - (lines.length - 1) / 2) * 14 + 4) + '" text-anchor="middle" class="sl">' + esc(t) + '</text>'; });
      if (c.hasAttribute('init')) {
        var sx = o.x - o.w / 2 - 36, sy = o.y - o.h / 2 - 28;
        g += '<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="3.5" fill="#141414"/><path class="ln" d="M' + f(sx) + ',' + f(sy) + ' L' + f(o.x - o.w / 2 + 8) + ',' + f(o.y - o.h / 2 + 3) + '" marker-end="url(#ah)"/>';
      }
      out += G(g, c);
    });
    kids.forEach(function (c) {
      if (c.tagName !== 'ED') return;
      var a = st[A(c, 'from', '')], b = st[A(c, 'to', '')], lines = A(c, 'l', '').split('|'), cc = A(c, 'c', 'k');
      var maxw = 0; lines.forEach(function (t) { maxw = Math.max(maxw, t.length); });
      var w = maxw * 6.9, h = lines.length * 14, d, lx, ly, anchor = 'middle';
      if (a === b) {
        var hw = a.w / 2, hh = a.h / 2, side = A(c, 'loop', 't');
        if (side === 't') { d = 'M' + f(a.x - hw * .45) + ',' + f(a.y - hh) + ' C' + f(a.x - hw * .95) + ',' + f(a.y - hh - 50) + ' ' + f(a.x + hw * .95) + ',' + f(a.y - hh - 50) + ' ' + f(a.x + hw * .45) + ',' + f(a.y - hh); lx = a.x; ly = a.y - hh - 42 - h / 2; }
        else if (side === 'b') { d = 'M' + f(a.x + hw * .45) + ',' + f(a.y + hh) + ' C' + f(a.x + hw * .95) + ',' + f(a.y + hh + 50) + ' ' + f(a.x - hw * .95) + ',' + f(a.y + hh + 50) + ' ' + f(a.x - hw * .45) + ',' + f(a.y + hh); lx = a.x; ly = a.y + hh + 42 + h / 2; }
        else if (side === 'l') { d = 'M' + f(a.x - hw) + ',' + f(a.y - hh * .5) + ' C' + f(a.x - hw - 64) + ',' + f(a.y - hh * 1.8) + ' ' + f(a.x - hw - 64) + ',' + f(a.y + hh * 1.8) + ' ' + f(a.x - hw) + ',' + f(a.y + hh * .5); lx = a.x - hw - 52; ly = a.y; anchor = 'end'; }
        else { d = 'M' + f(a.x + hw) + ',' + f(a.y + hh * .5) + ' C' + f(a.x + hw + 64) + ',' + f(a.y + hh * 1.8) + ' ' + f(a.x + hw + 64) + ',' + f(a.y - hh * 1.8) + ' ' + f(a.x + hw) + ',' + f(a.y - hh * .5); lx = a.x + hw + 52; ly = a.y; anchor = 'start'; }
      } else {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), bend = N(c, 'bend', 0);
        var nx = dy / len, ny = -dx / len, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var cx = mx + nx * bend, cy = my + ny * bend;
        var p0 = clip(a, cx - a.x, cy - a.y), p1 = clip(b, cx - b.x, cy - b.y);
        d = 'M' + f(p0.x) + ',' + f(p0.y) + ' Q' + f(cx) + ',' + f(cy) + ' ' + f(p1.x) + ',' + f(p1.y);
        var t = N(c, 'lp', 0.5), bx = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * cx + t * t * p1.x, by = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * cy + t * t * p1.y;
        var lnx, lny;
        if (bend !== 0) { var sg = bend > 0 ? 1 : -1; lnx = nx * sg; lny = ny * sg; }
        else if (Math.abs(ny) < 0.25) { lnx = 1; lny = 0; }
        else if (ny < 0) { lnx = nx; lny = ny; } else { lnx = -nx; lny = -ny; }
        var off = Math.abs(lnx) * (w / 2 + 9) + Math.abs(lny) * (h / 2 + 7);
        lx = bx + lnx * off; ly = by + lny * off;
      }
      if (c.hasAttribute('ls') && a !== b) {   /* force label side: l r t b */
        var o2 = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] }[A(c, 'ls', 'r')];
        var offs = Math.abs(o2[0]) * (w / 2 + 9) + Math.abs(o2[1]) * (h / 2 + 7);
        lx = (a.x + b.x) / 2 + o2[0] * offs; ly = (a.y + b.y) / 2 + o2[1] * offs;
      }
      lx += N(c, 'lx', 0); ly += N(c, 'ly', 0);
      var g = '<path class="' + LINE[cc] + ' draw" style="stroke-width:1.6" pathLength="1" d="' + d + '" marker-end="' + HEAD[cc] + '"/>' +
              block(lines, lx, ly, anchor, 'fl halo' + (cc === 'r' ? ' tR' : cc === 'b' ? ' tB' : cc === 'g' ? ' tG' : ''));
      out += G(g, c);
    });
    mount(el, '<svg viewBox="0 0 ' + W + ' ' + H + '" class="fsmsvg">' + out + '</svg>');
  }

  /* =====================================================================
     <plot w h xmin xmax ymin ymax xt yt xlab xl="x title" yl="y title">
       <ser pts="x,y x,y …" c="b|r|k|g" l="label" lx ly dots s>
       <hl y l c s> <vl x l c s> <pt x y l c s dx dy> <zone x1 x2 l c s>
     ===================================================================== */
  var ZONE = { b: '#dde6f0', r: '#f3ddd6', g: '#e2ede2', k: '#ecebe6' };
  function plot(el) {
    var W = N(el, 'w', 620), H = N(el, 'h', 340), ml = N(el, 'ml', 58), mr = 22, mt = 20, mb = 50;
    var x0 = N(el, 'xmin', 0), x1 = N(el, 'xmax', 10), y0 = N(el, 'ymin', 0), y1 = N(el, 'ymax', 10), xt = N(el, 'xt', 1), yt = N(el, 'yt', 1), xlab = N(el, 'xlab', xt);
    var X = function (v) { return ml + (v - x0) / (x1 - x0) * (W - ml - mr); }, Y = function (v) { return H - mb - (v - y0) / (y1 - y0) * (H - mb - mt); };
    var out = '', v, kids = Array.prototype.slice.call(el.querySelectorAll('*'));
    kids.forEach(function (c) { if (c.tagName === 'ZONE') out += G('<rect x="' + f(X(N(c, 'x1', 0))) + '" y="' + mt + '" width="' + f(X(N(c, 'x2', 0)) - X(N(c, 'x1', 0))) + '" height="' + (H - mb - mt) + '" fill="' + (ZONE[A(c, 'c', 'k')] || ZONE.k) + '" opacity=".75"/><text x="' + f((X(N(c, 'x1', 0)) + X(N(c, 'x2', 0))) / 2) + '" y="' + (mt + 14) + '" text-anchor="middle" class="mi b ' + (COLOR[A(c, 'c', 'k')] || '') + '">' + esc(A(c, 'l', '')) + '</text>', c); });
    for (v = y0; v <= y1 + 1e-9; v += yt) out += '<path class="grid" d="M' + ml + ',' + f(Y(v)) + ' H' + (W - mr) + '"/><text x="' + (ml - 8) + '" y="' + f(Y(v) + 4) + '" text-anchor="end" class="m">' + v + '</text>';
    for (v = x0; v <= x1 + 1e-9; v += xt) {
      out += '<path class="axis" style="stroke-width:1" d="M' + f(X(v)) + ',' + (H - mb) + ' v4"/>';
      if (Math.abs(((v - x0) / xlab) - Math.round((v - x0) / xlab)) < 1e-6) out += '<text x="' + f(X(v)) + '" y="' + (H - mb + 18) + '" text-anchor="middle" class="m">' + v + '</text>';
    }
    out += '<path class="axis" d="M' + ml + ',' + mt + ' V' + (H - mb) + ' H' + (W - mr) + '"/>';
    out += '<text x="' + f((ml + W - mr) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" class="mi">' + esc(A(el, 'xl', '')) + '</text>';
    out += '<text transform="translate(14,' + f((mt + H - mb) / 2) + ') rotate(-90)" text-anchor="middle" class="mi">' + esc(A(el, 'yl', '')) + '</text>';
    kids.forEach(function (c) {
      var tag = c.tagName, g = '', col = A(c, 'c', 'b');
      if (tag === 'SER') {
        var pts = A(c, 'pts', '').trim().split(/\s+/).map(function (p) { var q = p.split(','); return [parseFloat(q[0]), parseFloat(q[1])]; });
        var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + f(X(p[0])) + ',' + f(Y(p[1])); }).join(' ');
        g += '<path class="' + LINE[col] + ' draw" style="stroke-width:2.4" pathLength="1" d="' + d + '"/>';
        if (!c.hasAttribute('nodots')) pts.forEach(function (p) { g += '<circle cx="' + f(X(p[0])) + '" cy="' + f(Y(p[1])) + '" r="3.2" fill="' + (col === 'r' ? '#b4533f' : col === 'k' ? '#141414' : col === 'g' ? '#4a7c4e' : '#3b6ea5') + '"/>'; });
        if (A(c, 'l', '')) g += '<text x="' + f(X(N(c, 'lx', pts[pts.length - 1][0])) + 6) + '" y="' + f(Y(N(c, 'ly', pts[pts.length - 1][1])) - 8) + '" class="mi b halo ' + (COLOR[col] || '') + '">' + esc(A(c, 'l', '')) + '</text>';
      } else if (tag === 'HL') {
        var yy = N(c, 'y', 0);
        g += '<path class="' + LINE[col === 'b' ? 'k' : col] + ' dash" style="stroke-width:1.6" d="M' + ml + ',' + f(Y(yy)) + ' H' + (W - mr) + '"/><text x="' + (W - mr - 4) + '" y="' + f(Y(yy) - 6) + '" text-anchor="end" class="mi b halo ' + (COLOR[col] || '') + '">' + esc(A(c, 'l', '')) + '</text>';
      } else if (tag === 'VL') {
        var xx = N(c, 'x', 0);
        g += '<path class="' + LINE[col === 'b' ? 'k' : col] + ' dash" style="stroke-width:1.6" d="M' + f(X(xx)) + ',' + mt + ' V' + (H - mb) + '"/><text x="' + f(X(xx) + 5) + '" y="' + (mt + 12) + '" class="mi b halo ' + (COLOR[col] || '') + '">' + esc(A(c, 'l', '')) + '</text>';
      } else if (tag === 'PT') {
        var px = N(c, 'x', 0), py = N(c, 'y', 0);
        g += '<circle cx="' + f(X(px)) + '" cy="' + f(Y(py)) + '" r="6" fill="none" stroke="' + (col === 'r' ? '#b4533f' : '#3b6ea5') + '" stroke-width="2.5"/><text x="' + f(X(px) + N(c, 'dx', 10)) + '" y="' + f(Y(py) + N(c, 'dy', -10)) + '" class="mi b halo ' + (COLOR[col] || '') + '">' + esc(A(c, 'l', '')) + '</text>';
      } else return;
      out += G(g, c);
    });
    mount(el, '<svg viewBox="0 0 ' + W + ' ' + H + '" class="plotsvg">' + out + '</svg>');
  }

  /* =====================================================================
     .brow[data-bits]  — one binary row (used by the checksum slides)
     ===================================================================== */
  function bitRows(root) {
    root.querySelectorAll('.brow[data-bits]').forEach(function (r) {
      var bits = r.dataset.bits.padStart(17, ' '), flips = (r.dataset.flip || '').split(',').filter(Boolean).map(Number);
      var h = '<span class="lab">' + r.dataset.label + '</span>';
      for (var i = 0; i < 17; i++) {
        var fromRight = 16 - i, ch = bits[i] === ' ' ? '' : bits[i], cls = ['c'];
        if (i === 5 || i === 9 || i === 13) cls.push('g');
        if (flips.indexOf(fromRight) > -1 && ch) cls.push('flip');
        if (r.dataset.carry && i === 0 && ch) cls.push('carry');
        h += '<span class="' + cls.join(' ') + '">' + ch + '</span>';
      }
      r.innerHTML = h;
    });
  }

  /* ---------- public ---------- */
  function renderAll(root) {
    root = root || document;
    ['seq', 'win', 'fsm', 'plot'].forEach(function (tag) {
      var fn = { seq: seq, win: win, fsm: fsm, plot: plot }[tag];
      Array.prototype.slice.call(root.querySelectorAll(tag)).forEach(fn);
    });
    bitRows(root);
  }
  function init() {
    if (!document.getElementById('cn3-defs')) {
      document.body.insertAdjacentHTML('afterbegin', DEFS.replace('<svg ', '<svg id="cn3-defs" '));
    }
    renderAll(document);
  }
  window.Diagrams = { init: init, renderAll: renderAll };
})();
