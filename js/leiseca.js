// Lei seca: o texto das leis do edital, artigo por artigo, em dias de cerca de uma hora (#lei e #lei/3).
// Marca de dia lido em S.lei[i] = [1 ou 0, quando marcou (ms), data]; a nuvem junta pelo mais recente.
// Sem recursos novos de CSS ou JS para abrir no Safari 16.
const LeiSeca=(()=>{
  const e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const ROT={a:/^(Art\.?\s*\d[\d.]*\s*[º°o]?(?:-[A-Z]{1,2})?\s*[.\-–—:]?)/,p:/^(§\s*\d+\s*[º°o]?(?:-[A-Z]{1,2})?\s*[.\-–—:]?|Par[aá]grafo [úu]nico\s*[.\-–—:]?)/i,i:/^([IVXLC]+(?:-[A-Z]{1,2})?\s*[-–—])/,l:/^([a-z](?:-[A-Z])?\s*\))/,n:/^(Pena\s*[-–—:])/};
  const lido=i=>{const m=S.lei&&S.lei[i];return !!(m&&m[0])};
  const quando=i=>{const m=S.lei&&S.lei[i];return m&&m[2]?m[2].split("-").reverse().slice(0,2).join("/"):""};
  const proximo=()=>{for(let i=0;i<LEISECA.dias.length;i++)if(!lido(i))return i;return -1};
  const nLidos=()=>LEISECA.dias.filter((_,i)=>lido(i)).length;
  function marca(i,v){S.lei=S.lei||{};S.lei[i]=[v?1:0,Date.now(),iso()];salvar()}
  // "Art. 5" -> "5º"; "Art. 121-A" -> "121-A"
  const num=r=>{const m=/(\d[\d.]*)(-[A-Z]{1,2})?/.exec(r)||[];const n=+String(m[1]||"").replace(/\./g,"");return m[1]?(n<10&&!m[2]?n+"º":(m[1]+(m[2]||""))):""};
  function resumo(p){
    const l=LEISECA.leis[p[0]], arts=l.it.slice(p[1],p[2]).filter(x=>x[0]==="a");
    if(!arts.length)return l.curto;
    // junta os artigos seguidos em faixas ("5º", "14 a 18"); com mais de 3 faixas, mostra só do primeiro ao último
    const base=r=>+String((/(\d[\d.]*)/.exec(r)||[])[1]||"0").replace(/\./g,"");
    const fx=[];arts.forEach(x=>{const f=fx[fx.length-1];if(f&&base(x[1])-base(f[1][1])<=1)f[1]=x;else fx.push([x,x])});
    const txt=f=>{const a=num(f[0][1]),b=num(f[1][1]);return a===b?a:a+" a "+b};
    if(fx.length===1&&arts.length===1)return `${l.curto}, art. ${txt(fx[0])}`;
    if(fx.length>3)return `${l.curto}, arts. ${num(arts[0][1])} a ${num(arts[arts.length-1][1])}`;
    const ps=fx.map(txt);
    return `${l.curto}, arts. ${ps.length>1?ps.slice(0,-1).join(", ")+" e "+ps[ps.length-1]:ps[0]}`;
  }
  function item(x){
    const [t,r,txt,nota,est]=x;
    if(t==="h")return `<h3 class="ls-h">${e(txt)}</h3>`;
    let corpo=e(txt), m=ROT[t]&&ROT[t].exec(txt);
    if(m)corpo=`<b>${e(m[1])}</b>${e(txt.slice(m[1].length))}`;
    return `<p class="ls-${t}${est?" ls-est":""}">${est?'<span class="ls-estrela" title="aparece bastante nas questões">★</span> ':""}${corpo}${nota?` <small class="ls-nota">${e(nota)}</small>`:""}</p>`;
  }
  const fonte=l=>/^https:\/\//.test(l.fonte)?`<a href="${e(l.fonte)}" target="_blank" rel="noopener">${e(l.fonte.replace(/^https:\/\/(www\.)?/,"").split("/")[0])}</a>`:e(l.fonte);
  function indice(){
    const tot=LEISECA.dias.length, feitos=nLidos(), prox=proximo(), f=typeof faltam==="function"?faltam():null;
    Guia.diz("Lei seca é o texto puro da lei. Uma hora por dia, devagar, e marque o dia no fim.",[],true);
    const algumaEst=Object.keys(LEISECA.leis).some(k=>LEISECA.leis[k].it.some(x=>x[4]));
    mostra(`<h1>Lei seca</h1>
    <p>O texto das leis do edital, artigo por artigo, sem comentário. Cada dia tem cerca de uma hora de leitura atenta. Leia devagar, volte no que não entendeu e marque o dia quando terminar.</p>
    ${LEISECA.nota?`<p class="aviso">${e(LEISECA.nota)}</p>`:""}
    <p class="ls-progresso"><span class="ls-barra"><span style="width:${Math.round(100*feitos/tot)}%"></span></span><span class="meta">${feitos} de ${tot} dias lidos${f!==null&&f>0?` · ${f} dias até a prova`:""}</span></p>
    <div class="acoes">${prox>=0?`<a class="botao forte" href="#lei/${prox+1}">Ler o dia ${prox+1}</a>`:`<p class="aviso">Você leu todos os dias. Agora é reler os ★ e o que ficou difícil.</p>`}</div>
    ${algumaEst?`<p class="rabisco">★ marca os artigos que mais aparecem nas questões dos seus cadernos. O texto da lei não muda.</p>`:""}
    <h2>Dias</h2><ul class="lista ls-dias">${LEISECA.dias.map((d,i)=>`<li><a href="#lei/${i+1}">Dia ${i+1}</a><span>${e(d.map(resumo).join(" · "))}</span><span class="meta">${lido(i)?"✓ "+quando(i):i===prox?"← próximo":"~"+LEISECA.min[i]+" min"}</span></li>`).join("")}</ul>
    <h2>Leis e fontes</h2><ul class="lista ls-fontes">${Object.keys(LEISECA.leis).map(k=>{const l=LEISECA.leis[k];return `<li><span>${e(l.nome)}<br><small class="meta">${e(l.trecho)}</small></span><span class="meta">${fonte(l)}</span></li>`}).join("")}</ul>
    ${LEISECA.fora.length?`<h2>Ainda fora</h2><ul class="lista ls-fora">${LEISECA.fora.map(f=>`<li><span>${e(f[0])}<br><small>${e(f[1])}</small></span></li>`).join("")}</ul>`:""}`);
  }
  function dia(n){
    const i=n-1, d=LEISECA.dias[i];
    if(!d)return indice();
    const partes=d.map(p=>{const l=LEISECA.leis[p[0]];return `<section class="ls-parte"><h2>${e(l.nome)}</h2><p class="meta">${e(resumo(p))} · fonte: ${fonte(l)}</p><div class="ls-txt">${l.it.slice(p[1],p[2]).map(item).join("")}</div></section>`}).join("");
    const ja=lido(i), tem=i+1<LEISECA.dias.length;
    mostra(`<p class="rot"><a href="#lei">← todos os dias</a></p><h1>Dia ${n}</h1>
    <p class="meta">cerca de ${LEISECA.min[i]} min · dia ${n} de ${LEISECA.dias.length}${ja?" · lido em "+quando(i):""}</p>
    ${partes}
    <div class="acoes ls-fim">${ja?`<span class="meta ls-ok">✓ lido</span><button class="botao sec" type="button" data-desfaz>Desmarcar</button>`:`<button class="botao forte" type="button" data-lido>Terminei o dia ${n}</button>`}${tem?`<a class="botao sec" href="#lei/${n+1}">Dia ${n+1} →</a>`:""}<a class="botao sec" href="#lei">Todos os dias</a></div>`);
    const b=tela.querySelector("[data-lido]"), u=tela.querySelector("[data-desfaz]");
    if(b)b.onclick=()=>{marca(i,true);Guia.diz(nLidos()===LEISECA.dias.length?"Você leu a lei seca inteira. Agora é revisar os ★.":`Dia ${n} lido. Amanhã tem o dia ${n+1}.`);location.hash="#lei"};
    if(u)u.onclick=()=>{marca(i,false);dia(n)};
  }
  return {indice,dia,proximo,lido};
})();
function lei(arg){return arg&&/^\d+$/.test(arg)?LeiSeca.dia(+arg):LeiSeca.indice()}
