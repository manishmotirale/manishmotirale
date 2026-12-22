// Skippable 30-second Guided Tour for Manish XP (works in both the 3D Room and the full-screen XP Desktop).
// Reads facts strictly from site.json and resume-data.js:
// Stop 1 (0-6s):   9.02 / 10 CGPA & Academic Record @ DYPCOE Akurdi (SPPU)
// Stop 2 (6-12s):  Top Project #1 (MyCity)
// Stop 3 (12-18s): Top Project #2 (Api-Pilot)
// Stop 4 (18-24s): Top Project #3 (NexaChat)
// Stop 5 (24-30s): 2-Page Résumé & Direct PDF Download

import resume from './resume-data.js';

const TOTAL_MS = 30_000;
const STEP_MS = 6_000;

const TOUR_CSS = `
#mm-tour {
  position: fixed;
  left: 50%;
  bottom: 46px;
  transform: translateX(-50%);
  z-index: 99990;
  width: min(560px, calc(100vw - 24px));
  background: #ece9d8;
  color: #111;
  border: 2px solid #0831d9;
  border-radius: 7px 7px 4px 4px;
  box-shadow: 0 14px 44px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.45);
  font: 12px/1.42 Tahoma, Verdana, sans-serif;
  user-select: none;
}
#mm-tour[hidden] { display: none !important; }
#mm-tour .mt-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px 5px 10px;
  background: linear-gradient(180deg, #0a58e6 0%, #2673f5 14%, #0848c8 55%, #0639a6 100%);
  color: #fff;
  border-radius: 4px 4px 0 0;
  font-weight: bold;
  text-shadow: 0 1px 1px rgba(0,0,40,0.7);
}
#mm-tour .mt-bar-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
#mm-tour .mt-step-pill {
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.38);
  padding: 1px 7px;
  border-radius: 3px;
  font-size: 10.5px;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
#mm-tour .mt-timer {
  font-size: 11px;
  color: #ffd980;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
#mm-tour .mt-skip {
  all: unset;
  cursor: pointer;
  padding: 2px 9px;
  border-radius: 3px;
  background: linear-gradient(180deg, #e96b56 0%, #c6361f 100%);
  border: 1px solid #fff;
  color: #fff;
  font-size: 11px;
  font-weight: bold;
  white-space: nowrap;
}
#mm-tour .mt-skip:hover { filter: brightness(1.08); }
#mm-tour .mt-skip:focus-visible { outline: 2px solid #ffd980; outline-offset: 1px; }
#mm-tour .mt-prog {
  height: 5px;
  background: #d3cfc0;
  border-bottom: 1px solid #b5b09e;
  overflow: hidden;
}
#mm-tour .mt-prog > i {
  display: block;
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #2b8a3e, #47b85c);
  transition: width 0.12s linear;
}
#mm-tour .mt-body {
  padding: 10px 12px 9px;
}
#mm-tour .mt-title {
  margin: 0 0 4px;
  font-size: 13.5px;
  font-weight: bold;
  color: #0d2a68;
}
#mm-tour .mt-desc {
  margin: 0;
  font-size: 12px;
  color: #252c38;
  line-height: 1.45;
}
#mm-tour .mt-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 12px 9px;
  border-top: 1px solid #d7d2c2;
}
#mm-tour .mt-dots {
  display: flex;
  align-items: center;
  gap: 5px;
}
#mm-tour .mt-dot {
  all: unset;
  cursor: pointer;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #bdb8a6;
  border: 1px solid #8c8776;
}
#mm-tour .mt-dot.active {
  background: #1b58d6;
  border-color: #0c358c;
  transform: scale(1.18);
}
#mm-tour .mt-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
#mm-tour .mt-btn {
  cursor: pointer;
  font: 11.5px Tahoma, Verdana, sans-serif;
  padding: 3px 10px;
  border-radius: 3px;
  border: 1px solid #003c74;
  background: linear-gradient(180deg, #ffffff 0%, #ece9d8 100%);
  color: #111;
  text-decoration: none;
}
#mm-tour .mt-btn:hover { background: #f5f8ff; border-color: #1b58d6; }
#mm-tour .mt-btn.primary {
  font-weight: bold;
  border-color: #0b3ea8;
  background: linear-gradient(180deg, #eef4ff 0%, #cfe0ff 100%);
  color: #0a2768;
}
@media (max-width: 600px) {
  #mm-tour { bottom: 40px; }
  #mm-tour .mt-title { font-size: 12.5px; }
  #mm-tour .mt-desc { font-size: 11.5px; }
}
`;

