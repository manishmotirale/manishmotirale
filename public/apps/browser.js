// Manish Explorer: period web browser showing Manish Aadhar Motirale's software & AI projects behind www.manish.xp URLs,
// with rich Problem / Built / Result engineering breakdowns, GitHub source links, and live Vercel app embeds.
import {
  h, setupRoot, menubar, toolbar, statusbar, addressbar, msgbox, popupMenu, iconSVG,
  fakeUrl, visibleProjects, detectType, openProject, thumbEl, lazyDemoVideo,
} from './projects.kit.js';

const HOME_URL = 'http://www.manish.xp/';

function parseAddress(raw, projects) {
  let s = String(raw || '').trim().toLowerCase();
  s = s.replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  if (s === 'manish.xp' || s === 'manish.xp/projects' || s === 'manish.xp/index.html' || s === 'home' || s === 'about:home') return { kind: 'home' };
  const m = s.match(/^manish\.xp\/projects\/([a-z0-9._-]+)$/);
  if (m && projects.some((p) => p.id === m[1])) return { kind: 'project', id: m[1] };
  return { kind: 'error', address: String(raw || '').trim() };
}

export default {
  id: 'browser',
  title: 'Manish Explorer',
  icon: 'browser',
  size: [880, 610],
  minSize: [420, 300],
  single: false,
  resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    let projects = [];
    let loaded = false;
    const hist = []; let hi = -1;
    let loading = false; let loadTimer = 0;

    // ---------------------------------------------------------------- chrome
    const menus = menubar([
      { label: '&File', items: [
        { label: '&New Window', shortcut: 'Ctrl+N', action: () => ctx.openApp('browser', {}) },
        { sep: true },
        { label: '&Close', action: () => ctx.close() },
      ] },
      { label: '&Edit', items: [
        { label: '&Copy Address', action: () => copyAddress() },
      ] },
      { label: '&View', items: [
        { label: '&Stop', shortcut: 'Esc', disabled: () => !loading, action: () => stop() },
        { label: '&Refresh', shortcut: 'F5', action: () => refresh() },
        { sep: true },
        { label: 'Status &Bar', checked: () => !status.hidden, action: () => { status.hidden = !status.hidden; } },
      ] },
      { label: 'F&avorites', items: [
        { label: 'Projects home', action: () => nav({ kind: 'home' }) },
        { label: 'GitHub (@manishmotirale)', action: () => window.open('https://github.com/manishmotirale', '_blank', 'noopener') },
        { label: 'LeetCode (@manish_is_here)', action: () => window.open('https://leetcode.com/u/manish_is_here', '_blank', 'noopener') },
        { sep: true },
        ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({
          get label() { return projects[i] ? projects[i].title : ''; },
          hidden: () => !projects[i],
          action: () => projects[i] && openFromHere(projects[i]),
        })),
      ] },
      { label: '&Tools', items: [
        { label: 'Internet &Options...', action: () => msgbox(root, { title: 'Internet Options', icon: 'info32', text: 'Your connection to manish.xp is excellent.\nAll repositories and live builds verified.' }) },
      ] },
      { label: '&Help', items: [
        { label: '&About Manish Explorer', action: () => msgbox(root, { title: 'About Manish Explorer', icon: 'info32', text: 'Manish Explorer, version 1.0\n\nBrowses engineering projects on www.manish.xp with direct links to GitHub source and live deployments.' }) },
      ] },
    ], { logo: false });
    const throbber = h('span', { class: 'br-throbber', 'aria-hidden': 'true', html: throbberSVG() });
    menus.append(throbber);

    const tools = toolbar([
      { id: 'back', icon: 'back', label: 'Back', title: 'Back', action: () => go(-1) },
      { id: 'backList', cls: 'br-drop', title: 'Recent pages', arrow: true, action: () => histMenu(-1) },
      { id: 'fwd', icon: 'forward', title: 'Forward', action: () => go(1) },
      { id: 'fwdList', cls: 'br-drop', title: 'Next pages', arrow: true, action: () => histMenu(1) },
      { id: 'stop', icon: 'stop', title: 'Stop', action: () => stop() },
      { id: 'refresh', icon: 'refresh', title: 'Refresh', action: () => refresh() },
      { id: 'home', icon: 'home', title: 'Home', action: () => nav({ kind: 'home' }) },
      '|',
      { id: 'projects', icon: 'folder', label: 'My Projects', action: () => ctx.openApp('projects') },
    ]);
    const addr = addressbar({ icon: 'web', value: HOME_URL, editable: true, onGo: (v) => goAddress(v) });
    const view = h('div', { class: 'br-view' });
    const zone = h('span', { class: 'br-zone' });
    const prog = h('span', { class: 'br-prog', hidden: true }, h('span'));
    const status = statusbar([{ text: 'Done', flex: true }, { node: prog, width: 116 }, { node: zone, width: 150 }]);
    root.append(menus, tools, addr, view, status);

    // ---------------------------------------------------------------- history
    const cur = () => hist[hi] || null;
    const projectOf = (e) => (e && e.kind === 'project' ? projects.find((p) => p.id === e.id) : null);
    function urlOf(e) {
      if (!e) return HOME_URL;
      if (e.kind === 'project') return fakeUrl(e.id);
      if (e.kind === 'error') return e.address;
      return HOME_URL;
    }
    function titleOf(e) {
      if (!e) return 'Projects home';
      if (e.kind === 'project') return projectOf(e)?.title || 'Project';
      if (e.kind === 'error') return 'Cannot find server';
      return 'Projects home';
    }
    function nav(e, push = true) {
      if (push) { hist.splice(hi + 1); hist.push(e); hi = hist.length - 1; }
      show(e);
    }
    function go(d) { const n = hi + d; if (n < 0 || n >= hist.length) return; hi = n; show(hist[hi]); }
    function histMenu(dir) {
      const items = [];
      if (dir < 0) for (let i = hi - 1; i >= 0 && items.length < 9; i--) items.push({ i });
      else for (let i = hi + 1; i < hist.length && items.length < 9; i++) items.push({ i });
      if (!items.length) return;
      popupMenu(root, dir < 0 ? tools.btns.backList : tools.btns.fwdList, items.map(({ i }) => ({ label: titleOf(hist[i]), action: () => { hi = i; show(hist[i]); } })));
    }
    function goAddress(v) {
      if (!v) return;
      const e = parseAddress(v, projects);
      if (e.kind === 'project') {
        const p = projectOf(e);
        if (p && detectType(p) !== 'page') { openProject(ctx, p); addr.set(urlOf(cur())); return; }
      }
      nav(e);
    }
    function openFromHere(p) {
      if (detectType(p) !== 'page') { openProject(ctx, p); return; }
      nav({ kind: 'project', id: p.id });
    }
    function refresh() { const e = cur(); if (e) show(e); }
    function stop() {
      if (!loading) return;
      finishLoading(true);
    }
    function copyAddress() {
      const u = urlOf(cur());
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => setStatus('Address copied')).catch(() => {});
    }

    function setStatus(t) { status.set(0, t); }
    function startLoading(u) {
      loading = true;
      root.classList.add('br-loading');
      prog.hidden = false;
      setStatus(`Opening page ${u}...`);
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => finishLoading(), 3500);
      updateButtons();
    }
    function finishLoading(stopped = false) {
      loading = false;
      clearTimeout(loadTimer);
      root.classList.remove('br-loading');
      prog.hidden = true;
      setStatus(stopped ? 'Stopped' : 'Done');
      updateButtons();
    }
    function updateButtons() {
      const canB = hi > 0, canF = hi < hist.length - 1;
      tools.btns.back.disabled = !canB; tools.btns.backList.disabled = !canB;
      tools.btns.fwd.disabled = !canF; tools.btns.fwdList.disabled = !canF;
      tools.btns.back.setIcon(canB ? 'back' : 'backOff');
      tools.btns.fwd.setIcon(canF ? 'forward' : 'forwardOff');
      tools.btns.stop.disabled = !loading;
    }
    function setZone(internet) {
      zone.innerHTML = internet ? `${iconSVG('globe', 16)}<span>Manish XP Intranet</span>` : `${iconSVG('computer', 16)}<span>Manish XP</span>`;
    }

    function flashLoad(render) {
      startLoading(urlOf(cur()));
      render();
      loadTimer = setTimeout(() => finishLoading(), 220);
    }

    function link(text, onClick, statusText) {
      const a = h('a', { href: '#', class: 'br-link', text });
      a.addEventListener('click', (ev) => { ev.preventDefault(); onClick(); });
      a.addEventListener('mouseenter', () => setStatus(statusText));
      a.addEventListener('mouseleave', () => setStatus(loading ? status.parts[0].textContent : 'Done'));
      a.addEventListener('focus', () => setStatus(statusText));
      return a;
    }

    // Rich engineering showcase page for each project (never blocked by GitHub X-Frame-Options)
    function projectPage(p) {
      const page = h('div', { class: 'br-page', style: { padding: '20px 24px 28px', overflowY: 'auto', height: '100%', boxSizing: 'border-box', background: '#fdfcf7', color: '#1b2432' } });

      const topBack = h('div', { style: { marginBottom: '12px', fontSize: '12px' } },
        link('← All Projects', () => nav({ kind: 'home' }), HOME_URL),
        '  ·  ',
        h('span', { style: { color: '#5c6b82' }, text: [p.category, p.year, p.badge].filter(Boolean).join(' · ') }));

      const hero = h('div', { style: { display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start', padding: '14px 16px', background: '#eef4ff', border: '1px solid #b9cef2', borderRadius: '6px', marginBottom: '16px' } });
      const thumbWrap = h('div', { style: { border: '1px solid #9ab4e2', borderRadius: '4px', overflow: 'hidden', flexShrink: '0', background: '#fff' } }, thumbEl(p, 180, 120));
      const heroText = h('div', { style: { flex: '1', minWidth: '220px' } },
        p.badge ? h('span', { style: { display: 'inline-block', background: '#245edc', color: '#fff', fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '3px', marginBottom: '6px' }, text: p.badge }) : null,
        h('h1', { style: { margin: '0 0 6px', fontSize: '20px', color: '#102a5c' }, text: p.title }),
        h('p', { style: { margin: '0 0 12px', fontSize: '13px', lineHeight: '1.48', color: '#2b384e' }, text: p.description || '' }));

      const actions = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } });
      if (p.repoUrl) {
        const ghBtn = h('a', {
          href: p.repoUrl, target: '_blank', rel: 'noopener noreferrer',
          class: 'xp-btn default',
          style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' },
        }, h('span', { html: iconSVG('globe', 16) }), 'View Source on GitHub ↗');
        actions.append(ghBtn);
      }
      if (p.liveUrl) {
        const liveBtn = h('a', {
          href: p.liveUrl, target: '_blank', rel: 'noopener noreferrer',
          class: 'xp-btn',
          style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' },
        }, h('span', { html: iconSVG('web', 16) }), 'Open Live Deployment ↗');
        actions.append(liveBtn);
      }
      const hireBtn = h('button', {
        type: 'button', class: 'xp-btn',
        onclick: () => ctx.openApp('contact', { subject: `Regarding ${p.title}` }),
      }, 'Ask Manish Aadhar Motirale about this project');
      actions.append(hireBtn);
      heroText.append(actions);
      hero.append(thumbWrap, heroText);

      // Problem / What I Built / Result grid
      const cardsWrap = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px', marginBottom: '16px' } });
      const mkSection = (label, color, body) => body ? h('div', { style: { background: '#fff', border: '1px solid #d5dce8', borderTop: `3px solid ${color}`, borderRadius: '4px', padding: '11px 13px' } },
        h('div', { style: { fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '.05em', color, marginBottom: '5px' }, text: label }),
        h('p', { style: { margin: '0', fontSize: '12.5px', lineHeight: '1.5', color: '#273244' }, text: body })) : null;
      cardsWrap.append(
        ...[
          mkSection('The Problem', '#c2410c', p.problem),
          mkSection('What I Built', '#1d4ed8', p.built),
          mkSection('Outcome & Impact', '#15803d', p.result),
        ].filter(Boolean),
      );

      // Tech stack chips
      const techSec = (Array.isArray(p.tech) && p.tech.length)
        ? h('div', { style: { marginBottom: '16px' } },
            h('div', { style: { fontSize: '11.5px', fontWeight: 'bold', textTransform: 'uppercase', color: '#55657d', marginBottom: '6px' }, text: 'Technologies & Architecture' }),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
              p.tech.map((t) => h('span', { style: { background: '#e7eefc', border: '1px solid #b8ccf0', color: '#173b7a', fontSize: '12px', padding: '3px 9px', borderRadius: '3px', fontWeight: '600' }, text: t }))))
        : null;

      // Live interactive embed container for deployed Vercel web apps
      let liveEmbed = null;
      if (p.liveUrl) {
        const previewHost = h('div', { style: { marginTop: '8px' } });
        const loadBtn = h('button', {
          type: 'button', class: 'xp-btn default',
          text: '▶ Load Live Interactive App Inside Manish Explorer',
        });
        loadBtn.addEventListener('click', () => {
          previewHost.textContent = '';
          const ifr = h('iframe', {
            class: 'xp-iframe',
            src: p.liveUrl,
            title: p.title,
            style: { width: '100%', height: '420px', border: '1px solid #9ab4e2', borderRadius: '4px', background: '#fff' },
            loading: 'eager',
          });
          previewHost.append(ifr);
        });
        liveEmbed = h('div', { style: { background: '#f4f7fc', border: '1px solid #cdd8ea', borderRadius: '4px', padding: '12px' } },
          h('div', { style: { fontSize: '12px', fontWeight: 'bold', color: '#1d3f7a', marginBottom: '6px' }, text: `Live Vercel Deployment: ${p.liveUrl}` }),
          loadBtn,
          previewHost);
      }

      const demoVidSec = lazyDemoVideo(p, { autoOnVisible: true, compact: false });

      page.append(
        ...[
          topBack,
          hero,
          cardsWrap,
          techSec,
          demoVidSec,
          liveEmbed,
          h('footer', { class: 'br-foot', style: { marginTop: '18px' }, text: 'www.manish.xp · Engineered by Manish Aadhar Motirale (Pune, India)' }),
        ].filter(Boolean),
      );
      return page;
    }

    function show(e) {
      finishLoading();
      view.textContent = '';
      addr.set(urlOf(e), e.kind === 'project' ? 'web' : 'computer');
      ctx.setTitle(`${titleOf(e)} - Manish Explorer`);
      if (e.kind === 'project') {
        if (!loaded) { startLoading(urlOf(e)); return; }
        const p = projectOf(e);
        if (!p) { view.append(errorPage(urlOf(e))); setZone(false); setStatus('Done'); updateButtons(); return; }
        setZone(true);
        flashLoad(() => view.append(projectPage(p)));
      } else if (e.kind === 'error') {
        setZone(false);
        flashLoad(() => view.append(errorPage(e.address)));
      } else {
        setZone(false);
        flashLoad(() => view.append(homePage()));
      }
      updateButtons();
    }

    function homePage() {
      const list = projects;
      const page = h('div', { class: 'br-page br-home' });
      page.append(
        h('header', { class: 'br-home-head' },
          h('div', { class: 'br-home-mark', html: throbberSVG() }),
          h('div', {}, h('h1', { text: 'Projects home' }), h('p', { text: 'Full-stack web platforms, multi-model AI/LLM studios, and DSA tools by Manish Aadhar Motirale. Pick a project to inspect it.' }))));
      const grid = h('div', { class: 'br-cards' });
      if (!loaded) grid.append(h('p', { class: 'br-muted', text: 'Loading projects...' }));
      else if (!list.length) grid.append(h('p', { class: 'br-muted', text: 'No projects are published yet.' }));
      for (const p of list) {
        const card = h('article', { class: 'br-card' });
        const open = () => openFromHere(p);
        const th = h('button', { class: 'br-card-thumb', type: 'button', 'aria-label': `Open ${p.title}` }, thumbEl(p, 132, 99));
        th.addEventListener('click', open);
        th.addEventListener('mouseenter', () => setStatus(fakeUrl(p.id)));
        th.addEventListener('mouseleave', () => setStatus('Done'));
        card.append(th, h('div', { class: 'br-card-body' },
          h('h2', {}, link(p.title, open, fakeUrl(p.id))),
          h('p', { class: 'br-card-meta', text: [p.category, p.year, p.badge].filter(Boolean).join(' · ') }),
          p.description ? h('p', { class: 'br-card-desc', text: p.description }) : null));
        grid.append(card);
      }
      page.append(h('h2', { class: 'br-sec', text: 'Verified Engineering Projects' }), grid,
        h('h2', { class: 'br-sec', text: 'Elsewhere on this desktop' }),
        h('p', { class: 'br-quick' },
          link('My Resume', () => ctx.openApp('resume'), 'Open My Resume'), ' · ',
          link('About Me', () => ctx.openApp('about'), 'Open About Me'), ' · ',
          link('Contact Me', () => ctx.openApp('contact'), 'Open Mail'), ' · ',
          link('GitHub (@manishmotirale)', () => window.open('https://github.com/manishmotirale', '_blank', 'noopener'), 'https://github.com/manishmotirale')),
        h('footer', { class: 'br-foot', text: 'www.manish.xp · Best viewed with Manish Explorer at any resolution' }));
      return page;
    }

    function errorPage(address) {
      const page = h('div', { class: 'br-page br-error' });
      page.append(
        h('div', { class: 'br-err-head' }, h('span', { class: 'br-err-ico', html: errorPageIcon() }), h('h1', { text: 'This page cannot be displayed' })),
        h('p', { text: 'The page you asked for isn\'t on the manish.xp network. Manish Explorer browses projects hosted on www.manish.xp.' }),
        h('p', { class: 'br-err-addr' }, h('span', { text: 'Address: ' }), h('code', { text: address || '(blank)' })),
        h('hr'),
        h('p', { text: 'Please try the following:' }),
        h('ul', {},
          h('li', {}, 'Click the ', link('Home', () => nav({ kind: 'home' }), HOME_URL), ' button to see every project.'),
          h('li', {}, 'Check the address for typing mistakes. Project pages look like ', h('code', { text: 'www.manish.xp/projects/mycity' }), '.'),
          h('li', {}, 'Click the ', link('Back', () => go(-1), 'Go back'), ' button to try another link.'),
          h('li', {}, 'Looking for Manish Aadhar Motirale directly? Open ', link('Contact Me', () => ctx.openApp('contact'), 'Open Mail'), '.')),
        h('p', { class: 'br-err-small', text: 'Cannot find server · Manish Explorer' }));
      return page;
    }

    bag.on(root, 'keydown', (e) => {
      if (e.key === 'Escape' && loading) { e.preventDefault(); stop(); }
      else if (e.key === 'F5') { e.preventDefault(); refresh(); }
      else if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.altKey && e.key === 'Home') { e.preventDefault(); nav({ kind: 'home' }); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') { e.preventDefault(); addr.input.focus(); addr.input.select(); }
    });

    let alive = true;
    const first = ctx.args && ctx.args.projectId ? { kind: 'project', id: ctx.args.projectId } : { kind: 'home' };
    updateButtons();
    setZone(false);
    hist.push(first); hi = 0;
    if (first.kind === 'home') show(first);
    else { addr.set(fakeUrl(first.id), 'web'); startLoading(fakeUrl(first.id)); }
    ctx.site.then((site) => {
      if (!alive) return;
      projects = visibleProjects(site);
      loaded = true;
      show(cur());
    }).catch(() => { loaded = true; if (alive) show(cur()); });

    return {
      unmount() { alive = false; clearTimeout(loadTimer); bag.dispose(); },
      onArgs(a) { if (a && a.projectId) nav({ kind: 'project', id: a.projectId }); },
    };
  },
};

