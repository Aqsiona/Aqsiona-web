/* Informes con movimiento. Lee los artículos de #articles-data (los mismos que arma
   build_insights.py), así cada informe nuevo aparece solo.
   Los informes pasan de costado al bajar. International: globo que gira detrás. Argentina: serie en movimiento.
   Sin animaciones en el dispositivo, o si faltan los datos: quedan las tarjetas comunes. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var D;try{D=JSON.parse(document.getElementById('articles-data').textContent);}catch(e){return;}
  var gi=document.getElementById('insights-intl'),ga=document.getElementById('insights-ar'),V=D.visible||3;
  function of(s){return (D.articles||[]).filter(function(a){return a.section===s;}).slice(0,V);}
  var AI=of('intl'),AA=of('ar');
  var css=`
  .ix{position:relative;}
  .ix-stage{position:sticky;top:78px;height:calc(100vh - 78px);height:calc(100svh - 78px);min-height:480px;overflow:hidden;}
  .ix-stage canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
  .ix-track{position:absolute;top:0;bottom:0;left:0;display:flex;align-items:center;gap:36px;will-change:transform;padding:0 max(40px,calc((100vw - 1220px)/2 + 40px));}
  .ix-track .insight.ix-card{flex:none;width:min(940px,76vw);height:min(460px,66%);padding:0;background:#fff;display:grid;grid-template-columns:.82fr 1.18fr;cursor:pointer;border:0;
    box-shadow:0 30px 60px -34px rgba(22,23,26,.5);overflow:hidden;transition:none;}
  .ix-key{padding:34px 32px;display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden;color:var(--black);background:var(--accent);}
  .ix-card.t1 .ix-key{background:var(--black);color:var(--white);}
  .ix-card.t2 .ix-key{background:var(--bg-2);}
  .ix-key .i{position:absolute;top:28px;left:32px;font:500 13px var(--mono);letter-spacing:.06em;}
  .ix-key .n{font-family:var(--display);font-weight:700;letter-spacing:-.04em;line-height:.95;font-variant-numeric:tabular-nums;}
  .ix-card.t1 .n,.ix-card.t2 .n{color:var(--accent);}
  .ix-key .l{font-size:15px;line-height:1.45;margin-top:14px;max-width:24ch;}
  .ix-body{padding:34px 36px;display:flex;flex-direction:column;min-width:0;}
  .ix .insight.ix-card h3{margin:0;letter-spacing:-.015em;color:inherit;}
  .ix .insight.ix-card h3{font-size:clamp(23px,2.3vw,33px);line-height:1.14;margin-top:16px;}
  .ix .insight.ix-card p{font-size:15.5px;line-height:1.55;margin-top:14px;color:#5B5A57;}
  .ix-cat{font:500 12.5px var(--mono);letter-spacing:.04em;text-transform:uppercase;color:#B24205;}
  .ix-foot{margin-top:auto;padding-top:18px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;font:500 13px var(--mono);color:#6A6965;}
  .ix-go{color:var(--black);border-bottom:2px solid var(--accent);padding-bottom:2px;}
  .ix-card:hover .ix-go{color:var(--accent);}
  .ix-end{flex:none;width:min(420px,74vw);background:var(--white);padding:30px 28px;}
  .ix-end b{display:block;font:700 clamp(32px,3.6vw,52px)/1.02 var(--display);letter-spacing:-.02em;}
  .ix-end .see-prev{margin:22px 0 0;display:inline-block;background:var(--black);color:var(--white);border:0;padding:16px 24px;font-size:13px;}
  .ix-end .see-prev:hover{background:var(--accent);color:var(--black);}
  .ix-bar{position:absolute;left:max(40px,calc((100vw - 1220px)/2 + 40px));right:max(40px,calc((100vw - 1220px)/2 + 40px));bottom:26px;height:3px;background:rgba(22,23,26,.14);}
  .ix-bar i{display:block;height:100%;background:var(--accent);transform-origin:left;transform:scaleX(0);}
  .insight.ix-card:focus-visible{outline:3px solid var(--black);outline-offset:4px;}
  @media (max-width:800px){
    .ix-track{gap:18px;padding:0 24px;}
    .ix-track .insight.ix-card{width:82vw;height:min(560px,82%);grid-template-columns:1fr;grid-template-rows:34% 1fr;}
    .ix-key{padding:20px 22px;}.ix-key .i{top:16px;left:22px;}.ix-key .l{font-size:13.5px;margin-top:8px;max-width:none;}
    .ix-body{padding:20px 22px;}
    .ix .insight.ix-card h3{font-size:21px;margin-top:10px;}.ix .insight.ix-card p{font-size:14px;margin-top:10px;}
    .ix-foot{font-size:12px;padding-top:12px;}
    .ix-bar{left:24px;right:24px;bottom:16px;}
  }
  @media (max-width:800px) and (max-height:680px){.ix .insight.ix-card p{display:none;}}`;
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  function en(){return window.AQ&&AQ.lang==='en';}
  function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function t(a){return (en()&&a.en)||a.es;}
  function mets(a){var b=(t(a).blocks||[]).filter(function(x){return x[0]==='split';})[0];return (b&&b[1].metrics)||[];}
  var ME=['January','February','March','April','May','June','July','August','September','October','November','December'],MS=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  function foot(a){return '<div class="ix-foot"><span>'+(en()?ME:MS)[+a.date.slice(5,7)-1]+' '+a.date.slice(0,4)+' · '+a.min+' min</span><span class="ix-go">'+(en()?'Read article':'Leer artículo')+' &rarr;</span></div>';}
  function attrs(a,c){return '<article class="insight '+c+'" data-article="'+esc(a.id)+'" role="button" tabindex="0" aria-haspopup="dialog">';}
  function two(i){return ('0'+(i+1)).slice(-2);}

  /* cuenta hasta el valor y respeta el formato original (coma o punto) */
  function count(el){
    if(el.__done)return;el.__done=1;var full=el.textContent,m=/^(\D*)(\d[\d.,]*\d|\d)([\s\S]*)$/.exec(full);if(!m)return;
    var ds=en()?'.':',',raw=m[2],k=raw.lastIndexOf(ds),dec=k<0?0:raw.length-k-1,val=parseFloat(raw.split(en()?',':'.').join('').replace(ds,'.'));if(!isFinite(val))return;
    var t0=performance.now();
    (function step(now){var p=clamp((now-t0)/1300);p=1-Math.pow(1-p,3);
      if(p>=1||!el.isConnected){el.textContent=full;return;}
      el.textContent=m[1]+(val*p).toLocaleString(en()?'en-US':'es-AR',{minimumFractionDigits:dec,maximumFractionDigits:dec,useGrouping:raw.length>4&&raw.indexOf(en()?',':'.')>=0})+m[3];requestAnimationFrame(step);})(t0);
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('on');[].forEach.call(e.target.querySelectorAll('.n'),count);});},{threshold:.35});
  function arm(root){[].forEach.call(root.querySelectorAll('.insight'),function(c){c.style.setProperty('opacity','1','important');if(c.classList.contains('ix-card'))c.style.setProperty('transform','none','important');io.observe(c);});}

  var draws=[],sizes=[],inIx={};
  /* ---- Una sección que pasa de costado ---- */
  function side(gi,AI,sec,tone,endEs,endEn,motif){
    if(!gi||!AI.length)return;
    var ix=document.createElement('div');ix.className='ix';
    ix.innerHTML='<div class="ix-stage"><canvas aria-hidden="true"></canvas><div class="ix-track"></div><div class="ix-bar" aria-hidden="true"><i></i></div></div>';
    gi.parentNode.insertBefore(ix,gi.nextSibling);gi.style.display='none';
    var stage=ix.firstChild,track=stage.children[1],bar=stage.querySelector('.ix-bar i'),cv=stage.firstChild,c=cv.getContext('2d'),W=0,H=0,dist=0,pos=0,on=false;
    var paintI=function(){
      track.innerHTML=AI.map(function(a,i){var x=t(a),m=mets(a)[0],n=m?m[0]:x.cat,L=n.length,fs=m?(L<6?88:L<9?66:L<12?50:40):54;
        return attrs(a,'ix-card t'+(i+tone)%3)+'<div class="ix-key"><span class="i">'+two(i)+' / '+two(AI.length-1)+'</span><span class="n" style="font-size:clamp('+Math.round(fs*.6)+'px,'+(fs/14.4).toFixed(2)+'vw,'+fs+'px)">'+esc(n)+'</span>'+(m?'<span class="l">'+esc(m[1])+'</span>':'')+'</div><div class="ix-body">'+(m?'<span class="ix-cat">'+esc(x.cat)+'</span>':'')+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p>'+foot(a)+'</div></article>';}).join('')+
        '<div class="ix-end"><b>'+(en()?endEn:endEs)+'</b><button type="button" class="see-prev" data-archive="'+sec+'" aria-haspopup="dialog">'+(en()?'See previous reports':'Ver informes anteriores')+' &rarr;</button></div>';
      arm(track);size();};
    var size=function(){var d=Math.min(2,devicePixelRatio||1);W=stage.clientWidth;H=stage.clientHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
      dist=Math.max(0,track.scrollWidth-W);ix.style.height=(H+dist*(W<800?1.1:.95)+H*.25)+'px';};
    var P=[];for(var la=-80;la<=80;la+=8){var nn=Math.round(44*Math.cos(la*Math.PI/180))+1;for(var q=0;q<nn;q++)P.push([la*Math.PI/180,q/nn*Math.PI*2]);}
    var A0=[-.6,0],TO=[[.7,.35],[.85,1.15],[.6,2.4],[-.5,2.9],[.65,-.5]];
    var globe=function(now){
      c.clearRect(0,0,W,H);var R=Math.min(H*.62,W*.6),X=W*.72-pos*W*.42,Y=H*.52,rot=now/9000+pos*2.6,T=-.32;
      function pr(a,b,r){b+=rot;var x=Math.cos(a)*Math.sin(b),y=Math.sin(a),z=Math.cos(a)*Math.cos(b),y2=y*Math.cos(T)-z*Math.sin(T)*-1,z2=z*Math.cos(T)-y*Math.sin(T);return [X+x*R*r,Y-y2*R*r,z2];}
      for(var i=0;i<P.length;i++){var p=pr(P[i][0],P[i][1],1);if(p[2]<0)continue;c.globalAlpha=.2+.5*p[2];c.fillStyle='#16171A';c.fillRect(p[0]-1.5,p[1]-1.5,3,3);}
      c.lineWidth=1.8;TO.forEach(function(to,k){var f=(now/3200+k*.23)%1;c.strokeStyle=c.fillStyle='#F2600A';var prev=null;
        for(var j=0;j<=36;j++){var u=j/36,p=pr(A0[0]+(to[0]-A0[0])*u,A0[1]+(to[1]-A0[1])*u,1+.22*Math.sin(Math.PI*u));
          if(prev&&p[2]>-.1&&prev[2]>-.1){c.globalAlpha=.55*clamp(p[2]+.3);c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(p[0],p[1]);c.stroke();}prev=p;}
        p=pr(A0[0]+(to[0]-A0[0])*f,A0[1]+(to[1]-A0[1])*f,1+.22*Math.sin(Math.PI*f));if(p[2]>-.1){c.globalAlpha=1;c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill();}});
      c.globalAlpha=1;};
    /* Argentina: serie que avanza con el recorrido, sobre barras */
    var val=function(x){return .5+.2*Math.sin(x*1.15)+.12*Math.sin(x*2.7+1)+.07*Math.sin(x*5.3+2);};
    var pulse=function(now){
      c.clearRect(0,0,W,H);var off=pos*7+now/9000,step=W<800?26:44,n=Math.ceil(W/step)+2,f0=Math.floor(off*160/step),sh=off*160-f0*step;
      for(var i=0;i<n;i++){var k=i+f0,h=val(k*step/160)*H*.92,x=i*step-sh;c.globalAlpha=k%4===0?.3:.09;c.fillStyle=k%4===0?'#F2600A':'#16171A';c.fillRect(x,H-h,step*.56,h);}
      c.globalAlpha=.9;c.strokeStyle='#F2600A';c.lineWidth=2.2;c.lineJoin='round';c.beginPath();
      for(var x2=0;x2<=W;x2+=6)c.lineTo(x2,H-val((x2+off*160)/160)*H*.92-16);c.stroke();
      var px=W*.9;c.globalAlpha=1;c.fillStyle='#F2600A';c.beginPath();c.arc(px,H-val((px+off*160)/160)*H*.92-16,6,0,7);c.fill();};
    var loop=function(now){if(!on)return;var r=ix.getBoundingClientRect(),s=clamp((78-r.top)/(dist*(W<800?1.1:.95)||1));pos+=(s-pos)*.16;if(Math.abs(s-pos)<.0004)pos=s;
      track.style.transform='translate3d('+(-pos*dist).toFixed(1)+'px,0,0)';bar.style.transform='scaleX('+pos.toFixed(4)+')';(motif==='globe'?globe:pulse)(now);requestAnimationFrame(loop);};
    new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop);}on=v;},{rootMargin:'100px'}).observe(ix);
    addEventListener('resize',size);
    new IntersectionObserver(function(e){inIx[sec]=e[0].isIntersecting;document.documentElement.classList.toggle('in-ix',!!(inIx.intl||inIx.ar));},{rootMargin:'-45% 0px -45% 0px'}).observe(ix);
    /* con el teclado: al enfocar una ficha, la página baja hasta mostrarla */
    track.addEventListener('focusin',function(e){var b=e.target.closest('.ix-card,.ix-end');if(!b||!b.matches(':focus-visible,:has(:focus-visible)'))return;stage.scrollLeft=0;
      var x=Math.min(dist,Math.max(0,b.offsetLeft-(W-b.offsetWidth)/2));scrollTo({top:scrollY+ix.getBoundingClientRect().top-78+x*(W<800?1.1:.95)});});
    draws.push(paintI);sizes.push(size);
  }
  side(gi,AI,'intl',0,'El mundo, leído desde Argentina.','The world, read from Argentina.','globe');
  side(ga,AA,'ar',1,'Más análisis de la economía argentina.','More analysis of Argentina\u2019s economy.','pulse');
  function all(){draws.forEach(function(f){f();});}
  all();if(window.AQ&&AQ.on)AQ.on(all);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){sizes.forEach(function(f){f();});});
})();
