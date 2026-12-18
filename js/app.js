// Prova objetiva e discursiva: 25/4/2027 (Edital nº 1 – PCTO). Corte: 40 de 80 pontos = 50%.
// O plano mudou com o edital: dias2, plan2 e anot2 guardam o progresso do plano novo (dias, plan e anot ficam com o plano antigo).
const CHAVE="pcto-v1", PROVA=new Date(2027,3,25), INTERVALOS=[3,7,14,21], DESCANSO=3, CORTE=50;
const vazio=()=>({r:{},log:[],dias:{},dias2:{},contest:{},sim:[],tema:"dia",anim:null,perfil:null,plan:null,plan2:null,anot:{},anot2:{},visto:null,lei:{},lido:{}});
let S=vazio(), semGravar=false;
try{S=Object.assign(vazio(),JSON.parse(localStorage.getItem(CHAVE)||"{}"))}catch(e){semGravar=true}
const salvar=()=>{S.em=Date.now();try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch(e){semGravar=true}if(window.Nuvem)Nuvem.mudou()};
const $=s=>document.querySelector(s), tela=$("#tela");
const iso=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const mais=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const mistura=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const disc=id=>DISCIPLINAS.find(d=>d.id===id);
const nomeTopico=t=>{const[d,n]=t.split(":");return disc(d).topicos[n-1]};
const grupo=q=>disc(q.t.split(":")[0]).grupo;
const ativas=()=>QUESTOES.filter(q=>!S.contest[q.id]);
// Itens dos simulados fixos ficam fora do treino livre; só voltam na revisão se você errar.
const SIMITENS=SIMULADOS.flatMap(s=>s.itens), QMAP=new Map([...QUESTOES,...SIMITENS].map(q=>[q.id,q]));
const banco=()=>[...ativas(),...SIMITENS.filter(q=>!S.contest[q.id])];
const diaAtual=()=>{let i=0;while(i<PLANO.length-1&&S.dias2[i])i++;return i};
const faltam=()=>PROVA?Math.max(0,Math.ceil((PROVA-new Date(new Date().setHours(0,0,0,0)))/864e5)):null;
const txtProva=()=>faltam()===null?"prova ainda sem data":faltam()+" dias até a prova";
// Questões novas têm prioridade; antiga só volta depois de alguns dias sem aparecer.
const ultima=id=>{for(let i=S.log.length-1;i>=0;i--)if(S.log[i].q===id)return S.log[i].d;return null};
const nova=q=>!ultima(q.id);
const descansada=q=>{const u=ultima(q.id);return !!u&&Math.round((new Date(iso())-new Date(u))/864e5)>=DESCANSO};
const vencidas=()=>banco().filter(q=>S.r[q.id]&&S.r[q.id].prox<=iso()&&descansada(q));
const escolher=(lista,n)=>[...mistura(lista.filter(nova)),...mistura(lista.filter(descansada))].slice(0,n);

function sequencia(){
  const feitos=new Set(S.log.map(l=>l.d)); let n=0, folgas=[], d=new Date();
  if(!feitos.has(iso(d))) d.setDate(d.getDate()-1);
  for(let k=0;k<400;k++){
    if(feitos.has(iso(d))) n++;
    else{ folgas=folgas.filter(f=>f-k>-7); if(folgas.length) break; folgas.push(k); }
    d.setDate(d.getDate()-1);
  }
  return n;
}

const LOCAL=location.protocol==="file:"||/\.github\.io$/.test(location.hostname);
function dialogo(msg,sim){
  const d=document.createElement("dialog");
  d.innerHTML=`<p>${esc(msg)}</p><div class="acoes"><button class="botao forte" data-s>${sim?"Sim":"Entendi"}</button>${sim?'<button class="botao sec" data-n>Voltar</button>':""}</div>`;
  document.body.append(d); d.onclose=()=>d.remove();
  d.querySelector("[data-s]").onclick=()=>{d.close();sim&&sim()};
  const n=d.querySelector("[data-n]"); if(n)n.onclick=()=>d.close();
  d.showModal();
}
function mostra(html){tela.innerHTML=html;FX.escrever(tela.firstElementChild?.matches(".pagina")?tela.firstElementChild:tela)}

/* ---------- telas ---------- */
let sessao=null, seq=0, erros=0, relogio=null;
const DIAS_SEM=["dom","seg","ter","qua","qui","sex","sáb"];
const tituloDia=i=>{const p=PLANO[i];return !p?"revisão final":p[0]==="SIMULADO"?"Simulado":p[0]==="REVISAO"?"Revisão":nomeTopico(p[0])};
const planoHoje=()=>S.plan2&&S.plan2.dia===diaAtual()&&!S.plan2.fim?S.plan2:null;

