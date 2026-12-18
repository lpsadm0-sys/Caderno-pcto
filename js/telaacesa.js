// Tela acesa: impede o iPad ou o celular de apagar e bloquear a tela sozinho
// enquanto o caderno está aberto. A tela só bloqueia quando você aperta o botão
// de bloquear do aparelho, sai do caderno ou desliga a opção no cabeçalho.
// 1) Usa a Screen Wake Lock API (Safari 16.4+, Chrome, Edge).
// 2) Onde ela não existe ou não funciona (app na tela de início antes do iOS 18.4,
//    arquivo aberto direto no aparelho, Safari antigo), toca um vídeo preto, mudo e
//    invisível de 1 px em repetição, o que também mantém a tela acesa.
// A preferência fica só neste aparelho (não vai para a nuvem). Padrão: ligada.
(function(){
  "use strict";
  var CHAVE="caderno-tela-acesa";
  var MP4="data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAM0bW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAD6AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAl50cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAD6AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAABAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAA+gAAAAAAABAAAAAAHWbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAABAABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABgW1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAUFzdGJsAAAAuXN0c2QAAAAAAAAAAQAAAKlhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAQABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAL2F2Y0MBQsAe/+EAF2dCwB7ZBCbARAAAAwAEAAADAAg8WLkgAQAFaMuDxMgAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAFbgAABW4AAAAYc3R0cwAAAAAAAAABAAAABAAAQAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAABAAAAAEAAAAkc3RzegAAAAAAAAAAAAAABAAAApUAAAALAAAADAAAAAsAAAAUc3RjbwAAAAAAAAABAAADZAAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAAK/bWRhdAAAAnIGBf//btxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0zIGRlYmxvY2s9MTotMzotMyBhbmFseXNlPTB4MToweDExMSBtZT1oZXggc3VibWU9NyBwc3k9MSBwc3lfcmQ9Mi4wMDowLjcwIG1peGVkX3JlZj0xIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MSA4eDhkY3Q9MCBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0tNCB0aHJlYWRzPTIgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz0wIHdlaWdodHA9MCBrZXlpbnQ9MjUwIGtleWludF9taW49MSBzY2VuZWN1dD00MCBpbnRyYV9yZWZyZXNoPTAgcmNfbG9va2FoZWFkPTQwIHJjPWNyZiBtYnRyZWU9MSBjcmY9MjMuMCBxY29tcD0wLjYwIHFwbWluPTAgcXBtYXg9NjkgcXBzdGVwPTQgaXBfcmF0aW89MS40MCBhcT0xOjEuMjAAgAAAABtliIQF85///w9FAAFXnycnJ1111111111114AAAAAHQZo4C+c4RgAAAAhBmlQC+c4RgAAAAAdBmmAXznCM";
  var WEBM="data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAJHEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggIx7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECvQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYhvm00MtfNU2pyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhDuaygDgibCBQLqBQJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYhvm00MtfNU2mfIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDQuMDAwMDAwMDAwAB9DtnVAjOeBAKOqgQAAgPACAJ0BKkAAQAAARwiFhYiZhIgCggAGcDxCYAqyIPcwAP7/j7wAo52BA+gAMQIAARAQABgAGdf0DAABLAYApgD+/6tQgKOdgQfQADECAAEQEAAYABnX9AwAASwGAKYA/v+rUICjnYELuAAxAgABEBAAGAAZ1/QMAAEsBgCmAP7/q1CAHFO7a5G7j7OBALeK94EB8YIBn/CBAw==";
  var btn=document.getElementById("acesa");
  if(!btn)return;
  var nav=navigator, doc=document;
  var quer=true;
  try{quer=localStorage.getItem(CHAVE)!=="nao"}catch(e){}
  var trava=null, pedindo=false, video=null, videoTocando=false;
  var temApi=!!(nav.wakeLock&&typeof nav.wakeLock.request==="function");
  var ua=nav.userAgent||"";
  var apple=/iP(hone|ad|od)/.test(ua)||(nav.platform==="MacIntel"&&nav.maxTouchPoints>1);
  var telaInicio=nav.standalone===true||(!!window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches);
  // Versão do iOS/iPadOS (pelo "OS 16_7" ou, no iPad em modo computador, pelo "Version/16.6").
  function versao(){
    var m=ua.match(/OS (\d+)[_.](\d+)/)||ua.match(/Version\/(\d+)\.(\d+)/);
    return m?(+m[1])*100+(+m[2]):0;
  }
  // No app da tela de início a API só funciona a partir do iOS/iPadOS 18.4.
  var apiNaoBasta=apple&&telaInicio&&versao()<1804;
  var usarVideo=!temApi||apiNaoBasta;

  function ativo(){return !!trava||videoTocando}
  function rotulo(){
    btn.textContent=quer?"Tela acesa: sim":"Tela acesa: não";
    btn.setAttribute("aria-pressed",quer?"true":"false");
    btn.title=quer
      ?(ativo()?"A tela não apaga sozinha. Toque para deixar o aparelho bloquear sozinho de novo."
               :"Toque em qualquer lugar do caderno para manter a tela acesa.")
      :"A tela apaga sozinha no tempo do aparelho. Toque para manter acesa.";
  }

  function criarVideo(){
    if(video)return video;
    video=doc.createElement("video");
    video.setAttribute("playsinline","");
    video.setAttribute("webkit-playsinline","");
    video.setAttribute("muted","");
    video.setAttribute("aria-hidden","true");
    video.setAttribute("tabindex","-1");
    video.muted=true;
    video.defaultMuted=true;
    video.preload="auto";
    video.style.cssText="position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1";
    var s1=doc.createElement("source");s1.src=WEBM;s1.type="video/webm";
    var s2=doc.createElement("source");s2.src=MP4;s2.type="video/mp4";
    video.appendChild(s1);video.appendChild(s2);
    // Volta para o começo antes de acabar, para o vídeo nunca parar.
    video.addEventListener("timeupdate",function(){if(video.currentTime>2)video.currentTime=Math.random()*0.5});
    video.addEventListener("pause",function(){videoTocando=false;rotulo()});
    video.addEventListener("playing",function(){videoTocando=true;rotulo()});
    (doc.body||doc.documentElement).appendChild(video);
    return video;
  }

  function ligarVideo(){
    var v=criarVideo();
    if(videoTocando)return;
    try{
      var p=v.play();
      if(p&&typeof p.then==="function")p.then(function(){videoTocando=true;rotulo()},function(){videoTocando=false;rotulo()});
    }catch(e){videoTocando=false}
  }
  function desligarVideo(){
    if(video){try{video.pause()}catch(e){}}
    videoTocando=false;
  }

  function ligarApi(){
    if(!temApi||trava||pedindo)return;
    pedindo=true;
    var p;
    try{p=nav.wakeLock.request("screen")}catch(e){pedindo=false;semApi();return}
    p.then(function(t){
      pedindo=false;
      if(!quer){try{t.release()}catch(e){}return}
      trava=t;
      if(!usarVideo)desligarVideo();
      t.addEventListener("release",function(){if(trava===t)trava=null;rotulo()});
      rotulo();
    },function(){pedindo=false;semApi()});
  }
  // Se a API recusar (sem toque ainda, página não segura etc.), o vídeo cobre.
  function semApi(){if(quer&&doc.visibilityState!=="hidden"&&!usarVideo)ligarVideo();rotulo()}

  function ligar(){
    if(!quer||doc.visibilityState==="hidden")return;
    if(temApi)ligarApi();
    if(usarVideo)ligarVideo();
    rotulo();
  }
  function desligar(){
    if(trava){var t=trava;trava=null;try{t.release()}catch(e){}}
    desligarVideo();
    rotulo();
  }

  btn.addEventListener("click",function(ev){
    ev.stopPropagation();
    quer=!quer;
    try{localStorage.setItem(CHAVE,quer?"sim":"nao")}catch(e){}
    if(quer)ligar();else desligar();
  });
  // O Safari só deixa ligar depois de um toque: qualquer toque no caderno serve.
  function toque(){if(quer&&(!ativo()||(temApi&&!trava)))ligar()}
  doc.addEventListener("touchend",toque,{capture:true,passive:true});
  doc.addEventListener("click",toque,true);
  doc.addEventListener("keydown",toque,true);
  // Ao voltar para o caderno, a trava é pedida de novo (o aparelho solta ao sair).
  doc.addEventListener("visibilitychange",function(){
    if(doc.visibilityState==="visible")ligar();else{trava=null;desligarVideo();rotulo()}
  });
  window.addEventListener("pageshow",function(e){if(e.persisted)ligar()});

  window.TelaAcesa={ativo:ativo,ligada:function(){return quer},modo:function(){return usarVideo?(temApi?"api+video":"video"):"api"}};
  rotulo();
  ligar();
})();
