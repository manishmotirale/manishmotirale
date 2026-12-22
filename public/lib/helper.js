// Original XP-style Desktop Helper ("PixelCRT — Portfolio Helper").
// Answers predefined questions strictly from /data/site.json (via sitePromise) and /lib/resume-data.js.
// Zero paid/external APIs, zero invented facts, 100% original vector mascot art.

import resume from './resume-data.js';

const HELPER_CSS = `
#mm-helper {
  position: fixed;
  right: 14px;
  bottom: 38px;
  z-index: 9500;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  font: 12px/1.42 Tahoma, Verdana, sans-serif;
  pointer-events: none;
}
#mm-helper[hidden] { display: none !important; }
.kz-wait #mm-helper,
html.kz-mode-boot #mm-helper,
html.kz-mode-login #mm-helper { display: none; }

#mm-helper .mh-dock {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px 5px 7px;
  border-radius: 18px;
  border: 2px solid #0831d9;
  background: linear-gradient(180deg, #ffffef 0%, #f4efd2 100%);
  color: #0f2454;
  box-shadow: 0 6px 18px rgba(0,0,0,0.42);
  cursor: pointer;
  font: bold 11.5px Tahoma, Verdana, sans-serif;
  transition: transform 0.14s ease;
}
#mm-helper .mh-dock:hover { transform: translateY(-2px); background: #fffff6; }
#mm-helper .mh-dock:focus-visible { outline: 2px solid #ff9c38; outline-offset: 2px; }

#mm-helper .mh-balloon {
  pointer-events: auto;
  position: relative;
  width: min(372px, calc(100vw - 28px));
  max-height: min(470px, calc(100vh - 110px));
  display: flex;
  flex-direction: column;
  background: #ffffe1;
  color: #141414;
  border: 1.5px solid #1c1c1c;
  border-radius: 9px;
  box-shadow: 3px 5px 18px rgba(0,0,0,0.45);
  overflow: hidden;
}
#mm-helper .mh-balloon[hidden] { display: none !important; }

#mm-helper .mh-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 9px;
  background: linear-gradient(180deg, #1b65e6 0%, #0d46b8 100%);
  color: #fff;
  font-weight: bold;
  font-size: 12px;
}
#mm-helper .mh-head-left {
  display: flex;
  align-items: center;
  gap: 6px;
}
#mm-helper .mh-close {
  all: unset;
  cursor: pointer;
  width: 19px;
  height: 19px;
  border-radius: 3px;
  background: #d9442c;
  border: 1px solid rgba(255,255,255,0.85);
  color: #fff;
  text-align: center;
  line-height: 17px;
  font-weight: bold;
  font-size: 11px;
}
#mm-helper .mh-close:hover { filter: brightness(1.1); }

#mm-helper .mh-answer {
  padding: 10px 12px;
  overflow-y: auto;
  max-height: 225px;
  border-bottom: 1px solid #d9d4b4;
  background: #ffffe8;
}
#mm-helper .mh-ans-title {
  margin: 0 0 5px;
  font-size: 12.5px;
  font-weight: bold;
  color: #0b2e78;
}
#mm-helper .mh-ans-body {
  margin: 0;
  font-size: 11.8px;
  color: #1f2430;
  white-space: pre-line;
}
#mm-helper .mh-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
}
#mm-helper .mh-cta {
  cursor: pointer;
  font: bold 11px Tahoma, Verdana, sans-serif;
  padding: 3px 8px;
  border-radius: 3px;
  border: 1px solid #0b3ea8;
  background: linear-gradient(180deg, #eef4ff 0%, #d2e2ff 100%);
  color: #0a2868;
  text-decoration: none;
}
#mm-helper .mh-cta:hover { background: #dceaff; }

#mm-helper .mh-qs {
  padding: 8px 10px 10px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: #faf6d8;
}
#mm-helper .mh-qs-lbl {
  font-size: 10.5px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #5b5538;
}
#mm-helper .mh-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
#mm-helper .mh-q {
  cursor: pointer;
  font: 11px Tahoma, Verdana, sans-serif;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #8a825c;
  background: #fff;
  color: #1b2436;
  text-align: left;
}
#mm-helper .mh-q:hover {
  border-color: #0d46b8;
  background: #eef4ff;
  color: #0a2768;
}
#mm-helper .mh-q.active {
  border-color: #0d46b8;
  background: #1b58d6;
  color: #fff;
  font-weight: bold;
}

@media (prefers-reduced-motion: reduce) {
  #mm-helper .mh-dock { transition: none; }
}
`;

