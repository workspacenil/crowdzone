/* CROWDZONE — interactions */
(function () {
  'use strict';

  var FLAVOURS = [
    { name:'Litchi Lime', ghost:'LITCHI', cat:'COLD BEVERAGE', num:'01',
      tag:'ZESTY. COOL. IRRESISTIBLE.',
      desc:'Crushed ice with a kiss of mint. Rajshahi summer in a glass.',
      chips:['FRESH LITCHI','LIME','MINT'], price:4.5, img:'litchi',
      bg:'#b0455c', tint:'#ffd9e2', accent:'#ff8fb1' },
    { name:'Matcha Milk Tea', ghost:'MATCHA', cat:'BORA & TEA', num:'02',
      tag:'FIND YOUR GREEN MOMENT.',
      desc:'Stone-ground matcha, chewy pearls, cold milk. Slow sips only.',
      chips:['MATCHA','PEARLS','OAT MILK'], price:5.2, img:'matcha',
      bg:'#567a2e', tint:'#eaffc9', accent:'#c6f26a' },
    { name:'Mango Lassi', ghost:'MANGO', cat:'LASSI', num:'03',
      tag:'GOLDEN. CREAMY. DIVINE.',
      desc:'Ripe Rajshahi mangoes blended with thick yoghurt.',
      chips:['MANGO','YOGHURT','PISTACHIO'], price:4.2, img:'mango',
      bg:'#c67c12', tint:'#ffe6b0', accent:'#ffd166' },
    { name:'Blueberry Smoothie', ghost:'BERRY', cat:'SMOOTHIES', num:'04',
      tag:'SIP INTO SOMETHING DREAMY.',
      desc:'Wild blueberries blended with banana and fresh milk into a thick, velvet smooth smoothie.',
      chips:['WILD BLUEBERRY','BANANA','FRESH MILK'], price:4.8, img:'blueberry',
      bg:'#54284c', tint:'#f0c6ea', accent:'#cf8be0' },
    { name:'Dark Hot Chocolate', ghost:'COCOA', cat:'HOT DRINKS', num:'05',
      tag:'WARM. BOLD. COMFORTING.',
      desc:'Single-origin dark chocolate melted into steamed milk. The cup that warms you from the inside out.',
      chips:['DARK CHOCOLATE','STEAMED MILK','COCOA'], price:4.6, img:'chocolate',
      bg:'#5e2f17', tint:'#f6c98a', accent:'#ffa94d' },
    { name:'Oreo Frappe', ghost:'OREO', cat:'FRAPPES', num:'06',
      tag:'DARK. RICH. UNAPOLOGETIC.',
      desc:'Crushed cookies, cold brew and cream, blended thick and topped with cocoa.',
      chips:['OREO','COLD BREW','CREAM'], price:5.0, img:'oreo',
      bg:'#3e3833', tint:'#efe6da', accent:'#d9c3a5' }
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var hero = $('#hero');
  var state = { i: 0, qty: 1, cart: 0 };
  var toastTimer;

  function num(n) { return n.toFixed(2).replace('.', ','); }
  function money(n) { return num(n) + ' €'; }

  function setFlavour(i, silent) {
    i = (i + FLAVOURS.length) % FLAVOURS.length;
    state.i = i;
    var f = FLAVOURS[i];
    var jEl = $('#journey');
    if (jEl) {
      jEl.style.setProperty('--hero-accent', f.accent);
      jEl.style.setProperty('--hero-tint', f.tint);
    }
    var eNum = $('#jNum'), eCat = $('#jCat'), eName = $('#jName'), eTag = $('#jTag'),
        eDesc = $('#jDesc'), eChips = $('#jChips'), ePrice = $('#jPrice');
    if (eNum) eNum.textContent = f.num;
    if (eCat) eCat.textContent = f.cat;
    if (eName) eName.textContent = f.name;
    if (eTag) eTag.textContent = f.tag;
    if (eDesc) eDesc.textContent = f.desc;
    if (eChips) eChips.innerHTML = f.chips.map(function (c) { return '<li>' + c + '</li>'; }).join('');
    if (ePrice) ePrice.innerHTML = num(f.price) + '<span class="rs"> €</span>';
    var mb = $('#mbName');
    if (mb) mb.textContent = f.name;
    updateTotal();
    if (!silent) {
      var st = $('#jStage');
      if (st) { st.classList.remove('is-entering'); void st.offsetWidth; st.classList.add('is-entering'); }
    }
  }

  function updateTotal() {
    var base = FLAVOURS[state.i].price;
    var extras = 0;
    $$('.addon input').forEach(function (cb) {
      if (cb.checked) extras += Number(cb.dataset.price || 0);
    });
    var total = (base + extras) * state.qty;
    var at = $('#addTotal'); if (at) at.textContent = money(total);
    var mb = $('#mbPrice'); if (mb) mb.textContent = money(base + extras);
    var qv = $('#qtyVal'); if (qv) qv.textContent = state.qty;
    var ap = $('#jAddPrice'); if (ap) ap.textContent = money(total);
  }

  function toast(msg) {
    var t = $('#toast');
    $('#toastText').textContent = msg;
    t.style.setProperty('--hero-accent', FLAVOURS[state.i].accent);
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  function addToCart(label) {
    state.cart += 1;
    var badge = $('#cartBadge');
    badge.textContent = state.cart;
    badge.dataset.empty = '0';
    toast(label + ' added to your order');
  }

  /* ---- flavour switching ---- */
  $$('.thumb').forEach(function (t) {
    t.addEventListener('click', function () { setFlavour(Number(t.dataset.i)); });
  });
  $$('.strip__arrow').forEach(function (b, k) {
    b.addEventListener('click', function () { setFlavour(state.i + (k === 0 ? -1 : 1)); });
  });
  $$('.seg').forEach(function (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('.seg__btn');
      if (!b) return;
      $$('.seg__btn', seg).forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
    });
  });
  $$('.addon input').forEach(function (cb) {
    cb.addEventListener('change', updateTotal);
  });
  $$('.qty__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.target === 'guests') {
        var g = $('#guestsVal');
        g.textContent = Math.max(1, Math.min(20, Number(g.textContent) + Number(b.dataset.step)));
        return;
      }
      state.qty = Math.max(1, Math.min(20, state.qty + Number(b.dataset.step)));
      updateTotal();
    });
  });
  var btnAdd = $('#btnAdd');
  if (btnAdd) btnAdd.addEventListener('click', function () { addToCart(FLAVOURS[state.i].name); });
  var mbAdd = $('#mbAdd');
  if (mbAdd) mbAdd.addEventListener('click', function () { addToCart(FLAVOURS[state.i].name); });
  var jAdd = $('#jAdd');
  if (jAdd) jAdd.addEventListener('click', function () {
    addToCart(FLAVOURS[state.i].name);
    jAdd.classList.add('is-added');
    var label = jAdd.innerHTML;
    jAdd.innerHTML = 'ADDED ✓';
    setTimeout(function () { jAdd.innerHTML = label; jAdd.classList.remove('is-added'); }, 1500);
  });

  $$('.js-add').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = b.closest('.card');
      addToCart(card.dataset.name);
      b.textContent = '✓';
      setTimeout(function () { b.textContent = '+'; }, 1400);
    });
  });

  /* ---- reservation ---- */
  var form = $('#reserveForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = form.date.value || '12/24/2026';
      var parts = d.split('/');
      var months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var days = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
      var label = d;
      if (parts.length === 3) {
        var dt = new Date(Number(parts[2]), Number(parts[0]) - 1, Number(parts[1]));
        if (!isNaN(dt)) label = days[dt.getDay()] + ' ' + Number(parts[1]) + ' ' + months[Number(parts[0]) - 1];
      }
      $('#cfDate').textContent = label;
      $('#cfTime').textContent = form.time.value;
      $('#cfGuests').textContent = $('#guestsVal').textContent;
      form.hidden = true;
      $('#reserveConfirm').hidden = false;
    });
  }

  /* ---- gallery counter ---- */
  var galRow = $('#galleryRow');
  var galItems = galRow ? $$('li', galRow) : [];
  var galTotEl = $('#galTot');
  if (galTotEl) galTotEl.textContent = String(galItems.length).padStart(2, '0');
  if (galRow) {
    var galArrows = $$('.gallery__nav .strip__arrow');
    galArrows.forEach(function (b, k) {
      b.addEventListener('click', function () {
        var step = galItems[0] ? galItems[0].getBoundingClientRect().width + 12 : 300;
        galRow.scrollBy({ left: (k === 0 ? -1 : 1) * step, behavior: 'smooth' });
      });
    });
    galRow.addEventListener('scroll', function () {
      if (!galItems.length) return;
      var step = galItems[0].getBoundingClientRect().width + 12;
      var idx = Math.round(galRow.scrollLeft / step) + 1;
      idx = Math.max(1, Math.min(galItems.length, idx));
      $('#galIdx').textContent = String(idx).padStart(2, '0');
    }, { passive: true });
  }

  /* ---- scroll parallax ---- */
  var stage = $('.hero__stage'), ghostEl = $('#ghost');
  var sA = $('.story__img--a'), sB = $('.story__img--b'), storyEl = $('.story');
  var ticking = false;
  function parallax() {
    var y = window.pageYOffset || 0;
    if (stage && y < window.innerHeight * 1.2) {
      var t = Math.min(1, y / (window.innerHeight * 0.9));
      stage.style.transform = 'translate3d(0,' + (y * -0.07).toFixed(2) + 'px,0) scale(' + (1 - t * 0.05).toFixed(3) + ')';
      if (ghostEl) ghostEl.style.transform = 'translate3d(0,' + (y * -0.16).toFixed(2) + 'px,0)';
    }
    if (sA && storyEl) {
      var r = storyEl.getBoundingClientRect();
      var p = ((window.innerHeight * 0.5) - (r.top + r.height * 0.5)) / window.innerHeight;
      p = Math.max(-1, Math.min(1, p));
      sA.style.transform = 'rotate(-7deg) translate3d(0,' + (p * 46).toFixed(2) + 'px,0)';
      sB.style.transform = 'rotate(6deg) translate3d(0,' + (p * 26).toFixed(2) + 'px,0)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  parallax();

  /* ---- reveal on scroll ---- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });

  function markReveals() {
    var targets = $$('.menu__head, .cards .card, .story__media, .story__copy, .gallery__head, .gallery__row, .how__head, .how__item, .reserve__copy, .reserve__card, .foot__brand');
    targets.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95) return;      // already visible: no animation
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 6) * 60 + 'ms';
      io.observe(el);
    });
  }


  /* ---- flavour journey: pinned scroll-driven morph ---- */
  var jSection = $('#journey'), jStage = $('#jStage'), jGhost = $('#jGhost');
  var jName = $('#jName'), jTag = $('#jTag'), jDots = $$('#jDots li');
  var jImgs = jStage ? $$('.journey__img', jStage) : [];
  var jLastIdx = -1;
  function hexToRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; }
  function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
  function journey() {
    if (!jSection || !jImgs.length) return;
    var r = jSection.getBoundingClientRect();
    var total = jSection.offsetHeight - window.innerHeight;
    var p = total > 0 ? (-r.top) / total : 0;
    p = Math.max(0, Math.min(1, p));
    var n = jImgs.length;
    var idx = p * (n - 1);
    jImgs.forEach(function (img, i) {
      var d = i - idx;
      var ad = Math.abs(d);
      var o = Math.max(0, 1 - ad);
      var rot = Math.max(-14, Math.min(14, d * 9));
      var sc = 1 - Math.min(1, ad) * 0.14;
      var ty = d * -26;
      img.style.opacity = o.toFixed(3);
      img.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      img.style.filter = ad > 0.06 ? 'blur(' + Math.min(7, ad * 6).toFixed(1) + 'px)' : 'none';
    });
    var i0 = Math.floor(idx), i1 = Math.min(n - 1, i0 + 1), fr = idx - i0;
    var c0 = hexToRgb(FLAVOURS[i0].bg), c1 = hexToRgb(FLAVOURS[i1].bg);
    jSection.style.backgroundColor = 'rgb(' + lerp(c0[0],c1[0],fr) + ',' + lerp(c0[1],c1[1],fr) + ',' + lerp(c0[2],c1[2],fr) + ')';
    var near = Math.round(idx);
    if (near !== jLastIdx) {
      jLastIdx = near;
      if (jGhost) jGhost.textContent = FLAVOURS[near].ghost;
      if (jName) jName.textContent = FLAVOURS[near].name;
      if (jTag) jTag.textContent = FLAVOURS[near].tag;
      jDots.forEach(function (d, k) { d.classList.toggle('is-on', k === near); });
      setFlavour(near, true);
    }
  }
  window.addEventListener('scroll', function () {
    if (!jticking) { jticking = true; requestAnimationFrame(function () { journey(); jticking = false; }); }
  }, { passive: true });
  var jticking = false;
  journey();

  /* ---- API for the showcase shell ---- */
  window.CZ = {
    setFlavour: setFlavour,
    scrollToSection: function (id, offset) {
      var el = document.getElementById(id);
      if (!el) return;
      window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset + (offset || 0));
    },
    maxScroll: function () {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    },
    setScroll: function (y) { window.scrollTo(0, y); },
    play: function (name) {
      if (name === 'mix') {
        var cb = $('.addon input[data-addon="pearls"]');
        if (cb && !cb.checked) { cb.checked = true; cb.dispatchEvent(new Event('change')); }
        toast(FLAVOURS[state.i].name + ' added to your order');
      }
      if (name === 'order') {
        var b = $('.card:nth-child(3) .js-add');
        if (b) { addToCart('Mango Lassi'); b.textContent = '✓'; setTimeout(function () { b.textContent = '+'; }, 1400); }
      }
      if (name === 'book') {
        var f = $('#reserveForm');
        if (f && !f.hidden) { f.querySelector('[name="name"]').value = 'Nadia Rahman'; f.querySelector('[name="phone"]').value = '01712 345678'; f.querySelector('[name="date"]').value = '12/24/2026'; f.dispatchEvent(new Event('submit')); }
      }
      if (name === 'pick') { setFlavour(state.i); }
    }
  };

  setFlavour(0, true);
  markReveals();
})();