// Tópico com muitas questões novas é dividido entre os dias do plano em que aparece.
const NOVAS_POR_TOPICO=15;
// A prova é de múltipla escolha: no plano, as questões A a E vêm antes dos itens de certo ou errado.
const meAntes=l=>[...mistura(l.filter(q=>!q.ce)),...mistura(l.filter(q=>q.ce))];
function montarPlano(min){
  const i=diaAtual(), tops=PLANO[i].filter(t=>t.includes(":")), k=min/120, m=v=>Math.max(3,Math.round(v*k));
  const passos=[];
  const rev=mistura(vencidas().filter(q=>!tops.includes(q.t))).slice(0,3);
  if(rev.length)passos.push({tipo:"rev",ids:rev.map(q=>q.id),min:m(15)});
  if(PLANO[i][0]==="SIMULADO")passos.push({tipo:"simulado",min:min});
  else{
    tops.forEach(t=>passos.push({tipo:"teoria",t,min:m(50/tops.length)}));
    const doDia=ativas().filter(q=>tops.includes(q.t)), novas=mistura(tops.flatMap(t=>meAntes(doDia.filter(q=>q.t===t&&nova(q))).slice(0,NOVAS_POR_TOPICO))), antigas=mistura(doDia.filter(descansada));
    let ids=[...novas,...antigas.slice(0,novas.length?Math.max(1,Math.round(novas.length*.2)):5)].map(q=>q.id);
    if(PLANO[i][0]==="REVISAO")ids=[...new Set([...ids,...escolher(ativas().filter(q=>S.r[q.id]),15).map(q=>q.id)])].slice(0,15);
    if(ids.length)passos.push({tipo:"quest",ids,min:m(45)});
  }
  passos.push({tipo:"notas",min:m(10)});
  S.plan2={dia:i,d:iso(),min,passos,i:0,fim:false};salvar();
}
const nomePasso=p=>p.tipo==="rev"?`Revisar ${p.ids.length} de antes`:p.tipo==="teoria"?"Aula: "+nomeTopico(p.t):p.tipo==="quest"?`Praticar ${p.ids.length} questões`:p.tipo==="simulado"?"Fazer o simulado":"Anotar o que ficou";