function ensureCss() {
  if (document.getElementById('mm-tour-css')) return;
  const st = document.createElement('style');
  st.id = 'mm-tour-css';
  st.textContent = TOUR_CSS;
  document.head.appendChild(st);
}

function buildStepsFromData(site) {
  const settings = (site && site.settings) || {};
  const projects = ((site && site.projects) || []).filter((p) => p && p.visible !== false);
  const top3 = projects.slice(0, 3);
  const cgpaStat = (resume.stats || []).find((s) => /CGPA/i.test(s.l)) || { n: '9.02 / 10', l: 'B.E. Computer Engineering CGPA' };
  const deg = (resume.education && resume.education[0]) || {};

  const steps = [
    {
      kind: 'cgpa',
      tag: 'CGPA & ACADEMICS',
      title: `${resume.name} — ${cgpaStat.n} CGPA @ SPPU`,
      desc: `${deg.title || 'B.E. in Computer Engineering'} at ${deg.org || 'DYPCOE Akurdi (SPPU)'} (${deg.dates || '2023–2027'}). Zero active backlogs & Google Gemini Student Ambassador.`,
    },
  ];

  top3.forEach((p, i) => {
    steps.push({
      kind: 'project',
      projectId: p.id,
      tag: `TOP PROJECT ${i + 1} OF ${top3.length}`,
      title: p.title,
      desc: p.result ? `${p.description} Outcome: ${p.result}` : p.description,
    });
  });

  steps.push({
    kind: 'resume',
    tag: '2-PAGE RÉSUMÉ',
    title: 'Full 2-Page Engineering Résumé & PDF Download',
    desc: `Review ${resume.name}'s internship at The Developers Arena, top projects, technical skills, and download the 2-page PDF CV.`,
    pdfUrl: settings.resumePdfUrl || '/data/Manish_Motirale_CV.pdf',
  });

  return steps;
}