/* ============================================================
   POLISH — nav state, spotlight, drag, counters, smooth anchors
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- nav state + hero copy fade ---- */
  var nav = $('.nav'), heroCopy = $('.hero__copy'), navTick = false;
  function onScroll() {
    var y = window.pageYOffset || 0, vh = window.innerHeight;
    if (nav) nav.classList.toggle('is-stuck', y > 80);
    if (heroCopy && getComputedStyle(heroCopy).display !== 'contents') {
      var t = Math.min(1, y / (vh * 0.72));
      heroCopy.style.opacity = (1 - t).toFixed(3);
      heroCopy.style.transform = 'translateY(' + (y * -0.05).toFixed(1) + 'px)';
    }
    navTick = false;
  }
  window.addEventListener('scroll', function () {
    if (!navTick) { navTick = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- card spotlight ---- */
  $$('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  });

  /* ---- cart badge pop ---- */
  var badge = $('#cartBadge');
  if (badge && window.MutationObserver) {
    new MutationObserver(function () {
      badge.classList.remove('is-pop');
      void badge.offsetWidth;
      badge.classList.add('is-pop');
    }).observe(badge, { childList: true, characterData: true, subtree: true });
  }

  /* ---- flavour swap flourishes ---- */
  var chips = $('#heroChips'), priceEl = $('#heroPrice'), chipTimer, priceTimer;
  function swapClass(el, cls, timer) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(timer);
    return setTimeout(function () { el.classList.remove(cls); }, 700);
  }
  if (chips && window.MutationObserver) {
    new MutationObserver(function () { chipTimer = swapClass(chips, 'is-swap', chipTimer); })
      .observe(chips, { childList: true });
  }
  if (priceEl && window.MutationObserver) {
    new MutationObserver(function () { priceTimer = swapClass(priceEl, 'is-pop', priceTimer); })
      .observe(priceEl, { childList: true, characterData: true, subtree: true });
  }

  /* ---- gallery drag ---- */
  var row = $('#galleryRow');
  if (row) {
    var down = false, startX = 0, startLeft = 0, moved = false;
    row.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft;
      row.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      row.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      row.classList.remove('is-drag');
    });
    row.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
  }

  /* ---- stats count-up ---- */
  var statsEl = $('.stats');
  if (statsEl && window.IntersectionObserver) {
    var counted = false;
    var sio = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || counted) return;
      counted = true;
      $$('.stats dt', statsEl).forEach(function (dt) {
        var raw = dt.textContent.trim();
        var m = raw.match(/^(\d+(?:\.\d+)?)([^\d]*)$/);
        if (!m) return;
        var target = parseFloat(m[1]), suffix = m[2], dec = (m[1].split('.')[1] || '').length;
        if (reduce) { dt.textContent = target.toFixed(dec) + suffix; return; }
        var t0 = null, dur = 1500;
        dt.textContent = (0).toFixed(dec) + suffix;
        requestAnimationFrame(function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur);
          var e = 1 - Math.pow(1 - p, 3);
          dt.textContent = (target * e).toFixed(dec) + suffix;
          if (p < 1) requestAnimationFrame(step);
        });
      });
      sio.disconnect();
    }, { threshold: 0.35 });
    sio.observe(statsEl);
  }

  /* ---- smooth in-page anchors ---- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.pageYOffset - 60;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