function seguir(){
  const P=planoHoje(); if(!P)return irPara("hoje");
  const p=P.passos[P.i];
  if(!p)return fecharDia();
  if(p.tipo==="teoria"||p.tipo==="notas")return irPara(p.tipo==="teoria"?"aula":"anotar");
  if(p.tipo==="simulado")return irPara("simulado");
  // Retoma de onde parou: pula o que já foi respondido neste bloco.
  const feitas=new Set(S.log.filter(l=>l.d>=P.d&&l.modo==="plano").map(l=>l.q));
  const fila=p.ids.map(id=>S.contest[id]?null:QMAP.get(id)).filter(q=>q&&!feitas.has(q.id));
  if(!fila.length)return avancar();
  FX.abrirCaderno(p.tipo==="rev"?"Revisão":"Hora de praticar",()=>{iniciar(fila,"plano");ligaRelogio(p.min);Guia.diz(Guia.fala(p.tipo==="rev"?"rev":"questoes",{n:fila.length}),[],innerWidth<900)});
}
function avancar(){const P=planoHoje();if(!P)return irPara("hoje");P.i++;salvar();clearInterval(relogio);irPara("hoje")}
function irPara(r){if(location.hash==="#"+r)rota();else location.hash="#"+r}
function ligaRelogio(min){
  clearInterval(relogio);const fim=Date.now()+min*6e4;let avisou=false;
  const tic=()=>{const el=$("#relogio"),s=Math.max(0,Math.round((fim-Date.now())/1000));if(el)el.textContent=`⏱ ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
    if(!s&&!avisou){avisou=true;clearInterval(relogio);Guia.diz(Guia.fala("tempoacabou"))}};
  relogio=setInterval(tic,1000);setTimeout(tic,50);
}
function fecharDia(){
  const P=planoHoje(), i=diaAtual(); S.dias2[i]=iso(); P.fim=true; salvar();
  const hojeLog=S.log.filter(l=>l.d===iso()), ok=hojeLog.filter(l=>l.ok).length;
  FX.virar();
  mostra(`<p class="rot">fim da lição ${i+1}</p><h1>Fechou! ✓</h1><p>${hojeLog.length?`Hoje você respondeu ${hojeLog.length} e acertou ${ok}.`:"Hoje foi dia de leitura."} Amanhã é: <strong>${esc(tituloDia(diaAtual()))}</strong>.</p>${faltam()===null?"":Guia.rabisco("semana",{n:faltam()})}<div class="acoes"><a class="botao forte" href="#desempenho">Ver minhas notas</a></div>`);
  FX.tinta(innerWidth/2,innerHeight/3,["#1f7a45","#2340b8","#e8b21e","#b93a27"],70);
  Guia.diz(Guia.fala("fechou",{t:tituloDia(diaAtual())}));
}

function perfil(){
  const sel={folgas:new Set(S.perfil?.folgas||[]),dificeis:new Set(S.perfil?.dificeis||[])};
  const chips=(k,l)=>`<div class="chips">${l.map(([v,r])=>`<button class="chip${sel[k].has(v)?" on":""}" data-k="${k}" data-v="${v}" aria-pressed="${sel[k].has(v)}">${r}</button>`).join("")}</div>`;
  mostra(`<h1>Antes de começar</h1><h2>Em quais dias você não estuda?</h2>${chips("folgas",DIAS_SEM.map((r,i)=>[String(i),r]))}
  <h2>Quais matérias pesam mais pra você?</h2>${chips("dificeis",DISCIPLINAS.map(d=>[d.id,d.nome]))}
  <div class="acoes"><button class="botao forte" id="ok">Pronto, bora</button></div>`);
  tela.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v;sel[k].has(v)?sel[k].delete(v):sel[k].add(v);b.classList.toggle("on");b.setAttribute("aria-pressed",sel[k].has(v))});
  $("#ok").onclick=()=>{S.perfil={folgas:[...sel.folgas],dificeis:[...sel.dificeis]};salvar();irPara("hoje")};
  Guia.diz(Guia.fala("primeiro"),[],innerWidth<900);
}
function fracosLista(){const por={};for(const l of S.log){const q=QMAP.get(l.q);if(q)(por[q.t]=por[q.t]||[]).push(l.ok)}
  return Object.entries(por).map(([t,h])=>[t,h.slice(-10).filter(Boolean).length/h.slice(-10).length,h.length]).filter(x=>x[2]>=2&&x[1]<.6).sort((a,b)=>a[1]-b[1])}

function hoje(){
  clearInterval(relogio);
  if(!S.perfil)return perfil();
  const i=diaAtual(), P=planoHoje(), tops=PLANO[i].filter(t=>t.includes(":"));
  const concluiuHoje=Object.values(S.dias2).includes(iso());
  const folga=S.perfil.folgas.includes(String(new Date().getDay()));
  const h=new Date().getHours(), oi=Guia.fala(h<12?"manha":h<18?"tarde":"noite");
  const ult=S.log.length?S.log[S.log.length-1].d:null, fora=ult?Math.round((new Date(iso())-new Date(ult))/864e5):0;
  const fraco=fracosLista()[0], dif=tops.find(t=>S.perfil.dificeis.includes(t.split(":")[0]));
  const extra=fora>=2?Guia.fala("voltou",{n:fora}):folga?Guia.fala("folga"):dif?Guia.fala("dificil",{t:disc(dif.split(":")[0]).nome}):fraco?Guia.fala("fraco",{t:nomeTopico(fraco[0])}):faltam()===null?Guia.fala("semdata"):Guia.fala("semana",{n:faltam()});
  let corpo, botoes=[], msg;
  if(!P){
    corpo=`<h2>${concluiuHoje?"Quer adiantar a próxima?":"Quanto tempo você tem?"}</h2><div class="acoes">${[[30,"30 min"],[60,"1 hora"],[120,"2 horas"]].map(([m,r])=>`<button class="botao forte" data-min="${m}">${r}</button>`).join("")}</div>`;
    msg=`${oi} ${extra} ${concluiuHoje?"A lição de hoje já foi.":Guia.fala("tempo")}`;
    if(!concluiuHoje)botoes=[[30,"30 min"],[60,"1 h"],[120,"2 h"]].map(([m,r])=>[r,()=>{montarPlano(m);hoje()}]);
  }else{
    const p=P.passos[P.i];
    corpo=`<h2>Seu roteiro (${P.min} min)</h2><ul class="lista passos">${P.passos.map((x,k)=>`<li class="${k<P.i?"feito":k===P.i?"agora":""}"><i class="caixa${k<P.i?" ok":""}"></i><span>${esc(nomePasso(x))}</span><span class="meta">${x.min} min</span></li>`).join("")}</ul>
    <div class="acoes"><button class="botao forte" id="seguir">${p?(P.i?"Continuar":"Bora começar")+" ✎":"Fechar o dia ✓"}</button><button class="botao sec" id="refaz">Mudar o tempo</button></div>`;
    msg=P.i===0?`${oi} ${extra} ${Guia.fala("roteiro")}`:p?Guia.fala("retomar",{t:nomePasso(p)}):"Só falta fechar o dia!";
    botoes=[[p?"Bora":"Fechar",seguir]];
  }
  mostra(`<p class="rot">${txtProva()} · sequência de ${sequencia()} · plano do edital</p>
  <div class="data"><div class="dia">${i+1}º</div><div><p class="rot">dia do plano</p><h2 style="margin:0">Lição de hoje</h2></div></div>
  <h1>${esc(tituloDia(i))}</h1>${Guia.rabisco("cutuca")}${corpo}
  <p class="meta" style="margin-top:32px"><button class="chip" id="prefs">Mudar folgas e matérias difíceis</button></p>${semGravar?'<p class="aviso">Este navegador não está salvando o progresso.</p>':""}<p class="aviso">Caderno ajustado ao Edital nº 1 – PCTO, de 17/12/2026: Oficial Investigador, banca Cebraspe, 80 questões de A a E e redação em 25/4/2027.</p>`);
  tela.querySelectorAll("[data-min]").forEach(b=>b.onclick=()=>{montarPlano(+b.dataset.min);FX.virar();hoje()});
  if($("#seguir"))$("#seguir").onclick=seguir;
  if($("#refaz"))$("#refaz").onclick=()=>{S.plan2=null;salvar();FX.virar();hoje()};
  $("#prefs").onclick=()=>{FX.virar();perfil()};
  Guia.diz(msg,botoes,innerWidth<900&&!!P);
}
function htmlAula(t){const a=AULAS[t];if(!a)return `<p>${esc(Guia.fala("semaula"))}</p>`;
  const lista=v=>(v||[]).map(x=>`<li>${esc(x)}</li>`).join("");
  const link=u=>/^https:\/\/[^\s"<>]+$/.test(u||"")?` · <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">ver prova</a>`:"";
  let h=a.p.map(([ti,x])=>`<h2>${esc(ti)}</h2><p>${esc(x)}</p>`).join("");
  if(a.ex)h+=`<section class="nota verde"><h3>Exemplo</h3><p>${esc(a.ex)}</p></section>`;
  if(a.r&&a.r.length)h+=`<section class="nota"><h3>Guarda isso</h3><ul style="padding-left:20px">${lista(a.r)}</ul></section>`;
  if(a.peg&&a.peg.length)h+=`<section class="nota rosa peg"><h3>Pegadinhas da banca</h3><ol>${a.peg.map(g=>`<li><p>${esc(g.t)}</p><p class="fonte">Fonte: ${esc(g.f)}${link(g.u)}</p></li>`).join("")}</ol></section>`;
  if(a.res&&a.res.length)h+=`<section class="resumo"><h3>Resumo</h3><ul>${lista(a.res)}</ul>${a.chave?`<div class="chave"><span class="rotulo">Ponto-chave</span><p>${esc(a.chave)}</p></div>`:""}</section>`;
  return h}
function aula(){
  const P=planoHoje(), p=P&&P.passos[P.i]; if(!p||p.tipo!=="teoria")return hoje();
  mostra(`<p class="rot">aula · <span id="relogio" class="relogio"></span></p><h1>${esc(nomeTopico(p.t))}</h1>${lida(p.t)?'<p class="meta">✓ você já leu esta aula no Material de estudo</p>':""}${Guia.rabisco("aulap")}${htmlAula(p.t)}<div class="acoes"><button class="botao forte" id="li">Li e entendi →</button></div>`);
  $("#li").onclick=()=>{marcaLido(p.t,1);avancar()}; ligaRelogio(p.min); FX.aoRolar([...tela.querySelectorAll(".nota")]);
  Guia.diz(Guia.fala(AULAS[p.t]?"teoria":"semaula",{t:nomeTopico(p.t)}),[],innerWidth<900);
}
function anotar(){
  const P=planoHoje(), p=P&&P.passos[P.i]; if(!p||p.tipo!=="notas")return hoje();
  mostra(`<p class="rot">anotações · <span id="relogio" class="relogio"></span></p><h1>O que ficou hoje?</h1>${Guia.rabisco("notas")}<textarea id="nt" style="height:192px;font:500 24px/32px Mao,cursive" aria-label="Suas anotações">${esc(S.anot2[P.dia]||"")}</textarea><div class="acoes"><button class="botao forte" id="fim">Guardar e seguir →</button></div>`);
  $("#nt").oninput=e=>{S.anot2[P.dia]=e.target.value;salvar()};
  $("#fim").onclick=()=>{P.i++;salvar();clearInterval(relogio);P.passos[P.i]?irPara("hoje"):fecharDia()};
  ligaRelogio(p.min); Guia.diz(Guia.fala("notas"),[],innerWidth<900);
}
function verAula(t){const d=document.createElement("dialog");d.className="aula";d.innerHTML=`<h1>${esc(nomeTopico(t))}</h1>${htmlAula(t)}<div class="acoes"><button class="botao forte">Voltar pra questão</button></div>`;document.body.append(d);d.querySelector(".acoes button").onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();d.scrollTop=0}

function iniciar(fila,modo,sim){seq=0;erros=0;sessao={fila,modo,sim:sim||null,resps:[],cee:{},i:0,ok:0,feitas:0,porGrupo:{},inicio:Date.now()};questao()}
function questao(virando){
  const q=sessao.fila[sessao.i]; if(!q) return fim();
  if(virando)FX.virar();
  const todas=q.o.map(([txt,why],k)=>({txt,why,certa:k===0})), ops=q.ce?todas.sort((x,y)=>(x.txt==="Certo"?0:1)-(y.txt==="Certo"?0:1)):mistura(todas), LET=q.ce?"CE":"ABCDE"; sessao.atual={q,ops,sel:null,resp:false};
  mostra(`<p class="rot"><span id="relogio" class="relogio"></span> ${sessao.modo==="simulado"?(sessao.sim?esc(sessao.sim.nome):"Simulado"):sessao.modo==="livre"?"Modo Livre":"Plano"} · questão ${sessao.i+1} de ${sessao.fila.length} · ${esc(nomeTopico(q.t))}</p>
  ${sessao.modo!=="simulado"&&Math.random()<.6?Guia.rabisco("dicaq"):""}
  ${q.tx?apoio(q.tx):""}${q.ce?'<p class="rot">julgue o item: certo ou errado</p>':""}<p class="enunciado">${esc(q.e)}</p>
  <div class="respostas">${ops.map((o,k)=>`<button class="alt" data-k="${k}" aria-pressed="false"><span class="bolha">${LET[k]}<svg viewBox="0 0 48 48"><path d="M30 6C18 2 5 11 5 24s10 20 21 19 18-10 17-21S33 6 20 9"/></svg></span><span><span class="txt">${esc(o.txt)}</span></span></button>`).join("")}</div>
  <div class="acoes" id="acoes">${sessao.modo==="simulado"?'<button class="botao forte" data-c="1">Confirmar (1)</button>'+(q.ce&&sessao.sim?'<button class="botao sec" data-b="1">Deixar em branco (3)</button>':''):'<button class="botao forte" data-c="1">Tenho certeza (1)</button><button class="botao" data-c="0">Chutei (2)</button>'}</div>
  <div id="corr"></div>`);
  tela.querySelectorAll(".alt").forEach(b=>b.onclick=()=>marcar(+b.dataset.k));
  tela.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>responder(b.dataset.c==="1"));
  tela.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>responder(false,true));
  scrollTo(0,0);
}
function marcar(k){const a=sessao.atual;if(a.resp)return;a.sel=k;tela.querySelectorAll(".alt").forEach((b,i)=>{b.setAttribute("aria-pressed",i===k);
  if(i===k)FX.anima(b.querySelector(".bolha"),[{transform:"scale(1)"},{transform:"scale(1.35) rotate(-12deg)"},{transform:"scale(1)"}],{duration:380,fill:"none"})})}
