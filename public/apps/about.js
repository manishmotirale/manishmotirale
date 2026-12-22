// About Me: who Manish Aadhar Motirale is, at a glance, for recruiters and engineers.
import { h, setupRoot, iconSVG } from './projects.kit.js';
import resume from '../lib/resume-data.js';

// Original voxel fallback portrait: a developer in glasses coding at a laptop.
const PORTRAIT = [
  '.......hhhhhh.......',
  '.....hhhhhhhhhh.....',
  '....hhHHhhhhhhhhh...',
  '...hhhhhhhhhhhhhhh..',
  '...hhhsssssssssshh..',
  '...hhsgGGGGgGggssh..',
  '...hhsgeegssgeegsh..',
  '...hhhsssssssssshh..',
  '....hhsssssssssshh..',
  '.....hhsssmmssshh...',
  '......hhhhhhhhhh....',
  '.......SssssssS.....',
  '...bbbbwwwwwwwwbbbb.',
  '..bbbbbbwwwwwwbbbbbb',
  '.bbbbbbbbwwwwbbbbbbb',
  '.bbbbbbLLLLLLLLbbbbb',
  '.bbbbbLLccccccLLbbbb',
  '.bbbbbLLccGGccLLbbbb',
  '.bbbbbLLLLLLLLLLbbbb',
  'bbbbbbbbbbbbbbbbbbbb',
];
const PAL = {
  h: '#1f1a18', H: '#3c322e', s: '#b97a4c', S: '#94582f',
  g: '#d9e3f0', G: '#9fb2cc', e: '#1c222b', m: '#7a452a',
  b: '#1f2937', w: '#f8fafc', L: '#475569', c: '#1e3a8a',
};

export function drawPortrait(px = 96) {
  const dpr = Math.min(2, window.devicePixelRatio || 1) || 1;
  const c = document.createElement('canvas');
  c.width = px * dpr; c.height = px * dpr;
  c.style.width = px + 'px'; c.style.height = px + 'px';
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'Voxel portrait of Manish Aadhar Motirale');
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  const sky = g.createLinearGradient(0, 0, 0, px);
  sky.addColorStop(0, '#2f7cf0'); sky.addColorStop(.62, '#8cc3ff'); sky.addColorStop(1, '#d8edff');
  g.fillStyle = sky; g.fillRect(0, 0, px, px);
  const cell = Math.floor(px / 22);
  const cols = Math.ceil(px / cell);
  for (let x = 0; x < cols; x++) {
    const top = Math.round(px * 0.66 + Math.sin(x * 0.42 + 1.2) * cell * 1.4);
    for (let y = top; y < px; y += cell) {
      g.fillStyle = ((x + Math.floor(y / cell)) % 3 === 0) ? '#46ad35' : '#3c9d2c';
      g.fillRect(x * cell, y, cell, cell);
    }
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x * cell, top, cell, 1);
  }
  const ox = Math.round((px - 20 * cell) / 2), oy = px - 20 * cell;
  PORTRAIT.forEach((row, r) => [...row].forEach((ch, i) => {
    const col = PAL[ch]; if (!col) return;
    const x = ox + i * cell, y = oy + r * cell;
    g.fillStyle = col; g.fillRect(x, y, cell, cell);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y, cell, 1);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, y + cell - 1, cell, 1);
  }));
  return c;
}

