(() => {
  const layouts = [
    ['Left half', '←', 'ArrowLeft', 0, 2],
    ['Right half', '→', 'ArrowRight', 1, 2],
    ['Left third', 'D', 'KeyD', 0, 3],
    ['Center third', 'F', 'KeyF', 1, 3],
    ['Right third', 'G', 'KeyG', 2, 3],
    ['Maximize', '↩', 'Enter', 0, 1]
  ];
  const diagram = (column, count) => {
    const w = 24 / count;
    return `<svg viewBox="0 0 26 20" aria-hidden="true">${Array.from({ length: count }, (_, i) =>
      `<rect x="${2 + i*w}" y="2" width="${w - 2}" height="16" rx="1.65" stroke="currentColor" stroke-width="1.3" fill="${column === i ? 'currentColor' : 'none'}" opacity="${column === i ? 1 : .65}"/>`
    ).join('')}</svg>`;
  };

  // The viewBox crops from the sides like a full-bleed poster as the window resizes.
  const print = `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sp-dawn" x2="0" y2="1">
        <stop stop-color="#ffce90"/><stop offset=".65" stop-color="#fff0c1"/><stop offset=".76" stop-color="#f39969"/>
      </linearGradient>
      <linearGradient id="sp-lake" x2="0" y2="1">
        <stop stop-color="#ffaf80"/><stop offset=".55" stop-color="#509bc0"/><stop offset="1" stop-color="#24528c"/>
      </linearGradient>
    </defs>
    <path fill="url(#sp-dawn)" d="M0 0h400v480H0z"/>
    <circle cx="200" cy="238" r="92" fill="#fa4724"/>
    <g fill="#fff5d6" class="sp-cloud">
      <path d="M-35 175h178q-4-8-19-9-7-9-31-7-22-26-54-6-28-1-35 17h-39zM109 182h43l18 3h-61z"/>
      <path d="M235 214h213v-24l-45-7q-24-18-59 4-24-2-29 13h-40l-5 7h41l-18 4z"/>
    </g>
    <path fill="#d27a68" d="m0 265 51-17 24 5 32-5 58 19 95-2 35-13 20 5 47-16 38 8v90H0z"/>
    <path fill="#486cb0" d="M-20 309q127-22 187-75l17-15 21-1 29 22q59 43 186 69v30H-20z"/>
    <path fill="#214789" d="m108 278 80-48 2-1-22 35 48-25-11-21 29 22q59 43 186 69v30H55z"/>
    <path fill="#fff5d6" d="m129 262 55-43 21-1 52 38-41-19 14 17-27-18 3 9-14-13-17 19 6-14-28 19 10-12z"/>
    <path fill="#17365c" d="m0 261 77 18 31 17 55 14 32 14 47-4 48-27 43-2 67-30v99H0z"/>
    <path fill="url(#sp-lake)" d="M0 327h400v153H0z"/>
    <path fill="#ffe49c" d="M150 330h128l-9 3H151zM94 340h104l20 3H94zM225 349h72l-11 2h-61zM125 356h102l-22 3h-80zM172 369h79l-6 2h-91z"/>
    <path fill="#0b244b" d="M0 299q42 4 55 21l36 18 4 4-95 3zm400 8-55 9-45 17 26 2h74zM0 347l80 16 16 14 45 10 9 6-150 5zm400 14-56 6-28 16-58 14-10 4 152 4z"/>
    <g fill="#0b244b" transform="translate(216 368)">
      <path d="M-15 0h30l-6 4H-8zM0-24 1-2h-11z"/><path fill="#fff0c1" d="m3-19 8 17H3z"/>
    </g>
    <g stroke="#162e4d" stroke-width="2.5" fill="none"><path d="M158 187q12 1 16 7 1-7 11-10M177 173q7 1 10 5 1-5 7-6"/></g>
  </svg>`;

  class SnapPlay extends HTMLElement {
    connectedCallback() {
      if (this.firstElementChild) return;
      const dots = '<i class="sp-dots"></i>';
      this.innerHTML = `
        <div class="sp-field">
          <div class="sp-notes" aria-hidden="true">
            <div class="sp-title">${dots} Notes</div>
            <div class="sp-sheet">
              <span>OCT 12 – 16</span><strong>Japan trip</strong>
              <div class="sp-list">${['Kyoto walks','Lake Kawaguchi','Tokyo by train','Print postcards'].map((note,i) =>
                `<div><b>${i < 2 ? '✓' : ''}</b>${note}</div>`).join('')}</div>
              <div class="sp-swatches"><i></i><i></i><i></i><i></i></div>
            </div>
          </div>
          <div class="sp-ghost"></div>
          <div class="sp-window" aria-hidden="true">
            <div class="sp-title">${dots} Preview</div>
            <div class="sp-poster">${print}<div><small>TRAVEL SERIES &nbsp; 01</small>Japan</div></div>
          </div>
        </div>
        <div class="sp-panel" role="group" aria-label="Snap the poster window">
          <span class="sp-active"></span>
          ${layouts.map(([title, key, , column, count],i) =>
            `<button type="button" title="${title} · ⌃⌥${key}" aria-label="${title}" aria-pressed="${i===0}">${diagram(column,count)}</button>`).join('')}
          <span class="sp-keys" role="status"></span>
        </div>`;
      const find = s => this.querySelector('.sp-' + s);
      const field = find('field'), win = find('window'), notes = find('notes'), ghost = find('ghost');
      const buttons = Array.from(this.querySelectorAll('button'));
      let active = 0, drag;
      const place = (el, start, size) => {
        el.style.left = 100 * start + '%';
        el.style.width = 100 * size + '%';
      };
      const set = index => {
        active = index;
        const [label, key,, col,n] = layouts[index];
        place(win, col/n, 1/n);
        win.dataset.side = n===1 || index===3 ? 'center' : col===0 ? 'left' : 'right';
        const right = col===0;
        place(notes, right ? 1/n : 0, (n-1)/n);
        notes.style.opacity = n===1 || index===3 ? 0 : 1;
        buttons.forEach((el,i) => el.setAttribute('aria-pressed',String(i===index)));
        find('active').style.transform = 'translateX('+100*index+'%)';
        find('keys').innerHTML = `<span>${label}</span>⌃⌥${key}`;
      };
      buttons.forEach((button,i) => button.onclick = () => set(i));
      this.onkeydown = e => {
        const shortcut = layouts.findIndex(l => l[2] === e.code);
        const dir = {ArrowLeft:-1,ArrowRight:1}[e.key];
        if (e.ctrlKey && e.altKey && shortcut>=0) set(shortcut);
        else if (dir) set((active+dir+layouts.length)%layouts.length);
        else return;
        e.preventDefault();
        buttons[active].focus({preventScroll:true});
      };
      win.onpointerdown = e => {
        if (e.button || drag) return;
        win.setPointerCapture(e.pointerId);
        drag = {id:e.pointerId,x:e.clientX,y:e.clientY,index:active};
      };
      win.onpointermove = e => {
        if (!drag || drag.id !== e.pointerId) return;
        if (!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4) return;
        drag.moved = true;
        field.classList.add('sp-dragging');
        const rect = field.getBoundingClientRect();
        const x = (e.clientX-rect.left)/rect.width, y = (e.clientY-rect.top)/rect.height;
        drag.index = y < .16 ? 5 : x < .22 ? 0 : x > .78 ? 1 : y > .67 ? (x < 1/3 ? 2 : x > 2/3 ? 4 : 3) : x < .5 ? 0 : 1;
        const [label,,,col,n] = layouts[drag.index];
        place(ghost,col/n,1/n);
        ghost.textContent = label;
        place(win,Math.min(.67,Math.max(-.1,x-.215)),.43);
        win.style.top = Math.min(53,Math.max(-7,y*100-19))+'%';
      };
      const finish = e => {
        if (drag?.id !== e.pointerId) return;
        field.classList.remove('sp-dragging');
        win.style.top = '';
        set(e.type==='pointerup' && drag.moved ? drag.index : active);
        drag = null;
      };
      win.onpointerup = win.onpointercancel = win.onlostpointercapture = finish;
      set(0);
    }
  }
  customElements.define('snap-play', SnapPlay);
})();
