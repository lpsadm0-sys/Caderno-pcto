/* Progresso online (Supabase Auth + tabela "progresso").
   Sem js/config.js preenchido, nada aqui roda e o caderno salva só neste aparelho, como antes.
   O progresso do aparelho continua no localStorage (funciona sem internet) e é somado ao da nuvem. */
var Nuvem = (function () {
  "use strict";
  var CFG = window.NUVEM_CONFIG || {};
  var BASE = String(CFG.url || "").trim().replace(/\/+$/, "");
  var PUB = String(CFG.chave || "").trim();
  var SESSAO = "caderno-nuvem-sessao"; // compartilhada pelos cadernos do mesmo endereço (mesma conta)

  function chaveSecreta(k) {
    if (/^sb_secret_/.test(k)) return true;
    var p = k.split(".");
    if (p.length !== 3) return false;
    try { return JSON.parse(atob(p[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; } catch (e) { return false; }
  }
  var ativo = /^https:\/\/[^\s]+$/.test(BASE) && PUB.length > 20 && !chaveSecreta(PUB);
  if (PUB && chaveSecreta(PUB)) console.warn("config.js: use a chave pública (publishable/anon), nunca a secreta.");

  var nome = function () { return String(typeof CHAVE === "string" ? CHAVE : "").split("-")[0]; };
  var voltaPara = function () { return location.origin + location.pathname; };
  var el = function (s) { return document.querySelector(s); };
  var escH = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- sessão ---------- */
  function lerSessao() { try { var s = JSON.parse(localStorage.getItem(SESSAO) || "null"); return s && s.refresh_token ? s : null; } catch (e) { return null; } }
  function gravarSessao(d, email) {
    var ant = lerSessao() || {};
    var s = {
      access_token: d.access_token, refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      id: d.user && d.user.id || ant.id, email: d.user && d.user.email || email || ant.email
    };
    try { localStorage.setItem(SESSAO, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function apagarSessao() { try { localStorage.removeItem(SESSAO); } catch (e) {} }

  /* Volta do link do e-mail (confirmar conta / nova senha): os dados vêm depois do # */
  var tipoLink = null, erroLink = null;
  (function () {
    var h = location.hash.slice(1);
    if (!ativo || !/(^|&)(access_token|error_description|error)=/.test(h)) return;
    var p = {};
    h.split("&").forEach(function (par) { var i = par.indexOf("="); if (i > 0) p[decodeURIComponent(par.slice(0, i))] = decodeURIComponent(par.slice(i + 1).replace(/\+/g, " ")); });
    if (p.access_token && p.refresh_token) { gravarSessao({ access_token: p.access_token, refresh_token: p.refresh_token, expires_in: +p.expires_in || 3600, expires_at: +p.expires_at || 0 }); tipoLink = p.type || "login"; }
    else erroLink = p.error_description || p.error || "link inválido";
    try { history.replaceState(null, "", location.pathname + location.search + "#hoje"); } catch (e) { location.hash = "hoje"; }
  })();

  /* ---------- API ---------- */
  function traduz(d, st) {
    var m = d && (d.error_description || d.msg || d.message || d.error) || "";
    var c = d && (d.error_code || d.code) || "";
    if (/invalid login credentials|invalid_credentials/i.test(m + c)) return "E-mail ou senha errados.";
    if (/email not confirmed|email_not_confirmed/i.test(m + c)) return "Confirme o e-mail pelo link que enviamos antes de entrar.";
    if (/already registered|user_already_exists|email_exists/i.test(m + c)) return "Esse e-mail já tem conta. Toque em Entrar.";
    if (/weak_password|at least 6|password should/i.test(m + c)) return "A senha precisa de pelo menos 6 caracteres.";
    if (/rate limit|over_email_send_rate_limit|over_request_rate_limit/i.test(m + c) || st === 429) return "Muitas tentativas em pouco tempo. Espere alguns minutos.";
    if (/email_address_invalid|invalid.*email|unable to validate email/i.test(m + c)) return "Esse e-mail não parece válido.";
    if (/relation .* does not exist|PGRST205|42P01/i.test(m + c)) return "A tabela do progresso ainda não foi criada no Supabase.";
    return "Não deu certo" + (m ? " (" + m + ")" : st ? " (erro " + st + ")" : "") + ".";
  }
  function pedir(metodo, caminho, corpo, token, extra) {
    var h = { apikey: PUB, "Content-Type": "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return fetch(BASE + caminho, { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
          if (!r.ok) { var er = new Error(traduz(d, r.status)); er.status = r.status; throw er; }
          return d;
        });
      }, function () { var er = new Error("Sem internet agora. O progresso fica salvo no aparelho."); er.rede = true; throw er; });
  }
  function token(forcar) {
    var s = lerSessao();
    if (!s) return Promise.resolve(null);
    if (!forcar && s.access_token && Date.now() / 1000 < s.expires_at - 60) return Promise.resolve(s.access_token);
    return pedir("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: s.refresh_token })
      .then(function (d) { return gravarSessao(d).access_token; }, function (e) {
        if (e.status >= 400 && e.status < 500) { apagarSessao(); pinta(); }
        throw e;
      });
  }
  function comToken(fazer) { // tenta de novo uma vez se o token caducou
    return token(false).then(function (t) {
      if (!t) return null;
      return fazer(t).catch(function (e) { if (e.status !== 401) throw e; return token(true).then(function (t2) { return t2 ? fazer(t2) : null; }); });
    });
  }

  /* ---------- mesclar o progresso do aparelho com o da nuvem ---------- */
  function canon(x) {
    if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
    if (x && typeof x === "object") return "{" + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(x[k]); }).join(",") + "}";
    return JSON.stringify(x === undefined ? null : x);
  }
  function unirLista(a, b) { // soma sem repetir: cada item conta o máximo de vezes que aparece num dos lados
    a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : [];
    var conta = {}, viu = {}, out = a.slice();
    a.forEach(function (x) { var k = canon(x); conta[k] = (conta[k] || 0) + 1; });
    b.forEach(function (x) { var k = canon(x); viu[k] = (viu[k] || 0) + 1; if (viu[k] > (conta[k] || 0)) out.push(x); });
    return out.map(function (x, i) { return [x, i]; }).sort(function (p, q) {
      var dp = String(p[0] && p[0].d || ""), dq = String(q[0] && q[0].d || "");
      if (dp !== dq) return dp < dq ? -1 : 1;
      var tp = p[0] && p[0].t || 0, tq = q[0] && q[0].t || 0;
      return tp !== tq ? tp - tq : p[1] - q[1];
    }).map(function (p) { return p[0]; });
  }
  var vazioV = function (v) { return v === null || v === undefined || v === ""; };
  function mesclar(L, R, manterPlano) {
    var o = {}, k;
    for (k in R) o[k] = R[k];
    for (k in L) o[k] = L[k];
    var novoR = !(+L.em) || (+R.em || 0) > (+L.em); // aparelho que nunca gravou nada cede para a nuvem
    o.log = unirLista(L.log, R.log);
    o.sim = unirLista(L.sim, R.sim);
    o.r = {}; var rl = L.r || {}, rr = R.r || {};
    for (k in rr) o.r[k] = rr[k];
    for (k in rl) { var a = rl[k], b = rr[k]; o.r[k] = !b || (a.n || 0) > (b.n || 0) || ((a.n || 0) === (b.n || 0) && String(a.prox || "") >= String(b.prox || "")) ? a : b; }
    o.dias = {}; for (k in (R.dias || {})) o.dias[k] = R.dias[k]; for (k in (L.dias || {})) o.dias[k] = L.dias[k];
    o.dias2 = {}; for (k in (R.dias2 || {})) o.dias2[k] = R.dias2[k]; for (k in (L.dias2 || {})) o.dias2[k] = L.dias2[k];
    o.contest = {}; for (k in (R.contest || {})) o.contest[k] = R.contest[k]; for (k in (L.contest || {})) o.contest[k] = L.contest[k];
    // lei seca: cada dia fica com a marca mais recente (lido ou desmarcado) dos dois lados
    o.lei = {}; var ll = L.lei || {}, lr = R.lei || {};
    for (k in lr) o.lei[k] = lr[k];
    for (k in ll) if (!lr[k] || (+(ll[k] && ll[k][1]) || 0) >= (+(lr[k] && lr[k][1]) || 0)) o.lei[k] = ll[k];
    // aulas lidas (aba Material e plano): fica a marca mais recente dos dois lados
    o.lido = {}; var dl = L.lido || {}, dr = R.lido || {};
    for (k in dr) o.lido[k] = dr[k];
    for (k in dl) if (!dr[k] || (+(dl[k] && dl[k][1]) || 0) >= (+(dr[k] && dr[k][1]) || 0)) o.lido[k] = dl[k];
    // questão retirada (contestada) sai do relatório e da revisão nos dois lados
    o.log = o.log.filter(function (l) { return !(l && o.contest[l.q]); });
    for (k in o.contest) delete o.r[k];
    o.anot = {}; var al = L.anot || {}, ar = R.anot || {};
    for (k in ar) o.anot[k] = ar[k];
    for (k in al) if (!vazioV(al[k]) && (vazioV(ar[k]) || !novoR)) o.anot[k] = al[k];
    o.anot2 = {}; var al2 = L.anot2 || {}, ar2 = R.anot2 || {};
    for (k in ar2) o.anot2[k] = ar2[k];
    for (k in al2) if (!vazioV(al2[k]) && (vazioV(ar2[k]) || !novoR)) o.anot2[k] = al2[k];
    ["tema", "anim", "perfil", "plan", "plan2", "visto"].forEach(function (c) {
      if ((c === "plan" || c === "plan2") && manterPlano) o[c] = L[c];
      else if (vazioV(L[c])) o[c] = vazioV(R[c]) ? L[c] : R[c];
      else if (vazioV(R[c])) o[c] = L[c];
      else o[c] = novoR ? R[c] : L[c];
    });
    o.em = Math.max(+L.em || 0, +R.em || 0);
    return o;
  }

  /* ---------- sincronizar ---------- */
  var fila = null, ocupado = false, deNovo = false, soLocal = false, estado = "", ultima = null, erro = "";
  function gravarLocal() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {} }
  function redesenhar() {
    try {
      var r = location.hash.slice(1) || "hoje";
      var foco = document.activeElement && /^(TEXTAREA|INPUT|SELECT)$/.test(document.activeElement.tagName);
      if (sessao || foco || el("dialog[open]") || ["hoje", "plano", "desempenho"].indexOf(r) < 0) return;
      tema(); movimento(); ROTAS[r]();
    } catch (e) {}
  }
  function sincronizar() {
    clearTimeout(fila); fila = null;
    if (!ativo || !lerSessao()) return Promise.resolve(false);
    if (ocupado) { deNovo = true; return Promise.resolve(false); }
    ocupado = true; estado = "indo"; pinta();
    var nm = nome(), forcado = soLocal; soLocal = false;
    return comToken(function (t) {
      return pedir("GET", "/rest/v1/progresso?select=dados&caderno=eq." + encodeURIComponent(nm), null, t).then(function (linhas) {
        var remoto = linhas && linhas[0] && linhas[0].dados || null;
        var antes = canon(S);
        if (remoto && !forcado) {
          var m = mesclar(S, remoto, !!sessao);
          Object.keys(m).forEach(function (k) { S[k] = m[k]; });
        }
        var agora = canon(S);
        if (agora !== antes) { gravarLocal(); redesenhar(); }
        if (remoto && canon(remoto) === agora) return true;
        var s = lerSessao();
        return pedir("POST", "/rest/v1/progresso?on_conflict=user_id,caderno",
          { user_id: s.id, caderno: nm, dados: S, atualizado_em: new Date().toISOString() }, t,
          { Prefer: "resolution=merge-duplicates,return=minimal" }).then(function () { return true; });
      });
    }).then(function (ok) {
      ocupado = false; estado = ok ? "ok" : ""; erro = ""; if (ok) ultima = new Date();
      pinta(); if (deNovo) { deNovo = false; sincronizar(); }
      return !!ok;
    }, function (e) {
      ocupado = false; estado = e.rede ? "offline" : "erro"; erro = e.message; if (forcado) soLocal = true;
      pinta(); if (deNovo) { deNovo = false; agenda(8000); }
      return false;
    });
  }
  function agenda(ms) { clearTimeout(fila); fila = setTimeout(sincronizar, ms); }
  function mudou() { if (ativo && lerSessao()) agenda(2500); }
  function substituir() { soLocal = true; mudou(); }

  /* ---------- botão e painel ---------- */
  function pinta() {
    var b = el("#nuvem"); if (!b || !ativo) return;
    b.hidden = false;
    b.textContent = !lerSessao() ? "☁ Entrar" : estado === "indo" ? "☁ Salvando…" : estado === "offline" ? "☁ Sem internet" : estado === "erro" ? "☁ Erro" : "☁ Online";
    b.title = lerSessao() ? "Progresso online" : "Entrar para salvar o progresso online";
  }
  function painel(html, montar) {
    var d = document.createElement("dialog"); d.className = "nuvem";
    d.innerHTML = html; document.body.appendChild(d);
    d.onclose = function () { d.remove(); };
    Array.prototype.forEach.call(d.querySelectorAll("[data-fecha]"), function (x) { x.onclick = function (e) { e.preventDefault(); d.close(); }; });
    montar(d); d.showModal(); return d;
  }
  function msg(d, t, ruim) { var p = d.querySelector(".nmsg"); p.textContent = t; p.classList.toggle("ruim", !!ruim); }
  function ocupar(d, sim) { Array.prototype.forEach.call(d.querySelectorAll("button,input"), function (x) { x.disabled = sim; }); }
  function entrou(d, dados, email) {
    gravarSessao(dados, email); pinta();
    msg(d, "Entrou. Juntando o progresso deste aparelho com o da nuvem…");
    sincronizar().then(function (ok) { if (ok) { d.close(); redesenhar(); } else msg(d, erro || "Entrou, mas não consegui sincronizar agora.", true); });
  }
  function abrirLogin() {
    painel('<form method="dialog"><h3>Salvar progresso online</h3><p class="aviso">Entre com e-mail e senha para levar seu progresso para qualquer aparelho. O que já está neste aparelho é mantido e somado ao da nuvem.</p>' +
      '<label>E-mail<input type="email" name="email" autocomplete="username" autocapitalize="none" required></label>' +
      '<label>Senha<input type="password" name="senha" autocomplete="current-password" minlength="6" required></label>' +
      '<div class="acoes"><button class="botao forte" data-a="entrar">Entrar</button><button class="botao sec" data-a="criar" type="button">Criar conta</button></div>' +
      '<p class="nlinks"><button type="button" class="nlink" data-a="esqueci">Esqueci a senha</button><button type="button" class="nlink" data-fecha>Fechar</button></p><p class="nmsg meta" aria-live="polite"></p></form>',
      function (d) {
        var f = d.querySelector("form"), em = f.elements.email, se = f.elements.senha;
        var faz = function (a) {
          var email = em.value.trim();
          if (!email || email.indexOf("@") < 1) return msg(d, "Escreva seu e-mail.", true);
          if (a !== "esqueci" && se.value.length < 6) return msg(d, "A senha precisa de pelo menos 6 caracteres.", true);
          ocupar(d, true); msg(d, "Um momento…");
          var p = a === "entrar" ? pedir("POST", "/auth/v1/token?grant_type=password", { email: email, password: se.value })
            : a === "criar" ? pedir("POST", "/auth/v1/signup?redirect_to=" + encodeURIComponent(voltaPara()), { email: email, password: se.value })
            : pedir("POST", "/auth/v1/recover?redirect_to=" + encodeURIComponent(voltaPara()), { email: email });
          p.then(function (dados) {
            ocupar(d, false);
            if (a === "esqueci") return msg(d, "Se esse e-mail tiver conta, chega um link para criar uma senha nova. Abra o link neste aparelho.");
            if (dados && dados.access_token) return entrou(d, dados, email);
            msg(d, "Conta criada. Enviamos um link para " + email + ": abra o link neste aparelho para confirmar e entrar.");
          }, function (e) { ocupar(d, false); msg(d, e.message, true); });
        };
        f.onsubmit = function (e) { e.preventDefault(); faz("entrar"); };
        d.querySelector('[data-a="criar"]').onclick = function () { faz("criar"); };
        d.querySelector('[data-a="esqueci"]').onclick = function () { faz("esqueci"); };
      });
  }
  function abrirConta() {
    var s = lerSessao();
    painel('<h3>Progresso online</h3><p>Conectado como <b>' + escH(s.email || "sua conta") + '</b>.</p><p class="meta nultima"></p>' +
      '<div class="acoes"><button class="botao forte" data-a="sinc">Sincronizar agora</button><button class="botao sec" data-a="sair">Sair</button></div>' +
      '<p class="nlinks"><button type="button" class="nlink" data-fecha>Fechar</button></p><p class="nmsg meta" aria-live="polite"></p>',
      function (d) {
        var ult = function () { d.querySelector(".nultima").textContent = ultima ? "Última sincronização: " + ultima.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "Ainda não sincronizou nesta visita."; };
        ult(); if (erro) msg(d, erro, true);
        d.querySelector('[data-a="sinc"]').onclick = function () {
          ocupar(d, true); msg(d, "Sincronizando…");
          sincronizar().then(function (ok) { ocupar(d, false); ult(); msg(d, ok ? "Tudo certo: progresso salvo online." : erro || "Não consegui agora.", !ok); });
        };
        d.querySelector('[data-a="sair"]').onclick = function () {
          var t = s.access_token; apagarSessao(); estado = ""; erro = ""; pinta(); d.close();
          pedir("POST", "/auth/v1/logout", {}, t).catch(function () {});
        };
      });
  }
  function abrirNovaSenha() {
    painel('<form method="dialog"><h3>Crie uma senha nova</h3><label>Senha nova<input type="password" name="senha" autocomplete="new-password" minlength="6" required></label>' +
      '<div class="acoes"><button class="botao forte">Salvar senha</button></div><p class="nlinks"><button type="button" class="nlink" data-fecha>Fechar</button></p><p class="nmsg meta" aria-live="polite"></p></form>',
      function (d) {
        var f = d.querySelector("form");
        f.onsubmit = function (e) {
          e.preventDefault();
          if (f.elements.senha.value.length < 6) return msg(d, "A senha precisa de pelo menos 6 caracteres.", true);
          ocupar(d, true);
          comToken(function (t) { return pedir("PUT", "/auth/v1/user", { password: f.elements.senha.value }, t); })
            .then(function () { ocupar(d, false); msg(d, "Senha trocada. Você já está conectado."); sincronizar(); setTimeout(function () { if (d.open) d.close(); }, 1500); },
              function (e) { ocupar(d, false); msg(d, e.message, true); });
        };
      });
  }
  function avisa(t) { painel('<p>' + escH(t) + '</p><div class="acoes"><button class="botao forte" data-fecha>Entendi</button></div>', function () {}); }

  function iniciar() {
    if (!ativo) return;
    var b = el("#nuvem"); if (!b) return;
    b.onclick = function () { lerSessao() ? abrirConta() : abrirLogin(); };
    pinta();
    if (erroLink) avisa("O link do e-mail não funcionou (" + erroLink + "). Peça outro em ☁ Entrar.");
    var s = lerSessao();
    if (s && !s.email) comToken(function (t) { return pedir("GET", "/auth/v1/user", null, t); }).then(function (u) { if (u) { var x = lerSessao(); x.id = u.id; x.email = u.email; localStorage.setItem(SESSAO, JSON.stringify(x)); } }).catch(function () {}).then(depois);
    else depois();
    function depois() {
      if (tipoLink === "recovery") abrirNovaSenha();
      else if (tipoLink) avisa("E-mail confirmado. Seu progresso agora fica salvo online.");
      sincronizar();
    }
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") sincronizar();
      else if (fila) sincronizar();
    });
    addEventListener("online", function () { sincronizar(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else setTimeout(iniciar, 0);

  return { ativo: ativo, mudou: mudou, substituir: substituir, sincronizar: sincronizar, _mesclar: mesclar, _canon: canon };
})();