const BADGES = {
  avishkar: `<svg viewBox="0 0 32 32" width="32" height="32"><defs><linearGradient id="mmab1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe270"/><stop offset="1" stop-color="#d48c08"/></linearGradient></defs>
    <path d="M9 5h14v7a7 7 0 0 1-14 0z" fill="url(#mmab1)" stroke="#8c5a00" stroke-width="1.3"/>
    <path d="M9 7H5.5a2.5 2.5 0 0 0 0 5H9M23 7h3.5a2.5 2.5 0 0 1 0 5H23" fill="none" stroke="#b87804" stroke-width="1.6"/>
    <rect x="14" y="19" width="4" height="5" fill="#c78506"/><rect x="10" y="24" width="12" height="3.5" rx="1" fill="#3a4354" stroke="#1f2530"/></svg>`,
  intern: `<svg viewBox="0 0 32 32" width="32" height="32"><defs><linearGradient id="mmab2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7db8ff"/><stop offset="1" stop-color="#1f5fd0"/></linearGradient></defs>
    <rect x="3" y="5" width="26" height="20" rx="2" fill="#fff" stroke="#2c5aa0" stroke-width="1.4"/>
    <rect x="3" y="5" width="26" height="5" rx="1.5" fill="url(#mmab2)"/>
    <path d="M11 14l-3.5 3L11 20M21 14l3.5 3L21 20M17.5 13l-3 8" fill="none" stroke="#1f5fd0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  gemini: `<svg viewBox="0 0 32 32" width="32" height="32"><defs><linearGradient id="mmab3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4796ff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
    <path d="M16 3C16 11 21 16 29 16C21 16 16 21 16 29C16 21 11 16 3 16C11 16 16 11 16 3Z" fill="url(#mmab3)" stroke="#2952a3" stroke-width="1.1"/></svg>`,
  academics: `<svg viewBox="0 0 32 32" width="32" height="32">
    <path d="M16 5L3 11.5L16 18L29 11.5L16 5Z" fill="#2b5fc7" stroke="#16397a" stroke-width="1.3"/>
    <path d="M8 14.5v6.5c0 2.4 3.6 4.5 8 4.5s8-2.1 8-4.5v-6.5" fill="#dce8ff" stroke="#2b5fc7" stroke-width="1.3"/>
    <path d="M27 12.5v8" stroke="#e09f1f" stroke-width="1.8" stroke-linecap="round"/></svg>`,
};

export default {
  id: 'about',
  title: 'About Me',
  icon: 'about',
  size: [680, 600],
  minSize: [360, 320],
  single: true,
  resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    const nameEl = h('h1', { class: 'ab-name', text: resume.name });
    const nickEl = h('span', { class: 'ab-nick', text: '9.02 CGPA · SPPU' });
    const roleEl = h('p', { class: 'ab-role', text: resume.tagline.replace(/\s*\|\s*/g, ' · ') });
    const locEl = h('p', { class: 'ab-loc' }, h('span', { class: 'ab-pin', 'aria-hidden': 'true' }), h('span', { text: resume.location }));
    const bioEl = h('p', { class: 'ab-bio', text: resume.summary });

    const cards = resume.highlights.map((hl) => h('article', { class: 'ab-card' },
      h('span', { class: 'ab-badge', html: BADGES[hl.key] || '' }),
      h('div', { class: 'ab-card-text' }, h('h3', { text: hl.title }), h('p', { text: hl.text }))));

    const chips = resume.chips.map((c) => h('li', { class: 'ab-chip', text: c }));

    const btnResume = h('button', { class: 'xp-btn default', type: 'button' }, h('span', { html: iconSVG('doc', 16) }), 'Open My Resume');
    const btnProjects = h('button', { class: 'xp-btn', type: 'button' }, h('span', { html: iconSVG('folder', 16) }), 'View My Projects');
    const btnContact = h('button', { class: 'xp-btn', type: 'button' }, h('span', { html: iconSVG('mail', 16) }), 'Contact Me');
    const btnGithub = h('button', { class: 'xp-btn', type: 'button' }, h('span', { html: iconSVG('globe', 16) }), 'GitHub');
    const btnLinked = h('button', { class: 'xp-btn', type: 'button' }, h('span', { html: iconSVG('linkedin', 16) }), 'LinkedIn');
    const btnLeet = h('button', { class: 'xp-btn', type: 'button' }, h('span', { html: iconSVG('computer', 16) }), 'LeetCode');

    btnResume.addEventListener('click', () => ctx.openApp('resume'));
    btnProjects.addEventListener('click', () => ctx.openApp('projects'));
    btnContact.addEventListener('click', () => ctx.openApp('contact'));

    let ghUrl = 'https://github.com/manishmotirale';
    let liUrl = 'https://www.linkedin.com/in/manish-motirale';
    let lcUrl = 'https://leetcode.com/u/manish_is_here';
    btnGithub.addEventListener('click', () => window.open(ghUrl, '_blank', 'noopener'));
    btnLinked.addEventListener('click', () => window.open(liUrl, '_blank', 'noopener'));
    btnLeet.addEventListener('click', () => window.open(lcUrl, '_blank', 'noopener'));

    const avatar = h('div', { class: 'ab-avatar' });
    const img = h('img', {
      src: '/images/manish-portrait.jpg',
      alt: 'Studio portrait of Manish Aadhar Motirale',
      style: { width: '96px', height: '96px', objectFit: 'cover', objectPosition: 'top', display: 'block', borderRadius: '4px' },
    });
    img.addEventListener('error', () => { avatar.textContent = ''; avatar.append(drawPortrait(96)); }, { once: true });
    avatar.append(img);

    root.append(
      h('div', { class: 'ab-scroll' },
        h('header', { class: 'ab-head' },
          avatar,
          h('div', { class: 'ab-id' }, h('div', { class: 'ab-nameline' }, nameEl, nickEl), roleEl, locEl)),
        h('div', { class: 'ab-body' },
          h('section', { class: 'ab-sec' }, h('h2', { text: 'About me' }), bioEl),
          h('section', { class: 'ab-sec' }, h('h2', { text: 'Highlights' }), h('div', { class: 'ab-cards' }, cards)),
          h('section', { class: 'ab-sec' }, h('h2', { text: 'Core stack & skills' }), h('ul', { class: 'ab-chips' }, chips)))),
      h('footer', { class: 'ab-actions' }, btnResume, btnProjects, btnContact, btnGithub, btnLinked, btnLeet));

    let alive = true;
    ctx.site.then((site) => {
      if (!alive) return;
      const s = (site && site.settings) || {};
      if (s.displayName) nameEl.textContent = s.displayName;
      if (s.role) roleEl.textContent = s.role;
      if (s.location) locEl.lastChild.textContent = s.location;
      if (s.about) bioEl.textContent = s.about;
      if (s.github) ghUrl = s.github;
      if (s.linkedin) liUrl = s.linkedin;
      if (s.leetcode) lcUrl = s.leetcode;
    }).catch(() => {});

    return {
      unmount() { alive = false; bag.dispose(); },
      onFocus() {},
    };
  },
};