// 100% original retro CRT monitor buddy SVG (no Clippy or OS mascot assets)
const MASCOT_SVG = `<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
  <rect x="4" y="6" width="24" height="19" rx="3.5" fill="#d8cfb8" stroke="#2c3545" stroke-width="1.6"/>
  <rect x="7" y="9" width="18" height="12" rx="2" fill="#0d2a58" stroke="#1b4ca8" stroke-width="1.1"/>
  <circle cx="12.5" cy="14.5" r="1.8" fill="#5ef2a8"/>
  <circle cx="19.5" cy="14.5" r="1.8" fill="#5ef2a8"/>
  <path d="M12.5 18.2q3.5 2.2 7 0" fill="none" stroke="#5ef2a8" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="23" cy="22.5" r="1" fill="#37c948"/>
  <path d="M11 25h10l2 3H9z" fill="#b7ad95" stroke="#2c3545" stroke-width="1.3"/>
  <path d="M16 2v4" stroke="#2c3545" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="16" cy="2" r="1.6" fill="#ff9c38"/>
</svg>`;

function ensureCss() {
  if (document.getElementById('mm-helper-css')) return;
  const st = document.createElement('style');
  st.id = 'mm-helper-css';
  st.textContent = HELPER_CSS;
  document.head.appendChild(st);
}

