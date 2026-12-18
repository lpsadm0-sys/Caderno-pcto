// Estudo: todas as aulas do caderno por matéria, para ler quando quiser (#estudo, #estudo/pen, #estudo/pen:3).
// As mesmas aulas continuam nos dias do plano. A marca de lido (S.lido) vale nos dois lugares:
// "Li e entendi" no plano marca a aula como lida aqui, e o que for marcado aqui aparece no plano.
// S.lido[t] = [1 ou 0, quando]; na nuvem fica a marca mais recente dos dois lados, como na lei seca.
if(typeof FALAS!=="undefined"&&!FALAS.estudo)FALAS.estudo=["Aqui ficam todas as aulas, por matéria. Lê na ordem que quiser.","Leu uma aula fora do plano? Marca como lida, que o plano fica sabendo.","Bom pra reler um tópico antes das questões."];
const lida=t=>!!(S.lido&&S.lido[t]&&S.lido[t][0]);
function marcaLido(t,v){if(!S.lido)S.lido={};S.lido[t]=[v?1:0,Date.now()];salvar()}
const topicosDe=d=>d.topicos.map((_,i)=>d.id+":"+(i+1)).filter(t=>AULAS[t]);
function estudo(arg){
  if(arg&&arg.indexOf(":")>0&&AULAS[arg])return estudoAula(arg);
  if(arg&&disc(arg)&&topicosDe(disc(arg)).length)return estudoMateria(arg);
  const ds=DISCIPLINAS.filter(d=>topicosDe(d).length), todas=ds.flatMap(topicosDe), n=todas.filter(lida).length;
  Guia.diz(Guia.fala("estudo"),[],true);
  mostra(`<h1>Material de estudo</h1><p>Todas as aulas do caderno, separadas por matéria, para ler quando quiser. O plano continua trazendo cada aula no dia dela. O que você marcar como lido aqui ou no plano conta nos dois lugares.</p>
  <p class="meta">${n} de ${todas.length} aulas lidas</p>
  <ul class="lista es-lista">${ds.map(d=>{const ts=topicosDe(d),k=ts.filter(lida).length;return `<li><a href="#estudo/${d.id}">${esc(d.nome)}</a><span class="meta">${k===ts.length?"✓ ":""}${k} de ${ts.length} lidas</span></li>`}).join("")}</ul>`);
}
function estudoMateria(id){
  const d=disc(id), ts=topicosDe(d);
  mostra(`<p class="rot"><a href="#estudo">← todas as matérias</a></p><h1>${esc(d.nome)}</h1><p class="meta">${ts.filter(lida).length} de ${ts.length} aulas lidas</p>
  <ul class="lista es-lista">${ts.map(t=>`<li><span class="es-n">${t.split(":")[1]}.</span><a href="#estudo/${t}">${esc(nomeTopico(t))}</a><span class="meta">${lida(t)?"✓ lida":""}</span></li>`).join("")}</ul>`);
}
function estudoAula(t){
  const d=disc(t.split(":")[0]), ts=topicosDe(d), i=ts.indexOf(t), ant=ts[i-1], prox=ts[i+1];
  const botoes=()=>`<button class="botao${lida(t)?" sec":" forte"}" id="es-lido">${lida(t)?"✓ Lida · desmarcar":"Marcar como lida"}</button>${prox?`<a class="botao sec" href="#estudo/${prox}">Próxima aula →</a>`:""}`;
  mostra(`<p class="rot"><a href="#estudo/${d.id}">← ${esc(d.nome)}</a> · aula ${i+1} de ${ts.length}</p><h1>${esc(nomeTopico(t))}</h1>${htmlAula(t)}
  <div class="acoes" id="es-acoes">${botoes()}</div>
  <p class="es-nav">${ant?`<a href="#estudo/${ant}">← ${esc(nomeTopico(ant))}</a>`:""}${prox?`<a href="#estudo/${prox}">${esc(nomeTopico(prox))} →</a>`:""}</p>`);
  const liga=()=>{$("#es-lido").onclick=()=>{marcaLido(t,!lida(t));$("#es-acoes").innerHTML=botoes();liga()}};liga();
  FX.aoRolar([...tela.querySelectorAll(".nota")]);
}
