// Animações. Só transform, opacity e traço; nada bloqueia o estudo (a abertura pula com clique ou tecla).
const FX=(()=>{
  const $fx=()=>document.getElementById("fx");
  let ligado=!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const anima=(el,quadros,op)=>ligado&&el?el.animate(quadros,Object.assign({duration:400,easing:"cubic-bezier(.23,1,.32,1)",fill:"backwards"},op)):null;
  const novo=(cls,pai=$fx())=>{const d=document.createElement("div");d.className=cls;pai.append(d);return d};
  const some=(el,a)=>a?a.finished.then(()=>el.remove(),()=>el.remove()):el.remove();

  function virar(){
    if(!ligado)return;
    const r=document.querySelector(".folha-viva").getBoundingClientRect(), p=novo("volta-pag");
    const topo=Math.max(r.top,0);
    Object.assign(p.style,{left:r.left+"px",top:topo+"px",width:r.width+"px",height:(innerHeight-topo)+"px"});
    some(p,anima(p,[{transform:"rotateY(0)",opacity:1},{transform:"rotateY(-70deg)",opacity:1,offset:.6},{transform:"rotateY(-115deg)",opacity:0}],{duration:750,easing:"cubic-bezier(.5,.05,.3,1)"}));
  }
  // Conteúdo "sendo escrito": cada bloco entra em sequência.
  function escrever(raiz){
    [...raiz.children].flatMap(c=>c.matches(".lista,.porque,.gabarito,.respostas")?[...c.children]:[c]).forEach((el,i)=>
      anima(el,[{opacity:0,transform:"translateX(-24px)",clipPath:"inset(0 100% 0 0)"},{opacity:1,transform:"none",clipPath:"inset(-20px -20px -20px -20px)"}],{duration:520,delay:150+Math.min(i,14)*65}));
  }
  // Animação principal: o caderno abre e folheia.
  function abrirCaderno(titulo,depois){
    if(!ligado)return depois();
    const tela=novo("abertura"), livro=novo("livro",tela);
    const miolo=novo("miolo",livro);miolo.innerHTML="Valendo!<br>✎";
    const folhas=[0,1,2,3].map(()=>novo("pag",livro));
    const capa=novo("capa3",livro);capa.textContent=titulo;
    anima(livro,[{transform:"translateY(80vh) rotate(-14deg) scale(.6)"},{transform:"translateY(0) rotate(0) scale(1)"}],{duration:600,easing:"cubic-bezier(.34,1.4,.64,1)"});
    const gira=(el,atraso,dur)=>el.animate([{transform:"rotateY(0)"},{transform:"rotateY(-165deg)"}],{duration:dur,delay:atraso,fill:"forwards",easing:"cubic-bezier(.55,.05,.3,1)"});
    gira(capa,650,550);
    folhas.reverse().forEach((f,i)=>gira(f,950+i*130,420));
    let feito=false;
    const fim=()=>{if(feito)return;feito=true;removeEventListener("keydown",fim,true);depois();
      some(tela,tela.animate([{opacity:1},{opacity:0}],{duration:250,fill:"forwards"}));
      tela.style.pointerEvents="none";tela.classList.add("saindo");};
    tela.onclick=fim; addEventListener("keydown",fim,true);
    const zoom=livro.animate([{transform:"scale(1)"},{transform:"scale(2.6)"}],{delay:1850,duration:450,fill:"forwards",easing:"cubic-bezier(.6,0,.8,.4)"});
    zoom.finished.then(fim,fim);
  }
  function tinta(x,y,cores,n=28){
    if(!ligado)return;
    for(let i=0;i<n;i++){
      const p=novo("gota"),s=5+Math.random()*11,a=Math.random()*6.28,d=60+Math.random()*170;
      Object.assign(p.style,{left:x+"px",top:y+"px",width:s+"px",height:s+"px",borderRadius:Math.random()<.6?"50%":"2px",background:cores[i%cores.length]});
      some(p,p.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-70}px) rotate(${d*3}deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+110}px) scale(.3)`,opacity:0}],{duration:900+Math.random()*500,easing:"cubic-bezier(.2,.6,.4,1)",fill:"forwards"}));
    }
  }
  function carimbo(el,ok){
    anima(el,[{opacity:0,transform:"scale(3.2) rotate(18deg)"},{opacity:1,transform:"scale(.9) rotate(-10deg)",offset:.7},{opacity:1,transform:"scale(1) rotate(-7deg)"}],{duration:480});
    const folha=document.querySelector(".folha-viva");
    anima(folha,ok?[{transform:"scale(1)"},{transform:"scale(1.012)"},{transform:"scale(1)"}]:[0,-12,10,-7,4,0].map(x=>({transform:`translateX(${x}px)`})),{delay:300,duration:420,fill:"none"});
    if(ok&&ligado)setTimeout(()=>{if(!el.isConnected)return;const r=el.getBoundingClientRect();tinta(r.left+r.width/2,r.top+r.height/2,["#1f7a45","#2340b8","#e8b21e","#b93a27"])},330);
  }
  function aoRolar(els){
    if(!ligado||!("IntersectionObserver" in window))return;
    const o=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);e.target.style.opacity="";
      anima(e.target,[{opacity:0,transform:"translateY(50px) rotate(4deg) scale(.94)"},{opacity:1,transform:getComputedStyle(e.target).transform}],{duration:600,easing:"cubic-bezier(.34,1.45,.64,1)"})}),{threshold:.08});
    els.forEach(el=>{el.style.opacity=0;o.observe(el)});
  }
  function contar(el){
    const alvo=parseInt(el.textContent,10);if(!ligado||!alvo)return;
    const suf=el.textContent.replace(/^\d+/,""),ini=performance.now();
    const passo=t=>{const k=Math.min((t-ini)/900,1);el.textContent=Math.round(alvo*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(passo)};
    requestAnimationFrame(passo);
  }
  // Toda interação: pingo de tinta no ponto do clique.
  addEventListener("pointerdown",e=>{
    const b=e.target.closest(".botao,.alt,nav a,.chaves button");if(!b||!ligado)return;
    tinta(e.clientX,e.clientY,["var(--caneta)"],7);
    if(b.classList.contains("botao")){const r=b.getBoundingClientRect(),p=novo("pingo",b);p.style.left=e.clientX-r.left+"px";p.style.top=e.clientY-r.top+"px";
      some(p,p.animate([{transform:"scale(0.2)",opacity:.35},{transform:"scale(14)",opacity:0}],{duration:550,easing:"ease-out"}))}
  });
  return {anima,virar,escrever,abrirCaderno,carimbo,tinta,aoRolar,contar,get ligado(){return ligado},set ligado(v){ligado=v}};
})();