function responder(certeza,branco){
  const a=sessao.atual; if(a.resp)return;
  if(branco)a.sel=null; else if(a.sel===null){FX.anima($("#acoes"),[0,-10,9,-6,0].map(x=>({transform:`translateX(${x}px)`})),{fill:"none"});return}
  a.resp=true;
  const q=a.q, ok=!branco&&a.ops[a.sel].certa, ant=S.r[q.id]||{n:0,nivel:0};
  sessao.feitas++; if(ok)sessao.ok++;
  const g=grupo(q); sessao.porGrupo[g]=sessao.porGrupo[g]||[0,0]; sessao.porGrupo[g][0]+=ok?1:0; sessao.porGrupo[g][1]++;
  if(sessao.sim){sessao.resps.push(branco?-1:q.o.findIndex(o=>o[0]===a.ops[a.sel].txt));const pg=sessao.cee[g]=sessao.cee[g]||[0,0,0];pg[branco?2:ok?0:1]++}
  S.log.push({d:iso(),t:Date.now(),q:q.id,ok,certeza,modo:sessao.modo});
  // Modo Livre e simulado: só os erros entram na revisão.
  if(sessao.modo==="plano"){
    const nivel=ok?(certeza?Math.min(ant.nivel+1,4):ant.nivel):0;
    S.r[q.id]={n:ant.n+1,nivel,prox:mais(ok&&certeza?INTERVALOS[nivel-1]:DESCANSO)};
  }else if(!ok) S.r[q.id]={n:ant.n+1,nivel:0,prox:mais(DESCANSO)};
  salvar();
  if(sessao.modo==="simulado"){sessao.i++;return questao(true)}
  tela.querySelectorAll(".alt").forEach((b,i)=>{b.disabled=true;
    if(a.ops[i].certa){b.classList.add("certa");b.insertAdjacentHTML("beforeend",'<span class="marcador">✓ correta</span>')}
    else if(i===a.sel){b.classList.add("errada");b.insertAdjacentHTML("beforeend",'<span class="marcador">✗ sua</span>')}});
  $("#acoes").remove();
  if(ok){seq++;erros=0}else{erros++;seq=0}
  const temAula=!!AULAS[q.t], bAula=temAula?[["Rever a aula",()=>verAula(q.t)]]:[];
  if(!ok&&certeza)Guia.diz(Guia.fala("errocerteza"),bAula);
  else if(erros>=2&&temAula)Guia.diz(Guia.fala("tropeco",{n:erros}),bAula);
  else if(seq>=3)Guia.diz(Guia.fala("serie",{n:seq}),[],innerWidth<900);
  else Guia.diz(Guia.fala(!ok?"erro":certeza?"acerto":"chute"),[],innerWidth<900);
  const L=q.ce?"CE":"ABCDE", certa=a.ops.findIndex(o=>o.certa);
  const pedido=`Explique melhor esta questão de concurso (Polícia Civil do Tocantins, Oficial Investigador, banca Cebraspe), com palavras simples e exemplos, e confira a fonte.\n\n${q.e}\n\n${a.ops.map((o,i)=>L[i]+") "+o.txt).join("\n")}\n\nGabarito do material: ${L[certa]}. Marquei: ${L[a.sel]}. Fonte: ${q.f}.`;
  $("#corr").innerHTML=`<div class="carimbo ${ok?"ok":"nao"}">${ok?(certeza?"Acertou!":"Acertou no chute"):(certeza?"Errou com certeza":"Vamos rever")}</div>
  <p class="rot">${q.ce?"gabarito: "+a.ops[certa].txt.toLowerCase():"resposta certa: letra "+L[certa]}${ok&&certeza?"":" · volta para a revisão"}</p>
  <section class="nota"><h3>1. A ideia por trás da questão</h3><p>${esc(q.base)}</p></section>
  ${Guia.rabisco(ok?"acerto":"erro")}
  <section><h2>2. ${q.ce?"Por que certo ou errado":"Alternativa por alternativa"}</h2><ul class="porque">${a.ops.map((o,i)=>`<li class="${o.certa?"sim":""}"><b>${L[i]} ${o.certa?"✓":"✗"}</b><div><q>${esc(o.txt)}</q>${esc(o.why)}</div></li>`).join("")}</ul></section>
  <section class="nota verde"><h3>3. Um exemplo para fixar</h3><p>${esc(q.ex)}</p></section>
  <section class="nota rosa"><h3>4. Pegadinha e macete</h3><p>${esc(q.dica)}</p></section>
  <p class="meta">Fonte: ${esc(q.f)}</p>${q.v?"":'<p class="aviso">Fonte ainda não conferida em documento oficial.</p>'}
  <div class="acoes"><button class="botao forte" id="prox">${sessao.i+1<sessao.fila.length?"Virar a página →":"Terminar o bloco"}</button><a class="botao" id="expl" target="_blank" rel="noopener" href="https://claude.ai/new?q=${encodeURIComponent(pedido)}">Explicar melhor ↗</a><button class="botao sec" id="cont">Contestar</button></div><p class="meta" id="info" aria-live="polite"></p>`;
  FX.carimbo($(".carimbo"),ok); FX.aoRolar([...$("#corr").querySelectorAll("section")]);
  $("#prox").onclick=()=>{sessao.i++;questao(true)};
  $("#expl").onclick=()=>{navigator.clipboard?.writeText(pedido).catch(()=>{});$("#info").textContent="Abrindo o Claude em uma nova guia. Se a caixa vier vazia, cole: tentamos copiar a pergunta."};
  $("#cont").onclick=()=>{S.contest[q.id]=iso();delete S.r[q.id];S.log=S.log.filter(l=>l.q!==q.id);salvar();$("#info").textContent="Questão retirada das filas e do relatório."};
  setTimeout(()=>$(".carimbo")?.scrollIntoView({behavior:FX.ligado?"smooth":"auto",block:"center"}),250);
}
function fim(){
  const s=sessao; sessao=null; let extra=""; clearInterval(relogio);
  const chave=s.ok/s.feitas>=.8?"fimotimo":s.ok/s.feitas>=.5?"fimbom":"fimfraco", msg=Guia.fala(chave,{d:s.ok,n:s.feitas});
  const P=planoHoje(), noRoteiro=P&&P.passos[P.i]&&["rev","quest","simulado"].includes(P.passos[P.i].tipo)&&(s.modo==="plano"||(s.modo==="simulado"&&P.passos[P.i].tipo==="simulado"));
  if(noRoteiro){P.i++;salvar()}
  if(s.modo==="simulado"){
    const min=Math.round((Date.now()-s.inicio)/6e4), rec=Math.max(0,...S.sim.map(x=>x.nota)), ce=s.sim&&s.sim.formato==="ce";
    let nota, det;
    if(ce){
      let c=0,e=0,b=0; for(const g in s.cee){c+=s.cee[g][0];e+=s.cee[g][1];b+=s.cee[g][2]}
      nota=Math.round((c-e)/s.fila.length*100);
      det=`nota líquida ${c-e} de ${s.fila.length}: ${c} certos menos ${e} errados, ${b} em branco`;
    }else{
      let soma=0,max=0; for(const g in s.porGrupo){const[a,t]=s.porGrupo[g], v=GRUPOS[g].pts/GRUPOS[g].q; soma+=a*v; max+=t*v}
      nota=Math.round(soma/max*100); det=`${Math.round(soma)} de ${Math.round(max)} pontos, em escala de 0 a 100`;
    }
    S.sim.push(Object.assign({d:iso(),t:Date.now(),nota,n:s.feitas,min},s.sim?{id:s.sim.id,r:s.resps}:{}));salvar();
    extra=`<div class="dia">${nota}</div><p class="rot">${det} · ${min} min · ${nota>rec?"novo recorde":"recorde "+rec}</p><div class="regua"><i style="transform:scaleX(${Math.max(0,nota)/100})"></i><s title="corte do edital: ${CORTE}% (40 de 80 pontos)" style="left:${CORTE}%"></s></div>
    <ul class="lista">${Object.entries(s.porGrupo).map(([g,[a,t]])=>`<li><span>${GRUPOS[g].nome}</span><span class="meta">${ce?`${s.cee[g][0]} certos, ${s.cee[g][1]} errados, ${s.cee[g][2]} em branco`:a+" de "+t}</span></li>`).join("")}</ul>${s.sim?'<div class="acoes"><button class="botao forte" id="gab">Ver gabarito comentado</button></div>':""}`;
  }
  FX.virar();
  mostra(`<p class="rot">Fim da sessão</p><h1>${s.ok} de ${s.feitas} certas</h1>${extra}<div class="acoes">${noRoteiro?'<button class="botao forte" id="prossegue">Próximo passo →</button>':""}<a class="botao${noRoteiro?" sec":" forte"}" href="#desempenho">Ver notas</a><button class="botao sec" id="volta">Voltar a Hoje</button></div>`);
  FX.tinta(innerWidth/2,innerHeight/3,["#1f7a45","#2340b8","#e8b21e","#b93a27"],60);
  if(noRoteiro)$("#prossegue").onclick=seguir;
  if(s.sim)$("#gab").onclick=()=>gabarito(S.sim.length-1);
  Guia.diz(msg,noRoteiro?[["Próximo passo",seguir]]:[]);
  $("#volta").onclick=()=>{if(location.hash==="#hoje")rota();else location.hash="#hoje"};
}

