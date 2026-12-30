/* Shell — scroll choreography for the showcase page */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var rows = $$('.row');
  var cta = $('#cta');
  var dm = $('#dm');
  var dmWord = $('#dmWord');
  var dmChip = $('#dmChip');
  var hlWord = $('#hlWord');
  var hlChip = $('#hlChip img');
  var headText = $('#headText');
  var headDefault = 'Your menu could do';
  var headCta = 'Want one like';

  /* ---------- fit the device iframes ---------- */
  function fit() {
    $$('.frame').forEach(function (frame) {
      var iframe = frame.querySelector('iframe');
      if (!iframe) return;
      var desk = frame.classList.contains('frame--desk');
      var w = frame.clientWidth;
      var scale = w / (desk ? 1440 : 390);
      iframe.style.transform = 'scale(' + scale + ')';
      iframe.style.width = (desk ? 1440 : 390) + 'px';
      iframe.style.height = (desk ? 900 : 844) + 'px';
    });
  }

  /* ---------- inner scroll ---------- */
  var TARGETS = { hero: 'hero', menu: 'menu', gallery: 'gallery', how: 'how', reserve: 'reserve', cfg: 'cfg' };

  function innerScroll(frame) {
    var iframe = frame.querySelector('iframe');
    if (!iframe || !iframe.contentWindow) return null;
    var doc = iframe.contentDocument;
    if (!doc || !doc.getElementById('hero')) return null;
    var key = frame.dataset.scroll || 'hero';
    var el = key === 'cfg' ? doc.querySelector('.cfg') : doc.getElementById(TARGETS[key]);
    if (!el) return 0;
    var top = el.getBoundingClientRect().top + iframe.contentWindow.pageYOffset;
    var offset = key === 'cfg' ? -34 : 0;
    if (key === 'hero') top = 0;
    return Math.max(0, top + offset);
  }

  var bases = new WeakMap();

  function setBases() {
    $$('.frame').forEach(function (frame) {
      var y = innerScroll(frame);
      if (y === null) return;
      bases.set(frame, y);
      frame.querySelector('iframe').contentWindow.scrollTo(0, y);
    });
  }

  /* ---------- row state ---------- */
  var lastActive = -1;
  var played = new Set();

  function rowProgress(row) {
    var r = row.getBoundingClientRect();
    var vh = window.innerHeight;
    // 0 when the row's frame top hits 88% of the viewport, 1 when its band centre passes 12%
    var start = vh * 0.9;
    var end = vh * 0.05;
    var p = (start - r.top) / (start - end + r.height * 0.55);
    return Math.max(0, Math.min(1, p));
  }

  function activate(i) {
    if (i === lastActive) return;
    lastActive = i;
    var row = rows[i];
    if (!row) return;
    var accent = row.dataset.accent;
    var product = row.dataset.product;
    document.documentElement.style.setProperty('--accent', accent);
    dmWord.style.color = accent;
    $('.dm__bubble').style.background = accent;
    hlWord.style.color = accent;
    hlChip.src = 'assets/img/' + product + '-sm.webp';
    dmChip.src = 'assets/img/' + product + '-sm.webp';
    rows.forEach(function (r, k) {
      $$('.segs li', r).forEach(function (li, j) { li.classList.toggle('is-on', j <= k); });
    });
  }

  /* ---------- tick ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var vh = window.innerHeight;
      var best = 0, bestD = Infinity;

      rows.forEach(function (row, i) {
        var p = rowProgress(row);
        var frame = row.querySelector('.frame--desk');
        var band = row.querySelector('.band');
        // frame lift
        frame.style.transform = 'translate3d(0,' + (1 - Math.min(1, p * 2.2)) * 26 + 'px,0)';
        frame.style.opacity = Math.min(1, 0.25 + p * 3);
        // phone parallax
        var phone = row.querySelector('.band__phone');
        phone.style.transform = 'translate3d(0,' + (1 - Math.min(1, p * 2)) * 18 + 'px,0)';

        // active row = band closest to the viewport middle
        var b = band.getBoundingClientRect();
        var d = Math.abs((b.top + b.height / 2) - vh * 0.52);
        if (d < bestD) { bestD = d; best = i; }

        // micro interaction
        if (p > 0.42 && !played.has(i) && row.dataset.play) {
          played.add(i);
          var ifr = row.querySelector('.frame--desk iframe');
          if (ifr && ifr.contentWindow && ifr.contentWindow.CZ) ifr.contentWindow.CZ.play(row.dataset.play);
        }

        // drift inside the active row only
        if (i === best) {
          var drift = (p - 0.5) * 90;
          $$('.frame', row).forEach(function (fr) {
            var base = bases.get(fr);
            if (base === undefined || base === null) return;
            var win = fr.querySelector('iframe').contentWindow;
            var max = win.document.documentElement.scrollHeight - win.innerHeight;
            win.scrollTo(0, Math.max(0, Math.min(max, base + drift)));
          });
        }
      });

      activate(best);

      // CTA headline swap
      var c = cta.getBoundingClientRect();
      var near = c.top < vh * 0.92;
      headText.textContent = near ? headCta : headDefault;
    });
  }

  /* ---------- hero flavour cycle ---------- */
  function startCycle() {
    var desk = rows[0] && rows[0].querySelector('.frame--desk iframe');
    var phone = rows[0] && rows[0].querySelector('.frame--phone iframe');
    var a = 0, b = 2;
    setInterval(function () {
      if (document.hidden) return;
      a = (a + 1) % 6;
      if (desk && desk.contentWindow && desk.contentWindow.CZ) desk.contentWindow.CZ.setFlavour(a, true);
      setTimeout(function () {
        b = (b + 1) % 6;
        if (phone && phone.contentWindow && phone.contentWindow.CZ) phone.contentWindow.CZ.setFlavour(b, true);
      }, 900);
    }, 6500);
  }

  /* ---------- boot ---------- */
  function boot() {
    fit();
    setBases();
    var d0 = rows[0] && rows[0].querySelector('.frame--desk iframe');
    var p0 = rows[0] && rows[0].querySelector('.frame--phone iframe');
    if (d0 && d0.contentWindow && d0.contentWindow.CZ) d0.contentWindow.CZ.setFlavour(0, true);
    if (p0 && p0.contentWindow && p0.contentWindow.CZ) p0.contentWindow.CZ.setFlavour(2, true);
    onScroll();
    startCycle();
  }

  window.addEventListener('resize', function () { fit(); setBases(); onScroll(); });
  window.addEventListener('scroll', onScroll, { passive: true });
  $$('iframe').forEach(function (f) {
    f.addEventListener('load', function () { fit(); setBases(); onScroll(); });
  });
  window.addEventListener('load', boot);
  setTimeout(boot, 600);
})();
