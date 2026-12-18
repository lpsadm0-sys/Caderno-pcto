// Mapas mentais: uma página com a lista das matérias (#mapas) e um mapa por matéria (#mapas/esp-adm).
// O mapa é HTML e CSS puros (grid e linhas feitas com bordas), sem biblioteca, para abrir no Safari 16.
const Mapas=(()=>{
  const e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const item=i=>typeof i==="string"?`<li>${e(i)}</li>`:`<li>${e(i.x)}<ul>${(i.s||[]).map(s=>`<li>${e(s)}</li>`).join("")}</ul></li>`;
  // estatico: sem botões (para o PDF de impressão)
  function ramo(r,k,estatico){
    const titulo=estatico?`<span class="mm-t">${e(r.rotulo)}</span>`:`<button type="button" class="mm-t" data-t="${e(r.t)}" title="Abrir a aula">${e(r.rotulo)}</button>`;
    return `<article class="mm-ramo c${k%10}"><h3><span class="mm-n">${k+1}</span>${titulo}</h3><ul class="mm-folhas">${r.itens.map(item).join("")}</ul><p class="mm-chave"><b>ponto-chave</b>${e(r.chave)}</p></article>`;
  }
  // de/ate: só uma parte dos ramos (o PDF divide as matérias grandes em duas páginas)
  function html(id,estatico,de,ate){
    const m=MAPAS[id]; if(!m)return "";
    const i0=de||0, i1=ate||m.ramos.length, meio=i0+Math.ceil((i1-i0)/2);
    const lado=(a,b,cls)=>`<div class="mm-lado ${cls}">${m.ramos.slice(a,b).map((r,k)=>ramo(r,a+k,estatico)).join("")}</div>`;
    return `<div class="mm" data-n="${i1-i0}">${lado(i0,meio,"esq")}<div class="mm-centro"><span>${e(m.centro)}</span></div>${lado(meio,i1,"dir")}</div>`;
  }
  return {html};
})();

function mapas(id){
  if(id&&MAPAS[id]&&typeof DISCIPLINAS!=="undefined")return mapaUm(id);
  Guia.diz(Guia.fala("mapas"),[],true);
  mostra(`<h1>Mapas mentais</h1>${Guia.rabisco("mapas")}<p>Um mapa por matéria, com o essencial de cada aula e o ponto-chave de cada tópico. Toque no nome do tópico para abrir a aula.</p>
  <ul class="lista mm-lista">${DISCIPLINAS.filter(d=>MAPAS[d.id]).map(d=>`<li><a href="#mapas/${d.id}">${esc(d.nome)}</a><span class="meta">${MAPAS[d.id].ramos.length} tópicos</span></li>`).join("")}</ul>
  <div class="acoes"><a class="botao sec" href="mapas-mentais.pdf" target="_blank" rel="noopener">Baixar PDF para imprimir</a></div>`);
}
function mapaUm(id){
  const d=disc(id), i=DISCIPLINAS.findIndex(x=>x.id===id), ant=DISCIPLINAS[i-1], prox=DISCIPLINAS[i+1];
  document.body.classList.add("largo");
  mostra(`<p class="rot"><a href="#mapas">← todos os mapas</a></p><h1>${esc(d.nome)}</h1>${Mapas.html(id)}
  <div class="acoes">${prox&&MAPAS[prox.id]?`<a class="botao" href="#mapas/${prox.id}">${esc(prox.nome)} →</a>`:""}${ant&&MAPAS[ant.id]?`<a class="botao sec" href="#mapas/${ant.id}">← ${esc(ant.nome)}</a>`:""}<a class="botao sec" href="#mapas">Todos os mapas</a></div>`);
  tela.querySelectorAll(".mm-t[data-t]").forEach(b=>b.onclick=()=>abrirAulaMapa(b.dataset.t));
}
function abrirAulaMapa(t){
  const d=document.createElement("dialog");d.className="aula";
  d.innerHTML=`<h1>${esc(nomeTopico(t))}</h1>${htmlAula(t)}<div class="acoes"><button class="botao forte" type="button">Voltar ao mapa</button></div>`;
  document.body.append(d);d.querySelector(".acoes button").onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();d.scrollTop=0;
}
