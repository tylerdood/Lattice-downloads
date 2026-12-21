(() => {
  "use strict";
  const $ = selector=>document.querySelector(selector);
  const $$ = selector=>[...document.querySelectorAll(selector)];
  const root=document.documentElement;
  const demo=$('lattice-stage');
  const stage=$('#stage');
  const expand=$('#expand');
  const combine=$('#combine');
  const switches=$$('[data-stage]');
  switches.forEach((b,i)=>b.onclick=e=>e.shiftKey?demo.combine(i):demo.select(i));
  demo.addEventListener('stagechange',({detail:{index,combined,partner}})=>{
    switches.forEach((b,i)=>b.setAttribute('aria-pressed',i===index||i===partner));
    combine.setAttribute('aria-pressed',combined);
    combine.querySelector('span').textContent=combined?'Separate windows':'Combine windows';
  });
  combine.onclick=()=>demo.combine();
  $('#reset').onclick=()=>demo.reset();
  $('#cycle').onclick=()=>{
    $('.desktop').scrollIntoView({block:'center'});
    demo.select((demo.index+1)%4);
  };
  function enlarge(active){
    root.classList.toggle('enlarged',active);
    const label=active?'Exit expanded view':'Expand demo';
    expand.title=label;
    expand.setAttribute('aria-label',label);
    expand.querySelector('path').setAttribute('d',active?'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5':'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5');
    $$('.intro,main>section:not(.stage),footer,.skip').forEach(el=>el.inert=active);
    if(!active){
      $('.desktop').scrollIntoView({block:'center',behavior:'instant'});
      expand.focus({preventScroll:true});
    }
  }
  expand.onclick=()=>enlarge(!root.classList.contains('enlarged'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root.classList.contains('enlarged'))enlarge(false);
  });
  stage.onclick=e=>{if(e.target===stage&&root.classList.contains('enlarged'))enlarge(false)};
  const dialog=$('#settings');
  $('#settings-open').onclick=()=>dialog.showModal();
  $('.dialog-bar .close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  const shots=$$('[data-shot]');
  shots.forEach(b=>b.onclick=()=>{
    shots.forEach(tab=>tab.setAttribute('aria-pressed',tab===b));
    const image=$('#settings img');
    image.src=b.dataset.shot+'.png';
    image.alt='Lattice '+b.dataset.shot+' settings';
  });
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('shown');
      observer.unobserve(entry.target);
    }
  },{threshold:.12});
  $$('.reveal').forEach(el=>observer.observe(el));
  const motion=$('#motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduce.matches;
  const tour=$('#tour');
  const guide=$('.guide');
  let timers=[];
  function stopTour(){
    timers.forEach(clearTimeout);
    timers=[];
    guide.classList.remove('show','tap');
    tour.title='Play Stage tour';
    tour.setAttribute('aria-label',tour.title);
    tour.classList.remove('running');
    tour.querySelector('path').setAttribute('d','M6 4L20 12L6 20Z');
  }
  function startTour(){
    if(timers.length)return stopTour();
    demo.reset();
    tour.title='Stop Stage tour';
    tour.setAttribute('aria-label',tour.title);
    tour.classList.add('running');
    tour.querySelector('path').setAttribute('d','M6 6H18V18H6Z');
    function at(delay,fn){timers.push(setTimeout(fn,delay))}
    function step(delay,index,label,fn){
      at(delay,()=>{
        guide.classList.remove('tap');
        guide.querySelector('span').textContent=label;
        guide.style.left=(27.5+15*index)+'%';
        guide.style.top='88%';
        guide.classList.add('show');
      });
      at(delay+610,()=>{guide.classList.add('tap');fn()});
      at(delay+1180,()=>guide.classList.remove('show'));
    }
    step(460,1,'Switch to Notes',()=>demo.select(1));
    step(2380,0,'Shift-click to combine',()=>demo.combine(0));
    step(4720,2,'Switch to Music',()=>demo.select(2));
    step(6670,0,'Back to Studio',()=>demo.select(0));
    at(8110,stopTour);
  }
  $('.try').addEventListener('click',()=>{
    stopTour();
    if(!paused)startTour();
  });
  tour.onclick=startTour;
  for(const type of ['pointerdown','keydown']){
    document.addEventListener(type,e=>{
      if(!tour.contains(e.target)&&timers.length)stopTour();
    },true);
  }
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&timers.length)stopTour();
  }).observe(demo);
  const intro=$('.intro');
  const keys=$$('.keyplane');
  function burst(key){
    if(paused||!key.offsetWidth)return;
    key.animate([{scale:1},{scale:.84,offset:.22},{scale:1.14,offset:.6},{scale:1}],{duration:380});
    const symbols=['✦','⇧','⌘','✧','⌥','↗'];
    for(let i=0;i<12;i++){
      const bit=document.createElement('i');
      bit.textContent=symbols[i%symbols.length];
      bit.setAttribute('aria-hidden','true');
      bit.style.color=['#4868ff','#8457ff','#ff7752','#48aeac'][i%4];
      key.append(bit);
      const angle=i*Math.PI/6+Math.random()*.25;
      const r=key.offsetWidth*(1.04+Math.random()*.6);
      const flight=bit.animate([
        {opacity:0,transform:'translate(-50%,-50%) scale(.2)'},
        {opacity:1,offset:.22},
        {opacity:0,transform:'translate('+Math.cos(angle)*r+'px,'+Math.sin(angle)*r+'px) rotate('+(i%2?70:-60)+'deg) scale(1.12)'}
      ],{duration:660+Math.random()*350,easing:'cubic-bezier(.14,.65,.28,1)'});
      flight.onfinish=()=>bit.remove();
    }
  }
  keys.forEach(key=>key.onclick=()=>burst(key));
  const canvas=$('#silk');
  const ctx=canvas.getContext('2d');
  let w,h,raf=0,last=0,t=0,visible=true;
  let x=0,y=0,tx=0,ty=0;
  function updateMotion(){
    root.classList.toggle('paused',paused);
    motion.setAttribute('aria-pressed',paused);
    motion.textContent=paused?'Play motion':'Pause motion';
    if(!paused)start();
  }
  motion.onclick=()=>{paused=!paused;updateMotion()};
  reduce.onchange=()=>{paused=reduce.matches;updateMotion()};
  intro.addEventListener('pointermove',e=>{
    tx=(e.clientX/w-.5)*2;
    ty=(e.clientY-intro.getBoundingClientRect().top)/h-.4;
    if(!paused){
      intro.style.setProperty('--mx',tx*17+'px');
      intro.style.setProperty('--my',ty*30+'px');
    }
  });
  intro.addEventListener('pointerleave',()=>{tx=ty=0});
  function resize(){
    const scale=Math.min(devicePixelRatio,1.65);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    paint();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    const compact=w<760;
    const span=compact?w*.48:Math.min(w*.41,720);
    for(let side=0;side<2;side++){
      ctx.save();
      if(side){ctx.translate(w,0);ctx.scale(-1,1)}
      const color=ctx.createLinearGradient(0,0,span,0);
      color.addColorStop(0,side?'#ab6bf9':'#4979ff');
      color.addColorStop(.45,side?'#7b68fa':'#8290ff');
      color.addColorStop(1,'#7b8cff00');
      ctx.strokeStyle=color;
      ctx.lineWidth=compact?.8:1;
      const shift=Math.sin(t+side*2.8)*.054+y*.16;
      const drift=Math.cos(t*.7+side*2)*.05+(side?-x:x)*.052;
      for(let i=0;i<44;i++){
        const f=i/43;
        ctx.globalAlpha=(compact?.13:.28)*(.45+.55*Math.sin(f*Math.PI));
        ctx.beginPath();
        ctx.moveTo(-10,h*((side?.26:.17)+.37*f+shift));
        ctx.bezierCurveTo(span*(.25+drift),h*(.19+.64*f-shift),span*(.31+drift),h*(.72-.4*f+shift),span*.56,h*(.64-.1*f));
        ctx.bezierCurveTo(span*.71,h*(.56+.31*f-shift),span*.83,h*.63,span*1.08,h*.73);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  function frame(now){
    raf=0;
    if(!visible||paused||document.hidden)return;
    if(now-last>32){
      t+=Math.min(now-last,65)*.00065;
      x+=(tx-x)*.085;y+=(ty-y)*.085;
      paint();last=now;
    }
    start();
  }
  function start(){if(visible&&!paused&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas);
  document.addEventListener('visibilitychange',start);
  new ResizeObserver(resize).observe(canvas);
  resize();updateMotion();
})();