function plano(){
  const atual=diaAtual();
  Guia.diz(Guia.fala("plano"),[],true);
  mostra(`<h1>Plano até a prova</h1>${Guia.rabisco("plano")}<p class="rot">Montado pelo edital: cada dia junta um tópico de Direito, Direitos Humanos ou Tocantins com um de Português, Matemática, Informática, Estatística ou Contabilidade. Dia não concluído não acumula, só empurra a fila.</p><h2>Dias</h2><ul class="lista">${PLANO.map((p,i)=>`<li><span>${i+1}. ${p[0]==="SIMULADO"?"Simulado":p.map(t=>t==="REVISAO"?"Revisão":esc(nomeTopico(t))).join(" · ")}</span><span class="meta">${S.dias2[i]?"✓ feito":i===atual?"← hoje":""}</span></li>`).join("")}</ul>
  <p class="aviso">São ${PLANO.length} dias de plano. ${faltam()===null?"O edital novo ainda não saiu: a prova não tem data.":"Faltam "+faltam()+" dias até a prova."}</p>`);
}
function livre(){
  Guia.diz(Guia.fala("livre"),[],true);
  mostra(`<h1>Modo Livre</h1>${Guia.rabisco("livre")}<p>Questões misturadas, só para ver como você está. Não altera o plano; o que errar entra na revisão.</p>
  <div class="acoes">${[10,20].map(n=>`<button class="botao" data-n="${n}">${n} questões</button>`).join("")}</div>`);
  tela.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>FX.abrirCaderno("Modo Livre",()=>{const f=escolher(ativas(),+b.dataset.n);f.length?iniciar(f,"livre"):dialogo("Você já viu tudo nos últimos dias. Volta daqui a pouco que tem questão nova.")}));
}
function montarSimulado(){return Object.keys(GRUPOS).flatMap(g=>{const l=ativas().filter(q=>!q.ce&&grupo(q)===g);return [...escolher(l,l.length),...mistura(l.filter(q=>!nova(q)&&!descansada(q)))].slice(0,GRUPOS[g].q)})}
const apoio=tx=>`<section class="nota apoio"><h3>Texto de apoio</h3>${tx.split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join("")}</section>`;
function simulado(){
  Guia.diz(Guia.fala("simulado"),[],true);
  const ult=id=>{for(let k=S.sim.length-1;k>=0;k--)if(S.sim[k].id===id)return k;return -1}, nq=Object.values(GRUPOS).reduce((a,g)=>a+g.q,0);
  mostra(`<h1>Simulados</h1>${Guia.rabisco("simulado")}<p>Três simulados fixos no modelo do edital (80 questões de A a E, na ordem e na quantidade de cada matéria), e um simulado sorteado do banco. Faça cada fixo de uma vez, no tempo marcado, sem consultar nada. No fim sai a nota e o gabarito comentado.</p>
  <p class="aviso">Na prova, cada acerto vale 1 ponto, erro não desconta e quem faz menos de 40 pontos é eliminado. Não deixe questão em branco.</p>
  <ul class="lista sims">${SIMULADOS.map(sm=>{const k=ult(sm.id);return `<li><span><b>${esc(sm.nome)}</b><br><span class="meta">${esc(sm.desc)}${k>=0?" · última nota: "+S.sim[k].nota:""}</span></span><span class="botoes"><button class="botao forte" data-sim="${sm.id}">${k>=0?"Refazer":"Começar"}</button>${k>=0?`<button class="botao sec" data-gab="${k}">Gabarito</button>`:""}</span></li>`}).join("")}
  <li><span><b>Simulado sorteado</b><br><span class="meta">${nq} questões de A a E sorteadas do banco, na distribuição do edital. Muda a cada vez.</span></span><span class="botoes"><button class="botao" id="ini">Começar</button></span></li></ul>
  <h2>Como o Cebraspe cobra</h2><p>${esc(ESTILO.intro)}</p>
  ${ESTILO.tracos.map((x,i)=>`<details class="gab"><summary><b>${i+1}.</b> ${esc(x.t)}</summary><p>${esc(x.d)}</p>${x.ex.map(([e,g])=>`<section class="nota verde"><h3>Exemplo</h3>${e.split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join("")}<p><b>Gabarito:</b> ${esc(g)}</p></section>`).join("")}</details>`).join("")}
  <h2>Dicas de prova</h2><ul style="padding-left:20px">${ESTILO.dicas.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`);
  tela.querySelectorAll("[data-sim]").forEach(b=>b.onclick=()=>{const sm=SIMULADOS.find(x=>x.id===b.dataset.sim);FX.abrirCaderno(sm.nome,()=>{iniciar(sm.itens,"simulado",sm);ligaRelogio(sm.min)})});
  tela.querySelectorAll("[data-gab]").forEach(b=>b.onclick=()=>gabarito(+b.dataset.gab));
  $("#ini").onclick=()=>FX.abrirCaderno("Simulado",()=>iniciar(montarSimulado(),"simulado"));
}
function gabarito(k){
  const reg=S.sim[k], sm=reg&&SIMULADOS.find(x=>x.id===reg.id); if(!sm||!reg.r)return irPara("simulado");
  let ultTx=null, ac=0;
  const itens=sm.itens.map((q,i)=>{const r=reg.r[i], b=r===-1||r===undefined, ok=r===0; if(ok)ac++;
    const tx=q.tx&&q.tx!==ultTx?(ultTx=q.tx,apoio(q.tx)):"";
    return `${tx}<details class="gab"><summary><b>${i+1}.</b> ${b?"○":ok?"✓":"✗"} ${esc(nomeTopico(q.t))}</summary><p class="enunciado">${esc(q.e)}</p>
    <p class="rot">${q.ce?"gabarito: "+esc(q.o[0][0].toLowerCase()):"resposta certa: "+esc(q.o[0][0])}<br>${b?"você deixou em branco":"você marcou: "+esc(q.o[r][0])}</p>
    <ul class="porque">${q.o.map((o,j)=>`<li class="${j===0?"sim":""}"><b>${j===0?"✓":"✗"}</b><div><q>${esc(o[0])}</q>${esc(o[1])}</div></li>`).join("")}</ul>
    <section class="nota"><h3>A ideia por trás</h3><p>${esc(q.base)}</p></section><section class="nota rosa"><h3>Pegadinha e macete</h3><p>${esc(q.dica)}</p></section><p class="meta">Fonte: ${esc(q.f)}</p></details>`}).join("");
  mostra(`<p class="rot">${esc(sm.nome)} · ${reg.d.split("-").reverse().join("/")} · nota ${reg.nota}</p><h1>Gabarito comentado</h1><p>${ac} acertos em ${sm.itens.length}. Toque em cada questão para ver a correção: ✓ acertou, ✗ errou, ○ em branco.</p>${itens}<div class="acoes"><button class="botao forte" id="vs">Voltar aos simulados</button></div>`);
  $("#vs").onclick=()=>irPara("simulado"); scrollTo(0,0);
}
function desempenho(){
  const L=S.log, ac=L.filter(l=>l.ok).length, por={};
  for(const l of L){const q=QMAP.get(l.q); if(!q)continue; (por[q.t]=por[q.t]||[]).push(l.ok)}
  const bola=(d,k)=>{const t=`${d.id}:${k+1}`, n=ativas().filter(q=>q.t===t).length, h=(por[t]||[]).slice(-10), p=h.length?h.filter(Boolean).length/h.length:0;
    const c=!n?"vazio":!h.length?"":h.length>=Math.min(3,n)&&p>=.8?"verde":p>=.5?"amarelo":"vermelho";
    const info=`${d.topicos[k]}: ${!n?"sem questões ainda":h.length?Math.round(p*100)+"% em "+h.length:n+" questões, nenhuma feita"}`;
    return `<span class="t ${c}" title="${esc(info)}" aria-label="${esc(info)}" role="img">${k+1}</span>`};
  const fracos=Object.entries(por).map(([t,h])=>[t,h.filter(Boolean).length/h.length,h.length]).filter(x=>x[1]<.7).sort((a,b)=>a[1]-b[1]).slice(0,8);
  const cob=new Set(QUESTOES.map(q=>q.t)).size, total=DISCIPLINAS.reduce((a,d)=>a+d.topicos.length,0);
  Guia.diz(Guia.fala(S.log.length?"notasp":"notasvazio"),[],true);
  mostra(`<h1>Cartão-resposta</h1>${Guia.rabisco(S.log.length?"notasp":"notasvazio")}<p class="rot">Relatório de ${new Date().toLocaleDateString("pt-BR")}</p>
  <div class="numeros" style="margin-top:28px"><div><b>${L.length}</b><span class="meta">respostas</span></div><div><b>${L.length?Math.round(ac/L.length*100):0}%</b><span class="meta">acertos</span></div><div><b>${Object.keys(S.dias2).length}</b><span class="meta">dias concluídos</span></div><div><b>${sequencia()}</b><span class="meta">sequência</span></div><div><b>${S.sim.length?Math.max(...S.sim.map(x=>x.nota)):"–"}</b><span class="meta">recorde simulado</span></div></div>
  <h2>Mapa do edital</h2><p class="meta">Cheia: 80% ou mais · metade: 50% ou mais · anel grosso: abaixo de 50% · tracejada: sem questões. Passe o mouse para ver o tópico.</p>
  <div class="gabarito" style="margin-top:20px">${DISCIPLINAS.map(d=>`<div class="fileira"><span>${d.nome}</span><div class="bolas">${d.topicos.map((_,k)=>bola(d,k)).join("")}</div></div>`).join("")}</div>
  <p class="meta" style="margin-top:12px">${cob} de ${total} tópicos têm questões neste lote.</p>
  <h2>O que revisar</h2>${fracos.length?`<ul class="lista">${fracos.map(([t,p,n])=>`<li><span>${esc(nomeTopico(t))}</span><span class="meta">${Math.round(p*100)}% em ${n}</span></li>`).join("")}</ul>`:"<p>Nenhum ponto fraco registrado ainda.</p>"}
  <h2>Simulados</h2>${S.sim.length?`<ul class="lista">${S.sim.map(x=>`<li><span>${x.d.split("-").reverse().join("/")} · ${x.id?esc((SIMULADOS.find(s=>s.id===x.id)||{}).nome||"simulado"):"sorteado"}</span><span class="meta">nota ${x.nota} · ${x.n} questões · ${x.min} min</span></li>`).join("")}</ul>`:"<p>Nenhum ainda.</p>"}
  <h2>Backup</h2><p>Copie o texto para guardar seu progresso. Para recuperar, cole aqui e toque em Restaurar.</p>
  <textarea id="bk" aria-label="Texto do backup"></textarea>
  <div class="acoes"><button class="botao" id="cop">Copiar backup</button><button class="botao sec" id="imp">Restaurar</button>${LOCAL?'<button class="botao sec" id="pdf">Salvar relatório em PDF</button>':""}</div><p class="meta" id="info" aria-live="polite"></p>`);
  tela.querySelectorAll(".numeros b").forEach(FX.contar);
  tela.querySelectorAll(".t").forEach((t,i)=>FX.anima(t,[{opacity:0,transform:"scale(.2)"},{opacity:t.classList.contains("vazio")?.45:1,transform:"scale(1)"}],{delay:400+i*14,easing:"cubic-bezier(.34,1.7,.64,1)"}));
  const bk=$("#bk"), atual=JSON.stringify(S); bk.value=atual;
  $("#cop").onclick=async()=>{try{await navigator.clipboard.writeText(atual);$("#info").textContent="Copiado."}catch(e){bk.select();$("#info").textContent="Selecionei o texto: copie com Ctrl+C."}};
  $("#imp").onclick=()=>{try{const d=JSON.parse(bk.value);if(!Array.isArray(d.log)||!d.r)throw 0;dialogo("Substituir o progresso atual por este backup?",()=>{S=Object.assign(vazio(),d);salvar();if(window.Nuvem)Nuvem.substituir();desempenho()})}catch(x){dialogo("Esse texto não é um backup válido.")}};
  if(LOCAL)$("#pdf").onclick=()=>print();
}

