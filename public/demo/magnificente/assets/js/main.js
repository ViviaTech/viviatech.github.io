/* =========================================================
   Magnificente e Apelativo — interações
   Website desenvolvido por ViVia Technologies
   Sem dependências. Nenhum dado sai do navegador: o pedido de
   orçamento abre o WhatsApp ou o email já escrito.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const PHONE = '351968345501';
  const EMAIL = 'Geralmagnificente@gmail.com';
  const motionOff = () => root.dataset.motion === 'paused';

  /* ---------- Animações: preferência do visitante ---------- */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stored = null;
  try { stored = localStorage.getItem('mag-motion'); } catch (e) { /* armazenamento indisponível */ }
  if (!stored && reduced.matches) root.dataset.motion = 'paused';

  const motionBtn = $('[data-motion-toggle]');
  const motionState = $('[data-motion-state]');
  const syncMotionUI = () => {
    const on = !motionOff();
    if (motionBtn) motionBtn.setAttribute('aria-pressed', String(on));
    if (motionState) motionState.textContent = on ? 'ligadas' : 'em pausa';
  };
  syncMotionUI();
  motionBtn?.addEventListener('click', () => {
    const pause = !motionOff();
    if (pause) root.dataset.motion = 'paused'; else delete root.dataset.motion;
    try { localStorage.setItem('mag-motion', pause ? 'paused' : 'on'); } catch (e) {}
    syncMotionUI();
    toast(pause ? 'Animações em pausa.' : 'Animações ligadas.');
  });

  /* ---------- Toast ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  /* ---------- Cabeçalho: fundo ao descer, esconde ao descer, mostra ao subir ---------- */
  const header = $('[data-header]');
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-stuck', y > 8);
    const menuOpen = $('#menu')?.open;
    if (!menuOpen) header.classList.toggle('is-hidden', y > 480 && y > lastY + 4);
    if (y < lastY - 4 || y < 480) header.classList.remove('is-hidden');
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  // Ao navegar pelo teclado, o cabeçalho nunca fica escondido
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  /* ---------- Scroll spy ---------- */
  const spyLinks = $$('.nav a[data-spy]');
  // Todas as secções são observadas: numa secção sem ligação no menu, nenhuma fica ativa
  const spyTargets = $$('main > section');
  if ('IntersectionObserver' in window && spyLinks.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        spyLinks.forEach(a => {
          const on = a.dataset.spy === e.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyTargets.forEach(t => spy.observe(t));
  }

  /* ---------- Menu móvel ---------- */
  const menu = $('#menu');
  const menuOpenBtn = $('[data-menu-open]');
  if (menu && typeof menu.showModal === 'function') {
    menuOpenBtn.addEventListener('click', () => {
      menu.showModal();
      menuOpenBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    });
    $('[data-menu-close]', menu).addEventListener('click', () => menu.close());
    menu.addEventListener('click', e => { if (e.target.closest('a')) menu.close(); });
    menu.addEventListener('close', () => {
      menuOpenBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
    const mq = window.matchMedia('(min-width: 1001px)');
    mq.addEventListener('change', e => { if (e.matches && menu.open) menu.close(); });
  } else if (menuOpenBtn) {
    // Sem suporte para <dialog>: o botão leva à navegação do rodapé
    menuOpenBtn.addEventListener('click', () => $('.footer')?.scrollIntoView());
  }

  /* ---------- Termóstato: a temperatura escolhida pinta o destaque do site inteiro ----------
     16 °C azul do logótipo → 22 °C verde-água → 24 °C âmbar → 27 °C laranja da marca → 30 °C laranja-avermelhado.
     Para cada fundo, a variante de texto é ajustada até ter contraste AA (4.5:1). */
  const thermo = $('[data-thermo]');
  if (thermo) {
    const input = $('#temp');
    const valueEl = $('[data-thermo-value]');
    const msgEl = $('[data-thermo-msg]');

    const HUES = [[16, 205], [22, 168], [23, 135], [24, 48], [27, 28], [30, 8]];
    const hueFor = t => {
      for (let i = 0; i < HUES.length - 1; i++) {
        const [t0, h0] = HUES[i], [t1, h1] = HUES[i + 1];
        if (t <= t1) return h0 + (h1 - h0) * ((t - t0) / (t1 - t0));
      }
      return HUES[HUES.length - 1][1];
    };
    const hsl = (h, s, l) => {
      s /= 100; l /= 100;
      const k = n => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
      return [f(0), f(8), f(4)].map(x => Math.round(x * 255));
    };
    const lum = rgb => {
      const [r, g, b] = rgb.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
      return .2126 * r + .7152 * g + .0722 * b;
    };
    const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
    // escurece (ou clareia) até atingir 4.6:1 sobre o fundo indicado
    const solve = (h, s, l, bg, step) => {
      let c = hsl(h, s, l);
      while (contrast(c, bg) < 4.6 && l > 5 && l < 95) { l += step; c = hsl(h, s, l); }
      return c;
    };
    const BG_LIGHT = [232, 241, 242];  // --surface-2, o fundo claro mais escuro
    const BG_DARK = [16, 42, 51];      // --surface-2 escuro, o fundo escuro mais claro
    const BG_NAVY = [11, 47, 58];      // secções azul-petróleo

    const update = () => {
      const v = +input.value;
      const h = hueFor(v);
      const set = (name, rgb) => root.style.setProperty(name, rgb.join(' '));
      set('--acc-l', hsl(h, 74, 46));
      set('--acc-d', hsl(h, 78, 60));
      set('--acc-ink-l', solve(h, 78, 42, BG_LIGHT, -1));
      set('--acc-ink-d', solve(h, 80, 62, BG_DARK, 1));
      set('--acc-on-navy', solve(h, 85, 66, BG_NAVY, 1));
      valueEl.textContent = v;
      input.setAttribute('aria-valuetext', v + ' graus Celsius');
      msgEl.textContent = v < 20 ? 'Fresco, como num dia de outono.'
        : v < 26 ? 'Ideal para trabalhar e descansar.'
        : 'Aconchegante para os dias de inverno.';
    };
    input.addEventListener('input', update);
    update();
  }
  // Destaque do título do hero desenha-se depois da entrada
  setTimeout(() => $('.hero__title')?.classList.add('is-in'), motionOff() ? 0 : 650);

  /* ---------- Horário em tempo real (hora de Lisboa) ---------- */
  const lisbonNow = () => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t)?.value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, mins: (+get('hour')) * 60 + (+get('minute')) };
  };
  const renderStatus = () => {
    let now;
    try { now = lisbonNow(); } catch (e) { return; }
    const { day, mins } = now;
    const weekday = day >= 1 && day <= 5;
    const OPEN = 8 * 60, CLOSE = 17 * 60;
    let text, state;
    if (weekday && mins >= OPEN && mins < CLOSE) {
      text = 'Aberto agora · até às 17h'; state = 'open';
    } else if (weekday && mins < OPEN) {
      text = 'Fechado · abre hoje às 8h'; state = 'closed';
    } else if (day >= 1 && day <= 4) {
      text = 'Fechado · abre amanhã às 8h'; state = 'closed';
    } else if (day === 6) {
      text = 'Sábado · alguns sábados'; state = 'neutral';
    } else {
      text = 'Fechado · abre segunda às 8h'; state = 'closed';
    }
    $$('[data-status]').forEach(el => {
      el.classList.toggle('is-open', state === 'open');
      el.classList.toggle('is-closed', state === 'closed');
      $('[data-status-text]', el).textContent = text;
    });
    $$('.hours__table [data-day]').forEach(row => {
      const d = row.dataset.day;
      const today = d === '1-5' ? weekday : +d === day;
      row.classList.toggle('is-today', today);
    });
  };
  renderStatus();
  setInterval(renderStatus, 60 * 1000);

  /* ---------- Revelação ao scroll ---------- */
  const revealEls = $$('[data-reveal]');
  const litEls = $$('.section, [data-steps]');
  if ('IntersectionObserver' in window) {
    // pequeno escalonamento entre irmãos que entram juntos
    const io = new IntersectionObserver(entries => {
      let n = 0;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', String(n++ % 6));
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    revealEls.forEach(el => io.observe(el));

    const lit = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-lit'); lit.unobserve(e.target); } });
    }, { threshold: .15 });
    litEls.forEach(el => lit.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
    litEls.forEach(el => el.classList.add('is-lit'));
  }

  /* ---------- Serviços: painel de imagem segue o serviço em foco ---------- */
  const svcRows = $$('.svc');
  const svcMedia = $$('.svc-media');
  const setSvc = id => {
    svcRows.forEach(r => r.classList.toggle('is-active', r.dataset.svc === id));
    svcMedia.forEach(m => m.classList.toggle('is-active', m.dataset.media === id));
  };
  svcRows.forEach(row => {
    row.addEventListener('mouseenter', () => setSvc(row.dataset.svc));
    row.addEventListener('focusin', () => setSvc(row.dataset.svc));
  });
  if ('IntersectionObserver' in window && svcRows.length) {
    const svcIo = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setSvc(e.target.dataset.svc); });
    }, { rootMargin: '-48% 0px -48% 0px' });
    svcRows.forEach(r => svcIo.observe(r));
  }

  /* ---------- Formulário de orçamento ---------- */
  const form = $('[data-quote]');
  const nome = $('#q-nome');
  const local = $('#q-local');
  const msg = $('#q-msg');
  const msgCount = $('#q-msg-count');
  const preview = $('[data-preview]');
  const progressText = $('[data-progress-text]');
  const progressBar = $('[data-progress-bar]');
  const svcErr = $('#q-svc-err');
  const nomeErr = $('#q-nome-err');
  const svcRadios = $$('input[name="servico"]', form);
  let autoDetail = '';   // texto colocado automaticamente pelo diagnóstico

  const service = () => svcRadios.find(r => r.checked)?.value || '';
  const composeMessage = () => {
    const n = nome.value.trim() || '(nome)';
    const s = service() || '(serviço)';
    const l = local.value.trim();
    const d = msg.value.trim();
    // Mesma frase da página original, com os detalhes opcionais no fim
    return 'Olá, o meu nome é ' + n + '. Preciso de: ' + s + (l ? ', em ' + l : '') + '.' + (d ? '\n' + d : '');
  };
  const refreshForm = () => {
    const filled = [nome.value.trim(), service(), local.value.trim()].filter(Boolean).length;
    progressText.textContent = filled + ' de 3 campos';
    progressBar.style.width = (filled / 3 * 100) + '%';
    preview.textContent = composeMessage();
    msgCount.textContent = msg.value.length + ' / 500';
  };

  const showErr = (field, errEl, on) => {
    if (field) field.setAttribute('aria-invalid', on ? 'true' : 'false');
    errEl.hidden = !on;
  };
  // Validação ao sair do campo; o erro desaparece assim que o valor fica correto
  nome.addEventListener('blur', () => { if (nome.value.trim() === '' && nome.dataset.touched) showErr(nome, nomeErr, true); });
  nome.addEventListener('input', () => {
    nome.dataset.touched = '1';
    if (nome.value.trim()) showErr(nome, nomeErr, false);
  });
  svcRadios.forEach(r => r.addEventListener('change', () => showErr(null, svcErr, false)));
  msg.addEventListener('input', () => { if (msg.value !== autoDetail) autoDetail = ''; });
  form.addEventListener('input', refreshForm);
  form.addEventListener('change', refreshForm);

  const validate = () => {
    const okName = nome.value.trim() !== '';
    const okSvc = service() !== '';
    showErr(nome, nomeErr, !okName);
    showErr(null, svcErr, !okSvc);
    if (!okName) { nome.focus(); return false; }
    if (!okSvc) { svcRadios[0].focus(); return false; }
    return true;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) return;
    const url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(composeMessage());
    const w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    toast('A abrir o WhatsApp com o seu pedido…');
  });
  $('[data-send="mail"]', form).addEventListener('click', () => {
    if (!validate()) return;
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Pedido de orçamento') +
      '&body=' + encodeURIComponent(composeMessage());
    toast('A abrir o seu email com o pedido…');
  });

  /* Pré-preencher o serviço a partir de qualquer botão com data-service */
  const prefill = (svc, situation) => {
    const radio = svcRadios.find(r => r.value === svc);
    if (radio) { radio.checked = true; showErr(null, svcErr, false); }
    if (situation && (msg.value.trim() === '' || msg.value === autoDetail)) {
      autoDetail = 'Situação: ' + situation + '.';
      msg.value = autoDetail;
    }
    refreshForm();
    // depois do scroll suave, o foco vai para o primeiro campo por preencher
    setTimeout(() => {
      const target = nome.value.trim() === '' ? nome : (local.value.trim() === '' ? local : null);
      target?.focus({ preventScroll: true });
    }, motionOff() ? 50 : 700);
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-service]');
    if (!t) return;
    prefill(t.dataset.service, t.dataset.situation);
  });
  refreshForm();

  /* ---------- Diagnóstico rápido ---------- */
  const DIAG = {
    'instalar': {
      svc: 'Serviço indicado · 01 Climatização + 02 Instalação', service: 'Instalação de ar condicionado',
      title: 'Estudamos o espaço e instalamos.',
      text: 'Propomos o equipamento certo para cada divisão, em casa, escritório ou loja. Depois tratamos da instalação completa: tubagem, cablagem, calhas de acabamento e teste final.',
      urgent: false, cta: 'Preparar pedido'
    },
    'limpeza': {
      svc: 'Serviço indicado · 03 Manutenção', service: 'Manutenção',
      title: 'Está na altura da manutenção.',
      text: 'Os filtros devem ser limpos de 1 em 1 ou de 2 em 2 meses, em uso regular, e a revisão completa deve ser feita pelo menos uma vez por ano. Limpamos filtros e unidades e verificamos o funcionamento, para o equipamento durar mais e gastar menos.',
      urgent: false, cta: 'Preparar pedido'
    },
    'nao-arrefece': {
      svc: 'Serviço indicado · 04 Assistência técnica', service: 'Assistência técnica de ar condicionado',
      title: 'Primeiro, verifique os filtros.',
      text: 'Veja se os filtros estão limpos e se o modo e a temperatura estão certos. Se continuar igual, pode haver falta de gás ou uma avaria: fazemos o diagnóstico e a reparação.',
      urgent: true, cta: 'Pedir assistência'
    },
    'nao-aquece': {
      svc: 'Serviço indicado · 04 Assistência técnica', service: 'Assistência técnica de ar condicionado',
      title: 'Diagnóstico e reparação.',
      text: 'Quando o ar condicionado não aquece, fazemos o diagnóstico e reparamos a avaria.',
      urgent: true, cta: 'Pedir assistência'
    },
    'ruido': {
      svc: 'Serviço indicado · 04 Assistência técnica', service: 'Assistência técnica de ar condicionado',
      title: 'Diagnóstico e reparação.',
      text: 'Um equipamento que faz ruído deve ser visto por um técnico. Fazemos o diagnóstico e reparamos a avaria.',
      urgent: true, cta: 'Pedir assistência'
    },
    'pinga': {
      svc: 'Serviço indicado · 04 Assistência técnica', service: 'Assistência técnica de ar condicionado',
      title: 'Diagnóstico e reparação.',
      text: 'Se o ar condicionado pinga água, fazemos o diagnóstico e reparamos a avaria.',
      urgent: true, cta: 'Pedir assistência'
    },
    'fuga': {
      svc: 'Serviço indicado · 05 Canalização', service: 'Canalização',
      title: 'Reparamos a fuga.',
      text: 'Fazemos a instalação e reparação de canalizações: fugas, torneiras e ligações de água e esgoto.',
      urgent: true, cta: 'Pedir assistência'
    },
    'torneira': {
      svc: 'Serviço indicado · 05 Canalização', service: 'Canalização',
      title: 'Canalização, do início ao fim.',
      text: 'Instalamos e reparamos canalizações: fugas, torneiras e ligações de água e esgoto.',
      urgent: false, cta: 'Preparar pedido'
    },
    'entupido': {
      svc: 'Serviço indicado · 06 Desentupimento', service: 'Desentupimento',
      title: 'A água volta a escoar.',
      text: 'Desentupimos esgotos, ralos, lavatórios e sanitas, para a água voltar a escoar.',
      urgent: true, cta: 'Pedir assistência'
    }
  };
  const diagResult = $('[data-diag-result]');
  if (diagResult) {
    const cta = $('[data-diag-cta]', diagResult);
    const renderDiag = (key, animate) => {
      const d = DIAG[key];
      const label = $(`input[name="diag"][value="${key}"]`)?.nextElementSibling?.textContent || '';
      if (!d) return;
      $('[data-diag-svc]', diagResult).textContent = d.svc;
      $('[data-diag-title]', diagResult).textContent = d.title;
      $('[data-diag-text]', diagResult).textContent = d.text;
      $('[data-diag-note]', diagResult).hidden = !d.urgent;
      cta.dataset.service = d.service;
      cta.dataset.situation = label;
      cta.firstChild.textContent = d.cta + ' ';
      if (animate && !motionOff()) {
        diagResult.classList.remove('is-swapping');
        void diagResult.offsetWidth;
        diagResult.classList.add('is-swapping');
      }
    };
    $$('input[name="diag"]').forEach(r => r.addEventListener('change', () => renderDiag(r.value, true)));
    const checked = $('input[name="diag"]:checked');
    if (checked) renderDiag(checked.value, false);
  }

  /* ---------- Copiar contactos ---------- */
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      toast('Copiado: ' + value);
    } catch (e) {
      toast(value);
    }
  }));

  /* ---------- Galeria / lightbox ---------- */
  const lb = $('[data-lightbox-dialog]');
  const shots = $$('[data-lightbox]');
  if (lb && shots.length && typeof lb.showModal === 'function') {
    const lbImg = $('[data-lb-img]', lb);
    const lbCap = $('[data-lb-cap]', lb);
    const lbCount = $('[data-lb-count]', lb);
    const items = shots.map(btn => {
      const img = $('img', btn);
      const cap = btn.parentElement.querySelector('.gallery__cap');
      const webp = btn.querySelector('source')?.srcset.split(',').pop().trim().split(' ')[0];
      return { src: webp || img.src, alt: img.alt, cap: cap ? cap.lastChild.textContent.trim() : img.alt };
    });
    let idx = 0;
    const pad = n => String(n).padStart(2, '0');
    const show = i => {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      lbImg.src = it.src; lbImg.alt = it.alt;
      lbCap.textContent = it.cap;
      lbCount.textContent = pad(idx + 1) + ' / ' + pad(items.length);
      if (!motionOff()) { lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = ''; }
    };
    shots.forEach((btn, i) => btn.addEventListener('click', () => {
      show(i);
      lb.showModal();
      document.body.style.overflow = 'hidden';
    }));
    lb.addEventListener('close', () => { document.body.style.overflow = ''; });
    $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
    $('[data-lb-prev]', lb).addEventListener('click', () => show(idx - 1));
    $('[data-lb-next]', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    });
    // fechar ao tocar fora da imagem
    lb.addEventListener('click', e => {
      if (e.target === lb || e.target.classList.contains('lightbox__stage')) lb.close();
    });
    // deslizar no telemóvel
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- Perguntas frequentes: abrir e fechar com suavidade ---------- */
  $$('.qa').forEach(det => {
    const summary = $('summary', det);
    const body = $('.qa__a', det);
    summary.addEventListener('click', e => {
      if (motionOff() || !body.animate) return;
      e.preventDefault();
      if (det.open) {
        const h = body.offsetHeight;
        body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.65,0,.35,1)' })
          .onfinish = () => { det.open = false; };
      } else {
        det.open = true;
        const h = body.offsetHeight;
        body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    });
  });

  /* ---------- WhatsApp flutuante: depois do hero, escondido junto ao formulário ---------- */
  const fab = $('[data-fab]');
  const hero = $('[data-hero]');
  // Escondido no formulário, na chamada final e no rodapé, que já têm o WhatsApp à vista
  const covered = [$('#contacto'), $('.final'), $('.footer')].filter(Boolean);
  if (fab && 'IntersectionObserver' in window) {
    let pastHero = false;
    const inView = new Set();
    const sync = () => fab.classList.toggle('is-visible', pastHero && inView.size === 0);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sync(); }, { threshold: 0 }).observe(hero);
    const coverIo = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target); });
      sync();
    }, { threshold: .15 });
    covered.forEach(el => coverIo.observe(el));
  } else if (fab) {
    fab.classList.add('is-visible');
  }

  /* ---------- Ano no rodapé ---------- */
  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
