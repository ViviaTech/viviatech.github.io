/* =========================================================
   ViVia Technologies — Clínica Dentária (website demonstrativo)
   Interações: navegação, menu móvel, modais, galeria,
   testemunhos, formulário de marcação (apenas frontend).
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');

  /* ---------- Dados ---------- */
  const TREATMENTS = {
    avaliacao: { title: 'Consulta de avaliação' },
    implantologia: {
      num: '01', title: 'Implantologia', img: 'assets/img/t-implantologia.webp',
      lead: 'A implantologia permite substituir dentes em falta através de implantes — pequenas peças de titânio colocadas no osso maxilar, que servem de suporte a coroas ou próteses.',
      for: 'Pessoas a quem falte um ou mais dentes e que procurem uma solução fixa. A viabilidade depende da avaliação do osso e da saúde geral, feita em consulta.',
      steps: [
        ['Avaliação e exames', 'consulta clínica e exames de imagem para conhecer o seu caso.'],
        ['Planeamento', 'definição do plano de tratamento, prazos e alternativas, explicados em detalhe.'],
        ['Tratamento e acompanhamento', 'colocação do implante, período de cicatrização e reabilitação com coroa ou prótese.']
      ]
    },
    ortodontia: {
      num: '02', title: 'Ortodontia', img: 'assets/img/t-ortodontia.webp',
      lead: 'A ortodontia corrige a posição dos dentes e a relação entre os maxilares, com aparelhos fixos ou alinhadores transparentes removíveis.',
      for: 'Crianças, adolescentes e adultos. Nunca é tarde para avaliar a posição dos dentes e da mordida.',
      steps: [
        ['Estudo ortodôntico', 'fotografias, exames de imagem e registo da mordida.'],
        ['Escolha do aparelho', 'apresentamos as opções indicadas para o seu caso, com as vantagens e os cuidados de cada uma.'],
        ['Consultas de controlo', 'acompanhamento periódico ao longo de todo o tratamento.']
      ]
    },
    branqueamento: {
      num: '03', title: 'Branqueamento Dentário', img: 'assets/img/t-branqueamento.webp',
      lead: 'O branqueamento dentário é um procedimento estético que aclara a tonalidade dos dentes com agentes profissionais, aplicados de forma controlada.',
      for: 'Adultos com boa saúde oral. Antes do branqueamento avaliamos dentes e gengivas e, se necessário, realizamos uma consulta de higiene oral.',
      steps: [
        ['Avaliação', 'verificação da saúde oral e registo da cor inicial.'],
        ['Aplicação', 'em consultório ou em casa, com goteiras personalizadas, conforme indicação clínica.'],
        ['Recomendações', 'cuidados a ter nos dias seguintes ao tratamento.']
      ]
    },
    higiene: {
      num: '04', title: 'Higiene Oral', img: 'assets/img/t-higiene.webp',
      lead: 'A consulta de higiene oral remove a placa bacteriana e o tártaro acumulados e é um passo importante na prevenção de problemas nas gengivas e de cáries.',
      for: 'Todas as idades. A periodicidade é definida pela equipa clínica, de acordo com as necessidades de cada pessoa.',
      steps: [
        ['Observação', 'avaliação de dentes e gengivas.'],
        ['Destartarização e polimento', 'remoção do tártaro e da placa bacteriana, seguida de polimento.'],
        ['Aconselhamento', 'técnicas de escovagem e produtos adequados ao seu caso.']
      ]
    },
    dentisteria: {
      num: '05', title: 'Dentisteria', img: 'assets/img/t-dentisteria.webp',
      lead: 'A dentisteria trata cáries e restaura dentes partidos ou desgastados, com materiais estéticos da cor natural do dente.',
      for: 'Quem tenha cáries, sensibilidade, restaurações antigas a substituir ou pequenas fraturas.',
      steps: [
        ['Diagnóstico', 'observação clínica e, se necessário, radiografia.'],
        ['Tratamento', 'remoção da cárie e restauração do dente, com anestesia local quando indicada.'],
        ['Ajuste final', 'verificação da mordida e polimento da restauração.']
      ]
    },
    endodontia: {
      num: '06', title: 'Endodontia', img: 'assets/img/t-endodontia.webp',
      lead: 'A endodontia — conhecida como desvitalização — trata o interior do dente quando a polpa (o «nervo») está inflamada ou infetada, procurando preservar o dente natural.',
      for: 'Situações de dor persistente, sensibilidade prolongada ao calor ou ao frio, ou infeção identificada em exame clínico.',
      steps: [
        ['Diagnóstico', 'avaliação clínica e radiográfica do dente.'],
        ['Tratamento dos canais', 'limpeza, desinfeção e selagem dos canais, com anestesia local.'],
        ['Reconstrução', 'restauração do dente para recuperar a sua função.']
      ]
    },
    protese: {
      num: '07', title: 'Prótese Dentária', img: 'assets/img/t-protese.webp',
      lead: 'A prótese dentária repõe dentes em falta com soluções fixas (coroas e pontes) ou removíveis, planeadas para a função e a estética do sorriso.',
      for: 'Quem tenha perdido um ou mais dentes, ou tenha dentes muito danificados que necessitem de reabilitação.',
      steps: [
        ['Avaliação e planeamento', 'estudo do caso, com registos digitais quando indicado.'],
        ['Provas', 'ajustes de forma, cor e mordida antes da versão final.'],
        ['Colocação e controlo', 'entrega da prótese e consultas de acompanhamento.']
      ]
    },
    odontopediatria: {
      num: '08', title: 'Odontopediatria', img: 'assets/img/t-odontopediatria.webp',
      lead: 'A odontopediatria acompanha a saúde oral desde os primeiros dentes, com uma abordagem calma, lúdica e adaptada a cada idade.',
      for: 'Bebés, crianças e adolescentes. Recomendamos a primeira visita quando surgem os primeiros dentes.',
      steps: [
        ['Primeira visita', 'um momento de adaptação para conhecer a equipa e o espaço.'],
        ['Prevenção', 'higiene oral e aplicação de selantes ou flúor, quando indicado.'],
        ['Educação', 'dicas práticas para pais e crianças cuidarem dos dentes em casa.']
      ]
    }
  };

  const LEGAL = {
    privacidade: {
      title: 'Política de Privacidade',
      html: `
        <p>Este website é uma demonstração desenvolvida pela ViVia Technologies e não pertence a nenhuma clínica real.</p>
        <h3>Dados introduzidos no formulário</h3>
        <p>O formulário de marcação funciona exclusivamente no seu navegador. Os dados introduzidos não são enviados para nenhum servidor, não são guardados e desaparecem quando atualiza ou fecha a página.</p>
        <h3>Cookies</h3>
        <p>Este website não utiliza cookies de rastreamento nem ferramentas de análise de tráfego.</p>
        <h3>Num website real</h3>
        <p>A política de privacidade de cada clínica identifica o responsável pelo tratamento dos dados, as finalidades, o prazo de conservação e os direitos dos titulares, nos termos do Regulamento Geral sobre a Proteção de Dados (RGPD).</p>`
    },
    legal: {
      title: 'Informação Legal',
      html: `
        <p>Website demonstrativo concebido e desenvolvido pela ViVia Technologies, empresa de tecnologia sediada em Lisboa.</p>
        <h3>Conteúdos fictícios</h3>
        <p>A clínica, a equipa, os testemunhos, a morada, o telefone e o email apresentados são fictícios e servem apenas para ilustrar as capacidades de design e desenvolvimento da ViVia Technologies.</p>
        <h3>Informação clínica</h3>
        <p>As descrições dos tratamentos têm caráter meramente informativo e não substituem uma avaliação clínica individual.</p>
        <h3>Fotografias</h3>
        <p>Fotografias provenientes do Unsplash, utilizadas ao abrigo da respetiva licença.</p>
        <h3>Contacto</h3>
        <p>Para conhecer a ViVia Technologies, visite <a class="inline-link" href="/pt/" target="_blank" rel="noopener">viviatechnologies.com</a>.</p>`
    }
  };

  /* ---------- Toasts ---------- */
  const toastRegion = $('[data-toasts]');
  function toast(message, ms = 4200) {
    if (!toastRegion) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRegion.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
      setTimeout(() => el.remove(), 600);
    }, ms);
  }

  $$('[data-toast]').forEach(btn => btn.addEventListener('click', () => toast(btn.dataset.toast)));

  /* ---------- Copiar contactos ---------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }
  $$('[data-copy]').forEach(btn => {
    btn.setAttribute('title', 'Copiar');
    btn.addEventListener('click', async () => {
      const ok = await copyText(btn.dataset.copy);
      const label = btn.dataset.copyLabel || 'Contacto';
      toast(ok ? `${label} copiado: ${btn.dataset.copy}` : `${label}: ${btn.dataset.copy}`);
    });
  });

  /* ---------- Diálogos (utilitário) ---------- */
  function openDialog(dlg) {
    if (!dlg || dlg.open) return;
    dlg.showModal();
    document.body.classList.add('is-locked');
  }
  function closeDialog(dlg) {
    if (dlg && dlg.open) dlg.close();
  }
  function closeAllDialogs() {
    $$('dialog[open]').forEach(d => d.close());
  }
  $$('dialog').forEach(dlg => {
    dlg.addEventListener('close', () => {
      if (!$('dialog[open]')) document.body.classList.remove('is-locked');
    });
    // Fechar ao clicar fora do conteúdo (no backdrop)
    dlg.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside || dlg.matches('.lightbox')) dlg.close();
    });
    $$('[data-modal-close]', dlg).forEach(b => b.addEventListener('click', () => dlg.close()));
  });

  /* ---------- Menu móvel ---------- */
  const menu = $('[data-menu]');
  const menuOpen = $('[data-menu-open]');
  menuOpen?.addEventListener('click', () => {
    openDialog(menu);
    menuOpen.setAttribute('aria-expanded', 'true');
  });
  $('[data-menu-close]')?.addEventListener('click', () => closeDialog(menu));
  menu?.addEventListener('close', () => menuOpen?.setAttribute('aria-expanded', 'false'));

  /* ---------- Navegação suave + botões de marcação ---------- */
  const form = $('[data-booking-form]');
  const treatSelect = $('#f-trat');
  const successPanel = $('[data-success]');
  let resetBooking = null; // definido mais abaixo

  function scrollToTarget(target, after) {
    const run = () => {
      if (target.id === 'inicio') window.scrollTo({ top: 0, behavior: scrollBehavior() });
      else target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      if (!after) return;
      let done = false;
      const finish = () => { if (!done) { done = true; after(); } };
      if ('onscrollend' in window && !reduceMotion.matches) {
        window.addEventListener('scrollend', finish, { once: true });
        setTimeout(finish, 1400);
      } else {
        setTimeout(finish, reduceMotion.matches ? 0 : 750);
      }
    };
    // Esperar que os diálogos fechem (repõe o scroll do body)
    if ($('dialog[open]')) { closeAllDialogs(); requestAnimationFrame(run); }
    else run();
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();

    const isBooking = link.hasAttribute('data-book');
    if (isBooking) {
      const t = link.dataset.bookTreatment;
      // Novo pedido com tratamento escolhido: reabrir o formulário
      if (t && successPanel && !successPanel.hidden && resetBooking) resetBooking(false);
      if (t && treatSelect && TREATMENTS[t]) {
        treatSelect.value = t;
        treatSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    scrollToTarget(target, () => {
      if (isBooking) {
        if (successPanel && !successPanel.hidden) successPanel.focus({ preventScroll: true });
        else $('#f-nome')?.focus({ preventScroll: true });
      } else if (id !== 'inicio') {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  /* ---------- Header, voltar ao topo, CTA móvel ---------- */
  const header = $('[data-header]');
  const toTop = $('[data-to-top]');
  const progress = $('[data-progress]');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle('is-scrolled', y > 24);
    // Esconde o cabeçalho ao descer, mostra ao subir
    if (Math.abs(y - lastY) > 6) {
      header?.classList.toggle('is-hidden', y > lastY && y > 600 && !document.body.classList.contains('is-locked'));
      lastY = y;
    }
    progress?.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : '0');
    toTop?.classList.toggle('is-visible', y > 900);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  header?.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));

  const mobileCta = $('[data-mobile-cta]');
  if (mobileCta && 'IntersectionObserver' in window) {
    const state = { hero: true, booking: false, footer: false };
    const ctaLink = $('a', mobileCta);
    const update = () => {
      const show = !state.hero && !state.booking && !state.footer;
      mobileCta.classList.toggle('is-visible', show);
      mobileCta.setAttribute('aria-hidden', String(!show));
      ctaLink.tabIndex = show ? 0 : -1;
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { state[en.target.dataset.ctaWatch] = en.isIntersecting; });
      update();
    }, { threshold: 0 });
    const watch = (el, key) => { if (el) { el.dataset.ctaWatch = key; io.observe(el); } };
    watch($('.hero'), 'hero');
    watch($('#marcacao'), 'booking');
    watch($('.site-footer'), 'footer');
  }

  /* ---------- Scroll spy ---------- */
  const navLinks = $$('.main-nav a[data-spy]');
  const spyMap = { inicio: 'inicio', sobre: 'inicio', tratamentos: 'tratamentos', porque: 'tratamentos', equipa: 'equipa', clinica: 'clinica', testemunhos: 'clinica', marcacao: null, contactos: 'contactos' };
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const current = spyMap[en.target.id];
        navLinks.forEach(a => {
          if (a.dataset.spy === current) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(spyMap).forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Títulos palavra a palavra ---------- */
  $$('.split').forEach(el => {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--wi', i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && !child.classList.contains('visually-hidden')) {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add('reveal');
  });

  /* ---------- Revelação ao scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const rio = new IntersectionObserver(entries => {
      let i = 0;
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.style.setProperty('--d', `${Math.min(i, 5) * 80}ms`);
        en.target.classList.add('is-in');
        rio.unobserve(en.target);
        i++;
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => rio.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Hero: palavra rotativa ---------- */
  const rotator = $('[data-rotator]');
  if (rotator) {
    const words = $$('.rotator__word', rotator);
    let w = 0;
    const fit = () => { rotator.style.width = `${words[w].getBoundingClientRect().width}px`; };
    const start = () => {
      fit();
      if (reduceMotion.matches || words.length < 2) return;
      setInterval(() => {
        if (document.hidden) return;
        const prev = words[w];
        w = (w + 1) % words.length;
        prev.classList.remove('is-on');
        prev.classList.add('is-out');
        words[w].classList.remove('is-out');
        words[w].classList.add('is-on');
        fit();
        rotator.classList.remove('is-redraw'); void rotator.offsetWidth; rotator.classList.add('is-redraw');
        setTimeout(() => prev.classList.remove('is-out'), 700);
      }, 2800);
    };
    (document.fonts?.ready || Promise.resolve()).then(start);
    window.addEventListener('resize', fit);
  }

  /* ---------- Efeitos ligados ao scroll (hero, parallax, cronologia) ---------- */
  const stage = $('[data-hero-stage]');
  const parallax = $$('[data-parallax]');
  const values = $('.values');
  const valueItems = $$('.value');
  const clamp01 = v => Math.min(1, Math.max(0, v));
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = window.innerHeight;
    if (stage) {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty('--p', clamp01((vh - r.top) / (vh * 1.1) - .25).toFixed(3));
    }
    parallax.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const off = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--py', `${(off * -Number(el.dataset.parallax) * 100).toFixed(2)}%`);
    });
    if (values) {
      const r = values.getBoundingClientRect();
      values.style.setProperty('--vp', clamp01((vh * .55 - r.top) / r.height).toFixed(3));
      let active = -1;
      valueItems.forEach((li, n) => { if (li.getBoundingClientRect().top < vh * .6) active = n; });
      valueItems.forEach((li, n) => li.classList.toggle('is-active', n === active));
    }
  };
  const requestFrame = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  if (!reduceMotion.matches) {
    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', requestFrame);
    frame();
  } else {
    if (stage) stage.style.setProperty('--p', '1');
    valueItems.forEach(li => li.classList.add('is-active'));
    values?.style.setProperty('--vp', '1');
  }

  /* ---------- Luz que segue o cursor (secção escura) ---------- */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  $$('.section--dark').forEach(sec => sec.addEventListener('pointermove', e => {
    const r = sec.getBoundingClientRect();
    sec.style.setProperty('--mx', `${e.clientX - r.left}px`);
    sec.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Inclinação dos cartões da equipa ---------- */
  if (fine.matches && !reduceMotion.matches) {
    $$('.member').forEach(card => {
      const media = $('.member__media', card);
      card.addEventListener('pointermove', e => {
        const r = media.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        media.style.setProperty('--rx', `${(x * 8).toFixed(2)}deg`);
        media.style.setProperty('--ry', `${(-y * 8).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => { media.style.setProperty('--rx', '0deg'); media.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- Modal de tratamento ---------- */
  const tModal = $('[data-treatment-modal]');
  function openTreatment(key) {
    const t = TREATMENTS[key];
    if (!t || !tModal) return;
    const card = $(`.treat-card[data-treatment="${key}"] img`);
    const img = $('[data-tm-img]', tModal);
    img.src = t.img;
    img.alt = card ? card.alt : '';
    $('[data-tm-num]', tModal).textContent = `Tratamento ${t.num} / 08`;
    $('[data-tm-title]', tModal).textContent = t.title;
    $('[data-tm-lead]', tModal).textContent = t.lead;
    $('[data-tm-for]', tModal).textContent = t.for;
    const steps = $('[data-tm-steps]', tModal);
    steps.replaceChildren(...t.steps.map(([title, text]) => {
      const li = document.createElement('li');
      const div = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = title;
      div.append(strong, ` — ${text}`);
      li.appendChild(div);
      return li;
    }));
    const book = $('[data-tm-book]', tModal);
    book.dataset.bookTreatment = key;
    book.textContent = `Marcar Consulta de ${t.title}`;
    openDialog(tModal);
    $('.modal__body', tModal).scrollTop = 0;
  }
  $$('[data-treatment-open]').forEach(btn => btn.addEventListener('click', () => openTreatment(btn.dataset.treatmentOpen)));

  /* ---------- Modal legal ---------- */
  const lModal = $('[data-legal-modal]');
  $$('[data-legal-open]').forEach(btn => btn.addEventListener('click', e => {
    e.preventDefault();
    const doc = LEGAL[btn.dataset.legalOpen];
    if (!doc || !lModal) return;
    $('[data-legal-title]', lModal).textContent = doc.title;
    $('[data-legal-body]', lModal).innerHTML = doc.html;
    openDialog(lModal);
  }));

  /* ---------- Galeria / lightbox ---------- */
  const lb = $('[data-lightbox]');
  const galleryBtns = $$('[data-gallery-index]');
  const galleryItems = galleryBtns.map(b => {
    const img = $('img', b);
    return { src: img.getAttribute('src'), alt: img.alt, cap: $('.gallery__cap', b).lastChild.textContent.trim() };
  });
  let lbIndex = 0;
  function showLb(i) {
    lbIndex = (i + galleryItems.length) % galleryItems.length;
    const item = galleryItems[lbIndex];
    const img = $('[data-lb-img]', lb);
    img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    img.src = item.src; img.alt = item.alt;
    $('[data-lb-cap]', lb).textContent = item.cap;
    $('[data-lb-count]', lb).textContent = `${String(lbIndex + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
  }
  galleryBtns.forEach(b => b.addEventListener('click', () => { showLb(Number(b.dataset.galleryIndex)); openDialog(lb); }));
  $('[data-lb-prev]', lb)?.addEventListener('click', () => showLb(lbIndex - 1));
  $('[data-lb-next]', lb)?.addEventListener('click', () => showLb(lbIndex + 1));
  lb?.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); showLb(lbIndex - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showLb(lbIndex + 1); }
  });
  addSwipe(lb, dir => showLb(lbIndex + dir));

  function addSwipe(el, cb) {
    if (!el) return;
    let x0 = null, y0 = null;
    el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) cb(dx < 0 ? 1 : -1);
      x0 = y0 = null;
    }, { passive: true });
  }

  /* ---------- Testemunhos ---------- */
  const carousel = $('[data-carousel]');
  if (carousel) {
    const slides = $$('.quote', carousel);
    const dots = $$('[data-carousel-dot]', carousel);
    const cur = $('[data-carousel-current]');
    const total = $('[data-carousel-total]');
    let idx = 0;
    total.textContent = String(slides.length).padStart(2, '0');
    let show = i => {
      idx = (i + slides.length) % slides.length;
      slides.forEach((s, n) => {
        const on = n === idx;
        s.hidden = !on;
        s.classList.toggle('is-active', on);
      });
      dots.forEach((d, n) => { if (n === idx) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      cur.textContent = String(idx + 1).padStart(2, '0');
    };
    // Passagem automática, com botão para pausar (e pausa ao passar o rato ou focar)
    const AUTO = 7000;
    const playBtn = $('[data-carousel-play]');
    let userPaused = false, hoverPaused = false, timer = null, startedAt = 0, remaining = AUTO;
    carousel.style.setProperty('--auto', `${AUTO}ms`);
    const restartBar = () => {
      const d = dots[idx];
      if (!d) return;
      d.removeAttribute('aria-current'); void d.offsetWidth; d.setAttribute('aria-current', 'true');
    };
    const schedule = ms => { clearTimeout(timer); startedAt = Date.now(); remaining = ms; timer = setTimeout(() => { show(idx + 1); }, ms); };
    const paused = () => userPaused || hoverPaused || document.hidden;
    const syncPause = () => {
      carousel.classList.toggle('is-paused', paused());
      if (!carousel.classList.contains('is-auto')) return;
      if (paused()) { clearTimeout(timer); remaining = Math.max(400, remaining - (Date.now() - startedAt)); }
      else schedule(remaining);
    };
    const autoShow = show;
    show = i => { autoShow(i); if (carousel.classList.contains('is-auto')) { restartBar(); if (!paused()) schedule(AUTO); else remaining = AUTO; } };
    if (!reduceMotion.matches && playBtn) {
      carousel.classList.add('is-auto');
      schedule(AUTO);
      carousel.addEventListener('pointerenter', () => { hoverPaused = true; syncPause(); });
      carousel.addEventListener('pointerleave', () => { hoverPaused = false; syncPause(); });
      carousel.addEventListener('focusin', () => { hoverPaused = true; syncPause(); });
      carousel.addEventListener('focusout', () => { hoverPaused = false; syncPause(); });
      document.addEventListener('visibilitychange', syncPause);
      playBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        playBtn.classList.toggle('is-paused', userPaused);
        playBtn.setAttribute('aria-label', userPaused ? 'Retomar passagem automática' : 'Pausar passagem automática');
        syncPause();
      });
    } else if (playBtn) {
      playBtn.hidden = true;
    }
    $('[data-carousel-prev]')?.addEventListener('click', () => show(idx - 1));
    $('[data-carousel-next]')?.addEventListener('click', () => show(idx + 1));
    dots.forEach(d => d.addEventListener('click', () => show(Number(d.dataset.carouselDot))));
    carousel.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    addSwipe(carousel, dir => show(idx + dir));
  }

  /* ---------- Horário: dia de hoje ---------- */
  const today = new Date();
  $(`.hours__table tr[data-day="${today.getDay()}"]`)?.classList.add('is-today');
  $$('[data-year]').forEach(el => { el.textContent = String(today.getFullYear()); });

  /* =========================================================
     Formulário de marcação (demonstração — sem envio)
     ========================================================= */
  if (!form) return;

  const dateInput = $('#f-data');
  const msgInput = $('#f-msg');
  const msgCount = $('[data-msg-count]');
  const slotInputs = $$('input[name="horario"]', form);
  const slotsHint = $('[data-slots-hint]');
  const summary = $('[data-form-summary]');
  const submitBtn = $('[data-submit]');
  const MAX_DAYS = 120;

  const pad = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = v => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getMonth() === Number(m[2]) - 1 ? d : null;
  };
  const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const minDate = startOfDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1));
  const maxDate = startOfDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + MAX_DAYS));
  dateInput.min = toISO(minDate);
  dateInput.max = toISO(maxDate);

  const fmtLong = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtShort = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });

  const normalizePhone = v => v.replace(/[\s().-]/g, '').replace(/^(\+|00)351/, '');

  const LABELS = {
    nome: 'Nome completo', email: 'Email', telefone: 'Número de telefone', tratamento: 'Tipo de tratamento',
    data: 'Data pretendida', horario: 'Horário preferido', consentimento: 'Política de Privacidade'
  };

  const validators = {
    nome(v) {
      v = v.trim();
      if (!v) return 'Indique o seu nome completo.';
      if (v.split(/\s+/).filter(Boolean).length < 2) return 'Indique o nome e pelo menos um apelido.';
      if (!/^[\p{L}][\p{L}'’.\- ]+$/u.test(v)) return 'O nome deve conter apenas letras, espaços, hífenes ou apóstrofos.';
      return '';
    },
    email(v) {
      v = v.trim();
      if (!v) return 'Indique o seu email.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Este email não parece válido. Confirme se inclui «@» e um domínio (ex.: nome@exemplo.pt).';
      return '';
    },
    telefone(v) {
      if (!v.trim()) return 'Indique um número de telefone para contacto.';
      if (!/^[29]\d{8}$/.test(normalizePhone(v))) return 'Indique um número português com 9 dígitos, começado por 2 ou 9 (ex.: 912 345 678).';
      return '';
    },
    tratamento(v) {
      return v ? '' : 'Selecione o tipo de tratamento ou a consulta de avaliação.';
    },
    data(v) {
      if (!v) return 'Escolha a data pretendida para a consulta.';
      const d = parseISO(v);
      if (!d) return 'Introduza uma data válida.';
      if (d < minDate) return 'Escolha uma data a partir de amanhã.';
      if (d > maxDate) return `Os pedidos podem ser feitos até ${fmtShort.format(maxDate)}.`;
      if (d.getDay() === 0) return 'Ao domingo a clínica está encerrada. Escolha outro dia.';
      return '';
    },
    horario() {
      return form.querySelector('input[name="horario"]:checked') ? '' : 'Escolha um dos horários disponíveis.';
    },
    consentimento() {
      return form.elements.consentimento.checked ? '' : 'Para enviar o pedido, aceite a Política de Privacidade.';
    }
  };

  // Barra de progresso do pedido e passos da coluna lateral
  const progressBar = $('[data-progress-bar]', form);
  const progressLabel = $('[data-progress-label]', form);
  const stepItems = $$('[data-steps] li');
  const FIELDS = ['nome', 'email', 'telefone', 'tratamento', 'data', 'horario', 'consentimento'];
  const isOk = name => {
    const ctrl = form.elements[name];
    const value = ctrl && 'value' in ctrl ? ctrl.value : '';
    return !validators[name](value);
  };
  const setSteps = stage => stepItems.forEach((li, n) => {
    li.classList.toggle('is-done', n < stage);
    li.classList.toggle('is-current', n === stage);
  });
  function updateProgress(done) {
    const ok = FIELDS.filter(isOk);
    const n = done ? FIELDS.length : ok.length;
    progressBar?.style.setProperty('--fp', String(n / FIELDS.length));
    if (progressLabel) progressLabel.textContent = `${n} de ${FIELDS.length} campos`;
    if (done) return setSteps(3);
    const personal = ['nome', 'email', 'telefone'].every(f => ok.includes(f));
    const visit = ['tratamento', 'data', 'horario'].every(f => ok.includes(f));
    setSteps(personal ? (visit ? 2 : 1) : 0);
  }
  form.addEventListener('input', () => updateProgress());
  form.addEventListener('change', () => updateProgress());

  const fieldOf = name => {
    const el = name === 'horario' ? $('[data-slots]', form) : form.elements[name];
    return el?.closest ? el.closest('.field') : null;
  };
  const focusTarget = name => {
    if (name === 'horario') return form.querySelector('input[name="horario"]:checked') || slotInputs.find(i => !i.disabled);
    return form.elements[name];
  };

  function setError(name, msg) {
    const field = fieldOf(name);
    const err = $(`[data-error-for="${name}"]`, form);
    if (err) err.textContent = msg;
    if (field) {
      field.classList.toggle('is-invalid', !!msg);
      field.classList.toggle('is-valid', !msg && name !== 'consentimento' && name !== 'horario');
    }
    const ctrl = name === 'horario' ? $('[data-slots]', form) : form.elements[name];
    if (ctrl && ctrl.setAttribute) ctrl.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  function validate(name) {
    const ctrl = form.elements[name];
    const value = ctrl && 'value' in ctrl ? ctrl.value : '';
    return setError(name, validators[name](value));
  }

  // Validação ao sair do campo; erros desaparecem assim que o valor fica correto.
  ['nome', 'email', 'telefone'].forEach(name => {
    const el = form.elements[name];
    el.addEventListener('blur', () => { if (el.value.trim() || el.dataset.touched) validate(name); el.dataset.touched = '1'; });
    el.addEventListener('input', () => {
      if (fieldOf(name).classList.contains('is-invalid')) {
        if (!validators[name](el.value)) setError(name, '');
      }
    });
  });
  form.elements.tratamento.addEventListener('change', () => validate('tratamento'));
  form.elements.consentimento.addEventListener('change', () => validate('consentimento'));
  slotInputs.forEach(i => i.addEventListener('change', () => validate('horario')));

  // Data: ajustar horários disponíveis ao sábado
  const defaultHint = slotsHint.textContent;
  function syncSlots() {
    const d = parseISO(dateInput.value);
    const saturday = !!d && d.getDay() === 6;
    let cleared = false;
    slotInputs.forEach(i => {
      const disable = saturday && i.dataset.period === 'tarde';
      if (disable && i.checked) { i.checked = false; cleared = true; }
      i.disabled = disable;
    });
    if (saturday) {
      slotsHint.textContent = cleared
        ? 'Ao sábado o atendimento é apenas de manhã. O horário anterior foi removido — escolha um novo.'
        : 'Ao sábado o atendimento é apenas de manhã (até às 13h00).';
    } else {
      slotsHint.textContent = defaultHint;
    }
  }
  dateInput.addEventListener('change', () => { syncSlots(); validate('data'); });
  dateInput.addEventListener('blur', () => { if (dateInput.value) validate('data'); });

  // Contador da mensagem
  const updateCount = () => { msgCount.textContent = `${msgInput.value.length} / 500`; };
  msgInput.addEventListener('input', updateCount);

  // Formatação do telefone ao sair do campo
  form.elements.telefone.addEventListener('blur', e => {
    const n = normalizePhone(e.target.value);
    if (/^[29]\d{8}$/.test(n)) e.target.value = `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  });

  function showSummary(invalid) {
    summary.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = invalid.length === 1
      ? 'Falta corrigir 1 campo para enviar o pedido:'
      : `Faltam corrigir ${invalid.length} campos para enviar o pedido:`;
    const ul = document.createElement('ul');
    invalid.forEach(name => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#';
      a.textContent = LABELS[name];
      a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); focusTarget(name)?.focus(); });
      li.appendChild(a);
      ul.appendChild(li);
    });
    summary.append(strong, ul);
    summary.hidden = false;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const names = ['nome', 'email', 'telefone', 'tratamento', 'data', 'horario', 'consentimento'];
    const invalid = names.filter(n => !validate(n));
    if (invalid.length) {
      showSummary(invalid);
      const first = focusTarget(invalid[0]);
      summary.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      setTimeout(() => first?.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
      return;
    }
    summary.hidden = true;
    submitBtn.classList.add('is-loading');
    $('.btn__label', submitBtn).textContent = 'A registar pedido…';
    submitBtn.setAttribute('aria-busy', 'true');

    // Simulação local — nenhum dado sai do navegador.
    setTimeout(() => {
      renderSuccess();
      submitBtn.classList.remove('is-loading');
      submitBtn.removeAttribute('aria-busy');
      $('.btn__label', submitBtn).textContent = 'Enviar Pedido de Marcação';
    }, 1100);
  });

  function renderSuccess() {
    const data = new FormData(form);
    const name = String(data.get('nome')).trim();
    const firstName = name.split(/\s+/)[0];
    const tKey = String(data.get('tratamento'));
    const phone = normalizePhone(String(data.get('telefone')));
    const date = parseISO(String(data.get('data')));
    const msg = String(data.get('mensagem') || '').trim();
    const ref = 'DEMO-' + Math.random().toString(36).slice(2, 6).toUpperCase();

    $('[data-success-ref]').textContent = ref;
    $('[data-success-name]').textContent = firstName;

    const rows = [
      ['Nome', name],
      ['Tratamento', TREATMENTS[tKey]?.title || tKey],
      ['Data pretendida', fmtLong.format(date)],
      ['Horário preferido', String(data.get('horario'))],
      ['Email', String(data.get('email')).trim()],
      ['Telefone', `+351 ${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}`]
    ];
    if (msg) rows.push(['Mensagem', msg, true]);

    const dl = $('[data-success-details]');
    dl.replaceChildren(...rows.map(([k, v, wide]) => {
      const wrap = document.createElement('div');
      if (wide) wrap.className = 'is-wide';
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      wrap.append(dt, dd);
      return wrap;
    }));

    form.hidden = true;
    successPanel.hidden = false;
    updateProgress(true);
    $('.booking__panel').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    successPanel.focus({ preventScroll: true });
    toast('Pedido de demonstração registado. Nenhuma consulta real foi marcada.');
  }

  resetBooking = (withFocus = true) => {
    form.reset();
    $$('.field', form).forEach(f => f.classList.remove('is-invalid', 'is-valid'));
    $$('[data-error-for]', form).forEach(e => { e.textContent = ''; });
    $$('[aria-invalid]', form).forEach(e => e.removeAttribute('aria-invalid'));
    $$('input', form).forEach(i => { delete i.dataset.touched; });
    syncSlots();
    updateCount();
    updateProgress();
    summary.hidden = true;
    successPanel.hidden = true;
    form.hidden = false;
    if (!withFocus) return;
    $('#f-nome').focus({ preventScroll: true });
    $('.booking__panel').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  };
  $('[data-success-reset]')?.addEventListener('click', () => resetBooking(true));
})();
