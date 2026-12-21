(() => {
  "use strict";
  const $ = selector=>document.querySelector(selector);
  const $$ = selector=>[...document.querySelectorAll(selector)];
  const root=document.documentElement;
  const demo=$('lattice-stage');
  const stage=$('#stage');
  const expand=$('#expand');
  function enlarge(active){
    root.classList.toggle('enlarged',active);
    const label=active?'Exit expanded view':'Expand demo';
    expand.title=label;
    expand.setAttribute('aria-label',label);
    expand.querySelector('path').setAttribute('d',active?'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5':'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5');
    $$('header,main>section:not(#stage),footer,nav').forEach(el=>el.inert=active);
    if(!active){
      stage.scrollIntoView({block:'center',behavior:'instant'});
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
  const motion=$('#motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');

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
  tour.onclick=startTour;
  for(const type of ['pointerdown','keydown']){
    document.addEventListener(type,e=>{
      if(!tour.contains(e.target)&&timers.length)stopTour();
    },true);
  }
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&timers.length)stopTour();
  }).observe(demo);

  const tabs=$$('nav button');
  const tools=$$('figure > :not(.guide)');
  const caption=$('.caption span');
  const hints=[
    caption.innerHTML,
    '<b>Drag the poster</b> to an edge or select a layout below it.',
    '<b>Click the selection</b> to take a sample screenshot.',
    '<b>Click the stack</b> to cycle through sample clips.',
    '<b>Click the cup</b> to toggle Keep Awake.'
  ];
  let selected=0;
  function select(index){
    stopTour();
    selected=index;
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-pressed',i===index);
      tools[i].hidden=i!==index;
    });
    tour.hidden=index!==0;
    caption.innerHTML=hints[index];
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>select(i);
    tab.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      select((i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length);
      tabs[selected].focus();
    };
  });
  $('#reset').onclick=()=>{
    stopTour();
    if(!selected)return demo.reset();
    const old=tools[selected];
    tools[selected]=document.createElement(old.localName);
    old.replaceWith(tools[selected]);
  };
  function setMotion(paused){
    root.classList.toggle('paused',paused);
    motion.setAttribute('aria-pressed',paused);
    motion.textContent=paused?'Play motion':'Pause motion';
    motion.hidden=reduce.matches;
  }
  motion.onclick=()=>setMotion(!root.classList.contains('paused'));
  reduce.onchange=()=>setMotion(reduce.matches);
  setMotion(reduce.matches);
})();