const ROTAS={hoje,plano,livre,simulado,desempenho,aula,anotar,mapas,lei,estudo};
let primeira=true;
function rota(){const[r,arg]=(location.hash.slice(1)||"hoje").split("/");sessao=null;clearInterval(relogio);document.body.classList.remove("largo");if(!primeira)FX.virar();primeira=false;(ROTAS[r]||hoje)(arg);document.querySelectorAll("nav a").forEach(a=>a.toggleAttribute("aria-current",a.hash==="#"+r));scrollTo(0,0)}
addEventListener("hashchange",rota);
document.querySelectorAll("header a").forEach(a=>a.addEventListener("click",()=>{if(a.hash===location.hash)rota()}));
addEventListener("keydown",e=>{
  if(document.querySelector("dialog,.abertura:not(.saindo)")||!sessao||!sessao.atual||e.ctrlKey||e.metaKey||e.altKey)return;
  const k="abcde".indexOf(e.key.toLowerCase());
  if(k>=0)marcar(k); else if(e.key==="1")responder(true); else if(e.key==="2"&&sessao.modo!=="simulado")responder(false); else if(e.key==="3"&&sessao.sim&&sessao.atual.q.ce)responder(false,true);
});
const tema=()=>{document.documentElement.dataset.tema=S.tema;$("#tema").textContent=S.tema==="noite"?"☀ Dia":"☾ Noite"};
const movimento=()=>{if(S.anim!==null)FX.ligado=S.anim;document.documentElement.classList.toggle("parado",!FX.ligado);$("#anim").textContent=FX.ligado?"Animações: sim":"Animações: não"};
$("#tema").onclick=()=>{S.tema=S.tema==="noite"?"dia":"noite";salvar();tema();FX.virar()};
$("#anim").onclick=()=>{S.anim=!FX.ligado;salvar();movimento()};
tema();movimento();rota();