export function createDesktopHelper({ sitePromise, openApp, startTour }) {
  ensureCss();

  let siteData = { settings: {}, projects: [] };
  let activeKey = 'who';

  const root = document.createElement('div');
  root.id = 'mm-helper';
  root.hidden = true;

  const balloon = document.createElement('section');
  balloon.className = 'mh-balloon';
  balloon.setAttribute('role', 'dialog');
  balloon.setAttribute('aria-label', 'Manish XP Portfolio Helper');
  balloon.hidden = true;

  balloon.innerHTML = `
    <div class="mh-head">
      <div class="mh-head-left">${MASCOT_SVG}<span>PixelCRT · Manish XP Helper</span></div>
      <button type="button" class="mh-close" aria-label="Minimize helper">✕</button>
    </div>
    <div class="mh-answer">
      <h4 class="mh-ans-title" data-k="title"></h4>
      <p class="mh-ans-body" data-k="body"></p>
      <div class="mh-ctas" data-k="ctas"></div>
    </div>
    <div class="mh-qs">
      <div class="mh-qs-lbl">Ask a predefined question (offline · verified data)</div>
      <div class="mh-chips" data-k="questions"></div>
      <div class="mh-qs-lbl" style="margin-top:4px">Inspect a specific project</div>
      <div class="mh-chips" data-k="projects"></div>
    </div>
  `;

  const dockBtn = document.createElement('button');
  dockBtn.type = 'button';
  dockBtn.className = 'mh-dock';
  dockBtn.setAttribute('aria-expanded', 'false');
  dockBtn.innerHTML = `${MASCOT_SVG}<span>Ask Helper</span>`;

  root.append(balloon, dockBtn);
  document.body.appendChild(root);

  const titleEl = balloon.querySelector('[data-k="title"]');
  const bodyEl = balloon.querySelector('[data-k="body"]');
  const ctasEl = balloon.querySelector('[data-k="ctas"]');
  const qsEl = balloon.querySelector('[data-k="questions"]');
  const projsEl = balloon.querySelector('[data-k="projects"]');

  const QUESTIONS = [
    {
      key: 'who',
      label: 'Who is he?',
      answer() {
        const st = siteData.settings || {};
        return {
          title: resume.name,
          body: `${st.role || resume.tagline}\nLocation: ${st.location || resume.location}\n\n${st.about || resume.summary}`,
          ctas: [
            { label: 'About Me', run: () => openApp('about') },
            { label: '▶ 30s Guided Tour', run: () => { setOpen(false); startTour && startTour(); } },
          ],
        };
      },
    },
    {
      key: 'cgpa',
      label: 'CGPA & Education',
      answer() {
        const lines = (resume.education || []).map((e) => `• ${e.title} — ${e.org} (${e.dates})${e.note ? `\n  ${e.note}` : ''}`);
        return {
          title: 'Education & Academic Standing',
          body: lines.join('\n\n'),
          ctas: [{ label: 'Open My Resume', run: () => openApp('resume') }],
        };
      },
    },
    {
      key: 'projects',
      label: 'Top Projects',
      answer() {
        const list = (siteData.projects || []).filter((p) => p && p.visible !== false);
        const summary = list
          .slice(0, 6)
          .map((p, i) => `${i + 1}. ${p.title}${p.liveUrl ? ' [LIVE]' : ''}`)
          .join('\n');
        return {
          title: `Verified Engineering Projects (${list.length} total)`,
          body: `${summary}\n\nPick any project chip below for its Problem / What I Built / Outcome breakdown, or browse all ${list.length} in My Projects.`,
          ctas: [{ label: 'Open My Projects', run: () => openApp('projects') }],
        };
      },
    },
    {
      key: 'experience',
      label: 'Internship Experience',
      answer() {
        const exp = (resume.experience || [])
          .map((e) => `${e.title} — ${e.org} (${e.location} · ${e.dates})\n` + (e.bullets || []).map((b) => `• ${b}`).join('\n'))
          .join('\n\n');
        return {
          title: 'Work Experience',
          body: exp || 'See My Resume for full experience details.',
          ctas: [{ label: 'Open My Resume', run: () => openApp('resume') }],
        };
      },
    },
    {
      key: 'skills',
      label: 'Technical Skills',
      answer() {
        const sk = (resume.skills || []).map((g) => `• ${g.label}: ${g.items.join(', ')}`).join('\n');
        return {
          title: 'Technical Stack & Core CS',
          body: sk,
          ctas: [{ label: 'View Projects', run: () => openApp('projects') }],
        };
      },
    },
    {
      key: 'awards',
      label: 'Awards & Leadership',
      answer() {
        const lead = (resume.leadership || []).map((l) => `• ${l.title} (${l.dates}) — ${l.org}`);
        const hon = (resume.honors || []).map((h) => `• ${h}`);
        return {
          title: 'Honors, Hackathons & Campus Leadership',
          body: [...lead, ...hon].join('\n'),
          ctas: [{ label: 'About Me', run: () => openApp('about') }],
        };
      },
    },
    {
      key: 'contact',
      label: 'Contact & CV PDF',
      answer() {
        const st = siteData.settings || {};
        return {
          title: `Connect with ${resume.name}`,
          body:
            `Email: ${st.contactEmail || 'manishmotirale@gmail.com'}\n` +
            `GitHub: ${st.github || 'https://github.com/manishmotirale'}\n` +
            `LinkedIn: ${st.linkedin || 'https://www.linkedin.com/in/manish-motirale'}\n` +
            `LeetCode: ${st.leetcode || 'https://leetcode.com/u/manish_is_here'}`,
          ctas: [
            { label: 'Contact Me', run: () => openApp('contact') },
            { label: 'Download CV (PDF)', href: st.resumePdfUrl || '/data/Manish_Motirale_CV.pdf', download: 'Manish_Motirale_Resume.pdf' },
          ],
        };
      },
    },
  ];

  function renderProjectAnswer(proj) {
    return {
      title: proj.title,
      body:
        `Problem: ${proj.problem || proj.description}\n\n` +
        `What I Built: ${proj.built || ''}\n\n` +
        `Outcome: ${proj.result || ''}\n\n` +
        `Stack: ${(proj.tech || []).join(' · ')}`,
      ctas: [
        { label: 'Open in Manish Explorer', run: () => openApp('browser', { projectId: proj.id }) },
        ...(proj.liveUrl ? [{ label: 'Live App ↗', href: proj.liveUrl }] : []),
        ...(proj.repoUrl ? [{ label: 'GitHub ↗', href: proj.repoUrl }] : []),
      ],
    };
  }

  function paintAnswer(key) {
    activeKey = key;
    let ans = null;
    if (key.startsWith('proj:')) {
      const pid = key.slice(5);
      const p = (siteData.projects || []).find((x) => x.id === pid);
      if (p) ans = renderProjectAnswer(p);
    }
    if (!ans) {
      const q = QUESTIONS.find((x) => x.key === key) || QUESTIONS[0];
      activeKey = q.key;
      ans = q.answer();
    }

    titleEl.textContent = ans.title;
    bodyEl.textContent = ans.body;
    ctasEl.textContent = '';
    (ans.ctas || []).forEach((c) => {
      if (c.href) {
        const a = document.createElement('a');
        a.className = 'mh-cta';
        a.href = c.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        if (c.download) a.download = c.download;
        a.textContent = c.label;
        ctasEl.appendChild(a);
      } else {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mh-cta';
        b.textContent = c.label;
        b.addEventListener('click', () => c.run());
        ctasEl.appendChild(b);
      }
    });

    balloon.querySelectorAll('.mh-q').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.qkey === activeKey);
    });
  }

  function buildChips() {
    qsEl.textContent = '';
    QUESTIONS.forEach((q) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mh-q';
      b.dataset.qkey = q.key;
      b.textContent = q.label;
      b.addEventListener('click', () => paintAnswer(q.key));
      qsEl.appendChild(b);
    });

    projsEl.textContent = '';
    ((siteData && siteData.projects) || [])
      .filter((p) => p && p.visible !== false)
      .forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mh-q';
        b.dataset.qkey = 'proj:' + p.id;
        b.textContent = p.title.split('—')[0].trim();
        b.addEventListener('click', () => paintAnswer('proj:' + p.id));
        projsEl.appendChild(b);
      });
  }

  function setOpen(on) {
    balloon.hidden = !on;
    dockBtn.setAttribute('aria-expanded', String(on));
    if (on) paintAnswer(activeKey);
  }

  dockBtn.addEventListener('click', () => setOpen(balloon.hidden));
  balloon.querySelector('.mh-close').addEventListener('click', () => setOpen(false));

  Promise.resolve(sitePromise)
    .then((s) => {
      if (s && typeof s === 'object') siteData = s;
      buildChips();
      paintAnswer(activeKey);
    })
    .catch(() => {
      buildChips();
      paintAnswer(activeKey);
    });

  return {
    showDock() {
      if (new URLSearchParams(location.search).has('shot')) return;
      root.hidden = false;
    },
    hideDock() {
      setOpen(false);
      root.hidden = true;
    },
    open(key) {
      root.hidden = false;
      if (key) activeKey = key;
      setOpen(true);
    },
    close() {
      setOpen(false);
    },
  };
}
