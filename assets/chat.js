/* Chat da sala da live. Quem assiste escreve na própria página, sem conta e sem login.
   Servidor em "LPs Lives/chat-servidor" (chat.php); endereço em config.js, campo chatUrl.
   LIVES.chatSala: o chat da página da live. LIVES.chatPainel: moderação, em /painel/. */
(function(){
  var L = window.LIVES, C = L.config;
  var BASE = C.chatUrl ? C.chatUrl.replace(/\/?$/, '/') : '';
  var RITMO = 3000;

  var ERROS = {
    nome: 'Escreva seu nome com pelo menos 2 letras.',
    reservado: 'Esse nome é reservado para a equipe. Use o seu.',
    contato: 'Links, telefones, e-mails e CPF não são publicados, para proteger você de golpes.',
    longo: 'Mensagem longa demais. O limite é de 280 letras.',
    vazio: 'Escreva uma mensagem.',
    rapido: 'Espere alguns segundos antes de mandar outra.',
    repetida: 'Você acabou de mandar essa mensagem.',
    pausado: 'O chat está pausado pela equipe.',
    bloqueado: 'Você não pode mais comentar nesta live.',
    chave: 'Chave errada. Confira com a equipe.',
    sumiu: 'Essa mensagem já tinha sido apagada.',
    rede: 'Sua mensagem não saiu. Confira a internet e mande de novo.'
  };
  function textoErro(e){ return ERROS[e] || ERROS.rede; }

  /* ---------- Servidor ---------- */
  function envia(dados){
    return fetch(BASE + 'chat.php', {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(dados)})
      .then(function(r){ return r.json(); })
      .catch(function(){ return {ok: false, erro: 'rede'}; });
  }

  /* Lê a sala sem parar. O normal é o arquivo estático; se ele falhar ou atrasar, lê pelo PHP. */
  function acompanha(sala, aoMudar){
    var v = -1, minima = 0, atrasos = 0, falhas = 0, viaPhp = true, soPhp = false, timer = null, ocupado = false;
    function agenda(ms){ clearTimeout(timer); timer = setTimeout(vai, ms); }
    function vai(){
      if (document.hidden) return; // volta em visibilitychange
      if (ocupado) return;
      ocupado = true;
      var url = viaPhp ? BASE + 'chat.php?sala=' + sala : BASE + 'salas/' + sala + '.json';
      fetch(url, {cache: 'no-cache'}).then(function(r){
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function(s){
        falhas = 0;
        /* cópia atrasada (cache da hospedagem): espera; se insistir, passa a ler só pelo PHP */
        if (s.v < minima){
          if (++atrasos > 3){ if (soPhp) minima = 0; soPhp = viaPhp = true; atrasos = 0; } // no PHP também: a sala foi zerada
          return aoMudar(null, true);
        }
        atrasos = 0; viaPhp = soPhp;
        if (s.v === v) return aoMudar(null, true);
        v = minima = s.v; aoMudar(s, true);
      }).catch(function(){
        falhas++; viaPhp = true;
        if (falhas > 1) aoMudar(null, false);
      }).then(function(){
        ocupado = false;
        agenda(RITMO * Math.min(1 + falhas, 5) + Math.random() * 800);
      });
    }
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) agenda(0); });
    vai();
    return {
      jaTem: function(n){ if (n > minima) minima = n; }, // versão que o envio acabou de criar
      agora: function(){ agenda(150); }
    };
  }

  /* ---------- Lista de mensagens (tudo entra como texto, nunca como HTML) ---------- */
  function hora(h){ return new Date(h * 1000).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo'}); }
  function lista(ul, botaoNovas, extra){
    var itens = {}, minhas = {}, grudada = true;
    function noFim(){ return ul.scrollHeight - ul.scrollTop - ul.clientHeight < 60; }
    function desce(){ ul.scrollTop = ul.scrollHeight; grudada = true; botaoNovas.hidden = true; }
    function cria(m){
      var li = document.createElement('li');
      li.className = 'msg-c' + (m.e ? ' equipe' : '') + (minhas[m.i] ? ' minha' : '');
      var b = document.createElement('b'), t = document.createElement('span'), h = document.createElement('time');
      b.textContent = m.n; t.textContent = m.m; h.textContent = hora(m.h);
      li.append(b, ' ', t, ' ', h);
      if (extra) extra(li, m);
      return li;
    }
    botaoNovas.addEventListener('click', desce);
    ul.addEventListener('scroll', function(){ grudada = noFim(); if (grudada) botaoNovas.hidden = true; });
    /* o teclado do celular encolhe a lista: quem estava no fim continua vendo a última mensagem */
    if ('ResizeObserver' in window) new ResizeObserver(function(){ if (grudada) desce(); }).observe(ul);
    return {
      minha: function(m){ minhas[m.i] = 1; if (!itens[m.i]){ ul.appendChild(itens[m.i] = cria(m)); } else itens[m.i].classList.add('minha'); desce(); },
      pinta: function(msgs){
        var fim = grudada, vistos = {}, novas = 0, primeira = !Object.keys(itens).length;
        msgs.forEach(function(m){
          vistos[m.i] = 1;
          if (!itens[m.i]){ ul.appendChild(itens[m.i] = cria(m)); novas++; }
        });
        Object.keys(itens).forEach(function(i){ // apagadas pela equipe ou antigas demais
          if (!vistos[i]){ itens[i].remove(); delete itens[i]; }
        });
        var ref = ul.firstChild; // põe na ordem sem mexer no que já está no lugar
        msgs.forEach(function(m){
          if (itens[m.i] === ref) ref = ref.nextSibling; else ul.insertBefore(itens[m.i], ref);
        });
        if (primeira || fim) desce(); else if (novas) botaoNovas.hidden = false;
      },
      vazia: function(){ return !Object.keys(itens).length; }
    };
  }

  /* ---------- Quem escreve ---------- */
  function aparelho(){
    var id = '';
    try{ id = localStorage.getItem('mc_chat_id') || ''; }catch(e){}
    if (!id){
      var a = new Uint8Array(12); crypto.getRandomValues(a);
      id = 'ap-' + Array.prototype.map.call(a, function(x){ return ('0' + x.toString(16)).slice(-2); }).join('');
      try{ localStorage.setItem('mc_chat_id', id); }catch(e){}
    }
    return id;
  }
  function nomeGuardado(){
    try{ var n = localStorage.getItem('mc_chat_nome'); if (n) return n; }catch(e){}
    var i = L.inscricao(); // quem se inscreveu neste aparelho já entra com o nome
    return i && i.nome ? String(i.nome).slice(0, 30) : '';
  }

  /* ---------- Chat da sala ---------- */
  L.chatSala = function(el, sala){
    if (!BASE || !sala) return; // sem servidor: fica a mensagem que já está no quadro
    el.innerHTML =
      '<div class="chat-head"><svg aria-hidden="true"><use href="#i-chat"/></svg>Chat ao vivo<span class="chat-rede" role="status"></span></div>' +
      '<div class="chat-corpo"><ol class="chat-lista" role="log" aria-label="Mensagens" tabindex="0"></ol>' +
        '<p class="chat-vazio" hidden>Ninguém comentou ainda. Mande a primeira mensagem.</p>' +
        '<button class="chat-novas" type="button" hidden>Ver mensagens novas</button></div>' +
      '<form class="chat-form" novalidate>' +
        '<p class="chat-erro" role="alert"></p>' +
        '<div class="chat-nome"><label for="chat-nome">Seu nome no chat</label><input id="chat-nome" name="nome" maxlength="30" autocomplete="given-name" autocapitalize="words" enterkeyhint="next"></div>' +
        '<div class="chat-linha"><label class="so-leitor" for="chat-texto">Sua mensagem</label>' +
          '<input id="chat-texto" name="texto" maxlength="280" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Escreva sua mensagem">' +
          '<button class="btn btn-gold" type="submit" aria-label="Enviar mensagem"><svg aria-hidden="true"><use href="#i-send"/></svg></button></div>' +
        '<input class="chat-isca" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p class="chat-quem"></p>' +
      '</form>';
    var form = el.querySelector('form'), erro = el.querySelector('.chat-erro'), quem = el.querySelector('.chat-quem'), cxNome = el.querySelector('.chat-nome');
    var vazio = el.querySelector('.chat-vazio'), rede = el.querySelector('.chat-rede'), btn = form.querySelector('button');
    var ls = lista(el.querySelector('.chat-lista'), el.querySelector('.chat-novas'));
    var nome = nomeGuardado(), pausado = false, enviando = false;

    function mostraNome(){
      cxNome.hidden = !!nome;
      quem.textContent = '';
      if (nome){
        var b = document.createElement('b'), t = document.createElement('button');
        b.textContent = nome; t.type = 'button'; t.textContent = 'Trocar nome';
        t.addEventListener('click', function(){ form.nome.value = nome; nome = ''; mostraNome(); form.nome.focus({preventScroll: true}); form.nome.select(); });
        quem.append('Você aparece como ', b, '. ', t);
      } else quem.textContent = 'Todos na sala veem seu nome e o que você escreve.';
    }
    mostraNome();

    var fonte = acompanha(sala, function(s, conectado){
      rede.textContent = conectado ? '' : 'Reconectando…';
      if (!s) return;
      ls.pinta(s.msgs);
      vazio.hidden = !ls.vazia();
      if (s.pausado !== pausado){
        pausado = s.pausado;
        form.texto.disabled = btn.disabled = pausado;
        form.texto.placeholder = pausado ? 'Chat pausado pela equipe' : 'Escreva sua mensagem';
      }
    });

    function falha(e, campo){ erro.textContent = textoErro(e); if (campo) campo.focus({preventScroll: true}); }
    form.addEventListener('input', function(){ erro.textContent = ''; });
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      if (enviando || pausado) return;
      var n = (nome || form.nome.value).trim().replace(/\s+/g, ' '), texto = form.texto.value.trim();
      if (n.length < 2) return falha('nome', form.nome);
      if (!texto){ if (!nome){ form.texto.focus({preventScroll: true}); } else falha('vazio', form.texto); return; }
      enviando = true; btn.setAttribute('aria-busy', 'true'); erro.textContent = '';
      envia({acao: 'enviar', sala: sala, aparelho: aparelho(), nome: n, texto: texto, site: form.site.value}).then(function(r){
        enviando = false; btn.removeAttribute('aria-busy');
        if (!r.ok){
          if (r.erro === 'nome' || r.erro === 'reservado'){ form.nome.value = n; nome = ''; mostraNome(); falha(r.erro, form.nome); }
          else falha(r.erro, form.texto);
          return;
        }
        if (!nome){ nome = n; try{ localStorage.setItem('mc_chat_nome', n); }catch(e){} mostraNome(); }
        form.texto.value = '';
        form.texto.focus({preventScroll: true});
        vazio.hidden = true;
        ls.minha(r.msg);
        fonte.jaTem(r.v);
        L.track('sala_comentario', {live_data: sala});
      });
    });
    /* com o teclado aberto, a barra da oferta não pode cobrir o campo */
    form.addEventListener('focusin', function(){ document.body.classList.add('digitando'); });
    form.addEventListener('focusout', function(){ document.body.classList.remove('digitando'); });
  };

  /* ---------- Moderação no painel ---------- */
  L.chatPainel = function(el, sala, pegaChave){
    if (!BASE || !sala){ el.querySelector('.chat-aviso').hidden = false; return; }
    var form = el.querySelector('form'), msg = el.querySelector('.msg'), bPausa = el.querySelector('[data-pausar]');
    var pausado = false, fonte;
    el.querySelector('.chat-mod').hidden = false;
    function acao(dados, certo){
      var chave = pegaChave();
      if (!chave){ msg.className = 'msg erro'; msg.textContent = 'Digite a chave do painel, no alto desta página.'; return Promise.resolve({ok: false}); }
      dados.sala = sala; dados.chave = chave;
      msg.className = 'msg'; msg.textContent = 'Enviando…';
      return envia(dados).then(function(r){
        msg.className = 'msg ' + (r.ok ? 'ok' : 'erro');
        msg.textContent = r.ok ? certo : (r.erro === 'rede' ? 'Falha de conexão. Tente de novo.' : textoErro(r.erro));
        if (r.ok) fonte.agora();
        return r;
      });
    }
    var ls = lista(el.querySelector('.chat-lista'), el.querySelector('.chat-novas'), function(li, m){
      var cx = document.createElement('div'); cx.className = 'mod';
      var a = document.createElement('button'); a.type = 'button'; a.textContent = 'Apagar';
      a.addEventListener('click', function(){ acao({acao: 'apagar', id: m.i}, 'Mensagem apagada.'); });
      cx.appendChild(a);
      if (!m.e){
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Bloquear pessoa';
        b.addEventListener('click', function(){
          if (confirm('Bloquear ' + m.n + ' nesta live? Todas as mensagens dessa pessoa somem e ela não comenta mais hoje.')) acao({acao: 'bloquear', id: m.i}, m.n + ' não comenta mais nesta live.');
        });
        cx.appendChild(b);
      }
      li.appendChild(cx);
    });
    fonte = acompanha(sala, function(s, conectado){
      el.querySelector('.chat-rede').textContent = conectado ? '' : 'Reconectando…';
      if (!s) return;
      ls.pinta(s.msgs);
      el.querySelector('.chat-vazio').hidden = !ls.vazia();
      pausado = s.pausado; bPausa.textContent = pausado ? 'Reabrir o chat' : 'Pausar o chat';
    });
    bPausa.addEventListener('click', function(){ acao({acao: 'pausar', valor: !pausado}, pausado ? 'Chat reaberto.' : 'Chat pausado. Ninguém consegue comentar até você reabrir.'); });
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var t = form.texto.value.trim();
      if (!t){ form.texto.focus({preventScroll: true}); return; }
      acao({acao: 'equipe', texto: t}, 'Mensagem publicada.').then(function(r){ if (r.ok) form.texto.value = ''; form.texto.focus({preventScroll: true}); });
    });
  };
})();
