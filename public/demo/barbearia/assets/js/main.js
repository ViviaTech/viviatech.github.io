/* =========================================================================
   ViVia Barbearia — interactions
   Vanilla JS, no dependencies. ViVia Technologies demo.
   ========================================================================= */
(function () {
  'use strict';

  var D = window.OFICIO;
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  var motionOK = function () {
    return root.dataset.motion !== 'off' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* =======================================================================
     Language
     ======================================================================= */
  var lang = root.lang.indexOf('pt') === 0 ? 'pt' : 'en';
  var langListeners = [];
  var ui = function () { return D.UI[lang]; };
  var L = function (o) { return o[lang] || o.en; };
  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (_, k) { return vars && vars[k] != null ? vars[k] : ''; });
  }
  function price(n) {
    return new Intl.NumberFormat(ui().locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(n);
  }
  // Visual price: currency symbol set in the sans (Bodoni's € is too thin at small sizes)
  function priceHTML(n) {
    return new Intl.NumberFormat(ui().locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).formatToParts(n).map(function (p) {
      return p.type === 'currency' ? '<span class="cur">' + p.value + '</span>' : p.type === 'literal' ? '' : p.value;
    }).join('');
  }
  function hm(h, m) {
    var mm = String(m).padStart(2, '0');
    return lang === 'pt' ? h + 'h' + mm : String(h).padStart(2, '0') + ':' + mm;
  }
  function timeFromDecimal(x) { return hm(Math.floor(x), Math.round((x % 1) * 60)); }
  function timeFromKey(k) { var p = k.split(':'); return hm(+p[0], +p[1]); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Capture the English (authored) markup once, then swap in PT on demand.
  var i18nEls = $$('[data-i18n]');
  i18nEls.forEach(function (el) { el._en = el.innerHTML; });
  var i18nAttrEls = $$('[data-i18n-attr]');
  i18nAttrEls.forEach(function (el) {
    el._enAttr = {};
    el.dataset.i18nAttr.split(';').forEach(function (pair) {
      var a = pair.split(':')[0];
      el._enAttr[a] = el.getAttribute(a);
    });
  });

  function applyLang() {
    root.lang = lang === 'pt' ? 'pt-PT' : 'en';
    i18nEls.forEach(function (el) {
      var k = el.dataset.i18n;
      var v = lang === 'pt' ? D.PT[k] : el._en;
      if (v != null && el.innerHTML !== v) el.innerHTML = v;
    });
    i18nAttrEls.forEach(function (el) {
      el.dataset.i18nAttr.split(';').forEach(function (pair) {
        var p = pair.split(':');
        var v = lang === 'pt' ? D.PT[p[1]] : el._enAttr[p[0]];
        if (v != null) el.setAttribute(p[0], v);
      });
    });
    $$('[data-lang-opt]').forEach(function (s) { s.classList.toggle('is-on', s.dataset.langOpt === lang); });
    var t = $('[data-lang-toggle]');
    if (t) t.setAttribute('aria-label', ui().langSwitch);
    $$('[data-vivia-link]').forEach(function (a) {
      a.href = 'https://viviatechnologies.com/' + (lang === 'pt' ? 'pt/' : '') + a.dataset.viviaLink;
    });
    $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });
    langListeners.forEach(function (fn) { fn(); });
  }
  function onLang(fn) { langListeners.push(fn); }

  var langBtn = $('[data-lang-toggle]');
  if (langBtn) langBtn.addEventListener('click', function () {
    lang = lang === 'pt' ? 'en' : 'pt';
    store.set('vivia-barbearia-lang', lang);
    applyLang();
  });

  /* =======================================================================
     Time (always Lisbon)
     ======================================================================= */
  function lisbonNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var y = +parts.year, m = +parts.month, d = +parts.day;
    var h = +parts.hour % 24, min = +parts.minute;
    return { y: y, m: m, d: d, h: h, min: min, dec: h + min / 60, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), key: dkey(y, m, d) };
  }
  function dkey(y, m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function addDays(now, n) {
    var dt = new Date(Date.UTC(now.y, now.m - 1, now.d + n));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), dow: dt.getUTCDay(), utc: dt, key: dkey(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()) };
  }
  function dayFromKey(k) {
    var p = k.split('-').map(Number);
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return { y: p[0], m: p[1], d: p[2], dow: dt.getUTCDay(), utc: dt, key: k };
  }
  function fmtDate(day, opts) {
    return new Intl.DateTimeFormat(ui().locale, Object.assign({ timeZone: 'UTC' }, opts)).format(day.utc);
  }
  function weekdayShort(dow) {
    // 2026-12-13 is a Sunday
    var s = new Intl.DateTimeFormat(ui().locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 11, 13 + dow)));
    return cap(s.replace('.', ''));
  }
  function weekdayLong(dow) {
    return new Intl.DateTimeFormat(ui().locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 11, 13 + dow)));
  }
  function relDay(day, now) {
    if (day.key === now.key) return lang === 'pt' ? 'logo' : ui().today.toLowerCase();
    if (day.key === addDays(now, 1).key) return ui().tomorrow.toLowerCase();
    return weekdayLong(day.dow);
  }

  /* =======================================================================
     Availability engine (deterministic, so it feels consistent on reload)
     ======================================================================= */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 10000) / 10000;
  }
  function svcById(id) { return D.SERVICES.filter(function (s) { return s.id === id; })[0]; }
  function barberById(id) { return D.BARBERS.filter(function (b) { return b.id === id; })[0]; }

  function blockFree(day, barberId, t, nowDay) {
    var density = day.dow === 6 ? 0.52 : day.dow === 5 ? 0.4 : 0.3;
    var ahead = nowDay ? Math.round((day.utc - nowDay.utc) / 864e5) : 3;
    if (ahead <= 1) density += 0.12;
    if (ahead > 7) density -= 0.12;
    return hash(day.key + '|' + barberId + '|' + t) >= density;
  }
  // Returns [{ t: decimalHour, key: 'HH:MM', free: bool, barber: id|null }]
  function slotsFor(day, barberId, minutes, now) {
    var hours = D.HOURS[day.dow];
    if (!hours) return [];
    var ids = barberId === 'any' ? D.BARBERS.map(function (b) { return b.id; }) : [barberId];
    ids = ids.filter(function (id) { return barberById(id).days.indexOf(day.dow) > -1; });
    if (!ids.length) return [];
    // Spread "first available" across the team, not always the first barber
    ids.sort(function (a, b) { return hash(day.key + a) - hash(day.key + b); });
    var out = [];
    var dur = minutes / 60;
    var nowDay = dayFromKey(now.key);
    for (var t = hours[0]; t + dur <= hours[1] + 0.001; t += 0.5) {
      var past = day.key === now.key && t < now.dec + 0.5;
      var who = null;
      if (!past) {
        for (var i = 0; i < ids.length && !who; i++) {
          var ok = true;
          for (var b = t; b < t + dur - 0.001; b += 0.5) {
            if (!blockFree(day, ids[i], b, nowDay)) { ok = false; break; }
          }
          if (ok) who = ids[i];
        }
      }
      var h = Math.floor(t), m = Math.round((t % 1) * 60);
      out.push({ t: t, key: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'), free: !!who, barber: who });
    }
    return out;
  }
  function nextFree(barberId, minutes, fromNow, maxDays) {
    for (var i = 0; i < (maxDays || 21); i++) {
      var day = addDays(fromNow, i);
      var s = slotsFor(day, barberId, minutes, fromNow).filter(function (x) { return x.free; });
      if (s.length) return { day: day, slot: s[0] };
    }
    return null;
  }

  /* =======================================================================
     Toasts
     ======================================================================= */
  var toastBox = $('[data-toasts]');
  function toast(title, text, icon) {
    if (!toastBox) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#' + (icon || 'i-check') + '"/></svg><div><strong></strong><span></span></div>';
    el.querySelector('strong').textContent = title;
    el.querySelector('span').textContent = text || '';
    toastBox.appendChild(el);
    while (toastBox.children.length > 2) toastBox.firstElementChild.remove();
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { el.remove(); }, 300);
    }, 4200);
  }

  /* =======================================================================
     Header: solid / hide on scroll / progress / scroll-spy
     ======================================================================= */
  var header = $('[data-header]');
  var progress = $('[data-progress]');
  var hero = $('.hero');
  var lastY = window.scrollY;
  var menuOpen = false;

  function onScrollHeader() {
    var y = window.scrollY;
    var heroH = hero ? hero.offsetHeight : 600;
    header.classList.toggle('is-solid', y > 40);
    if (!menuOpen) header.classList.toggle('is-hidden', y > heroH && y > lastY + 4);
    if (y < lastY - 4 || y < heroH) header.classList.remove('is-hidden');
    lastY = y;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
  }

  var spyLinks = $$('[data-spy]');
  if ('IntersectionObserver' in window) {
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spyLinks.forEach(function (a) {
          var on = a.dataset.spy === e.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'about', 'services', 'work', 'barbers', 'book', 'reviews', 'visit'].forEach(function (id) {
      var s = document.getElementById(id); if (s) spyIO.observe(s);
    });
  }

  /* =======================================================================
     Mobile menu
     ======================================================================= */
  var menu = $('[data-menu]');
  var menuBtn = $('[data-menu-open]');
  function closeMenu() { if (menu && menu.open) menu.close(); }
  if (menu && menuBtn) {
    menuBtn.addEventListener('click', function () {
      menu.showModal(); menuOpen = true; document.body.classList.add('is-locked');
    });
    menu.addEventListener('close', function () { menuOpen = false; document.body.classList.remove('is-locked'); menuBtn.focus(); });
    $('[data-menu-close]', menu).addEventListener('click', closeMenu);
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id && id.charAt(0) === '#') {
          e.preventDefault(); closeMenu();
          requestAnimationFrame(function () { if (a.hasAttribute('data-book')) openBooking(); else scrollToId(id.slice(1)); });
        }
      });
    });
  }
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
  }

  /* =======================================================================
     Reveal on scroll
     ======================================================================= */
  var revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      revealIO.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  var booted = false;
  function revealCls() { return booted ? 'reveal is-in' : 'reveal'; }
  function observeReveal(scope) {
    $$('.reveal:not(.is-in)', scope).forEach(function (el) {
      // Stagger siblings that enter together
      var sibs = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--delay', Math.min(i, 5) * 80 + 'ms');
      if (revealIO) revealIO.observe(el); else el.classList.add('is-in');
    });
  }

  /* =======================================================================
     Parallax + scroll band (transform-only, rAF-throttled)
     ======================================================================= */
  var heroImg = $('[data-parallax] img');
  var band = $('[data-band]');
  var parallaxImgs = $$('[data-parallax-img]');
  var ticking = false;
  function onScrollFx() {
    var vh = window.innerHeight, y = window.scrollY;
    if (motionOK()) {
      if (heroImg && y < vh * 1.2) heroImg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
      if (band) {
        var r = band.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          var p = (vh - r.top) / (vh + r.height);
          band.style.transform = 'translate3d(' + (-p * (band.scrollWidth - window.innerWidth) * 0.6).toFixed(1) + 'px,0,0)';
        }
      }
      parallaxImgs.forEach(function (img) {
        var b = img.parentElement.getBoundingClientRect();
        if (b.bottom < 0 || b.top > vh) return;
        var off = (b.top + b.height / 2 - vh / 2) / vh;
        img.style.transform = 'translate3d(0,' + (off * -40).toFixed(1) + 'px,0) scale(1.1)';
      });
    }
    ticking = false;
  }
  function onScroll() {
    onScrollHeader();
    updateBookbar();
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* =======================================================================
     Services menu
     ======================================================================= */
  var svcWrap = $('[data-services]');
  function renderServices() {
    if (!svcWrap) return;
    var u = ui();
    svcWrap.innerHTML = D.CATEGORIES.map(function (c) {
      var items = D.SERVICES.filter(function (s) { return s.cat === c.id; });
      return '<div class="svc-group ' + revealCls() + '">' +
        '<div class="svc-group__head"><h3 class="svc-group__title">' + L(c) + '</h3><span class="svc-group__count">' + fmt(u.services, { n: items.length }) + '</span></div>' +
        '<ul role="list">' + items.map(function (s) {
          var t = L(s);
          return '<li class="svc' + (s.featured ? ' svc--featured' : '') + '">' +
            '<button type="button" class="svc__btn" data-book-service="' + s.id + '" aria-label="' + fmt(u.bookAria, { name: t.name, dur: s.min, price: price(s.price) }) + '">' +
              '<span class="svc__name"><span>' + t.name + '</span>' + (s.featured ? '<span class="tag tag--dark svc__badge">' + u.mostBooked + '</span>' : '') + '</span>' +
              '<span class="svc__desc">' + t.desc + '</span>' +
              '<span class="svc__side">' +
                '<span class="svc__price">' + priceHTML(s.price) + '</span>' +
                '<span class="svc__dur"><svg class="ico" aria-hidden="true"><use href="#i-clock"/></svg>' + fmt(u.minutes, { n: s.min }) + '</span>' +
                '<span class="svc__cta">' + u.book + '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span>' +
              '</span>' +
            '</button></li>';
        }).join('') + '</ul></div>';
    }).join('');
    observeReveal(svcWrap);
  }

  /* =======================================================================
     Gallery + lightbox
     ======================================================================= */
  var gallery = $('[data-gallery]');
  var galleryCount = $('[data-gallery-count]');
  var currentFilter = 'all';
  function gSrc(g) {
    var small = g.size === 'wide' ? 760 : 600;
    return { small: 'assets/img/' + g.img + '-' + small + '.webp', large: 'assets/img/' + g.img + '-' + g.w + '.webp', sw: small };
  }
  function renderGallery() {
    if (!gallery) return;
    var u = ui();
    gallery.innerHTML = D.GALLERY.map(function (g, i) {
      var s = gSrc(g), t = L(g);
      var by = g.by ? fmt(u.byBarber, { b: barberById(g.by).name.split(' ')[0] }) : u.theShop;
      return '<li class="gallery__item gallery__item--' + g.size + '" data-cat="' + g.cat + '" data-index="' + i + '">' +
        '<button type="button" class="gallery__btn" data-lb-open="' + i + '" aria-label="' + t.t + ' — ' + u.view + '">' +
          '<img src="' + s.small + '" srcset="' + s.small + ' ' + s.sw + 'w, ' + s.large + ' ' + g.w + 'w" sizes="(max-width: 900px) ' + (g.size === 'wide' ? '100vw' : '50vw') + ', ' + (g.size === 'wide' ? '50vw' : '25vw') + '" width="' + g.w + '" height="' + g.h + '" loading="lazy" decoding="async" alt="' + t.alt + '">' +
          '<span class="gallery__cap"><span><strong>' + t.t + '</strong><small>' + by + '</small></span><svg class="ico" aria-hidden="true"><use href="#i-expand"/></svg></span>' +
        '</button></li>';
    }).join('');
    applyFilter(currentFilter, false);
  }
  function applyFilter(f, animate) {
    currentFilter = f;
    var items = $$('.gallery__item', gallery);
    var shown = 0;
    items.forEach(function (li) {
      var on = f === 'all' || li.dataset.cat === f;
      li.classList.toggle('is-hidden', !on);
      li.classList.remove('is-entering');
      if (on) {
        if (animate && motionOK()) {
          li.style.setProperty('--delay', shown * 40 + 'ms');
          void li.offsetWidth; li.classList.add('is-entering');
        }
        shown++;
      }
    });
    if (galleryCount) galleryCount.textContent = fmt(ui().galleryCount, { n: shown, total: items.length });
  }
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      applyFilter(b.dataset.filter, true);
    });
  });

  var lb = $('[data-lightbox]');
  var lbIndex = 0, lbList = [], lbOpener = null;
  function lbShow(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    var g = D.GALLERY[lbList[lbIndex]], t = L(g), s = gSrc(g);
    var img = $('[data-lb-img]', lb);
    img.src = s.large; img.alt = t.alt; img.width = g.w; img.height = g.h;
    img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    $('[data-lb-title]', lb).textContent = t.t;
    $('[data-lb-meta]', lb).textContent = g.by ? fmt(ui().byBarber, { b: barberById(g.by).name }) : ui().theShop;
    $('[data-lb-count]', lb).textContent = (lbIndex + 1) + ' / ' + lbList.length;
    // Preload neighbours
    [1, -1].forEach(function (d) { var n = D.GALLERY[lbList[(lbIndex + d + lbList.length) % lbList.length]]; new Image().src = gSrc(n).large; });
  }
  if (gallery && lb) {
    gallery.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lb-open]');
      if (!btn) return;
      lbList = $$('.gallery__item:not(.is-hidden)', gallery).map(function (li) { return +li.dataset.index; });
      lbOpener = btn;
      lbShow(lbList.indexOf(+btn.dataset.lbOpen));
      lb.showModal(); document.body.classList.add('is-locked');
    });
    $('[data-lb-close]', lb).addEventListener('click', function () { lb.close(); });
    $('[data-lb-prev]', lb).addEventListener('click', function () { lbShow(lbIndex - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { lbShow(lbIndex + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
      if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__inner')) lb.close(); });
    lb.addEventListener('close', function () { document.body.classList.remove('is-locked'); if (lbOpener) lbOpener.focus(); });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    lb.addEventListener('pointerup', function (e) {
      if (sx == null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
    });
  }

  /* =======================================================================
     Team
     ======================================================================= */
  var team = $('[data-team]');
  function dayRanges(days) {
    var out = [], i = 0;
    var sorted = days.slice().sort();
    while (i < sorted.length) {
      var j = i;
      while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
      out.push(j - i >= 2 ? weekdayShort(sorted[i]) + '–' + weekdayShort(sorted[j]) : sorted.slice(i, j + 1).map(weekdayShort).join(', '));
      i = j + 1;
    }
    return out.join(', ');
  }
  function renderTeam() {
    if (!team) return;
    var u = ui();
    team.innerHTML = D.BARBERS.map(function (b) {
      var t = L(b);
      return '<li class="member ' + revealCls() + '">' +
        '<div class="member__photo img-frame">' +
          '<img src="assets/img/' + b.img + '-480.webp" srcset="assets/img/' + b.img + '-480.webp 480w, assets/img/' + b.img + '-800.webp 800w" sizes="(max-width: 560px) 120px, (max-width: 1100px) 45vw, 22vw" width="800" height="1000" loading="lazy" decoding="async" alt="' + L(b.alt) + '">' +
          '<span class="member__langs">' + b.langs + '</span>' +
        '</div>' +
        '<div class="member__body">' +
          '<p class="member__role">' + t.role + '</p>' +
          '<h3 class="member__name">' + b.name + '</h3>' +
          '<p class="member__bio">' + t.bio + '</p>' +
          '<ul class="member__tags" role="list">' + t.tags.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
          '<div class="member__foot">' +
            '<span class="member__days"><svg class="ico" aria-hidden="true"><use href="#i-calendar"/></svg>' + dayRanges(b.days) + '</span>' +
            '<button type="button" class="member__book" data-book-barber="' + b.id + '">' + fmt(u.bookWith, { n: b.name.split(' ')[0] }) + '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></button>' +
          '</div>' +
        '</div></li>';
    }).join('');
    observeReveal(team);
  }

  /* =======================================================================
     Opening hours, live status, next free chair
     ======================================================================= */
  function statusInfo(now) {
    var u = ui(), h = D.HOURS[now.dow];
    if (h && now.dec >= h[0] && now.dec < h[1]) {
      return { open: true, text: fmt(h[1] - now.dec <= 0.5 ? u.closingSoon : u.open, { t: timeFromDecimal(h[1]) }) };
    }
    if (h && now.dec < h[0]) return { open: false, text: fmt(u.opensToday, { t: timeFromDecimal(h[0]) }) };
    for (var i = 1; i < 8; i++) {
      var d = addDays(now, i), hh = D.HOURS[d.dow];
      if (hh) return { open: false, text: fmt(u.closedOpens, { d: i === 1 ? u.tomorrow.toLowerCase() : weekdayLong(d.dow), t: timeFromDecimal(hh[0]) }) };
    }
    return { open: false, text: u.closed };
  }
  function renderHours() {
    var now = lisbonNow(), u = ui(), st = statusInfo(now);
    $$('[data-status]').forEach(function (s) {
      s.classList.toggle('is-open', st.open);
      $('[data-status-text]', s).textContent = st.text;
    });
    var tb = $('[data-hours] tbody');
    if (tb) {
      tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (dow) {
        var h = D.HOURS[dow];
        var cls = (h ? '' : 'is-closed') + (dow === now.dow ? ' is-today' : '');
        return '<tr class="' + cls.trim() + '"><th scope="row" data-today="' + u.today + '">' + cap(weekdayLong(dow)) + '</th><td>' + (h ? timeFromDecimal(h[0]) + ' – ' + timeFromDecimal(h[1]) : u.closed) + '</td></tr>';
      }).join('');
    }
    var fh = $('[data-footer-hours]');
    if (fh) {
      fh.innerHTML = [
        [u.days['tue-thu'], timeFromDecimal(10) + '–' + timeFromDecimal(20)],
        [u.days.fri, timeFromDecimal(10) + '–' + timeFromDecimal(21)],
        [u.days.sat, timeFromDecimal(9) + '–' + timeFromDecimal(18)],
        [u.days['sun-mon'], u.closed]
      ].map(function (r) { return '<li>' + r[0] + '<br><span>' + r[1] + '</span></li>'; }).join('');
    }
    $$('[data-hours-short]').forEach(function (el) { el.textContent = u.hoursShort; });

    var note = $('[data-hero-note]');
    var nx = nextFree('any', 45, now, 14);
    if (note && nx) {
      var tt = timeFromKey(nx.slot.key), h = D.HOURS[now.dow];
      var when = nx.day.key === now.key ? fmt(u.noteSameDay, { t: tt })
        : nx.day.key === addDays(now, 1).key ? fmt(u.noteTomorrow, { t: tt })
        : fmt(u.noteDay, { d: fmtDate(nx.day, { weekday: 'long', day: 'numeric', month: 'long' }), t: tt });
      var tpl = h && now.dec < h[0] ? u.noteOpensToday : h && now.dec < h[1] ? u.noteOpen : u.noteClosed;
      var link = '<a href="#book" class="hero__next" data-next-slot data-book>' + when + '</a>';
      note.innerHTML = fmt(tpl, { t: timeFromDecimal(h ? (now.dec < h[0] ? h[0] : h[1]) : 0), s: link });
      $('[data-next-slot]', note)._next = nx;
    }
  }

  /* =======================================================================
     Booking
     ======================================================================= */
  var booker = $('[data-booker]');
  var B = { step: 1, max: 1, service: null, barber: null, date: null, slot: null, assigned: null, dayOffset: 0 };
  var form = $('[data-book-form]');
  var stepsEls = $$('[data-bstep]');
  var tabs = $$('[data-goto]');
  var nextBtn = $('[data-next]');
  var backBtn = $('[data-back]');
  var pointerPick = false;
  function fld(k) { return form.elements.namedItem(k); }

  function setErr(name, msg) {
    var el = $('[data-error="' + name + '"]', booker);
    if (el) el.textContent = msg || '';
    var field = el && el.closest('.field');
    if (field) {
      field.classList.toggle('has-error', !!msg);
      var input = $('input', field);
      if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
  }

  function renderPickServices() {
    var wrap = $('[data-pick-services]');
    wrap.innerHTML = D.CATEGORIES.map(function (c) {
      return '<div class="pick-group"><p class="pick-group__title">' + L(c) + '</p><div class="pick-list">' +
        D.SERVICES.filter(function (s) { return s.cat === c.id; }).map(function (s) {
          return '<label class="choice"><input type="radio" name="service" value="' + s.id + '"' + (B.service === s.id ? ' checked' : '') + '>' +
            '<span class="choice__box"><span class="choice__radio" aria-hidden="true"></span><span class="choice__main"><span class="choice__title">' + L(s).name + '</span><span class="choice__sub">' + fmt(ui().minutes, { n: s.min }) + '</span></span><span class="choice__price">' + priceHTML(s.price) + '</span></span></label>';
        }).join('') + '</div></div>';
    }).join('');
  }
  function renderPickBarbers() {
    var wrap = $('[data-pick-barbers]'), u = ui();
    var any = '<label class="choice"><input type="radio" name="barber" value="any"' + (B.barber === 'any' ? ' checked' : '') + '>' +
      '<span class="choice__box"><span class="choice__avatar choice__avatar--any" aria-hidden="true"><svg><use href="#vivia-mark"/></svg></span><span class="choice__main"><span class="choice__title">' + u.any + '</span><span class="choice__sub">' + u.anySub + '</span></span></span></label>';
    wrap.innerHTML = any + D.BARBERS.map(function (b) {
      return '<label class="choice"><input type="radio" name="barber" value="' + b.id + '"' + (B.barber === b.id ? ' checked' : '') + '>' +
        '<span class="choice__box"><span class="choice__avatar"><img src="assets/img/' + b.img + '-480.webp" alt="" width="52" height="52" loading="lazy"></span><span class="choice__main"><span class="choice__title">' + b.name + '</span><span class="choice__sub">' + L(b).spec + ' · ' + dayRanges(b.days) + '</span></span></span></label>';
    }).join('');
  }

  function renderDays() {
    var wrap = $('[data-days]'), u = ui(), now = lisbonNow();
    var svc = svcById(B.service);
    var html = '', firstFree = null;
    for (var i = 0; i < 21; i++) {
      var d = addDays(now, i);
      var open = !!D.HOURS[d.dow];
      var works = open && (B.barber === 'any' || barberById(B.barber).days.indexOf(d.dow) > -1);
      var free = works ? slotsFor(d, B.barber, svc.min, now).filter(function (s) { return s.free; }).length : 0;
      if (free && !firstFree) firstFree = d.key;
      var note = !open ? u.dayClosed : !works ? u.dayOff : !free ? u.dayFull : (i === 0 ? u.today : '');
      html += '<label class="choice day"><input type="radio" name="day" value="' + d.key + '"' + (!works ? ' disabled' : '') + (B.date === d.key ? ' checked' : '') + ' aria-label="' + fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }) + (note ? ' — ' + note : '') + '">' +
        '<span class="choice__box" aria-hidden="true"><span class="day__dow">' + weekdayShort(d.dow) + '</span><span class="day__num">' + d.d + '</span>' +
        (note ? '<span class="day__note">' + note + '</span>' : '<span class="day__mon">' + cap(fmtDate(d, { month: 'short' }).replace('.', '')) + '</span>') +
        '</span></label>';
    }
    wrap.innerHTML = html;
    // Keep a valid selected date
    var sel = B.date && $('input[value="' + B.date + '"]', wrap);
    if (!sel || sel.disabled) { B.date = firstFree; B.slot = null; }
    var chk = B.date && $('input[value="' + B.date + '"]', wrap);
    if (chk) {
      chk.checked = true;
      var lbl = chk.closest('.day');
      requestAnimationFrame(function () { wrap.scrollLeft = Math.max(0, lbl.offsetLeft - wrap.offsetLeft - 8); });
    }
    renderSlots();
  }

  function renderSlots() {
    var wrap = $('[data-slots]'), u = ui(), now = lisbonNow();
    if (!B.date) { wrap.innerHTML = ''; return; }
    var day = dayFromKey(B.date);
    var svc = svcById(B.service);
    var slots = slotsFor(day, B.barber, svc.min, now);
    var free = slots.filter(function (s) { return s.free; });
    if (!free.length) {
      wrap.innerHTML = '<div class="slots__empty"><strong>' + u.fullTitle + '</strong>' + u.fullText + '<br><button type="button" class="btn btn--ghost btn--sm" data-next-day>' + u.fullBtn + '</button></div>';
      return;
    }
    // Hide past/irrelevant: show today's remaining only
    var groups = [[u.morning, 0, 12], [u.afternoon, 12, 17], [u.evening, 17, 24]];
    wrap.innerHTML = groups.map(function (g) {
      var list = slots.filter(function (s) { return s.t >= g[1] && s.t < g[2] && !(day.key === now.key && s.t < now.dec + 0.5); });
      if (!list.length) return '';
      var n = list.filter(function (s) { return s.free; }).length;
      return '<div class="slots__group"><p class="slots__group-title"><span>' + g[0] + '</span><span>' + fmt(u.freeSlots, { n: n }) + '</span></p><div class="slots__grid" role="radiogroup" aria-label="' + g[0] + '">' +
        list.map(function (s) {
          return '<label class="choice slot"><input type="radio" name="slot" value="' + s.key + '" data-barber="' + (s.barber || '') + '"' + (s.free ? '' : ' disabled') + (B.slot === s.key && s.free ? ' checked' : '') + '><span class="choice__box">' + timeFromKey(s.key) + '</span></label>';
        }).join('') + '</div></div>';
    }).join('');
    if (B.slot && !$('input[name="slot"][value="' + B.slot + '"]:not(:disabled)', wrap)) { B.slot = null; B.assigned = null; }
  }

  function updateTicket() {
    var u = ui(), svc = svcById(B.service);
    function set(k, v) {
      var el = $('[data-sum="' + k + '"]', booker);
      var val = v || '—';
      if (el.innerHTML !== val && v) { el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash'); }
      el.innerHTML = val;
      el.classList.toggle('is-empty', !v);
    }
    set('service', svc ? escapeHTML(L(svc).name) : '');
    var bName = '';
    if (B.barber === 'any') bName = B.assigned ? fmt(u.withAny, { n: barberById(B.assigned).name }) : u.any;
    else if (B.barber) bName = barberById(B.barber).name;
    set('barber', bName);
    set('when', B.date && B.slot ? cap(fmtDate(dayFromKey(B.date), { weekday: 'short', day: 'numeric', month: 'short' })) + ' · ' + timeFromKey(B.slot) : '');
    set('duration', svc ? fmt(u.minutes, { n: svc.min }) : '');
    set('price', svc ? priceHTML(svc.price) : '');
  }

  function showStep(n, focus) {
    B.step = n; B.max = Math.max(B.max, n);
    stepsEls.forEach(function (s) { s.hidden = +s.dataset.bstep !== n; });
    tabs.forEach(function (t) {
      var i = +t.dataset.goto;
      t.classList.toggle('is-current', i === n);
      t.classList.toggle('is-done', i < n || (i <= B.max && i !== n));
      t.disabled = i > B.max;
      if (i === n) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current');
    });
    $('[data-steps-bar]').style.transform = 'scaleX(' + n / 4 + ')';
    backBtn.hidden = n === 1;
    var svc = svcById(B.service);
    $('[data-next-label]').textContent = n === 4 ? (svc ? fmt(ui().confirmFor, { price: price(svc.price) }) : ui().confirm) : ui().cont;
    if (n === 3) renderDays();
    if (focus) {
      var r = booker.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.5) {
        window.scrollTo({ top: window.scrollY + r.top - 80, behavior: motionOK() ? 'smooth' : 'auto' });
      }
      var legend = $('[data-bstep="' + n + '"] .bstep__title', booker);
      if (legend) { legend.setAttribute('tabindex', '-1'); legend.focus({ preventScroll: true }); }
    }
    updateTicket();
  }

  function normPhone(v) {
    var digits = v.replace(/[^\d+]/g, '');
    if (digits.indexOf('00') === 0) digits = '+' + digits.slice(2);
    var bare = digits.replace(/\D/g, '');
    if (digits.charAt(0) !== '+' && bare.length === 9) return { ok: /^[29]/.test(bare), pretty: '+351 ' + bare.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3') };
    if (digits.charAt(0) === '+' && bare.length >= 8 && bare.length <= 15) {
      if (bare.indexOf('351') === 0 && bare.length === 12) return { ok: true, pretty: '+351 ' + bare.slice(3).replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3') };
      return { ok: true, pretty: '+' + bare };
    }
    return { ok: false };
  }
  var validators = {
    name: function (v) { return v.trim().length >= 2 ? '' : ui().errName; },
    phone: function (v) { return normPhone(v).ok ? '' : ui().errPhone; },
    email: function (v) { v = v.trim(); return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : ui().errEmail; }
  };

  function validateStep(n) {
    var u = ui();
    if (n === 1 && !B.service) { setErr('service', u.errService); return false; }
    if (n === 2 && !B.barber) { setErr('barber', u.errBarber); return false; }
    if (n === 3 && !B.slot) { setErr('slot', u.errSlot); return false; }
    if (n === 4) {
      var bad = null;
      ['name', 'phone', 'email'].forEach(function (k) {
        var input = fld(k);
        var msg = validators[k](input.value);
        setErr(k, msg);
        if (msg && !bad) bad = input;
      });
      if (bad) { bad.focus(); return false; }
    }
    return true;
  }

  function confirmBooking() {
    nextBtn.classList.add('is-loading');
    nextBtn.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      nextBtn.classList.remove('is-loading');
      nextBtn.removeAttribute('aria-busy');
      var svc = svcById(B.service);
      var who = barberById(B.barber === 'any' ? B.assigned : B.barber);
      if (!who) who = D.BARBERS[0];
      var name = fld('name').value.trim();
      var phone = normPhone(fld('phone').value).pretty;
      var remind = fld('remind').value;
      var day = dayFromKey(B.date);
      B.ref = 'VB-' + Math.floor(hash(name + B.date + B.slot + Date.now()) * 1679616).toString(36).toUpperCase().padStart(4, '0');
      B.done = { svc: svc, who: who, day: day, slot: B.slot, name: name, phone: phone, remind: remind };
      renderBooked();
      $('.booker__body', booker).hidden = true;
      $('.steps', booker).hidden = true;
      $('.steps__bar', booker).hidden = true;
      var done = $('[data-booked]');
      done.hidden = false;
      done.focus({ preventScroll: true });
      var r = booker.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - 80, behavior: motionOK() ? 'smooth' : 'auto' });
    }, 1100);
  }

  function renderBooked() {
    var d = B.done; if (!d) return;
    var u = ui();
    $('[data-booked-ref]').textContent = B.ref;
    $('[data-booked-title]').innerHTML = fmt(u.doneTitle, { d: relDay(d.day, lisbonNow()), n: escapeHTML(d.name.split(' ')[0]) });
    var rows = [
      [u.sumService, L(d.svc).name + ' · ' + fmt(u.minutes, { n: d.svc.min })],
      [u.sumBarber, d.who.name],
      [u.sumWhen, cap(fmtDate(d.day, { weekday: 'long', day: 'numeric', month: 'long' })) + ', ' + timeFromKey(d.slot)],
      [u.sumPrice, price(d.svc.price)]
    ];
    $('[data-booked-list]').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + escapeHTML(r[1]) + '</dd></div>'; }).join('');
    $('[data-booked-note]').textContent = fmt(u.doneNote, { r: u.remind[d.remind] }) + (d.phone ? ' · ' + d.phone : '');
  }

  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function downloadICS() {
    if (!B.done) return;
    var u = ui(), d = B.done;
    var p = d.slot.split(':').map(Number);
    var startMin = p[0] * 60 + p[1], endMin = startMin + d.svc.min;
    var ymd = d.day.key.replace(/-/g, '');
    var tm = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0') + '00'; };
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var esc = function (s) { return String(s).replace(/([,;\\])/g, '\\$1'); };
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ViVia Technologies//ViVia Barbearia demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + B.ref + '@barbearia.example',
      'DTSTAMP:' + stamp,
      'DTSTART;TZID=Europe/Lisbon:' + ymd + 'T' + tm(startMin),
      'DTEND;TZID=Europe/Lisbon:' + ymd + 'T' + tm(endMin),
      'SUMMARY:' + esc(fmt(u.icsTitle, { s: L(d.svc).name }) + ' · ' + d.who.name),
      'LOCATION:' + esc('Rua do Ofício 27, 1250-096 Lisboa'),
      'DESCRIPTION:' + esc(u.icsDesc + ' Ref ' + B.ref),
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(L(d.svc).name), 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vivia-barbearia-' + B.ref.toLowerCase() + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast(u.icsToast, u.icsToastText, 'i-calendar');
  }

  function resetBooking() {
    B = { step: 1, max: 1, service: null, barber: null, date: null, slot: null, assigned: null };
    form.reset();
    $('[data-notes-count]').textContent = '0';
    ['service', 'barber', 'slot', 'name', 'phone', 'email'].forEach(function (k) { setErr(k, ''); });
    $('[data-booked]').hidden = true;
    $('.booker__body', booker).hidden = false;
    $('.steps', booker).hidden = false;
    $('.steps__bar', booker).hidden = false;
    renderPickServices(); renderPickBarbers();
    showStep(1, true);
  }

  // Entry points from anywhere on the page
  function openBooking(opts) {
    opts = opts || {};
    if (!$('[data-booked]').hidden) resetBooking();
    if (opts.service) { B.service = opts.service; B.slot = null; }
    if (opts.barber) { B.barber = opts.barber; B.slot = null; B.assigned = null; }
    if (opts.date) { B.date = opts.date; }
    if (opts.slot) { B.slot = opts.slot; }
    renderPickServices(); renderPickBarbers();
    var step = !B.service ? 1 : !B.barber ? 2 : !B.slot ? 3 : 4;
    B.max = Math.max(B.max, step);
    showStep(step, false);
    scrollToId('book');
  }

  if (booker && form) {
    renderPickServices();
    renderPickBarbers();

    form.addEventListener('pointerdown', function () { pointerPick = true; });
    form.addEventListener('keydown', function () { pointerPick = false; });

    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'service') {
        B.service = t.value; setErr('service', '');
        updateTicket();
        $('[data-next-label]').textContent = ui().cont;
        if (pointerPick && B.step === 1) setTimeout(function () { showStep(B.barber ? 3 : 2, true); }, 260);
      }
      if (t.name === 'barber') {
        B.barber = t.value; B.slot = null; B.assigned = null; setErr('barber', '');
        updateTicket();
        if (pointerPick && B.step === 2) setTimeout(function () { showStep(3, true); }, 260);
      }
      if (t.name === 'day') { B.date = t.value; B.slot = null; B.assigned = null; renderSlots(); updateTicket(); }
      if (t.name === 'slot') {
        B.slot = t.value; B.assigned = t.dataset.barber || null; setErr('slot', '');
        updateTicket();
      }
      pointerPick = false;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateStep(B.step)) return;
      if (B.step < 4) showStep(B.step + 1, true);
      else confirmBooking();
    });
    backBtn.addEventListener('click', function () { showStep(Math.max(1, B.step - 1), true); });
    tabs.forEach(function (t) { t.addEventListener('click', function () { if (+t.dataset.goto <= B.max) showStep(+t.dataset.goto, true); }); });

    // Validate on blur, clear as soon as the value becomes valid
    ['name', 'phone', 'email'].forEach(function (k) {
      var input = fld(k);
      input.addEventListener('blur', function () {
        if (k === 'phone' && input.value.trim()) { var n = normPhone(input.value); if (n.ok) input.value = n.pretty; }
        if (input.value.trim() || k !== 'email') setErr(k, input.value.trim() ? validators[k](input.value) : '');
      });
      input.addEventListener('input', function () {
        var el = $('[data-error="' + k + '"]', booker);
        if (el && el.textContent && !validators[k](input.value)) setErr(k, '');
      });
    });
    var notes = fld('notes');
    notes.addEventListener('input', function () { $('[data-notes-count]').textContent = notes.value.length; });

    $('[data-slots]').addEventListener('click', function (e) {
      if (!e.target.closest('[data-next-day]')) return;
      var now = lisbonNow(), svc = svcById(B.service), start = dayFromKey(B.date);
      for (var i = 1; i < 30; i++) {
        var d = addDays(start, i);
        if (slotsFor(d, B.barber, svc.min, now).some(function (s) { return s.free; })) { B.date = d.key; break; }
      }
      renderDays();
    });
    var scroller = $('[data-days]');
    $('[data-days-prev]').addEventListener('click', function () { scroller.scrollBy({ left: -scroller.clientWidth * 0.8, behavior: motionOK() ? 'smooth' : 'auto' }); });
    $('[data-days-next]').addEventListener('click', function () { scroller.scrollBy({ left: scroller.clientWidth * 0.8, behavior: motionOK() ? 'smooth' : 'auto' }); });

    $('[data-ics]').addEventListener('click', downloadICS);
    $('[data-book-again]').addEventListener('click', resetBooking);

    showStep(1, false);

    onLang(function () {
      renderPickServices(); renderPickBarbers();
      if (B.step === 3) renderDays();
      if (!$('[data-booked]').hidden) renderBooked();
      showStep(B.step, false);
      ['service', 'barber', 'slot', 'name', 'phone', 'email'].forEach(function (k) {
        var el = $('[data-error="' + k + '"]', booker); if (el && el.textContent) setErr(k, '');
      });
    });
  }

  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-book-service]');
    var b = e.target.closest('[data-book-barber]');
    var any = e.target.closest('[data-book]');
    if (!s && !b && !any) return;
    if (any && any.closest('[data-menu]')) return; // handled by menu
    e.preventDefault();
    if (s) return openBooking({ service: s.dataset.bookService });
    if (b) return openBooking({ barber: b.dataset.bookBarber });
    if (any.hasAttribute('data-next-slot') && any._next) {
      var nx = any._next;
      return openBooking({ barber: 'any', service: B.service || 'signature', date: nx.day.key });
    }
    openBooking();
  });

  /* =======================================================================
     Reviews carousel
     ======================================================================= */
  var qv = $('[data-quotes-viewport]');
  var Q = { i: 0, timer: null, playing: true, raf: null, start: 0 };
  var Q_DUR = 7000;
  function renderQuotes() {
    if (!qv) return;
    qv.innerHTML = D.REVIEWS.map(function (r, i) {
      var svc = svcById(r.svc);
      return '<figure class="quote" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' / ' + D.REVIEWS.length + '"' + (i === Q.i ? '' : ' aria-hidden="true"') + '>' +
        '<blockquote class="quote__text"><p>' + L(r) + '</p></blockquote>' +
        '<figcaption class="quote__by"><span class="quote__initial" aria-hidden="true">' + r.name.charAt(0) + '</span><span><span class="quote__name">' + r.name + '</span><br><span class="quote__svc">' + L(svc).name + '</span></span></figcaption>' +
      '</figure>';
    }).join('');
    showQuote(Q.i, true);
  }
  function showQuote(i, keepTimer) {
    var n = D.REVIEWS.length;
    Q.i = (i + n) % n;
    $$('.quote', qv).forEach(function (q, k) { if (k === Q.i) q.removeAttribute('aria-hidden'); else q.setAttribute('aria-hidden', 'true'); });
    $('[data-quotes-pos]').textContent = fmt(ui().quotesPos, { i: Q.i + 1, n: n });
    if (!keepTimer) restartQuotes();
  }
  function tickQuotes(ts) {
    if (!Q.start) Q.start = ts;
    var p = Math.min((ts - Q.start) / Q_DUR, 1);
    $('[data-quotes-progress]').style.transform = 'scaleX(' + p + ')';
    if (p >= 1) { Q.start = 0; showQuote(Q.i + 1, true); }
    Q.raf = requestAnimationFrame(tickQuotes);
  }
  function restartQuotes() {
    cancelAnimationFrame(Q.raf); Q.start = 0;
    var bar = $('[data-quotes-progress]'); if (bar) bar.style.transform = 'scaleX(0)';
    if (Q.playing && !Q.paused && motionOK()) Q.raf = requestAnimationFrame(tickQuotes);
  }
  function setPlaying(p) {
    Q.playing = p;
    var btn = $('[data-quotes-toggle]');
    btn.setAttribute('aria-label', p ? ui().pause : ui().play);
    $('use', btn).setAttribute('href', p ? '#i-pause' : '#i-play');
    restartQuotes();
  }
  if (qv) {
    var qWrap = $('[data-quotes]');
    $('[data-quotes-prev]').addEventListener('click', function () { showQuote(Q.i - 1); });
    $('[data-quotes-next]').addEventListener('click', function () { showQuote(Q.i + 1); });
    $('[data-quotes-toggle]').addEventListener('click', function () { setPlaying(!Q.playing); });
    qWrap.addEventListener('mouseenter', function () { Q.paused = true; restartQuotes(); });
    qWrap.addEventListener('mouseleave', function () { Q.paused = false; restartQuotes(); });
    qWrap.addEventListener('focusin', function () { Q.paused = true; restartQuotes(); });
    qWrap.addEventListener('focusout', function () { Q.paused = false; restartQuotes(); });
    var qx = null;
    qv.addEventListener('pointerdown', function (e) { qx = e.clientX; });
    qv.addEventListener('pointerup', function (e) { if (qx == null) return; var dx = e.clientX - qx; qx = null; if (Math.abs(dx) > 40) showQuote(Q.i + (dx < 0 ? 1 : -1)); });
    // Only run the autoplay while the carousel is on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { Q.offscreen = !en[0].isIntersecting; Q.paused = Q.offscreen; restartQuotes(); }).observe(qWrap);
    }
    if (!motionOK()) setPlaying(false);
  }

  /* =======================================================================
     Map (loaded only on request)
     ======================================================================= */
  var mapBtn = $('[data-map-load]');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var map = $('[data-map]');
    var f = document.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=Jardim+do+Pr%C3%ADncipe+Real,+Lisboa&z=16&output=embed';
    f.title = ui().mapTitle;
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.setAttribute('allowfullscreen', '');
    map.appendChild(f);
    map.classList.add('is-loaded');
  });

  /* =======================================================================
     Demo links, copy, legal modal, motion toggle
     ======================================================================= */
  document.addEventListener('click', function (e) {
    var d = e.target.closest('[data-demo-link]');
    if (d) { toast(ui().demoTitle, ui().demo[d.dataset.demoLink], d.dataset.demoLink === 'whatsapp' ? 'i-whatsapp' : d.dataset.demoLink === 'phone' ? 'i-phone' : 'i-arrow-ur'); return; }
    var c = e.target.closest('[data-copy]');
    if (c) {
      var v = c.dataset.copy;
      var done = function () { toast(ui().copied, v, 'i-copy'); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, function () { toast(ui().copyFail, v, 'i-mail'); });
      else {
        var ta = document.createElement('textarea'); ta.value = v; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { toast(ui().copyFail, v, 'i-mail'); }
        ta.remove();
      }
    }
  });

  var legal = $('[data-legal]');
  $$('[data-legal-open]').forEach(function (b) { b.addEventListener('click', function () { legal.showModal(); }); });
  if (legal) {
    $('[data-legal-close]', legal).addEventListener('click', function () { legal.close(); });
    legal.addEventListener('click', function (e) { if (e.target === legal) legal.close(); });
  }

  var motionBtn = $('[data-motion-toggle]');
  function renderMotion() {
    var on = root.dataset.motion !== 'off';
    motionBtn.setAttribute('aria-pressed', String(on));
    $('[data-motion-state]', motionBtn).textContent = on ? ui().motionOn : ui().motionOff;
  }
  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      if (root.dataset.motion === 'off') delete root.dataset.motion; else root.dataset.motion = 'off';
      store.set('vivia-barbearia-motion', root.dataset.motion === 'off' ? 'off' : 'on');
      renderMotion();
      if (heroImg) heroImg.style.transform = '';
      parallaxImgs.forEach(function (i) { i.style.transform = ''; });
      if (band) band.style.transform = '';
      setPlaying(motionOK());
    });
  }

  /* =======================================================================
     Mobile booking bar
     ======================================================================= */
  var bookbar = $('[data-bookbar]');
  var bookSection = $('#book');
  var footerEl = $('.footer');
  function updateBookbar() {
    if (!bookbar) return;
    var vh = window.innerHeight;
    var past = window.scrollY > (hero ? hero.offsetHeight * 0.7 : 400);
    var b = bookSection.getBoundingClientRect();
    var f = footerEl.getBoundingClientRect();
    var inBook = b.top < vh && b.bottom > 0;
    var inFoot = f.top < vh - 40;
    var on = past && !inBook && !inFoot;
    bookbar.classList.toggle('is-visible', on);
    bookbar.inert = !on;
  }

  /* =======================================================================
     Init
     ======================================================================= */
  onLang(function () {
    renderServices(); renderGallery(); renderTeam(); renderQuotes(); renderHours();
    if (motionBtn) renderMotion();
    if (qv) setPlaying(Q.playing);
  });
  applyLang();
  observeReveal(document);
  booted = true;
  onScroll();
  setInterval(renderHours, 60000);
})();