let svgId = 0;
function throbberSVG() {
  const u = 'brg' + (++svgId);
  return `<svg viewBox="0 0 32 32" width="30" height="30" class="br-throb-svg">
    <defs><radialGradient id="${u}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#c8ecff"/><stop offset=".55" stop-color="#3c8fe0"/><stop offset="1" stop-color="#174f9e"/></radialGradient></defs>
    <circle cx="16" cy="16" r="10" fill="url(#${u})" stroke="#123f80" stroke-width=".9"/>
    <g fill="#55b83c" stroke="#2a7a20" stroke-width=".5">
      <rect x="9" y="10" width="4" height="3"/><rect x="11" y="13" width="3" height="3"/><rect x="17" y="9" width="4" height="2.6"/>
      <rect x="16" y="17" width="5" height="3"/><rect x="18" y="20" width="2.6" height="2.4"/><rect x="8" y="17" width="3" height="2.4"/>
    </g>
    <ellipse cx="13" cy="11" rx="5" ry="2.6" fill="#fff" opacity=".35"/>
    <g class="br-orbit"><ellipse cx="16" cy="16" rx="14.4" ry="5.4" fill="none" stroke="#ffcf2e" stroke-width="1.1" stroke-dasharray="2 2.2" opacity=".85" transform="rotate(-24 16 16)"/>
    <circle cx="29" cy="10.6" r="2.2" fill="#ffcf2e" stroke="#c48a00" stroke-width=".6"/></g>
  </svg>`;
}
function errorPageIcon() {
  const u = 'bre' + (++svgId);
  return `<svg viewBox="0 0 40 40" width="40" height="40"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe4ec"/></linearGradient></defs>
    <path d="M7 3h18l8 8v25a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="url(#${u})" stroke="#6d7a8f"/><path d="M25 3v7a1 1 0 0 0 1 1h7" fill="#dfe6f2" stroke="#6d7a8f"/>
    <path d="M11 15h14M11 19h12M11 23h9" stroke="#9aa6bb" stroke-width="1.2"/>
    <circle cx="27" cy="28" r="8.4" fill="#e3461f" stroke="#a52a0c"/><path d="M23.6 24.6l6.8 6.8M30.4 24.6l-6.8 6.8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
}
