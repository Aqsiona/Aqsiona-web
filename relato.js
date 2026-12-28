/* Relato al bajar: la pantalla queda fija, el gráfico se transforma y cambian los textos.
   Usa las tarjetas que ya están en la página (servicios y sectores), así siguen
   funcionando el idioma y "Ver detalle". Sin animaciones en el dispositivo: quedan las tarjetas. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var css=`
  .story{position:relative;}
  .stage{position:sticky;top:78px;height:calc(100vh - 78px);height:calc(100svh - 78px);min-height:480px;overflow:hidden;}
  .stage canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
  .story .stage .scenes{display:block;background:none;margin:0;position:absolute;inset:0;}
  .story .stage .scene{position:absolute;top:0;bottom:0;left:max(40px,calc((100vw - 1220px)/2 + 40px));width:min(42vw,500px);min-height:0;
    padding:0 0 56px;margin:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
    background:none!important;border:0;box-shadow:none!important;filter:none!important;transition:none!important;}
  .story .stage .scene .num{font:700 clamp(64px,9vw,128px)/.9 var(--display)!important;color:var(--accent)!important;-webkit-text-stroke:0;letter-spacing:-.04em;margin-bottom:22px;}
  .story .stage .scene h3{font-size:clamp(30px,3.7vw,54px);line-height:1.04;margin:0;letter-spacing:-.02em;}
  .story .stage .scene p{font-size:clamp(16px,1.35vw,19px);line-height:1.6;margin-top:20px;max-width:42ch;color:var(--muted);}
  .story.dark .stage .scene p{color:var(--accent-2);}
  .story .stage .svc-more{font-size:13px;margin-top:26px;}
  .steps{position:absolute;bottom:30px;left:max(40px,calc((100vw - 1220px)/2 + 40px));display:flex;gap:10px;z-index:2;}
  .steps button{all:unset;cursor:pointer;width:52px;padding:12px 0;}
  .steps button:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
  .steps i{display:block;height:4px;border-radius:2px;background:rgba(22,23,26,.18);overflow:hidden;}
  .story.dark .steps i{background:rgba(246,245,242,.24);}
  .steps b{display:block;height:100%;width:100%;background:var(--accent);transform:scaleX(0);transform-origin:left;}
  @media (max-width:800px){
    .story .stage .scene{left:24px;right:24px;width:auto;justify-content:flex-start;top:46%;padding:0;}
    .story .stage .scene .num{font-size:46px!important;margin-bottom:10px;}
    .story .stage .scene h3{font-size:28px;}
    .story .stage .scene p{font-size:15px;margin-top:12px;line-height:1.5;}
    .story .stage .svc-more{margin-top:14px;}
    .steps{left:24px;bottom:14px;}
  }`;
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var N=12,OR='#F2600A';
  function en(){return window.AQ&&AQ.lang==='en';}
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function ease(v){v=clamp(v);return v*v*(3-2*v);}
  function mix(a,b,t){return a+(b-a)*t;}
  function bars(f){var r=[];for(var i=0;i<N;i++)r.push(f(i));return r;}
  /* cada barra: x,y (centro), w,h, r (giro), o (0 neutro, 1 naranja), a (opacidad) */
  function up(i,h,o,base,w,a){base=base||0;return {x:(i+.5)/N,y:base+h/2,w:w||.058,h:Math.abs(h),r:0,o:o,a:a==null?1:a};}
  var H0=[.3,.44,.36,.52,.45,.6,.5,.7,.6,.8,.72,.94];
  var CF=[-.34,-.22,.07,.11,.14,.17,.2,.23,.26,.29,.32,.36];
  var HI=[.3,.36,.33,.42,.4,.48,.5];
  var ang=function(i){var a=-i/N*Math.PI*2;return a<-Math.PI?a+Math.PI*2:a;};
  var SV=[
    bars(function(i){return up(i,H0[i],i%2);}),
    bars(function(i){return up(i,CF[i],CF[i]>0?1:0,.4);}),
    bars(function(i){return i<7?up(i,HI[i],i===6?1:0):up(i,.02,1,0,.058,.35);}),
    bars(function(i){var a=ang(i),R=.36,h=[.2,.13,.24,.16,.21,.12,.23,.15,.19,.25,.14,.2][i];return {x:.5+Math.sin(-a)*(R-.12+h/2),y:.5+Math.cos(a)*(R-.12+h/2),w:.07,h:h,r:a,o:i%3===0?1:0,a:1};})
  ];
  var LW=[.92,.8,.96,.7,.88,.98,.76,.9,.66,.84,.72,.58];
  var SE=[
    bars(function(i){return {x:.5+(i%2?.03:-.03),y:.05+i*.066,w:LW[i],h:.05,r:0,o:(i===2||i===5||i===8)?1:0,a:1};}),
    bars(function(i){return up(i,.16+.1*Math.sin(i*.9),i%3===1?1:0);}),
    bars(function(i){return up(i,.5+.16*Math.abs(Math.sin(i*1.7)),1,0,.012);}),
    bars(function(i){return i<8?{x:.15+i*.1,y:.4,w:.046,h:.42,r:0,o:i%2,a:1}:
      [{x:.5,y:.02,w:.96,h:.04,r:0,o:0,a:1},{x:.5,y:.075,w:.9,h:.04,r:0,o:0,a:1},{x:.5,y:.13,w:.84,h:.04,r:0,o:1,a:1},{x:.5,y:.65,w:.86,h:.05,r:0,o:0,a:1}][i-8];})
  ];

  function build(list,itemSel,states,overlay,dark){
    var items=[].slice.call(list.querySelectorAll(itemSel)),n=items.length;if(n!==states.length)return;
    var story=document.createElement('div');story.className='story'+(dark?' dark':'');
    var stage=document.createElement('div');stage.className='stage';
    var cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
    list.parentNode.insertBefore(story,list);story.appendChild(stage);stage.appendChild(cv);stage.appendChild(list);
    list.classList.add('scenes');items.forEach(function(e){e.classList.add('scene');e.removeAttribute('data-rv');});
    story.style.height=(n*95+60)+'vh';
    var nav=document.createElement('div');nav.className='steps';var fills=[];
    items.forEach(function(e,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',(e.querySelector('h3')||e).textContent);
      b.innerHTML='<i><b></b></i>';fills.push(b.querySelector('b'));
      b.addEventListener('click',function(){var r=story.getBoundingClientRect();window.scrollTo({top:scrollY+r.top-78+(story.offsetHeight-stage.offsetHeight)*(i+.4)/n,behavior:'smooth'});});
      nav.appendChild(b);});
    stage.appendChild(nav);
    var c=cv.getContext('2d'),W=0,Hh=0,m=0,grow=0,on=false,last=0;
    function size(){var d=Math.min(2,devicePixelRatio||1);W=stage.clientWidth;Hh=stage.clientHeight;cv.width=W*d;cv.height=Hh*d;c.setTransform(d,0,0,d,0,0);}
    function frame(now){
      if(!on)return;
      var r=story.getBoundingClientRect(),vh=innerHeight,span=story.offsetHeight-stage.offsetHeight;
      var s=clamp((78-r.top)/span)*n,k=Math.min(n-1,Math.floor(s)),f=s-k;
      var tm=k+(k<n-1?ease((f-.62)/.38):0),tg=ease((vh-r.top)/(vh*.85));
      var dt=Math.min(60,now-last||16);last=now;var q=1-Math.pow(.0012,dt/1000*1.6);
      m=mix(m,tm,q);grow=mix(grow,tg,q);
      items.forEach(function(e,i){
        var inn=i===0?1:ease((s-i)/.2),out=i===n-1?1:1-ease((s-i-.72)/.2),a=Math.min(inn,out),y=(1-inn)*70-(1-out)*70;
        e.style.setProperty('opacity',a.toFixed(3),'important');e.style.setProperty('transform','translateY('+y.toFixed(1)+'px)','important');
        e.style.visibility=a>.02?'visible':'hidden';e.style.pointerEvents=a>.6?'auto':'none';
        fills[i].style.transform='scaleX('+clamp(s-i)+')';});
      draw(now,s);requestAnimationFrame(frame);
    }
    function draw(now,s){
      c.clearRect(0,0,W,Hh);
      var mob=W<=800,S,X,Y;
      if(mob){S=Math.min(W-60,Hh*.38);X=(W-S)/2;Y=Hh*.03+S;}
      else{var L=Math.max(W*.5,(W-1220)/2+560),R=W-Math.max(96,(W-1220)/2+40);S=Math.min(R-L,Hh*.74);X=L+(R-L-S)/2;Y=(Hh+S)/2;}
      var g={c:c,S:S,now:now,mob:mob,dark:dark,ink:dark?'#F6F5F2':'#16171A',px:function(x){return X+x*S;},py:function(y){return Y-y*S;}};
      var i0=Math.min(n-2,Math.floor(m)),t=m-i0,A=states[i0],B=states[i0+1];
      for(var i=0;i<N;i++){
        var u=ease(t*1.45-(i/N)*.45),a=A[i],b=B[i],w=mix(a.w,b.w,u),h=mix(a.h,b.h,u),gr=ease(grow*1.6-(i/N)*.6);
        var y=mix(a.y,b.y,u),x=mix(a.x,b.x,u);
        if(m<.5){if(a.w<a.h){y=y-h/2+h*gr/2;h*=gr;}else w*=gr;}
        var o=mix(a.o,b.o,u);
        c.save();c.translate(g.px(x),g.py(y));c.rotate(-mix(a.r,b.r,u));
        var rr=Math.min(5,w*S/2,h*S/2);
        function box(col,al){if(al<=.01)return;c.globalAlpha=al;c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(-w*S/2,-h*S/2,w*S,h*S,rr);else c.rect(-w*S/2,-h*S/2,w*S,h*S);c.fill();}
        var al=mix(a.a,b.a,u);
        box(dark?'#4A4D53':'#2A2C30',al*(o>.99?0:1));box(OR,al*o);c.restore();
      }
      c.globalAlpha=1;
      for(var j=0;j<n;j++){var vis=clamp(1-Math.abs(m-j)*2.6);if(vis>0&&overlay[j]){c.save();c.globalAlpha=vis;overlay[j](g,j===0?grow:clamp((s-j)/.45),vis);c.restore();}}
    }
    size();addEventListener('resize',size);
    new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(frame);}on=v;},{rootMargin:'100px'}).observe(story);
    if(window.AQ&&AQ.on)AQ.on(function(){[].forEach.call(nav.children,function(b,i){b.setAttribute('aria-label',(items[i].querySelector('h3')||items[i]).textContent);});});
  }

  function path(g,pts,p,col,lw,dash){ /* traza una línea hasta la fracción p y devuelve su punta */
    var c=g.c,k=p*(pts.length-1),x=pts[0][0],y=pts[0][1];
    c.beginPath();c.moveTo(g.px(x),g.py(y));
    for(var i=1;i<pts.length;i++){if(i<=k){x=pts[i][0];y=pts[i][1];}else{var f=clamp(k-i+1);x=mix(pts[i-1][0],pts[i][0],f);y=mix(pts[i-1][1],pts[i][1],f);}
      c.lineTo(g.px(x),g.py(y));if(i>k)break;}
    c.strokeStyle=col;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.setLineDash(dash||[]);c.stroke();c.setLineDash([]);return [x,y];}
  function dot(g,p,r,col){var c=g.c;c.beginPath();c.arc(g.px(p[0]),g.py(p[1]),r,0,7);c.fillStyle=col;c.fill();}
  function text(g,s,x,y,al,col){var c=g.c;c.font='500 '+(g.mob?11:13)+'px "IBM Plex Mono",monospace';c.textAlign=al||'left';c.textBaseline='middle';c.fillStyle=col||g.ink;c.fillText(s,g.px(x),g.py(y));}
  function base(g,y){path(g,[[-.02,y],[1.02,y]],1,g.dark?'rgba(246,245,242,.35)':'rgba(22,23,26,.35)',1.5);}

  var svc=document.querySelector('#servicios .services'),sec=document.querySelector('#sectores .sectors');
  if(svc)build(svc,'.service',SV,[
    function(g,p){base(g,0);var t=path(g,H0.map(function(h,i){return [(i+.5)/N,h+.06];}),p,g.ink,2.5);dot(g,t,6,OR);},
    function(g,p){base(g,.4);var a=0,pts=CF.map(function(v,i){a+=v;return [(i+.5)/N,.4+a*.36];}),z=0;
      var t=path(g,pts,p,g.ink,2.5);
      for(var i=1;i<N;i++)if(pts[i-1][1]<.4&&pts[i][1]>=.4){var f=(.4-pts[i-1][1])/(pts[i][1]-pts[i-1][1]);z=mix(pts[i-1][0],pts[i][0],f);}
      if(z&&t[0]>=z){dot(g,[z,.4],8,g.ink);dot(g,[z,.4],4,'#fff');text(g,en()?'Payback':'Recupero',z,.95,'center');path(g,[[z,.43],[z,.915]],1,g.ink,1,[3,5]);}
      dot(g,t,6,OR);text(g,en()?'Investment':'Inversión',.09,.0,'left');},
    function(g,p){base(g,0);var x0=6.5/N,y0=.5,up=[],md=[],lo=[];
      for(var i=0;i<=20;i++){var u=i/20,x=x0+u*(.86-x0);up.push([x,y0+.42*Math.pow(u,1.1)]);md.push([x,y0+.17*u+.02*Math.sin(u*7)]);lo.push([x,y0-.26*Math.pow(u,.9)]);}
      var c=g.c,k=Math.max(1,Math.round(p*20));c.save();c.globalAlpha*=.16;c.beginPath();
      for(i=0;i<=k;i++)c.lineTo(g.px(up[i][0]),g.py(up[i][1]));for(i=k;i>=0;i--)c.lineTo(g.px(lo[i][0]),g.py(lo[i][1]));c.fillStyle=OR;c.fill();c.restore();
      path(g,HI.map(function(h,i){return [(i+.5)/N,h];}),1,g.ink,2.5);
      path(g,up,p,OR,2.5,[7,7]);path(g,lo,p,OR,2.5,[7,7]);var t=path(g,md,p,g.ink,3);dot(g,t,6,OR);dot(g,[x0,y0],6,g.ink);
      if(p>.85){c.globalAlpha*=clamp((p-.85)/.15);text(g,en()?'Optimistic':'Optimista',.885,.92);text(g,'Base',.885,.68);text(g,en()?'Stress':'Estrés',.885,.24);}},
    function(g,p){var c=g.c,x=g.px(.5),y=g.py(.5),R=g.S*.2,a=g.now/1400;
      c.strokeStyle=g.ink;c.lineWidth=2;c.beginPath();c.arc(x,y,R,0,7);c.stroke();
      c.save();c.globalAlpha*=.2;c.fillStyle=OR;c.beginPath();c.moveTo(x,y);c.arc(x,y,R,a-1,a);c.fill();c.restore();
      c.strokeStyle=OR;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);c.stroke();
      c.fillStyle=OR;c.beginPath();c.arc(x,y,7,0,7);c.fill();
      c.lineWidth=1.5;c.globalAlpha*=.4;c.strokeStyle=g.ink;c.beginPath();c.arc(x,y,g.S*.52,-1.57,-1.57+6.283*p);c.stroke();}
  ],false);
  if(sec)build(sec,'.sector',SE,[
    function(g,p){var y=mix(.98,.36,p);path(g,[[.5,1.02],[.5,y]],1,g.ink,4);var c=g.c,x=g.px(.5),Y=g.py(y),r=g.S*.026;
      c.fillStyle=g.ink;c.beginPath();c.moveTo(x-r,Y);c.lineTo(x+r,Y);c.lineTo(x,Y+r*1.8);c.fill();
      path(g,[[.38,.83],[.5,1.02],[.62,.83]],1,g.ink,2.5);path(g,[[.42,.9],[.58,.9]],1,g.ink,2);},
    function(g,p){base(g,0);[[.28,.62,.24],[.72,.74,.28]].forEach(function(t,i){
      var c=g.c,h=t[1]*p;path(g,[[t[0],.0],[t[0],h]],1,g.ink,5);var x=g.px(t[0]),y=g.py(h),L=t[2]*g.S*p;
      for(var b=0;b<3;b++){var a=g.now/1100+i+b*2.0944;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=g.ink;c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(L*.35,-L*.09,L,0);c.lineTo(0,4);c.fill();c.restore();}
      c.fillStyle=OR;c.beginPath();c.arc(x,y,8,0,7);c.fill();});},
    function(g,p){base(g,0);var c=g.c;SE[2].forEach(function(b,i){for(var k=0;k<6;k++)for(var s=-1;s<2;s+=2){
      var q=ease(p*2-k*.14);if(q<=0)continue;c.save();c.translate(g.px(b.x)+s*g.S*.016,g.py(b.h-k*.036));c.rotate(s*.5);c.fillStyle=k%2?OR:'#F6C08F';c.beginPath();c.ellipse(0,0,g.S*.011*q,g.S*.023*q,0,0,7);c.fill();c.restore();}
      });},
    function(g,p){var c=g.c,q=ease(p*1.4);c.fillStyle='#F6F5F2';c.beginPath();c.moveTo(g.px(.05),g.py(.7));c.lineTo(g.px(.95),g.py(.7));c.lineTo(g.px(.5),g.py(.7+.24*q));c.fill();dot(g,[.5,.7+.09*q],g.S*.028*q,OR);}
  ],true);
})();