export function createGuidedTour({ sitePromise, onStep, onEnd }) {
  ensureCss();

  let el = null;
  let steps = [];
  let active = false;
  let paused = false;
  let stepIdx = -1;
  let elapsedMs = 0;
  let lastTick = 0;
  let rafId = 0;

  function ensureDom() {
    if (el) return el;
    el = document.createElement('aside');
    el.id = 'mm-tour';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', '30-second guided portfolio tour');
    el.hidden = true;
    el.innerHTML = `
      <div class="mt-bar">
        <div class="mt-bar-left">
          <span>30s Guided Tour</span>
          <span class="mt-step-pill" data-k="pill">STEP 1 / 5</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="mt-timer" data-k="timer">30s left</span>
          <button type="button" class="mt-skip" data-k="skip" aria-label="Skip guided tour">Skip Tour ✕</button>
        </div>
      </div>
      <div class="mt-prog"><i data-k="prog"></i></div>
      <div class="mt-body">
        <h3 class="mt-title" data-k="title"></h3>
        <p class="mt-desc" data-k="desc"></p>
      </div>
      <div class="mt-foot">
        <div class="mt-dots" data-k="dots"></div>
        <div class="mt-actions">
          <button type="button" class="mt-btn" data-k="prev">‹ Prev</button>
          <button type="button" class="mt-btn" data-k="pause">Pause</button>
          <button type="button" class="mt-btn primary" data-k="next">Next ›</button>
          <a class="mt-btn primary" data-k="pdf" href="/data/Manish_Motirale_CV.pdf" download="Manish_Motirale_Resume.pdf" target="_blank" rel="noopener" hidden>Download PDF</a>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    el.querySelector('[data-k="skip"]').addEventListener('click', (e) => { e.stopPropagation(); stop(); });
    el.querySelector('[data-k="prev"]').addEventListener('click', (e) => { e.stopPropagation(); jumpTo(Math.max(0, stepIdx - 1)); });
    el.querySelector('[data-k="pause"]').addEventListener('click', (e) => { e.stopPropagation(); togglePause(); });
    el.querySelector('[data-k="next"]').addEventListener('click', (e) => {
      e.stopPropagation();
      if (stepIdx >= steps.length - 1) stop();
      else jumpTo(stepIdx + 1);
    });

    addEventListener('keydown', (e) => {
      if (!active) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        stop();
      }
    });

    return el;
  }

  function renderStep(idx) {
    const s = steps[idx];
    if (!s || !el) return;
    el.querySelector('[data-k="pill"]').textContent = `${s.tag} (${idx + 1}/${steps.length})`;
    el.querySelector('[data-k="title"]').textContent = s.title;
    el.querySelector('[data-k="desc"]').textContent = s.desc;
    el.querySelector('[data-k="prev"]').disabled = idx === 0;
    el.querySelector('[data-k="next"]').textContent = idx === steps.length - 1 ? 'Finish ✓' : 'Next ›';
    const pdfBtn = el.querySelector('[data-k="pdf"]');
    if (s.kind === 'resume') {
      pdfBtn.hidden = false;
      pdfBtn.href = s.pdfUrl || '/data/Manish_Motirale_CV.pdf';
    } else {
      pdfBtn.hidden = true;
    }

    const dotsHost = el.querySelector('[data-k="dots"]');
    if (dotsHost.childElementCount !== steps.length) {
      dotsHost.textContent = '';
      steps.forEach((st, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'mt-dot';
        d.title = st.title;
        d.setAttribute('aria-label', `Tour step ${i + 1}: ${st.title}`);
        d.addEventListener('click', (ev) => { ev.stopPropagation(); jumpTo(i); });
        dotsHost.appendChild(d);
      });
    }
    [...dotsHost.children].forEach((d, i) => d.classList.toggle('active', i === idx));

    if (typeof onStep === 'function') {
      try { onStep(s, idx); } catch (err) { console.warn('[tour]', err); }
    }
  }

  function updateClockUI() {
    if (!el) return;
    const totalDur = steps.length * STEP_MS || TOTAL_MS;
    const pct = Math.min(100, Math.max(0, (elapsedMs / totalDur) * 100));
    const remSec = Math.max(0, Math.ceil((totalDur - elapsedMs) / 1000));
    el.querySelector('[data-k="prog"]').style.width = `${pct.toFixed(1)}%`;
    el.querySelector('[data-k="timer"]').textContent = paused ? `Paused (${remSec}s)` : `${remSec}s left`;
    el.querySelector('[data-k="pause"]').textContent = paused ? 'Resume' : 'Pause';
  }

  function jumpTo(idx) {
    if (!steps.length) return;
    stepIdx = Math.max(0, Math.min(steps.length - 1, idx));
    elapsedMs = stepIdx * STEP_MS;
    lastTick = performance.now();
    renderStep(stepIdx);
    updateClockUI();
  }

  function tick(now) {
    if (!active) return;
    if (!paused) {
      const dt = Math.min(250, Math.max(0, now - lastTick));
      elapsedMs += dt;
      const totalDur = steps.length * STEP_MS;
      if (elapsedMs >= totalDur) {
        elapsedMs = totalDur;
        updateClockUI();
        stop();
        return;
      }
      const wantedStep = Math.min(steps.length - 1, Math.floor(elapsedMs / STEP_MS));
      if (wantedStep !== stepIdx) {
        stepIdx = wantedStep;
        renderStep(stepIdx);
      }
      updateClockUI();
    }
    lastTick = now;
    rafId = requestAnimationFrame(tick);
  }

  function togglePause() {
    paused = !paused;
    lastTick = performance.now();
    updateClockUI();
  }

  async function start() {
    ensureDom();
    let site = { settings: {}, projects: [] };
    try {
      site = (await sitePromise) || site;
    } catch (_) {}
    steps = buildStepsFromData(site);
    active = true;
    paused = false;
    stepIdx = 0;
    elapsedMs = 0;
    el.hidden = false;
    renderStep(0);
    updateClockUI();
    lastTick = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (!active) return;
    active = false;
    paused = false;
    cancelAnimationFrame(rafId);
    if (el) el.hidden = true;
    if (typeof onEnd === 'function') {
      try { onEnd(); } catch (_) {}
    }
  }

  return {
    start,
    stop,
    get active() { return active; },
  };
}
