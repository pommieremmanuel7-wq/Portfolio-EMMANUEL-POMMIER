/* V35 · Ambiance vivante : cendres dorées, brume, lueur de souris.
   Coupé automatiquement si "réduire les animations" est activé ou en mode recruteur. */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;
  const body=document.body, region=Number(body.dataset.region||0);
  const tint={1:[150,190,255],2:[255,125,85],4:[210,170,255],7:[170,230,200]}[region]||[241,213,143];
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const isArena=location.pathname.endsWith('arene.html');

  /* brume : deux couches qui dérivent */
  const fog=document.createElement('div');fog.className='ambient ambient-fog';
  fog.innerHTML='<i></i><i></i>';body.appendChild(fog);

  /* lueur qui suit la souris (ordinateur seulement) */
  let glow=null,gx=innerWidth/2,gy=innerHeight/3,tx=gx,ty=gy;
  if(fine&&!isArena){
    glow=document.createElement('div');glow.className='ambient ambient-glow';body.appendChild(glow);
    addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY},{passive:true});
  }

  /* cendres : canvas plein écran */
  const cv=document.createElement('canvas');cv.className='ambient ambient-embers';cv.setAttribute('aria-hidden','true');
  body.appendChild(cv);const ctx=cv.getContext('2d');
  let W=0,H=0,dpr=Math.min(devicePixelRatio||1,2);
  const resize=()=>{W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};
  resize();addEventListener('resize',resize);

  /* sprite lumineux précalculé (évite shadowBlur, coûteux) */
  const sp=document.createElement('canvas');sp.width=sp.height=64;
  const sc=sp.getContext('2d'),g=sc.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,`rgba(255,248,225,1)`);g.addColorStop(.18,`rgba(${tint},.85)`);g.addColorStop(.5,`rgba(${tint},.18)`);g.addColorStop(1,`rgba(${tint},0)`);
  sc.fillStyle=g;sc.fillRect(0,0,64,64);

  const small=innerWidth<750;
  const COUNT=isArena?18:(small?26:56);
  const mk=(initial)=>({x:Math.random()*W,y:initial?Math.random()*H:H+20+Math.random()*60,
    vy:-(10+Math.random()*30),sw:6+Math.random()*26,sf:.25+Math.random()*.7,ph:Math.random()*6.28,
    s:5+Math.random()*13,tw:.6+Math.random()*1.8,a:.35+Math.random()*.6});
  const P=Array.from({length:COUNT},()=>mk(true));

  let last=performance.now(),t0=last;
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden||body.classList.contains('recruit')){last=now;return}
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
    ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
    for(const p of P){
      p.y+=p.vy*dt;p.x+=Math.sin(t*p.sf+p.ph)*p.sw*dt;
      if(p.y<-30||p.x<-40||p.x>W+40){Object.assign(p,mk(false));continue}
      const fade=Math.min(1,(H-p.y)/(H*.25)+.15)*Math.min(1,p.y/(H*.2)+.1);
      const tw=.55+.45*Math.sin(t*p.tw+p.ph);
      ctx.globalAlpha=Math.max(0,p.a*tw*fade*(isArena?.6:1));
      ctx.drawImage(sp,p.x-p.s,p.y-p.s,p.s*2,p.s*2);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(glow){gx+=(tx-gx)*.07;gy+=(ty-gy)*.07;glow.style.transform=`translate3d(${gx-280}px,${gy-280}px,0)`}
  }
  requestAnimationFrame(frame);
})();
