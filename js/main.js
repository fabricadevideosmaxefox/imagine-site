/* Imagine — Espaço para Eventos · interações e motion */
(() => {
  'use strict';

  /* ================= CONFIGURAÇÃO (a Imagine edita aqui) ================= */
  const CONFIG = {
    whatsapp: '5535999671355',
    // Status das datas: 'livre' | 'ultimo' | 'reservado'. Datas não listadas aparecem como "Consultar".
    datas: {
      // '2026-12-19': 'reservado',
      // '2026-12-20': 'livre',
    },
    // Próximos eventos da casa (aparecem ao lado do calendário)
    eventos: [
      // { data: '2027-01-10', titulo: 'Open house de férias', texto: 'Venha conhecer o espaço com as crianças.' },
    ],
    // Endereço (URL) que recebe o formulário de orçamento por POST em JSON (planilha, CRM ou e-mail).
    // Vazio: o pedido é enviado pelo WhatsApp.
    orcamentoEndpoint: '',
  };
  /* ======================================================================= */

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const DIAS = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dataBR = s => { const [y, m, d] = s.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${pad(d)}/${pad(m)}/${y} (${DIAS[dt.getDay()]})`; };
  const waLink = msg => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  const track = (nome, dados) => {
    try { window.gtag && gtag('event', nome, dados); } catch (e) {}
    try { window.fbq && fbq('track', 'Contact', dados); } catch (e) {}
  };

  $('[data-ano]').textContent = new Date().getFullYear();

  /* ---------- Hero: título palavra por palavra ---------- */
  const h1 = $('[data-split]');
  if (h1) {
    let i = 0;
    const quebra = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.append(p); return; }
            const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p; frag.append(s);
          });
          n.replaceWith(frag);
        } else quebra(n);
      });
    };
    quebra(h1);
  }
  requestAnimationFrame(() => setTimeout(() => $('.hero').classList.add('is-ready'), 60));

  /* ---------- Hero: estrelas do selo uma a uma ---------- */
  const est = $('.hero__selo .estrelas');
  if (est) est.innerHTML = [...est.textContent].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('');

  /* ---------- Hero: parallax com o mouse, inclinação da foto e profundidade na rolagem ---------- */
  const hero = $('.hero');
  if (hero && !reduz && matchMedia('(pointer: fine)').matches) {
    const camadas = $$('[data-prof]', hero).map(el => ({ el, k: +el.dataset.prof }));
    $$('.confete', hero).forEach((el, i) => camadas.push({ el, k: [18, -24, 30, -16, 22][i % 5] }));
    const foto = $('[data-tilt] .arco', hero);
    let raf = 0, mx = 0, my = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        camadas.forEach(({ el, k }) => { el.style.setProperty('--px', `${mx * k}px`); el.style.setProperty('--py', `${my * k}px`); });
        if (foto) { foto.style.setProperty('--rx', `${mx * 10}deg`); foto.style.setProperty('--ry', `${-my * 8}deg`); }
      });
    });
    hero.addEventListener('pointerleave', () => {
      camadas.forEach(({ el }) => { el.style.setProperty('--px', '0px'); el.style.setProperty('--py', '0px'); });
      if (foto) { foto.style.setProperty('--rx', '0deg'); foto.style.setProperty('--ry', '0deg'); }
    });
  }
  if (hero && !reduz) {
    const conteudo = $('.wrap', hero);
    addEventListener('scroll', () => {
      // no celular a primeira dobra é longa: nada de esmaecer os botões
      if (innerWidth <= 900) { conteudo.style.transform = ''; conteudo.style.opacity = ''; return; }
      const y = Math.min(scrollY, innerHeight);
      conteudo.style.transform = `translateY(${y * .12}px)`;
      conteudo.style.opacity = 1 - y / (innerHeight * 1.3);
      // o arco-íris agora acompanha a foto, então não gira mais com a rolagem
    }, { passive: true });
  }

  /* ---------- Cabeçalho e barra mobile ---------- */
  const topo = $('#topo'), barra = $('[data-barra]');
  const onScroll = () => {
    const y = scrollY;
    topo.classList.toggle('is-scrolled', y > 40);
    barra.classList.toggle('is-on', y > innerHeight * .7);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Revelar ao rolar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in'); io.unobserve(e.target);
    $$('.rv-arco', e.target).forEach(a => a.classList.add('is-in'));
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  // .rv-arco começa recortado (clip-path) e o observador não o enxerga: observa o pai
  $$('.rv-arco').forEach(a => { a.parentElement.classList.add('rv-pai'); });
  $$('.rv, .hl, .rv-pai, [data-passos], [data-cal]').forEach(el => io.observe(el));

  /* ---------- Contador ---------- */
  $$('[data-conta]').forEach(el => {
    const alvo = parseFloat(el.dataset.conta), dec = +el.dataset.dec || 0;
    const fmt = v => v.toFixed(dec).replace('.', ',');
    if (reduz) return;
    el.textContent = fmt(0);
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / 1200); el.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }).observe(el);
  });

  /* ---------- Linha dos 3 passos ---------- */
  const passos = $('[data-passos]');
  if (passos) {
    const mask = $('.mask-path', passos);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { mask.style.strokeDashoffset = '100'; o.disconnect(); } }, { threshold: .4 }).observe(passos);
  }

  /* ---------- Botão fixo: pulo de balão (3 vezes) ---------- */
  const waFixo = $('.wa-fixo');
  if (!reduz) { let n = 0; const t = setInterval(() => { waFixo.classList.remove('is-pula'); void waFixo.offsetWidth; waFixo.classList.add('is-pula'); if (++n >= 3) clearInterval(t); }, 12000); }

  /* ---------- Cartas "monte a sua festa" ---------- */
  $$('.carta').forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('[data-wa]')) return;
    const v = !c.classList.contains('is-virada'); c.classList.toggle('is-virada', v); c.setAttribute('aria-pressed', v);
  }));

  /* ---------- Cartas: inclinação, parallax e demonstração ---------- */
  const cartas = $('.cartas');
  if (cartas) {
    const lista = $$('.carta', cartas);
    // depois de distribuídas, tira o atraso da entrada para o giro responder na hora
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      setTimeout(() => lista.forEach(c => c.classList.add('is-pronta')), 1400);
      // a primeira carta vira sozinha uma vez, para mostrar que dá para tocar
      if (!reduz) setTimeout(() => {
        const c = lista[0]; if (c.matches(':hover') || c.classList.contains('is-virada')) return;
        c.classList.add('is-virada'); setTimeout(() => c.classList.remove('is-virada'), 1800);
      }, 2000);
    }, { threshold: .4 }).observe(cartas);
    if (!reduz) {
      if (matchMedia('(pointer: fine)').matches) lista.forEach(c => {
        const f = $('.carta__frente', c);
        c.addEventListener('pointermove', e => {
          const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          f.style.setProperty('--tx', `${(x - .5) * 14}deg`); f.style.setProperty('--ty', `${(.5 - y) * 12}deg`);
          f.style.setProperty('--gx', `${x * 100}%`); f.style.setProperty('--gy', `${y * 100}%`);
        });
        c.addEventListener('pointerleave', () => { f.style.setProperty('--tx', '0deg'); f.style.setProperty('--ty', '0deg'); });
      });
      let raf = 0;
      const par = () => { raf = 0; const r = cartas.getBoundingClientRect(); const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; cartas.style.setProperty('--sy', Math.max(-1, Math.min(1, p)).toFixed(3)); };
      addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(par); }, { passive: true }); par();
    }
  }

  /* ---------- Carrossel da galeria ---------- */
  const car = $('[data-carrossel]');
  if (car) {
    const trilho = $('.trilho', car), pontos = $('.pontos', car), secao = car.closest('.galeria');
    const slides = $$('.slide', trilho), n = slides.length;
    // Com movimento liberado, a galeria fica presa na tela e as fotos giram conforme a rolagem.
    const modoScroll = !reduz && !!secao;
    let ativo = 0, pos = 0, timer;
    if (modoScroll) { secao.classList.add('is-scroll'); secao.style.setProperty('--n', n); }

    // desenha o coverflow numa posição contínua (ex.: 2.4 = entre a 3ª e a 4ª foto)
    const desenha = p => {
      pos = Math.max(0, Math.min(n - 1, p));
      const novo = Math.round(pos), mudou = novo !== ativo;
      ativo = novo;
      slides.forEach((s, i) => {
        const d = Math.max(-3, Math.min(3, i - pos));
        s.style.setProperty('--d', d.toFixed(3)); s.style.setProperty('--ad', Math.abs(d).toFixed(3));
        s.style.zIndex = 10 - Math.round(Math.abs(d));
        s.classList.toggle('is-ativo', i === ativo);
      });
      const i0 = Math.floor(pos), i1 = Math.min(n - 1, i0 + 1), f = pos - i0;
      const centro = s => s.offsetLeft + s.offsetWidth / 2;
      const alvo = centro(slides[i0]) * (1 - f) + centro(slides[i1]) * f;
      trilho.style.transform = `translateX(${car.clientWidth / 2 - alvo}px)`;
      $$('button', pontos).forEach((b, i) => b.setAttribute('aria-current', i === ativo));
      if (mudou && !modoScroll) { pontos.classList.remove('is-anda'); void pontos.offsetWidth; pontos.classList.add('is-anda'); }
    };

    // rolagem -> posição
    const faixa = () => { const r = secao.getBoundingClientRect(); return { topo: r.top + scrollY, total: secao.offsetHeight - innerHeight }; };
    const doScroll = () => { const { topo, total } = faixa(); const p = total > 0 ? (scrollY - topo) / total : 0; desenha(Math.max(0, Math.min(1, p)) * (n - 1)); };
    // ir para uma foto: no modo scroll, rola a página até ela
    const irPara = i => {
      i = (i + n) % n;
      if (modoScroll) { const { topo, total } = faixa(); scrollTo({ top: topo + total * (i / (n - 1)), behavior: 'smooth' }); }
      else { desenha(i); reinicia(); }
    };
    const reinicia = () => { clearInterval(timer); if (!modoScroll && !reduz) timer = setInterval(() => desenha((ativo + 1) % n), 4000); };

    pontos.innerHTML = '';
    slides.forEach((s, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Festa ${i + 1}`); b.onclick = () => irPara(i); pontos.append(b); });
    $('[data-prev]', car).onclick = () => irPara(ativo - 1);
    $('[data-next]', car).onclick = () => irPara(ativo + 1);
    car.addEventListener('mouseenter', () => clearInterval(timer));
    car.addEventListener('mouseleave', reinicia);
    car.addEventListener('focusin', () => clearInterval(timer));
    // arrastar para o lado também troca de foto
    let x0 = null, dx = 0;
    trilho.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; });
    trilho.addEventListener('pointermove', e => { if (x0 !== null) dx = e.clientX - x0; });
    const solta = () => { if (x0 === null) return; x0 = null; const w = slides[0].offsetWidth || 300; const p = Math.round(-dx / (w * .5)); if (p) irPara(ativo + Math.max(-3, Math.min(3, p))); };
    trilho.addEventListener('pointerup', solta); trilho.addEventListener('pointercancel', solta);
    trilho.addEventListener('click', e => { const s = e.target.closest('.slide'); if (!s || Math.abs(dx) > 6) return; const i = slides.indexOf(s); if (i >= 0 && i !== ativo) irPara(i); });

    if (modoScroll) {
      let raf = 0;
      addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; doScroll(); }); }, { passive: true });
      addEventListener('resize', doScroll); addEventListener('load', doScroll); doScroll();
    } else {
      addEventListener('resize', () => desenha(ativo));
      addEventListener('load', () => { desenha(1); reinicia(); }); setTimeout(() => desenha(1), 50);
    }
  }

  /* ---------- Depoimentos: duplica para o loop contínuo ---------- */
  // cada metade da faixa precisa ser mais larga que a tela, senão sobra um buraco em monitores grandes
  $$('[data-marquee]').forEach(m => {
    const orig = [...m.children];
    const clona = () => orig.forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); m.append(k); });
    let guarda = 0;
    while (m.scrollWidth < Math.max(innerWidth, screen.width) + 200 && guarda++ < 6) clona();
    // agora duplica tudo (metade A + metade B idênticas) para o loop de -50% emendar
    [...m.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); m.append(k); });
    // mantém a mesma velocidade de leitura, mesmo com mais cartões
    const base = parseFloat(getComputedStyle(m).getPropertyValue('--dur')) || 60;
    m.style.setProperty('--dur', `${base * m.children.length / (orig.length * 2)}s`);
  });
  const pausa = $('[data-pausa]');
  pausa.onclick = () => {
    const p = pausa.getAttribute('aria-pressed') !== 'true';
    pausa.setAttribute('aria-pressed', p); pausa.textContent = p ? 'Retomar depoimentos' : 'Pausar depoimentos';
    $$('[data-marquee]').forEach(m => m.style.animationPlayState = p ? 'paused' : '');
  };

  /* ---------- FAQ: abre suave ---------- */
  $$('.faq details').forEach(d => {
    const s = $('summary', d), r = $('.resp', d);
    s.addEventListener('click', e => {
      if (reduz) return;
      e.preventDefault();
      if (d.open) {
        r.style.height = r.scrollHeight + 'px'; requestAnimationFrame(() => r.style.height = '0px');
        r.addEventListener('transitionend', () => { d.open = false; r.style.height = ''; }, { once: true });
      } else {
        d.open = true; const h = r.scrollHeight; r.style.height = '0px';
        requestAnimationFrame(() => r.style.height = h + 'px');
        r.addEventListener('transitionend', () => r.style.height = '', { once: true });
      }
    });
  });

  /* ---------- Calendário de datas ---------- */
  const cal = $('[data-cal]');
  if (cal) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    let mes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const limite = new Date(hoje.getFullYear(), hoje.getMonth() + 11, 1);
    const desenha = () => {
      $('[data-mes]').textContent = `${MESES[mes.getMonth()]} ${mes.getFullYear()}`;
      $('[data-mes-prev]').disabled = mes <= new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      $('[data-mes-next]').disabled = mes >= limite;
      cal.innerHTML = ['dom','seg','ter','qua','qui','sex','sáb'].map(d => `<span class="dow">${d}</span>`).join('');
      const pri = mes.getDay(), dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
      for (let i = 0; i < pri; i++) cal.insertAdjacentHTML('beforeend', '<span></span>');
      for (let d = 1; d <= dias; d++) {
        const dt = new Date(mes.getFullYear(), mes.getMonth(), d), k = iso(dt), dow = dt.getDay();
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'dia'; b.textContent = d; b.style.setProperty('--i', (d + pri) % 7 + Math.floor((d + pri) / 7));
        const st = CONFIG.datas[k], fds = dow === 0 || dow === 6 || dow === 5;
        if (dt < hoje) b.classList.add('dia--passado');
        if (dt < hoje || (!fds && !st)) { b.disabled = true; b.tabIndex = -1; }
        else {
          b.classList.add('dia--fds');
          if (st) b.classList.add('dia--' + st);
          const rot = { livre: 'livre', ultimo: 'último horário', reservado: 'reservado' }[st] || 'consultar';
          b.setAttribute('aria-label', `${dataBR(k)}, ${rot}`);
          if (st === 'reservado') b.disabled = true;
          else b.onclick = () => abreModal({ data: k });
        }
        cal.append(b);
      }
      cal.classList.remove('is-in'); requestAnimationFrame(() => requestAnimationFrame(() => cal.classList.add('is-in')));
    };
    $('[data-mes-prev]').onclick = () => { mes.setMonth(mes.getMonth() - 1); desenha(); };
    $('[data-mes-next]').onclick = () => { mes.setMonth(mes.getMonth() + 1); desenha(); };
    desenha();
    // eventos
    const box = $('[data-eventos]');
    CONFIG.eventos.filter(e => new Date(e.data + 'T23:59') >= hoje).sort((a, b) => a.data.localeCompare(b.data)).forEach(e => {
      const [, m, d] = e.data.split('-');
      box.insertAdjacentHTML('afterbegin', `<article class="evento"><div class="evento__data">${+d}<small>${MESES[+m - 1].slice(0, 3)}</small></div><div><h3 style="font-size:20px"></h3><p></p></div></article>`);
      const art = box.firstElementChild; $('h3', art).textContent = e.titulo; $('p', art).textContent = e.texto || '';
    });
  }

  /* ---------- Confetes ---------- */
  const confetes = (x, y) => {
    if (reduz) return;
    const cores = ['#ef1d67', '#f4e617', '#1fcf4a', '#2be3f8', '#9a23f3', '#f5822b', '#427aeb'];
    for (let i = 0; i < 36; i++) {
      const c = document.createElement('i'); c.className = 'burst';
      c.style.cssText = `left:${x}px;top:${y}px;background:${cores[i % cores.length]}`;
      document.body.append(c);
      const ang = Math.random() * Math.PI * 2, v = 80 + Math.random() * 160;
      c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * v}px, ${Math.sin(ang) * v + 140}px) scale(.4)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => c.remove();
    }
  };

  /* ---------- Modal do WhatsApp ---------- */
  const modal = $('[data-modal]');
  const CHAVE = 'imagine-festa';
  let estado = {}, etapa = 0, ultimoFoco = null;
  try { const s = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (s && Date.now() - s.t < 7 * 864e5) estado = s.v || {}; } catch (e) {}
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ t: Date.now(), v: estado })); } catch (e) {} };

  // idades 1–12 + não infantil
  const idades = $('[data-idades]');
  [...Array(12)].map((_, i) => i + 1).concat(['Não é festa infantil']).forEach(v => {
    const l = document.createElement('label'); l.className = 'opcao';
    l.innerHTML = `<input type="radio" name="m-idade"><span></span>`;
    $('input', l).value = v; $('span', l).textContent = typeof v === 'number' ? `${v} ${v === 1 ? 'aninho' : 'anos'}` : v;
    idades.append(l);
  });

  const etapas = $$('[data-etapa]', modal), estrelas = $$('.progresso svg', modal);
  const btnAv = $('[data-avancar]', modal), btnVolta = $('[data-voltar]', modal), btnEnviar = $('[data-enviar]', modal), erro = $('[data-m-erro]', modal);

  const preenche = () => {
    $$('input[name="m-pessoas"]', modal).forEach(r => r.checked = r.value === estado.pessoas);
    $$('input[name="m-idade"]', modal).forEach(r => r.checked = r.value === String(estado.idade));
    $('#m-nome').value = estado.nome || '';
    $('#m-tema').value = estado.ideias ? '' : (estado.tema || '');
    $$('[data-temas] .filtro', modal).forEach(b => b.setAttribute('aria-pressed', estado.ideias ? b.hasAttribute('data-ideias') : b.textContent === estado.tema));
    $('#m-data').value = estado.data || '';
    $('#m-data').min = iso(new Date());
    $('#m-semdata').checked = !!estado.semData;
  };
  const coleta = () => {
    const p = $('input[name="m-pessoas"]:checked', modal); if (p) estado.pessoas = p.value;
    const i = $('input[name="m-idade"]:checked', modal); if (i) estado.idade = i.value;
    estado.nome = $('#m-nome').value.trim();
    const t = $('#m-tema').value.trim(); if (t) { estado.tema = t; estado.ideias = false; }
    estado.data = $('#m-data').value; estado.semData = $('#m-semdata').checked;
    salva();
  };
  const mensagem = () => {
    const infantil = estado.idade && estado.idade !== 'Não é festa infantil';
    const quem = estado.nome ? `do(a) ${estado.nome}` : 'do meu filho(a)';
    const linhas = ['Olá, Imagine! 🌈'];
    if (infantil) linhas.push(`Estou sonhando com a festa ${quem}, que vai fazer ${estado.idade} ${estado.idade === '1' ? 'aninho' : 'anos'}, e quero muito que ela aconteça aí.`);
    else linhas.push('Estou planejando uma festa e quero muito que ela aconteça aí.');
    linhas.push('');
    if (estado.pacote) linhas.push(`🎁 Pacote de interesse: ${estado.pacote}`);
    if (estado.pessoas) linhas.push(`🎈 Convidados: ${estado.pessoas}`);
    if (estado.ideias) linhas.push('⭐ Tema: quero sugestões de vocês');
    else if (estado.tema) linhas.push(`⭐ Tema: ${estado.tema}`);
    if (estado.data && !estado.semData) linhas.push(`📅 Data desejada: ${dataBR(estado.data)}`);
    else linhas.push('📅 Data: ainda estou definindo');
    linhas.push('', 'Pode me enviar uma proposta e as datas disponíveis? Vim pelo site.');
    return linhas.join('\n');
  };
  const resumo = () => {
    const itens = [
      ['Convidados', estado.pessoas, 0],
      ['Idade', estado.idade ? (isNaN(estado.idade) ? estado.idade : `${estado.idade} ${estado.idade === '1' ? 'aninho' : 'anos'}`) + (estado.nome ? ` · ${estado.nome}` : '') : '', 1],
      ['Tema', estado.ideias ? 'Quero ideias' : (estado.tema || '—'), 2],
      ['Data', estado.data && !estado.semData ? dataBR(estado.data) : 'A definir', 3],
    ];
    if (estado.pacote) itens.unshift(['Pacote', estado.pacote, null]);
    const dl = $('[data-resumo]', modal); dl.innerHTML = '';
    itens.forEach(([k, v, e]) => {
      const div = document.createElement('div');
      div.innerHTML = `<dt></dt><dd></dd>`; $('dt', div).textContent = k; $('dd', div).textContent = v || '—';
      if (e !== null) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'editar'; b.onclick = () => mostra(e, -1); $('dd', div).append(document.createElement('br'), b); }
      dl.append(div);
    });
    $('[data-preview]', modal).textContent = mensagem();
    btnEnviar.href = waLink(mensagem());
  };
  const mostra = (n, dir = 1) => {
    etapa = n; erro.textContent = '';
    etapas.forEach((el, i) => { el.classList.toggle('is-ativa', i === n); el.classList.toggle('is-volta', i === n && dir < 0); });
    estrelas.forEach((s, i) => s.classList.toggle('is-on', i < n || (i === n && n === 4)));
    btnVolta.style.visibility = n === 0 ? 'hidden' : 'visible';
    btnAv.hidden = n === 4; btnEnviar.hidden = n !== 4;
    btnAv.textContent = n === 3 ? 'Ver minha mensagem' : 'Continuar';
    if (n === 4) resumo();
    const foco = $('input:checked, input, button.filtro', etapas[n]);
    setTimeout(() => (n === 4 ? btnEnviar : foco || btnAv).focus({ preventScroll: true }), 60);
  };
  const valida = () => {
    coleta();
    if (etapa === 0 && !estado.pessoas) return 'Escolha uma faixa de convidados.';
    if (etapa === 1 && !estado.idade) return 'Escolha a idade (ou “Não é festa infantil”).';
    return '';
  };
  btnAv.onclick = () => { const m = valida(); if (m) { erro.textContent = m; return; } mostra(etapa + 1); };
  btnVolta.onclick = () => { coleta(); mostra(Math.max(0, etapa - 1), -1); };
  $$('input[type="radio"]', modal).forEach(r => r.addEventListener('change', () => { coleta(); if (etapa < 2) setTimeout(() => btnAv.click(), 220); }));
  $$('[data-temas] .filtro', modal).forEach(b => b.onclick = () => {
    $$('[data-temas] .filtro', modal).forEach(x => x.setAttribute('aria-pressed', x === b));
    if (b.hasAttribute('data-ideias')) { estado.ideias = true; estado.tema = ''; $('#m-tema').value = ''; }
    else { estado.ideias = false; estado.tema = b.textContent; $('#m-tema').value = b.textContent; }
    salva();
  });
  $('#m-semdata').addEventListener('change', e => { if (e.target.checked) $('#m-data').value = ''; });
  $('#m-data').addEventListener('change', () => { $('#m-semdata').checked = false; });
  btnEnviar.addEventListener('click', () => {
    coleta(); btnEnviar.href = waLink(mensagem());
    const r = btnEnviar.getBoundingClientRect(); confetes(r.left + r.width / 2, r.top);
    track('whatsapp_orcamento', { pessoas: estado.pessoas, idade: estado.idade, tema: estado.ideias ? 'ideias' : estado.tema, data: estado.data });
    setTimeout(fecha, 400);
  });

  const abreModal = (pre = {}) => {
    ultimoFoco = document.activeElement;
    if (pre.pacote) estado.pacote = pre.pacote;
    if (pre.data) { estado.data = pre.data; estado.semData = false; }
    preenche();
    modal.hidden = false; modal.classList.add('is-open');
    requestAnimationFrame(() => modal.classList.add('is-on'));
    document.body.style.overflow = 'hidden';
    mostra(estado.pessoas && estado.idade ? (pre.data ? 4 : 0) : 0);
  };
  const fecha = () => {
    coleta();
    modal.classList.remove('is-on');
    setTimeout(() => { modal.classList.remove('is-open'); modal.hidden = true; document.body.style.overflow = ''; ultimoFoco && ultimoFoco.focus({ preventScroll: true }); }, 300);
  };
  $$('[data-fechar]', modal).forEach(b => b.onclick = fecha);
  modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') fecha();
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input, select, textarea', modal).filter(x => !x.hidden && x.offsetParent !== null && !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key === 'Enter' && e.target.matches('input[type="text"], input:not([type]), input[type="date"]') && !btnAv.hidden) { e.preventDefault(); btnAv.click(); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-wa]');
    if (!b || modal.contains(b)) return;
    e.preventDefault(); e.stopPropagation();
    estado.pacote = b.dataset.pacote || '';
    abreModal({ pacote: b.dataset.pacote });
  });

  /* ---------- Formulário de orçamento ---------- */
  const form = $('[data-orcamento]');
  if (form) {
    const tel = $('#f-tel');
    tel.addEventListener('input', () => {
      const d = tel.value.replace(/\D/g, '').slice(0, 11);
      tel.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    });
    $('#f-data').min = iso(new Date());
    const msgOrc = dados => [
      'Olá, Imagine! 🌈 Quero um orçamento:', '',
      `👤 ${dados.nome} · ${dados.telefone}`,
      `🎉 ${dados.tipo}${dados.aniversariante ? ` de ${dados.aniversariante}` : ''}${dados.idade ? `, ${dados.idade} anos` : ''}`,
      `🎈 Convidados: ${dados.convidados}`,
      dados.data ? `📅 Data desejada: ${dataBR(dados.data)}` : '📅 Data: ainda estou definindo',
      dados.tema ? `⭐ Tema: ${dados.tema}` : null,
      dados.mensagem ? `📝 ${dados.mensagem}` : null,
      `Conheci a Imagine por: ${dados.origem}`,
    ].filter(v => v !== null).join('\n');
    let ultimo = null;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let ok = true;
      [['#f-nome', v => v.trim().length > 1, 'Conta pra gente o seu nome.'], ['#f-tel', v => v.replace(/\D/g, '').length >= 10, 'Informe um WhatsApp com DDD.']].forEach(([s, t, m]) => {
        const el = $(s), er = el.nextElementSibling, valido = t(el.value);
        el.setAttribute('aria-invalid', !valido); er.textContent = valido ? '' : m; if (!valido && ok) { el.focus(); ok = false; }
      });
      const lg = form.lgpd.checked; $('[data-erro-lgpd]').textContent = lg ? '' : 'Marque a autorização para podermos responder.';
      if (!ok || !lg) return;
      const dados = Object.fromEntries(new FormData(form)); ultimo = dados;
      track('orcamento_formulario', { tipo: dados.tipo, convidados: dados.convidados });
      const btn = $('button[type="submit"]', form); btn.disabled = true; btn.textContent = 'Enviando…';
      if (CONFIG.orcamentoEndpoint) {
        try { await fetch(CONFIG.orcamentoEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...dados, enviadoEm: new Date().toISOString() }) }); }
        catch (err) { window.open(waLink(msgOrc(dados)), '_blank', 'noopener'); }
      } else {
        window.open(waLink(msgOrc(dados)), '_blank', 'noopener');
      }
      form.classList.add('is-ok');
      const r = form.getBoundingClientRect(); confetes(r.left + r.width / 2, r.top + 120);
    });
    $('[data-wa-orc]').onclick = () => ultimo && window.open(waLink(msgOrc(ultimo)), '_blank', 'noopener');
  }
})();
