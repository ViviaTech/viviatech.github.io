/* ViVia — Restaurante (conceito demonstrativo)
   Interações: navegação, carta, galeria, experiência, testemunhos,
   formulário de reservas (simulado) e horário em tempo real. */
(() => {
  'use strict';

  const DATA = window.VIVIA;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const IMG = (name, w = 800) => `assets/img/${name}-${w}.webp`;
  const srcset = (name) => `${IMG(name, 800)} 800w, ${IMG(name, 1600)} 1600w`;
  const ratioH = (name) => DATA.ratios[name] || 600;
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- utilitários de UI ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 4200);
  }

  function markLoaded(img) {
    if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
    else {
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
    }
  }
  function watchImages(ctx = document) { $$('.img-frame img', ctx).forEach(markLoaded); }

  function openDialog(dialog) {
    if (dialog.open) return;
    dialog.showModal();
    document.body.classList.add('is-locked');
  }
  function bindDialog(dialog) {
    dialog.addEventListener('close', () => {
      if (!$$('dialog[open]').length) document.body.classList.remove('is-locked');
    });
    // fechar ao clicar fora do conteúdo (no fundo do diálogo)
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }

  /* ---------- Header ---------- */
  const header = $('[data-header]');
  function onScrollHeader() { header.classList.toggle('is-scrolled', window.scrollY > 24); }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* Scrollspy: secções da página → item de navegação */
  const spyMap = { inicio: 'inicio', sobre: 'sobre', menu: 'menu', destaques: 'menu', experiencia: 'sobre', galeria: 'galeria', reservas: null, testemunhos: null, contactos: 'contactos' };
  const navLinks = $$('.nav [data-spy]');
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const key = spyMap[entry.target.id];
      navLinks.forEach((a) => {
        const active = a.dataset.spy === key;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(spyMap).forEach((id) => { const el = document.getElementById(id); if (el) spyObserver.observe(el); });

  /* ---------- Menu móvel ---------- */
  const menu = $('[data-menu]');
  bindDialog(menu);
  $('[data-menu-open]').addEventListener('click', () => openDialog(menu));
  $('[data-menu-close]').addEventListener('click', () => menu.close());
  $$('[data-menu-link]', menu).forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      menu.close();
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        history.replaceState(null, '', id);
      });
    });
  });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches && menu.open) menu.close(); });

  /* ---------- Animações de entrada ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  function observeReveals(ctx = document) {
    $$('.reveal:not(.is-in)', ctx).forEach((el) => {
      // pequeno escalonamento entre irmãos
      const siblings = $$(':scope > .reveal', el.parentElement);
      const i = siblings.indexOf(el);
      if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 80}ms`;
      revealObserver.observe(el);
    });
  }

  /* ---------- Parallax ---------- */
  const parallaxEls = $$('[data-parallax]');
  let ticking = false;
  function updateParallax() {
    ticking = false;
    if (reduceMotion.matches) return;
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const host = el.parentElement;
      const rect = host.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const factor = parseFloat(el.dataset.parallax) || 0.15;
      const offset = (rect.top + rect.height / 2 - vh / 2) * -factor;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); } }, { passive: true });
  window.addEventListener('resize', updateParallax);
  updateParallax();

  /* ---------- A Nossa Carta ---------- */
  const tabsEl = $('[data-tabs]');
  const panelsEl = $('[data-panels]');
  const previewImg = $('[data-preview-img]');
  const previewName = $('[data-preview-name]');
  const previewCat = $('[data-preview-cat]');
  let currentPreview = null;

  function dishHTML(d) {
    const tags = d.tags.map((t) => `<li${t === 'Assinatura' ? ' class="is-sig"' : ''}>${escapeHTML(t)}</li>`).join('');
    const thumb = d.img
      ? `<div class="dish__thumb"><img src="${IMG(d.img)}" alt="" width="800" height="${ratioH(d.img)}" loading="lazy" decoding="async"></div>`
      : '';
    return `
      <li class="dish${d.img ? '' : ' dish--noimg'}" data-dish="${d.id}">
        ${thumb}
        <div class="dish__head">
          <h3 class="dish__name">${escapeHTML(d.name)}</h3>
          <span class="dish__leader" aria-hidden="true"></span>
          <span class="dish__price"><span class="visually-hidden">Preço: </span>${d.price} €</span>
        </div>
        <p class="dish__desc">${escapeHTML(d.desc)}</p>
        ${tags ? `<ul class="dish__tags" aria-label="Características">${tags}</ul>` : ''}
      </li>`;
  }

  tabsEl.innerHTML = DATA.menu.map((cat, i) => `
    <button class="tab" type="button" role="tab" id="tab-${cat.id}" aria-controls="panel-${cat.id}"
            aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${cat.id}">
      ${escapeHTML(cat.label)}<sup aria-hidden="true">${String(cat.dishes.length).padStart(2, '0')}</sup>
    </button>`).join('');

  panelsEl.innerHTML = DATA.menu.map((cat, i) => `
    <div class="panel" role="tabpanel" id="panel-${cat.id}" aria-labelledby="tab-${cat.id}" tabindex="0"${i === 0 ? '' : ' hidden'}>
      <p class="panel__intro">${escapeHTML(cat.intro)}</p>
      <ul class="dishes">${cat.dishes.map(dishHTML).join('')}</ul>
    </div>`).join('');

  function findDish(id) {
    for (const cat of DATA.menu) {
      const dish = cat.dishes.find((d) => d.id === id);
      if (dish) return { cat, dish };
    }
    return null;
  }

  function setPreview(dishId) {
    const found = findDish(dishId);
    if (!found || !found.dish.img || currentPreview === dishId) return;
    currentPreview = dishId;
    const { dish, cat } = found;
    $$('.dish.is-current', panelsEl).forEach((el) => el.classList.remove('is-current'));
    const li = $(`[data-dish="${dishId}"]`, panelsEl);
    if (li) li.classList.add('is-current');

    const apply = () => {
      previewImg.src = IMG(dish.img);
      previewImg.srcset = srcset(dish.img);
      previewImg.sizes = '(max-width: 900px) 0px, 40vw';
      previewImg.alt = dish.alt || '';
      previewName.textContent = dish.name;
      previewCat.textContent = `${cat.label} · ${dish.price} €`;
      const done = () => previewImg.classList.remove('is-fading');
      if (previewImg.complete && previewImg.naturalWidth) requestAnimationFrame(done);
      else previewImg.addEventListener('load', done, { once: true });
    };
    if (!previewImg.getAttribute('src') || reduceMotion.matches) { apply(); return; }
    previewImg.classList.add('is-fading');
    setTimeout(apply, 220);
  }

  function activateTab(id, { focus = false } = {}) {
    $$('[role="tab"]', tabsEl).forEach((tab) => {
      const on = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    $$('[role="tabpanel"]', panelsEl).forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
    const cat = DATA.menu.find((c) => c.id === id);
    const first = cat.dishes.find((d) => d.img);
    currentPreview = null;
    if (first) setPreview(first.id);
  }

  tabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) activateTab(tab.dataset.tab);
  });
  tabsEl.addEventListener('keydown', (e) => {
    const tabs = $$('[role="tab"]', tabsEl);
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    activateTab(tabs[next].dataset.tab, { focus: true });
  });

  panelsEl.addEventListener('pointerover', (e) => {
    const li = e.target.closest('.dish');
    if (li && e.pointerType === 'mouse') setPreview(li.dataset.dish);
  });

  activateTab(DATA.menu[0].id);
  watchImages(panelsEl);

  // "Ver na carta" a partir dos pratos de destaque
  $$('[data-goto-dish]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const found = findDish(link.dataset.gotoDish);
      if (!found) return;
      e.preventDefault();
      activateTab(found.cat.id);
      setPreview(found.dish.id);
      const li = $(`[data-dish="${found.dish.id}"]`, panelsEl);
      const behavior = reduceMotion.matches ? 'auto' : 'smooth';
      const target = window.matchMedia('(max-width: 900px)').matches ? li : $('#menu');
      target.scrollIntoView({ behavior, block: target === li ? 'center' : 'start' });
      li.classList.remove('is-flash'); void li.offsetWidth; li.classList.add('is-flash');
      history.replaceState(null, '', '#menu');
    });
  });

  /* ---------- Experiência: faixa horizontal ---------- */
  const track = $('[data-track]');
  const prevBtn = $('[data-track-prev]');
  const nextBtn = $('[data-track-next]');
  const countEl = $('[data-track-count]');
  const moments = $$('.moment', track);
  function stepSize() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    return moments[0].getBoundingClientRect().width + gap;
  }
  function updateTrack() {
    const max = track.scrollWidth - track.clientWidth - 2;
    prevBtn.disabled = track.scrollLeft <= 2;
    nextBtn.disabled = track.scrollLeft >= max;
    const idx = track.scrollLeft >= max ? moments.length - 1 : Math.round(track.scrollLeft / stepSize());
    countEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(moments.length).padStart(2, '0')}`;
  }
  const scrollTrack = (dir) => track.scrollBy({ left: dir * stepSize(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  prevBtn.addEventListener('click', () => scrollTrack(-1));
  nextBtn.addEventListener('click', () => scrollTrack(1));
  track.addEventListener('scroll', () => requestAnimationFrame(updateTrack), { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollTrack(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollTrack(-1); }
  });
  // arrastar com o rato
  let drag = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; track.classList.add('is-dragging'); }
    if (drag.moved) track.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    track.classList.remove('is-dragging');
    if (moved) {
      const step = stepSize();
      track.scrollTo({ left: Math.round(track.scrollLeft / step) * step, behavior: 'smooth' });
    }
  });
  window.addEventListener('resize', updateTrack);
  updateTrack();

  /* ---------- Galeria ---------- */
  const galleryEl = $('[data-gallery]');
  const catLabel = { ambiente: 'Ambiente', cozinha: 'Cozinha', produto: 'Produto' };
  galleryEl.innerHTML = DATA.gallery.map((g, i) => `
    <li class="masonry__item reveal${g.size ? ` masonry__item--${g.size}` : ''}" data-cat="${g.cat}">
      <button class="masonry__btn" type="button" data-index="${i}" aria-label="Ampliar imagem: ${escapeHTML(g.cap)}">
        <span class="img-frame"><img src="${IMG(g.img)}" srcset="${srcset(g.img)}"
          sizes="(max-width: 900px) ${g.size === 'big' || g.size === 'wide' ? '100vw' : '50vw'}, ${g.size === 'big' || g.size === 'wide' ? '50vw' : '25vw'}"
          width="800" height="${ratioH(g.img)}" alt="${escapeHTML(g.alt)}" loading="lazy" decoding="async"></span>
        <span class="masonry__cap" aria-hidden="true"><small>${catLabel[g.cat]}</small>${escapeHTML(g.cap)}</span>
        <span class="masonry__zoom" aria-hidden="true"><svg class="ico ico--sm"><use href="#i-expand"/></svg></span>
      </button>
    </li>`).join('');
  watchImages(galleryEl);

  const galleryStatus = $('[data-gallery-status]');
  const filterBtns = $$('[data-filter]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
      let count = 0;
      $$('.masonry__item', galleryEl).forEach((item) => {
        const show = f === 'todos' || item.dataset.cat === f;
        item.classList.toggle('is-hidden', !show);
        item.classList.remove('is-entering');
        if (show) { count++; void item.offsetWidth; item.classList.add('is-entering', 'is-in'); }
      });
      galleryStatus.textContent = `${count} imagens apresentadas.`;
    });
  });

  // Lightbox
  const lb = $('[data-lightbox]');
  bindDialog(lb);
  const lbImg = $('[data-lb-img]');
  const lbCap = $('[data-lb-cap]');
  const lbCount = $('[data-lb-count]');
  let lbList = [];
  let lbIndex = 0;
  let lbOpener = null;

  function lbShow(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    const g = DATA.gallery[lbList[lbIndex]];
    const set = () => {
      lbImg.src = IMG(g.img, 1600);
      lbImg.alt = g.alt;
      lbCap.textContent = g.cap;
      lbCount.textContent = `${String(lbIndex + 1).padStart(2, '0')} / ${String(lbList.length).padStart(2, '0')} · ${catLabel[g.cat]}`;
      const done = () => lbImg.classList.remove('is-fading');
      if (lbImg.complete && lbImg.naturalWidth) requestAnimationFrame(done);
      else lbImg.addEventListener('load', done, { once: true });
    };
    if (!lb.open || reduceMotion.matches) { set(); return; }
    lbImg.classList.add('is-fading');
    setTimeout(set, 180);
  }
  galleryEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.masonry__btn');
    if (!btn) return;
    lbOpener = btn;
    lbList = $$('.masonry__item:not(.is-hidden) .masonry__btn', galleryEl).map((b) => Number(b.dataset.index));
    lbShow(lbList.indexOf(Number(btn.dataset.index)));
    openDialog(lb);
  });
  $('[data-lb-close]').addEventListener('click', () => lb.close());
  $('[data-lb-prev]').addEventListener('click', () => lbShow(lbIndex - 1));
  $('[data-lb-next]').addEventListener('click', () => lbShow(lbIndex + 1));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
  });
  lb.addEventListener('close', () => { if (lbOpener) lbOpener.focus(); });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Testemunhos ---------- */
  const quotes = $$('.quote');
  const dotsEl = $('[data-q-dots]');
  let qIndex = 0;
  dotsEl.innerHTML = quotes.map((_, i) => `<button type="button" aria-label="Mostrar testemunho ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('');
  const dots = $$('button', dotsEl);
  function showQuote(i) {
    qIndex = (i + quotes.length) % quotes.length;
    quotes.forEach((q, k) => { q.hidden = k !== qIndex; q.classList.toggle('is-active', k === qIndex); });
    dots.forEach((d, k) => { if (k === qIndex) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }
  dots.forEach((d, i) => d.addEventListener('click', () => showQuote(i)));
  $('[data-q-prev]').addEventListener('click', () => showQuote(qIndex - 1));
  $('[data-q-next]').addEventListener('click', () => showQuote(qIndex + 1));

  /* ---------- Horário em tempo real (hora de Lisboa) ---------- */
  // minutos desde a meia-noite; 0 = domingo … 6 = sábado
  const SCHEDULE = {
    0: [[750, 960]],
    1: [],
    2: [[750, 900], [1170, 1410]],
    3: [[750, 900], [1170, 1410]],
    4: [[750, 900], [1170, 1410]],
    5: [[750, 900], [1170, 1410]],
    6: [[750, 900], [1170, 1410]]
  };
  const DAY_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const fmtMin = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;

  function lisbonNow() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, min: Number(get('hour')) * 60 + Number(get('minute')) };
  }

  function openStatus() {
    const { day, min } = lisbonNow();
    const current = SCHEDULE[day].find(([a, b]) => min >= a && min < b);
    if (current) return { open: true, label: `Aberto agora · até ${fmtMin(current[1])}`, day };
    const later = SCHEDULE[day].find(([a]) => a > min);
    if (later) return { open: false, label: `Encerrado · abre às ${fmtMin(later[0])}`, day };
    for (let k = 1; k <= 7; k++) {
      const d = (day + k) % 7;
      if (SCHEDULE[d].length) {
        const when = k === 1 ? 'amanhã' : DAY_NAMES[d];
        return { open: false, label: `Encerrado · abre ${when} às ${fmtMin(SCHEDULE[d][0][0])}`, day };
      }
    }
    return { open: false, label: 'Encerrado', day };
  }

  function renderStatus() {
    const s = openStatus();
    $$('[data-open-status]').forEach((el) => {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      $('[data-open-label]', el).textContent = s.label;
    });
    $$('[data-hours] tr').forEach((tr) => tr.classList.toggle('is-today', Number(tr.dataset.day) === s.day));
  }
  renderStatus();
  setInterval(renderStatus, 60 * 1000);

  /* ---------- Formulário de reservas (simulado) ---------- */
  const form = $('[data-form]');
  const success = $('[data-success]');
  const summaryEl = $('[data-form-summary]');
  const submitBtn = $('[data-submit]');
  const f = {
    nome: $('#nome'), email: $('#email'), telefone: $('#telefone'), data: $('#data'),
    hora: $('#hora'), pessoas: $('#pessoas'), mensagem: $('#mensagem'), consentimento: $('#consentimento')
  };
  const touched = new Set();
  const MAX_DAYS = 90;
  const MAX_GUESTS = 8;

  const pad = (n) => String(n).padStart(2, '0');
  const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function setDateBounds() {
    const t = today();
    const max = new Date(t); max.setDate(max.getDate() + MAX_DAYS);
    f.data.min = isoDate(t);
    f.data.max = isoDate(max);
  }
  setDateBounds();

  function slotsFor(dateStr) {
    const d = parseISO(dateStr);
    const dow = d.getDay();
    const groups = [];
    const range = (from, to) => { const out = []; for (let m = from; m <= to; m += 15) out.push(m); return out; };
    if (dow >= 2 && dow <= 6) {
      groups.push({ label: 'Almoço', slots: range(750, 840) });   // 12h30–14h00
      groups.push({ label: 'Jantar', slots: range(1170, 1320) }); // 19h30–22h00
    } else if (dow === 0) {
      groups.push({ label: 'Almoço', slots: range(750, 870) });   // 12h30–14h30
    }
    if (dateStr === isoDate(today())) {
      const now = new Date();
      const limit = now.getHours() * 60 + now.getMinutes() + 60; // com uma hora de antecedência
      groups.forEach((g) => { g.slots = g.slots.filter((m) => m >= limit); });
    }
    return groups.filter((g) => g.slots.length);
  }
  const hhmm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

  function renderSlots() {
    const prev = f.hora.value;
    const value = f.data.value;
    if (!value || dateError(value)) {
      f.hora.innerHTML = '<option value="">Escolha primeiro a data</option>';
      f.hora.disabled = true;
      return;
    }
    const groups = slotsFor(value);
    if (!groups.length) {
      f.hora.innerHTML = '<option value="">Sem horários disponíveis neste dia</option>';
      f.hora.disabled = true;
      return;
    }
    f.hora.disabled = false;
    f.hora.innerHTML = '<option value="">Escolha uma hora</option>' + groups.map((g) =>
      `<optgroup label="${g.label}">${g.slots.map((m) => `<option value="${hhmm(m)}">${hhmm(m)}</option>`).join('')}</optgroup>`).join('');
    if ([...f.hora.options].some((o) => o.value === prev)) f.hora.value = prev;
  }

  function dateError(value) {
    if (!value) return 'Escolha uma data.';
    const d = parseISO(value);
    if (Number.isNaN(d.getTime())) return 'Introduza uma data válida.';
    const t = today();
    const max = new Date(t); max.setDate(max.getDate() + MAX_DAYS);
    if (d < t) return 'Escolha uma data a partir de hoje.';
    if (d > max) return `Aceitamos reservas com até ${MAX_DAYS} dias de antecedência.`;
    if (d.getDay() === 1) return 'Estamos encerrados à segunda-feira. Escolha outro dia.';
    if (!slotsFor(value).length) return 'Já não há horários disponíveis hoje. Escolha outro dia.';
    return '';
  }

  const validators = {
    nome: (v) => {
      v = v.trim();
      if (!v) return 'Indique o seu nome.';
      if (v.length < 2) return 'O nome deve ter pelo menos 2 caracteres.';
      if (!/^[\p{L}\s'.-]+$/u.test(v)) return 'Use apenas letras, espaços, hífenes ou apóstrofos.';
      return '';
    },
    email: (v) => {
      v = v.trim();
      if (!v) return 'Indique o seu email.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Verifique o formato do email (ex.: nome@dominio.pt).';
      return '';
    },
    telefone: (v) => {
      const n = v.replace(/[\s().-]/g, '');
      if (!n) return 'Indique um número de telefone.';
      const pt = /^(?:\+351|00351)?(?:9[1236]\d{7}|2\d{8})$/;
      const intl = /^(?:\+|00)(?!351)\d{7,15}$/;
      if (!pt.test(n) && !intl.test(n)) return 'Introduza um número válido (ex.: 912 345 678 ou +351 912 345 678).';
      return '';
    },
    data: dateError,
    hora: (v) => (f.hora.disabled || v ? '' : 'Escolha uma hora.'),
    pessoas: (v) => {
      const n = Number(v);
      if (!v || !Number.isInteger(n) || n < 1) return 'Indique o número de pessoas (mínimo 1).';
      if (n > MAX_GUESTS) return 'Para grupos com mais de 8 pessoas, contacte-nos por telefone.';
      return '';
    },
    consentimento: () => (f.consentimento.checked ? '' : 'Aceite a Política de Privacidade para continuar.')
  };

  function fieldWrap(name) { return f[name].closest('.field'); }
  function validate(name, { show = true } = {}) {
    const msg = validators[name](f[name].value);
    if (show) {
      const wrap = fieldWrap(name);
      wrap.classList.toggle('is-invalid', !!msg);
      wrap.classList.toggle('is-valid', !msg && name !== 'consentimento');
      f[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
      $(`#${name}-erro`).textContent = msg;
    }
    return msg;
  }

  // validação ao sair do campo; erros desaparecem assim que o valor fica correto
  ['nome', 'email', 'telefone', 'data', 'hora', 'pessoas'].forEach((name) => {
    const el = f[name];
    el.addEventListener('blur', () => { touched.add(name); validate(name); });
    el.addEventListener(name === 'hora' ? 'change' : 'input', () => {
      if (touched.has(name) || fieldWrap(name).classList.contains('is-invalid')) validate(name);
    });
  });
  f.data.addEventListener('change', () => {
    touched.add('data');
    validate('data');
    renderSlots();
    if (touched.has('hora')) validate('hora');
  });
  f.consentimento.addEventListener('change', () => validate('consentimento'));

  // contador de pessoas
  const stepBtns = $$('[data-step]');
  const quickBtns = $$('[data-set]');
  function setGuests(n) {
    n = Math.max(1, Math.min(MAX_GUESTS, n));
    f.pessoas.value = n;
    syncGuests();
    validate('pessoas');
  }
  function syncGuests() {
    const n = Number(f.pessoas.value);
    stepBtns[0].disabled = n <= 1;
    stepBtns[1].disabled = n >= MAX_GUESTS;
    quickBtns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.set) === n));
  }
  stepBtns.forEach((b) => b.addEventListener('click', () => setGuests(Number(f.pessoas.value || 0) + Number(b.dataset.step))));
  quickBtns.forEach((b) => b.addEventListener('click', () => setGuests(Number(b.dataset.set))));
  f.pessoas.addEventListener('input', syncGuests);
  syncGuests();

  // contador de caracteres
  const countEl2 = $('[data-count]');
  const updateCount = () => { countEl2.textContent = f.mensagem.value.length; };
  f.mensagem.addEventListener('input', updateCount);

  // pré-preenchimento (ex.: menu de degustação)
  $$('[data-prefill]').forEach((el) => {
    el.addEventListener('click', () => {
      const text = el.dataset.prefill;
      if (!f.mensagem.value.includes(text)) {
        f.mensagem.value = f.mensagem.value ? `${f.mensagem.value.trim()} ${text}` : text;
        updateCount();
      }
    });
  });

  const dateLong = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const names = ['nome', 'email', 'telefone', 'data', 'hora', 'pessoas', 'consentimento'];
    names.forEach((n) => touched.add(n));
    // se a data é válida mas ainda não há horas carregadas, carregar antes de validar
    if (!validators.data(f.data.value) && f.hora.disabled) renderSlots();
    const errors = names.filter((n) => validate(n));
    if (f.data.value && !validators.data(f.data.value) && !f.hora.value) {
      if (!errors.includes('hora')) { errors.push('hora'); fieldWrap('hora').classList.add('is-invalid'); $('#hora-erro').textContent = 'Escolha uma hora.'; }
    }
    if (errors.length) {
      summaryEl.textContent = errors.length === 1
        ? 'Falta corrigir 1 campo. Verifique o campo assinalado.'
        : `Faltam corrigir ${errors.length} campos. Verifique os campos assinalados.`;
      f[errors[0]].focus();
      return;
    }
    summaryEl.textContent = '';
    submitBtn.classList.add('is-loading');
    submitBtn.setAttribute('aria-busy', 'true');
    $('.btn__label', submitBtn).textContent = 'A processar…';

    // simulação: nenhum dado sai do navegador
    setTimeout(() => {
      const nome = f.nome.value.trim().split(/\s+/)[0];
      const n = Number(f.pessoas.value);
      $('[data-success-text]').textContent = `Obrigado, ${nome}. Simulámos o seu pedido com sucesso — num site real, receberia agora uma confirmação por email.`;
      $('[data-success-summary]').innerHTML = `
        <div><dt>Data</dt><dd>${escapeHTML(dateLong.format(parseISO(f.data.value)))}</dd></div>
        <div><dt>Hora</dt><dd>${escapeHTML(f.hora.value)}</dd></div>
        <div><dt>Mesa para</dt><dd>${n} ${n === 1 ? 'pessoa' : 'pessoas'}</dd></div>`;
      form.hidden = true;
      success.hidden = false;
      success.focus();
      submitBtn.classList.remove('is-loading');
      submitBtn.removeAttribute('aria-busy');
      $('.btn__label', submitBtn).textContent = 'Pedir Reserva';
    }, 1400);
  });

  $('[data-reset]').addEventListener('click', () => {
    form.reset();
    touched.clear();
    $$('.field', form).forEach((w) => w.classList.remove('is-invalid', 'is-valid'));
    $$('.field__error', form).forEach((el) => { el.textContent = ''; });
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    setDateBounds();
    renderSlots();
    syncGuests();
    updateCount();
    success.hidden = true;
    form.hidden = false;
    f.nome.focus();
  });

  /* ---------- Política de Privacidade ---------- */
  const privacy = $('[data-privacy]');
  bindDialog(privacy);
  $$('[data-privacy-open]').forEach((b) => b.addEventListener('click', () => openDialog(privacy)));
  $$('[data-privacy-close]').forEach((b) => b.addEventListener('click', () => privacy.close()));

  /* ---------- Ligações de demonstração ---------- */
  $$('[data-social]').forEach((b) => b.addEventListener('click', () =>
    toast(`${b.dataset.social}: ligação de demonstração. Num projeto real, abriria a página oficial do restaurante.`)));
  $$('[data-demo-contact]').forEach((b) => b.addEventListener('click', () =>
    toast(b.dataset.demoContact === 'telefone'
      ? 'Número demonstrativo — não está ativo. Use o formulário de reserva para testar.'
      : 'Email demonstrativo — não está ativo. Use o formulário de reserva para testar.')));

  /* ---------- Diversos ---------- */
  $('[data-year]').textContent = new Date().getFullYear();
  watchImages();
  observeReveals();
})();
