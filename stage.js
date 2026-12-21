// A miniature desktop. The full windows and their strip previews share the same markup.
(() => {
  const names = ['Studio', 'Notes', 'Music', 'Calendar'];
  const paths = {
    studio:'M2 19 10 5l8 14H2zm12-7 3-5 6 12h-5',
    notes:'M5 5h14M5 10h14M5 15h9M5 20h5',
    music:'M9 17V6l11-3v12M9 10l11-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
    calendar:'M4 5h16v15H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    wifi:'M2 8q10-8 20 0M5 12q7-6 14 0M9 16q3-3 6 0M12 19v.2',
    battery:'M1 7h19v10H1zM23 11v2M4 10h12v4H4z',
    layout:'M3 4h18v16H3zM10 4v16M6 8h1m-1 4h1',
    arrow:'M14 5l-7 7 7 7',
    pen:'M3 21l1-6L17 2l5 5L9 20zM14 5l5 5M4 15l5 5',
    share:'M7 9H4v12h16V9h-3M12 15V2m-5 5 5-5 5 5',
    tick:'M4 12l5 5L20 6',
    bars:'M4 9v6m4-11v16m4-13v10m4-15v20m4-13v6',
    plus:'M12 4v16M4 12h16',
    sliders:'M3 7h7m4 0h7M3 17h10m4 0h4M10 4h4v6h-4zm3 10h4v6h-4z',
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const badge = i => `<span class="ls-badge ls-badge${i}">${icon(names[i].toLowerCase())}</span>`;
  const lights = '<span class="ls-lights"><i></i><i></i><i></i></span>';
  const bar = (title, icons) => `<div class="ls-bar">${lights}<span>${title}</span><span>${icons.map(icon).join('')}</span></div>`;
  const swatches = ['#162840','#2565b3','#96c9ed','#fa6436','#ffe8ab','#fffbef'];
  const songs = [['First light','3:42'],['Over the ridge','4:16'],['Glacial blue','3:01'],['Last ascent','5:09']];
  const week = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const events = [['Scout',1,1,2],['Film',2,4,3],['Prints',3,2,2],['Launch',5,3,3],['Debrief',6,5,2],['Edit',4,1,3],['Hike',7,2,4],['Retouch',1,5,2]];
  const windows = [
    `<div class="ls-panel ls-palette">${bar('Palette', [])}
        <div class="ls-swatches">${swatches.map(c=>`<span style="background:${c}"></span>`).join('')}</div>
        <div class="ls-color"></div><div class="ls-hue"></div>
        <div class="ls-hex"><span style="background:#fa6436"></span>#FA6436</div>
     </div>
     <div class="ls-panel ls-studio">${bar('Alpine · Poster 01', ['sliders','share'])}
       <div class="ls-photo">
          <div class="ls-edition">${icon('studio')} Field journal <span>Volume 01</span></div>
          <div class="ls-cover">Alpine</div>
          <div class="ls-folio"><span>46°31′ N &nbsp; 12°03′ E</span><span>Dolomites, Italy</span></div>
       </div>
     </div>`,
    `<div class="ls-panel ls-notes">${bar('Notes',['layout','pen','share'])}
      <div class="ls-docs"><span>Alpine shoot</span><span>Color studies</span><span>Locations</span><span>Shot list</span><span>Gear</span></div>
      <div class="ls-paper"><div class="ls-date">Monday, June 8 &nbsp;·&nbsp; 9:41 AM</div>
        <strong>Alpine shoot</strong>
        <div>Capture the first light on the ridgeline.</div>
        <div class="ls-note-photo"></div>
        <div class="ls-check">${icon('tick')} Pick up film</div>
        <div class="ls-check">${icon('tick')} Pack lenses and tripod</div>
        <div class="ls-check"><span></span> Meet at the trailhead</div>
      </div>
    </div>`,
    `<div class="ls-panel ls-music">${bar('Music',['bars','search'])}
      <div class="ls-album"><div>High<br>country.</div></div>
      <div class="ls-tracks"><span>FIELD RECORDINGS</span><strong>High country</strong>
        ${songs.map(([title,time],i)=>`<div>${i===0 ? icon('bars') : '<span>0'+(i+1)+'</span>'}${title}<span>${time}</span></div>`).join('')}
      </div>
      <div class="ls-wave">${Array.from({length:96},(_,i)=>`<i style="--amp:${Math.floor(16+Math.abs(Math.sin(i*.4)*Math.cos(i*1.7))*84)}%"></i>`).join('')}</div>
    </div>`,
    `<div class="ls-panel ls-calendar">${bar('Calendar',['plus','search'])}
      <div class="ls-month">June <span>2026</span><span>${icon('arrow')} Today ${icon('arrow')}</span></div>
      <div class="ls-week">${week.map((day,i)=>`<span>${day} <b>${8+i}</b></span>`).join('')}</div>
      <div class="ls-grid">${events.map(([event,x,y,d],i)=>`<span class="ls-day${i%4}" style="grid-area:${y}/${x}/span ${d}/span 1">${event}</span>`).join('')}</div>
    </div>`
  ];
  class LatticeStage extends HTMLElement {
    connectedCallback(){
      if(this.desk) return;
      this.innerHTML = `<div class="ls-desk" role="group" aria-label="Interactive Stage desktop">
        <div class="ls-menu" aria-hidden="true"><img src="icon.png" alt=""><b>Studio</b><span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span><span></span>${icon('battery')}${icon('wifi')}${icon('search')}<span>Mon Jun 8 &nbsp; 9:41 AM</span></div>
        ${windows.map((content,i)=>`<div aria-hidden="true" class="ls-scene ls-s${i}">${content}</div>`).join('')}
        <div class="ls-hint" aria-hidden="true"></div>
        <div class="ls-strip" role="group" aria-label="Choose a window group. Shift-click another group or drag it up to combine.">
        ${windows.map((content,i)=>`<button type="button" class="ls-btn" aria-label="${names[i]}" aria-pressed="false">
          <span class="ls-tooltip" aria-hidden="true">${names[i]}</span>
          <span class="ls-thumb" aria-hidden="true"><span class="ls-mini ls-s${i}">${content}</span>${badge(i)}</span>
        </button>`).join('')}
        </div><span class="ls-live" aria-live="polite"></span>
      </div>`;
      this.desk=this.firstElementChild;
      this.scenes=[...this.querySelectorAll('.ls-scene')];
      this.buttons=[...this.querySelectorAll('.ls-btn')];
      this.buttons.forEach((btn,i)=>{
        btn.addEventListener('click', e=>{
          if (this.dragged && e.detail) return;
          if(e.shiftKey) this.combine(i);
          else this.select(i);
        });
        btn.addEventListener('keydown', e=>{
          if(e.key==='Escape') this.reset();
          if(!['ArrowRight','ArrowLeft'].includes(e.key)) return;
          e.preventDefault();
          const n=(i+(e.key==='ArrowRight'?1:3))%4;
          this.buttons[n].focus({preventScroll:true}); this.select(n);
        });
        btn.addEventListener('pointerdown',e=>this.drag(e,btn,i));
      });
      this.querySelectorAll('.ls-scene .ls-bar').forEach(bar=>{
        bar.addEventListener('pointerdown', e=>this.moveWindow(e,bar));
      });
      this.reset();
    }
    moveWindow(e,bar){
      if(!e.isPrimary||e.button!==0||this.partner!==null)return;
      const panel=bar.parentElement;
      const scene=panel.parentElement;
      const u=this.desk.offsetWidth/100;
      const startX=panel.offsetLeft, startY=panel.offsetTop;
      const right=99-panel.offsetWidth/u, bottom=43-panel.offsetHeight/u;
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      scene.querySelectorAll('.ls-panel').forEach(p=>p.style.zIndex='');
      panel.style.zIndex='1';
      bar.setPointerCapture(e.pointerId);
      bar.onpointermove=p=>{
        if(scene.dataset.pos!=='full')return;
        panel.style.left=clamp((startX+p.clientX-e.clientX)/u,1,right)+'cqw';
        panel.style.top=clamp((startY+p.clientY-e.clientY)/u,3.4,bottom)+'cqw';
      };
      bar.onlostpointercapture=()=>{bar.onpointermove=bar.onlostpointercapture=null};
    }
    drag(e,btn,i){
      if(!e.isPrimary || e.button!==0) return;
      this.dragged=false;
      if(i===this.index) return;
      const thumb=btn.querySelector('.ls-thumb');
      const hint=this.querySelector('.ls-hint');
      const threshold=this.desk.offsetHeight*.12;
      hint.textContent=this.partner===i?'Release to separate':'Release to combine';
      let drop=false;
      btn.setPointerCapture(e.pointerId);
      btn.onpointermove=p=>{
        const dx=p.clientX-e.clientX,dy=p.clientY-e.clientY;
        if(Math.hypot(dx,dy)<6&&!this.dragged)return;
        this.dragged=true;
        btn.classList.add('ls-drag');
        thumb.style.transform=`translate(${dx}px,${dy}px) scale(1.16)`;
        drop=dy < -threshold;
        hint.classList.toggle('ls-drop', drop);
      };
      btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=p=>{
        btn.onpointerup=btn.onpointercancel=btn.onpointermove=btn.onlostpointercapture=null;
        hint.classList.remove('ls-drop'); btn.classList.remove('ls-drag');
        thumb.style.transform='';
        if(drop && p.type==='pointerup')this.combine(i);
      };
    }
    reset(){
      this.querySelectorAll('.ls-scene .ls-panel').forEach(panel=>panel.removeAttribute('style'));
      this.show(0,null);
    }
    select(index){
      if(!Number.isInteger(index)||!names[index]) return;
      this.show(index,null);
    }
    combine(index){
      if(index===undefined) index=this.partner??((this.index+1)%4);
      if(!Number.isInteger(index)||!names[index])return;
      this.show(this.index,index===this.index||index===this.partner?null:index);
    }
    show(index,partner){
      if(!this.desk)return;
      this.index=index;
      this.partner=partner;
      const combined=partner!==null;
      if(combined)this.querySelectorAll('.ls-scene .ls-panel').forEach(panel=>panel.removeAttribute('style'));
      this.querySelector('.ls-menu b').textContent=names[index];
      this.querySelector('.ls-live').textContent=combined ? names[index]+' and '+names[partner]+' combined' : names[index]+' selected';
      this.scenes.forEach((scene,i)=>{
        const open=i===index||i===partner;
        const btn=this.buttons[i];
        scene.dataset.pos=!open?'away':!combined?'full':i===index?'left':'right';
        btn.setAttribute('aria-pressed',String(open));
      });
      this.dispatchEvent(new CustomEvent('stagechange',{bubbles:true,detail:{index,partner,combined}}));
    }
  }
  customElements.define('lattice-stage',LatticeStage);
})();
