// These small demos never access the screen, system clipboard or power controls.
(() => {
  const svg = (body, view = "0 0 24 24") =>
    `<svg viewBox="${view}" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const line = (path, width = 1.8) => svg(
    `<path d="${path}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const check = line("M5 12l5 5L20 7", 2.5);
  const camera = line("M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z");
  const pointer = svg('<path d="M5 2v19l5-5 3.6 7 4-2-4-7h7Z" fill="#161526" stroke="white" stroke-width="1.6" stroke-linejoin="round"/>');
  // Scope vector paint ids per illustration, including repeated elements on one page.
  let serial = 0;
  function art(view, shapes, gradients) {
    const prefix = "lt-art-" + serial++ + "-";
    const paints = gradients.map(([key, ...colors]) =>
      `<linearGradient id="${prefix + key}" x1="0" y1="0" x2="0.25" y2="1">${colors.map((color, i) =>
        `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`).join("");
    return svg(`<defs>${paints}</defs>${shapes.replaceAll("url(#", "url(#" + prefix)}`, view);
  }

  function sunset() {
    return art("0 0 320 228", `
      <path fill="url(#sky)" d="M0 0h320v228H0z"/>
      <circle cx="177" cy="92" r="41" fill="#ffefb7"/>
      <path d="M0 67Q19 70 46 89T112 106T202 116L320 120V228H0" fill="#ef8b69"/>
      <path d="M0 91C56 81 93 127 165 124S238 75 320 71V228H0" fill="#d65b58"/>
      <path d="M0 103C80 88 98 145 214 120S286 104 320 108V228H0" fill="#a04050"/>
      <path d="M0 129H320V228H0" fill="url(#water)"/>
      <path d="M134 130H217L193 132H161ZM157 135H198L193 136H164ZM166 139H193L173 141ZM181 143H167L187 144Z" fill="#ffe9ac"/>
      <path d="M0 93C48 118 64 112 93 139L123 147L0 152M320 93C288 114 249 108 234 132L203 138L320 142" fill="#69304e"/>
      <path d="M0 130C52 124 91 166 162 167S277 125 320 142V228H0" fill="#402443"/>
      <path d="M99 73q6-1 9 3 2-6 10-7M119 59q4 0 6 3 1-4 6-5M133 72q3 0 5 2 0-3 4-4" stroke="#5b3048" stroke-width="1.4" stroke-linecap="round"/>
    `, [["sky", "#ff8976", "#ffc791", "#ffe599"], ["water", "#ffa16f", "#da5758"]]).replace("<svg ", '<svg preserveAspectRatio="none" ');
  }

  class Tool extends HTMLElement {
    button(label, content) {
      this.innerHTML = `<button class="lt-tool" type="button" aria-label="${label}">${content}</button>`;
      return this.firstElementChild;
    }
  }

  class Capture extends Tool {
    connectedCallback() {
      if (this.firstElementChild) return;
      const button = this.button("Preview capturing a selection", `
        <span class="lt-screen">${sunset()}</span>
        <span class="lt-selection"><i></i><i></i><i></i><i></i>
          <span class="lt-measure">840 × 525</span>
          <span class="lt-pointer">${pointer}</span>
        </span>
        <span class="lt-photo">${sunset()}</span>
        <span class="lt-toolbar" role="status"><span>${camera} Capture</span><span>${check} Captured</span></span>`);
      button.onclick = () => {
        clearTimeout(this.wait);
        button.classList.remove("lt-shot");
        void button.offsetWidth;
        button.classList.add("lt-shot");
        this.wait = setTimeout(() => button.classList.remove("lt-shot"), 1750);
      };
    }
  }

  const clips = [
    `<span class="lt-word"><b>Field notes</b><span>Take the scenic route.</span></span>`,
    `<span class="lt-scene">${sunset()}</span>`,
    `<span class="lt-color"><i></i><b>#22AC84</b></span>`
  ];
  const names = ["Text", "Image", "Color"];
  class Clipboard extends Tool {
    connectedCallback() {
      if (this.firstElementChild) return;
      const button = this.button("Show the next sample clipboard item", `
        <span class="lt-deck">${clips.map((clip,i) => `<span class="lt-clip" data-position="${i}">${clip}</span>`).join("")}</span>
        <span class="lt-toolbar lt-film" aria-hidden="true">
          <span class="lt-marker"></span>
          <span class="lt-aa">Aa</span><span>${sunset()}</span><span class="lt-paint"></span>
        </span>
        <span class="lt-sr" role="status">Text, 1 of 3</span>`);
      const cards = button.querySelectorAll(".lt-clip");
      let active = 0;
      button.onclick = () => {
        active = (active + 1) % cards.length;
        cards.forEach((card, i) => card.dataset.position = (i - active + cards.length) % cards.length);
        button.style.setProperty("--lt-slot", active);
        button.querySelector(".lt-sr").textContent = names[active] + ", " + (active + 1) + " of 3";
      };
    }
  }

  function coffee() {
    return art("0 0 220 160", `
      <ellipse cx="110" cy="141" rx="75" ry="12" fill="#38218f" opacity=".16"/>
      <ellipse cx="110" cy="133" rx="77" ry="15" fill="#6056be"/>
      <ellipse cx="110" cy="130" rx="78" ry="15" fill="url(#saucer)" stroke="#faf9ff" stroke-width="1.5"/>
      <ellipse cx="110" cy="129" rx="55" ry="10" fill="#4934a6" opacity=".52"/>
      <path d="M153 79C203 51 194 111 148 110" stroke="#6956cb" stroke-width="16" stroke-linecap="round"/>
      <path d="M153 76C203 48 194 108 148 107" stroke="url(#mug)" stroke-width="14" stroke-linecap="round"/>
      <path d="M56 64Q57 130 98 133H122Q163 130 164 64Z" fill="url(#mug)"/>
      <path d="M62 78Q67 108 82 116" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".53"/>
      <ellipse cx="110" cy="64" rx="54" ry="14" fill="#fff"/>
      <ellipse cx="110" cy="64" rx="49" ry="10" fill="#9488d3"/>
      <ellipse cx="110" cy="66" rx="47" ry="8" fill="url(#brew)"/>
      <path d="M80 66q18-7 48-3m-7 6q10 0 16-3" stroke="#fdc28b" stroke-width="1.8" opacity=".85" stroke-linecap="round"/>
      <g fill="#4c3baa">
        <rect x="96" y="91" width="12" height="26" rx="3"/>
        <rect x="111" y="91" width="12" height="12" rx="3" opacity=".72"/>
        <rect x="111" y="106" width="12" height="11" rx="3" opacity=".46"/>
      </g>
      <g class="lt-steam" stroke="white" stroke-linecap="round" stroke-width="5">
        <path d="M91 43C100 34 83 31 92 21"/>
        <path d="M110 42C123 27 96 25 111 8"/>
        <path d="M129 43C138 34 121 31 130 21"/>
      </g>
      <g fill="white" class="lt-sparks">
        <path d="M39 28Q40 42 52 43Q40 44 39 58Q38 44 26 43Q38 42 39 28"/>
        <path d="M175 19Q176 30 185 31Q176 32 175 43Q174 32 165 31Q174 30 175 19"/>
      </g>
    `, [["mug","#fff","#dcd7ff","#9887ef"],["brew","#562c29","#ac623b"],["saucer","#ded6ff","#9282ed"]]);
  }
  class Awake extends Tool {
    connectedCallback() {
      if (this.firstElementChild) return;
      const button = this.button("Simulate Keep Awake", `
        <span class="lt-cup">${coffee()}<span class="lt-sleep">z<sup>z</sup></span></span>
        <span class="lt-toolbar">Keep Awake<i></i></span>`);
      button.setAttribute("aria-pressed","true");
      button.onclick = () => button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
    }
  }
  customElements.define("capture-play", Capture);
  customElements.define("clipboard-play", Clipboard);
  customElements.define("awake-play", Awake);
})();
