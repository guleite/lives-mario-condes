/* Funções comuns às páginas da live: agenda, ingresso, contagem, formulário,
   rastreamento, agenda do celular e status da sala. Os dados vêm de config.js. */
(function(){
  'use strict';
  var C = window.LIVES_CONFIG || {};
  var L = window.LIVES = {config: C};
  var SCRIPT = document.currentScript;
  L.raiz = SCRIPT ? new URL('..', SCRIPT.src).href : location.href.replace(/[^/]*$/, '');
  L.reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ícones ---------- */
  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>' +
    '<symbol id="i-yt" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9v6l5-3z" fill="currentColor"/></symbol>' +
    '<symbol id="i-ig" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/></symbol>' +
    '<symbol id="i-wa" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.8 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.5.8 1.1 1.5 1.9 2 .3.2.5.2.6 0l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.2 1.2-.9 1.6-.6.3-1.4.4-3.2-.4-1.6-.7-3-2.1-3.8-3.6-.7-1.2-.6-2.3-.1-3.8Z" fill="currentColor"/></symbol>' +
    '<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></symbol>' +
    '<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/></symbol>' +
    '<symbol id="i-send" viewBox="0 0 24 24"><path d="M4 12 20 4l-5 16-3.5-6.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>' +
    '</svg>';
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* ---------- Utilidades ---------- */
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  L.esc = esc;
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  L.img = function(nome){ return L.raiz + 'assets/img/' + nome; };
  L.url = function(caminho){ return new URL(caminho, L.raiz).href; };

  /* ---------- Datas (horário de Brasília, UTC-3 sem horário de verão) ---------- */
  function instante(ymd, hm){
    var p = ymd.split('-').map(Number), t = String(hm || C.hora || '20:00').split(':').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2], t[0] + 3, t[1] || 0));
  }
  function ymdDe(d){ return new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10); }
  function somaDias(ymd, n){ var p = ymd.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
  function diaSemana(ymd){ var p = ymd.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(); }
  var SEM = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
  var SEM3 = ['dom','seg','ter','qua','qui','sex','sáb'];
  var MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

  function monta(ymd){
    var ag = null;
    (C.agenda || []).forEach(function(a){ if (a.data === ymd) ag = a; });
    if (ag && ag.cancelada) return null;
    var v = Object.assign({}, C.temaPadrao || {}, ag || {});
    v.data = ymd;
    v.hora = (ag && ag.hora) || C.hora || '20:00';
    v.inicio = instante(ymd, v.hora);
    v.fim = new Date(v.inicio.getTime() + (v.duracaoMin || C.duracaoMin || 90) * 60e3);
    v.temaTexto = String(v.tema || '').replace(/\s*\|\s*/g, ' ');
    return v;
  }
  function candidatas(de, nDias){
    var set = {}, out = [];
    for (var i = 0; i <= nDias; i++){
      var d = somaDias(de, i);
      if (d >= (C.inicio || '2000-01-01') && (C.dias || []).indexOf(diaSemana(d)) > -1 && (C.semLive || []).indexOf(d) < 0) set[d] = 1;
    }
    (C.agenda || []).forEach(function(a){ if (a.data >= de && !a.cancelada) set[a.data] = 1; });
    for (var k in set) out.push(k);
    return out.sort();
  }
  /* Próxima live que ainda não terminou. ?live=AAAA-MM-DD força uma data (útil por campanha). */
  L.proxima = function(agora){
    agora = agora || new Date();
    var q = new URLSearchParams(location.search).get('live');
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)){ var f = monta(q); if (f && f.fim > agora) return f; }
    var lista = candidatas(ymdDe(new Date(agora.getTime() - 86400e3)), 150);
    for (var i = 0; i < lista.length; i++){ var v = monta(lista[i]); if (v && v.fim > agora) return v; }
    return null;
  };
  L.depois = function(live){ // a live seguinte a esta
    var lista = candidatas(somaDias(live.data, 1), 150);
    for (var i = 0; i < lista.length; i++){ var v = monta(lista[i]); if (v) return v; }
    return null;
  };
  L.estado = function(v, agora){
    agora = agora || new Date();
    if (!v) return 'sem';
    return agora < v.inicio ? 'antes' : (agora < v.fim ? 'aovivo' : 'fim');
  };
  L.fmt = function(v){
    var p = v.data.split('-').map(Number), w = diaSemana(v.data), t = v.hora.split(':');
    var sem = SEM[w];
    return {
      semana: sem.charAt(0).toUpperCase() + sem.slice(1),
      semanaMin: sem,
      sem3: SEM3[w],
      dia: p[2], dia2: pad(p[2]),
      mes: MES[p[1] - 1], mes3: MES[p[1] - 1].slice(0, 3),
      extenso: sem.charAt(0).toUpperCase() + sem.slice(1) + ', ' + p[2] + ' de ' + MES[p[1] - 1],
      curta: pad(p[2]) + '/' + pad(p[1]),
      hora: (+t[0]) + 'h' + (t[1] && t[1] !== '00' ? t[1] : '')
    };
  };
  L.temaHtml = function(v){
    var partes = String(v.tema || '').split('|');
    if (partes.length < 2) return esc(partes[0]);
    return esc(partes[0].trim()) + ' <span class="gold">' + esc(partes.slice(1).join(' ').trim()) + '</span>';
  };

  /* Preenche [data-l="campo"] com os dados da live */
  L.preenche = function(v, raiz){
    raiz = raiz || document;
    var f = L.fmt(v);
    var mapa = {tema: L.temaHtml(v), resumo: esc(v.resumo), extenso: esc(f.extenso), hora: esc(f.hora), curta: esc(f.curta),
      semana: esc(f.semana), semanaMin: esc(f.semanaMin), quando: esc(f.semanaMin + ', ' + f.curta + ', às ' + f.hora)};
    raiz.querySelectorAll('[data-l]').forEach(function(el){ var k = el.getAttribute('data-l'); if (k in mapa) el.innerHTML = mapa[k]; });
    raiz.querySelectorAll('[data-l-topicos]').forEach(function(el){
      el.innerHTML = (v.topicos || []).map(function(t){
        return '<li><svg aria-hidden="true"><use href="#i-check"/></svg><div><h3>' + esc(t[0]) + '</h3>' + (t[1] ? '<p>' + esc(t[1]) + '</p>' : '') + '</div></li>';
      }).join('');
    });
  };

  /* ---------- Ingresso ---------- */
  L.ingresso = function(v, o){
    o = o || {};
    var f = L.fmt(v);
    return '<div class="ticket" role="group" aria-label="Live de ' + esc(f.extenso) + ', às ' + esc(f.hora) + ', no YouTube e no Instagram">' +
      '<div class="t-stub" aria-hidden="true"><span>' + esc(f.sem3) + '</span><b>' + f.dia2 + '</b><em>' + esc(f.mes3) + '</em></div>' +
      '<div class="t-body">' +
        (o.carimbo ? '<span class="t-stamp" aria-hidden="true">Confirmado</span>' : '') +
        (o.nome ? '<p class="t-holder"><b>' + esc(o.nome) + '</b></p>' : '') +
        '<p class="t-day">' + esc(f.extenso) + '</p>' +
        '<p class="t-time"><b>' + esc(f.hora) + '</b>, horário de Brasília</p>' +
        '<p class="t-where"><span><svg aria-hidden="true"><use href="#i-yt"/></svg>YouTube</span><span><svg aria-hidden="true"><use href="#i-ig"/></svg>Instagram</span></p>' +
        '<p class="t-count" data-count aria-live="off"></p>' +
      '</div></div>';
  };

  /* ---------- Contagem regressiva ---------- */
  L.contagem = function(el, v, aoMudar){
    var ultimo = null;
    function tick(){
      var agora = new Date(), st = L.estado(v, agora), html;
      if (st === 'antes'){
        var s = Math.max(0, Math.floor((v.inicio - agora) / 1000));
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
        html = 'Começa em <b>' + (d ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'm ' + pad(ss) + 's</b>';
      } else if (st === 'aovivo'){ html = '<b>Ao vivo agora</b>'; }
      else { html = 'Live encerrada'; }
      if (el){ el.innerHTML = html; el.classList.toggle('on', st === 'aovivo'); }
      if (st !== ultimo){ ultimo = st; if (aoMudar) aoMudar(st); }
    }
    tick();
    return setInterval(tick, 1000);
  };

  /* Ingresso com contagem que vira sozinho para a próxima live quando a atual termina,
     mesmo com a página aberta. aoTrocar(novaLive) atualiza o resto da página. */
  L.ingressoVivo = function(slot, v, o, aoTrocar){
    var timer = null;
    function mostra(live){
      if (timer) clearInterval(timer);
      slot.innerHTML = L.ingresso(live, o);
      timer = L.contagem(slot.querySelector('[data-count]'), live, function(st){
        if (st !== 'fim') return;
        var prox = L.proxima();
        if (prox && prox.data !== live.data){ mostra(prox); if (aoTrocar) aoTrocar(prox); }
      });
    }
    mostra(v);
  };

  /* ---------- Rastreamento (GTM / Pixel / GA4) ---------- */
  window.dataLayer = window.dataLayer || [];
  var META = {inscricao_live: 'Lead', inscricao_confirmada: 'CompleteRegistration'};
  L.track = function(nome, p){
    p = p || {};
    try{ window.dataLayer.push(Object.assign({event: nome}, p)); }catch(e){}
    try{ if (typeof window.fbq === 'function'){ if (META[nome]) fbq('track', META[nome], p); else fbq('trackCustom', nome, p); } }catch(e){}
    try{ if (typeof window.gtag === 'function') gtag('event', nome, p); }catch(e){}
  };

  /* ---------- UTMs: guardadas na sessão para seguir da inscrição até o checkout ---------- */
  var CHAVES = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','src','sck','fbclid','gclid'];
  L.utm = function(){
    var guardado = {};
    try{ guardado = JSON.parse(sessionStorage.getItem('mc_utm') || '{}'); }catch(e){}
    var q = new URLSearchParams(location.search), achou = false;
    CHAVES.forEach(function(k){ if (q.get(k)){ guardado[k] = q.get(k); achou = true; } });
    if (achou){ try{ sessionStorage.setItem('mc_utm', JSON.stringify(guardado)); }catch(e){} }
    return guardado;
  };
  L.checkout = function(base, sck){
    var u = L.utm(), out = new URLSearchParams();
    CHAVES.forEach(function(k){ if (u[k]) out.set(k, u[k]); });
    if (!out.get('sck')) out.set('sck', sck);
    return base + (base.indexOf('?') > -1 ? '&' : '?') + out.toString();
  };
  /* Links de compra: <a data-compra="livro" data-pos="obrigado"> */
  L.ligaCompras = function(raiz){
    (raiz || document).querySelectorAll('[data-compra]').forEach(function(a){
      var of = (C.ofertas || {})[a.getAttribute('data-compra')];
      if (!of) return;
      var pos = a.getAttribute('data-pos') || 'pagina';
      a.href = L.checkout(of.checkout, pos);
      a.target = '_blank'; a.rel = 'noopener';
      if (!a._lig){ a._lig = 1; a.addEventListener('click', function(){ L.track('clique_comprar', {cta_position: pos, oferta: a.getAttribute('data-compra')}); }); }
    });
  };

  /* ---------- Inscrição guardada neste aparelho (só nome e data da live) ---------- */
  L.inscricao = function(){ try{ return JSON.parse(localStorage.getItem('mc_live') || 'null'); }catch(e){ return null; } };

  /* ---------- Formulário ---------- */
  var nForm = 0;
  function mascara(v){
    var d = v.replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  function telefoneOk(v){
    var d = v.replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    if (!/^[1-9]{2}/.test(d)) return false;
    return d.length === 11 ? d.charAt(2) === '9' : d.length === 10;
  }
  L.formHtml = function(o){
    var n = ++nForm;
    return '<form class="lead-form" novalidate data-pos="' + esc(o.pos) + '">' +
      '<div class="fields">' +
        '<div class="field"><label for="f' + n + 'n">Seu nome</label><input id="f' + n + 'n" name="nome" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="Como você quer ser chamado" required><span class="err"></span></div>' +
        '<div class="field"><label for="f' + n + 'w">WhatsApp com DDD</label><input id="f' + n + 'w" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel-national" enterkeyhint="next" placeholder="(61) 99999-9999" required><span class="err"></span></div>' +
        '<div class="field"><label for="f' + n + 'e">E-mail</label><input id="f' + n + 'e" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="voce@email.com" required><span class="err"></span></div>' +
      '</div>' +
      '<button class="btn btn-gold btn-block" type="submit">Quero participar</button>' +
      '<p class="form-fail" role="alert" hidden></p>' +
      '<p class="privacy"><svg aria-hidden="true"><use href="#i-lock"/></svg><span>Você recebe o link e os lembretes da live no WhatsApp e no e-mail. Seus dados não são compartilhados, e você sai da lista quando quiser.</span></p>' +
    '</form>';
  };
  function erro(input, msg){
    var e = input.parentNode.querySelector('.err');
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg){ e.textContent = msg; e.id = input.id + '-err'; input.setAttribute('aria-describedby', e.id); }
    else { e.textContent = ''; input.removeAttribute('aria-describedby'); }
  }
  function checa(i){
    var val = i.value.trim();
    if (i.name === 'nome') return val.length < 2 ? 'Digite o seu nome.' : '';
    if (i.name === 'whatsapp') return telefoneOk(val) ? '' : (val ? 'Confira o número: DDD e mais 8 ou 9 dígitos.' : 'Digite o seu WhatsApp com DDD.');
    if (i.name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val) ? '' : (val ? 'Confira o e-mail: falta algo como @gmail.com.' : 'Digite o seu e-mail.');
    return '';
  }
  function valida(form){
    var primeiro = null;
    [form.nome, form.whatsapp, form.email].forEach(function(i){
      var m = checa(i); erro(i, m);
      if (m && !primeiro) primeiro = i;
    });
    if (primeiro) primeiro.focus();
    return !primeiro;
  }
  function enviar(dados){
    var envios = [];
    if (C.planilhaUrl){
      envios.push(fetch(C.planilhaUrl, {method: 'POST', mode: 'no-cors', keepalive: true, headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(dados)}).catch(function(){
        try{ navigator.sendBeacon(C.planilhaUrl, new Blob([JSON.stringify(dados)], {type: 'text/plain;charset=utf-8'})); }catch(e){}
      }));
    }
    if (C.crmWebhook){
      envios.push(fetch(C.crmWebhook, {method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams(dados)}).catch(function(){}));
    }
    var espera = new Promise(function(r){ setTimeout(r, 1200); });
    return Promise.race([Promise.all(envios), espera]);
  }
  L.liga = function(container, v){
    var form = container.querySelector('form');
    var wa = form.whatsapp;
    wa.addEventListener('input', function(){
      var pos = wa.selectionStart, antes = wa.value.length;
      wa.value = mascara(wa.value);
      try{ var nova = pos + (wa.value.length - antes); wa.setSelectionRange(nova, nova); }catch(e){}
    });
    form.querySelectorAll('input').forEach(function(i){
      /* depois de um erro, a mensagem some assim que o campo fica certo */
      i.addEventListener('input', function(){ if (i.getAttribute('aria-invalid') === 'true' && !checa(i)) erro(i, ''); });
      i.addEventListener('blur', function(){ if (i.getAttribute('aria-invalid') === 'true') erro(i, checa(i)); });
    });
    var comecou = false;
    form.addEventListener('focusin', function(){ if (!comecou){ comecou = true; L.track('form_inicio', {form_position: form.getAttribute('data-pos')}); } });
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      if (!valida(form)) return;
      var btn = form.querySelector('button[type=submit]');
      btn.setAttribute('aria-busy', 'true'); btn.firstChild.nodeValue = 'Enviando';
      var d = wa.value.replace(/\D/g, ''); if (d.length > 11) d = d.slice(2);
      var u = L.utm(), pos = form.getAttribute('data-pos');
      var live = L.proxima() || v; // conferida no envio: a página pode ter ficado aberta além do fim da live
      var dados = {
        tipo: 'inscricao',
        nome: form.nome.value.trim().replace(/\s+/g, ' '),
        whatsapp: '55' + d,
        email: form.email.value.trim().toLowerCase(),
        live_data: live ? live.data : '',
        live_tema: live ? live.temaTexto : '',
        posicao: pos,
        pagina: location.href.split('#')[0],
        utm_source: u.utm_source || '', utm_medium: u.utm_medium || '', utm_campaign: u.utm_campaign || '',
        utm_content: u.utm_content || '', utm_term: u.utm_term || ''
      };
      try{ localStorage.setItem('mc_live', JSON.stringify({nome: dados.nome.split(' ')[0], data: dados.live_data, t: Date.now()})); }catch(e){}
      L.track('inscricao_live', {form_position: pos, live_data: dados.live_data, live_tema: dados.live_tema});
      enviar(dados).then(function(){
        location.href = L.url('obrigado/') + (live ? '?live=' + live.data : '');
      });
    });
  };
  L.form = function(container, o){
    container.innerHTML = L.formHtml(o);
    L.liga(container, o.live);
  };

  /* ---------- Formulário em janela (botões "Quero participar" das seções) ---------- */
  var dlg = null;
  function quando(v){
    var p = dlg.querySelector('.mini-when'), f = v ? L.fmt(v) : null;
    p.hidden = !f;
    if (f) p.querySelector('span').textContent = f.semana + ', ' + f.curta + ', às ' + f.hora;
  }
  L.janela = function(v){
    if (dlg){ quando(v); return dlg; }
    dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', 'sheet-t');
    dlg.innerHTML = '<div class="sheet-in"><div class="form-card">' +
      '<button class="sheet-close" type="button" aria-label="Fechar"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '<p class="mini-when" hidden><svg aria-hidden="true" width="16" height="16"><use href="#i-cal"/></svg><span></span></p>' +
      '<h2 class="form-title" id="sheet-t">Garanta sua vaga na live</h2>' +
      '<p class="form-sub">É gratuita. O link chega no seu WhatsApp.</p>' +
      '<div data-form-janela></div></div></div>';
    document.body.appendChild(dlg);
    quando(v);
    L.form(dlg.querySelector('[data-form-janela]'), {pos: 'janela', live: v});
    dlg.querySelector('.sheet-close').addEventListener('click', function(){ dlg.close(); });
    dlg.addEventListener('click', function(e){ if (e.target === dlg) dlg.close(); });
    return dlg;
  };
  L.abrir = function(v, pos, alternativa){
    L.track('clique_quero_participar', {cta_position: pos});
    var d = L.janela(v);
    if (typeof d.showModal === 'function'){
      d.showModal();
      setTimeout(function(){ var i = d.querySelector('input[name=nome]'); if (i && matchMedia('(min-width:720px)').matches) i.focus(); }, 60);
    } else if (alternativa){
      alternativa.scrollIntoView({behavior: 'smooth', block: 'center'});
      setTimeout(function(){ var i = alternativa.querySelector('input'); if (i) i.focus({preventScroll: true}); }, 500);
    }
  };

  /* ---------- Adicionar à agenda ---------- */
  function utc(d){ return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function textoAgenda(v){
    return 'Live gratuita com o Coronel Mário Condes: ' + v.temaTexto + '.\n\n' +
      'Assista na sala da live: ' + L.url('sala/') + '\n' +
      'Ou ao vivo no YouTube e no Instagram (@coronelmariocondes).';
  }
  L.googleAgenda = function(v){
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Live: ' + v.temaTexto) +
      '&dates=' + utc(v.inicio) + '/' + utc(v.fim) +
      '&details=' + encodeURIComponent(textoAgenda(v)) +
      '&location=' + encodeURIComponent(L.url('sala/')) +
      '&ctz=America/Sao_Paulo';
  };
  L.ics = function(v){
    function e(s){ return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
    var linhas = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Metodo CONDES//Live//PT-BR','CALSCALE:GREGORIAN','METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:live-' + v.data + '@metodocondes',
      'DTSTAMP:' + utc(new Date()),
      'DTSTART:' + utc(v.inicio),
      'DTEND:' + utc(v.fim),
      'SUMMARY:' + e('Live: ' + v.temaTexto),
      'DESCRIPTION:' + e(textoAgenda(v)),
      'LOCATION:' + e(L.url('sala/')),
      'URL:' + L.url('sala/'),
      'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:' + e('A live começa em 30 minutos'),'END:VALARM',
      'END:VEVENT','END:VCALENDAR'];
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(linhas.join('\r\n'));
  };

  /* ---------- Status da sala (oferta e vídeo, controlados pelo painel) ---------- */
  L.idVideo = function(s){
    s = String(s || '').trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    var m = s.match(/(?:v=|youtu\.be\/|embed\/|live\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : '';
  };
  L.status = function(cb, intervalo){
    if (!C.planilhaUrl) return;
    intervalo = intervalo || 30000;
    function vai(){
      if (document.hidden){ setTimeout(vai, 4000); return; }
      fetch(C.planilhaUrl + '?acao=status&t=' + Date.now(), {cache: 'no-store'})
        .then(function(r){ return r.json(); })
        .then(function(s){ if (s && s.ok) cb(s); })
        .catch(function(){})
        .then(function(){ setTimeout(vai, intervalo + Math.random() * 8000); });
    }
    vai();
  };

  /* ---------- Botões que abrem o formulário: <a data-participar="secao" href="#form"> ---------- */
  L.ligaParticipar = function(v, alternativa){
    document.querySelectorAll('[data-participar]').forEach(function(b){
      b.addEventListener('click', function(e){
        if (typeof HTMLDialogElement === 'function'){ e.preventDefault(); L.abrir(L.proxima() || v, b.getAttribute('data-participar'), alternativa); }
      });
    });
  };
})();
