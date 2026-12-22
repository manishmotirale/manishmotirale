// My Music: XP-styled YouTube Music player powered by:
//  - `ytmusic-api` (via /api/youtube, unauthenticated, zero cookies/passwords) for playlist tracks,
//    durations, song search, lyrics, and Up Next suggestions
//  - Official YouTube IFrame Player API for visible playback (>= 200x200 px)
//    - Starts ONLY on explicit user click (autoplay: 0)
//    - Automatically skips videos whose owners block embedded playback (codes 101 / 150 / 100 / 2 / 5)

import { h, setupRoot, menubar, statusbar, msgbox, iconSVG } from './projects.kit.js';

export const DEFAULT_PLAYLIST_URL =
  'https://music.youtube.com/playlist?list=LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w&si=-vS_kk0xEx82F_gE&drli=1';
export const DEFAULT_PLAYLIST_ID = 'LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w';

const YT_API_SRC = 'https://www.youtube.com/iframe_api';
const BLOCKED_STORE_KEY = 'mm.blockedYt';
const RADIO_STATE_KEY = 'mm.radioState';

function readBlockedSet() {
  try {
    const arr = JSON.parse(sessionStorage.getItem(BLOCKED_STORE_KEY) || '[]');
    if (Array.isArray(arr)) return new Set(arr.filter((x) => typeof x === 'string'));
  } catch (_) {}
  return new Set();
}

function writeBlockedSet(set) {
  try {
    sessionStorage.setItem(BLOCKED_STORE_KEY, JSON.stringify([...set].slice(-200)));
  } catch (_) {}
}

function consumeRadioHandoff() {
  try {
    const raw = sessionStorage.getItem(RADIO_STATE_KEY);
    if (!raw) return null;
    const st = JSON.parse(raw);
    if (!st || typeof st !== 'object') return null;
    if (Date.now() - Number(st.ts || 0) > 15 * 60 * 1000) return null;
    if (!st.handoff && !st.active) return null;
    // Clear active/handoff flags so a later fresh reload starts cued & silent
    sessionStorage.setItem(RADIO_STATE_KEY, JSON.stringify({ ...st, active: false, handoff: false }));
    return st;
  } catch (_) {
    return null;
  }
}

export function parseYouTubePlaylistId(raw) {
  if (!raw || typeof raw !== 'string') return DEFAULT_PLAYLIST_ID;
  const s = raw.trim();
  const m = s.match(/[?&]list=([A-Za-z0-9_-]{10,80})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{10,80}$/.test(s)) return s;
  return DEFAULT_PLAYLIST_ID;
}

let ytApiPromise = null;
function loadYouTubeIframeAPI() {
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    const timer = setTimeout(() => reject(new Error('YouTube IFrame API timed out')), 14000);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      if (typeof prev === 'function') {
        try { prev(); } catch (_) {}
      }
      resolve(window.YT);
    };
    if (!document.querySelector(`script[src="${YT_API_SRC}"]`)) {
      const tag = document.createElement('script');
      tag.src = YT_API_SRC;
      tag.async = true;
      tag.onerror = () => {
        clearTimeout(timer);
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(tag);
    }
  });
  ytApiPromise.catch(() => { ytApiPromise = null; });
  return ytApiPromise;
}

export default {
  id: 'music',
  title: 'My Music',
  icon: 'music',
  size: [800, 540],
  minSize: [460, 420],
  single: true,
  resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    root.classList.add('ym-root');

    let alive = true;
    let player = null;
    let playerReady = false;
    let userStarted = false; // Strictly false until explicit user click
    let isPlaying = false;
    let isMuted = false;
    let volume = 80;
    let playlistId = DEFAULT_PLAYLIST_ID;
    let playlistUrl = DEFAULT_PLAYLIST_URL;
    let playlistTitle = '2026 Recap — YouTube Music';
    let dataSource = 'ytmusic-api';
    let activeTab = 'playlist'; // 'playlist' | 'search' | 'lyrics' | 'upnext'
    let playlistTracks = [];
    let searchTracks = [];
    let upNextTracks = [];
    let activeList = [];
    const blockedIds = readBlockedSet();
    let handoffState = consumeRadioHandoff();
    if (handoffState) {
      if (Array.isArray(handoffState.blockedIds)) handoffState.blockedIds.forEach((id) => blockedIds.add(id));
      if (typeof handoffState.volume === 'number') volume = Math.max(0, Math.min(100, Math.round(handoffState.volume)));
      if (typeof handoffState.muted === 'boolean') isMuted = handoffState.muted;
      if (handoffState.playing) userStarted = true;
    }
    let currentIdx = 0;
    let currentTrack = null;
    let consecutiveSkips = 0;
    const lyricsCache = new Map();
    const upNextCache = new Map();

    // ---- Menu bar
    const menus = menubar([
      {
        label: '&File',
        items: [
          { label: 'Open Playlist on &YouTube Music ↗', action: () => window.open(playlistUrl, '_blank', 'noopener,noreferrer') },
          { sep: true },
          { label: '&Close', action: () => ctx.close() },
        ],
      },
      {
        label: '&Play',
        items: [
          { label: '&Play / Pause', shortcut: 'Space', action: () => togglePlay() },
          { label: '&Next Track', shortcut: 'N', action: () => stepTrack(1, true) },
          { label: 'P&revious Track', shortcut: 'P', action: () => stepTrack(-1, true) },
          { sep: true },
          { label: '&Mute', checked: () => isMuted, action: () => toggleMute() },
        ],
      },
      {
        label: '&View',
        items: [
          { label: '&Playlist', checked: () => activeTab === 'playlist', action: () => setTab('playlist') },
          { label: '&Search Songs', checked: () => activeTab === 'search', action: () => setTab('search') },
          { label: '&Lyrics', checked: () => activeTab === 'lyrics', action: () => setTab('lyrics') },
          { label: '&Up Next', checked: () => activeTab === 'upnext', action: () => setTab('upnext') },
        ],
      },
      {
        label: '&Help',
        items: [
          {
            label: '&About My Music',
            action: () =>
              msgbox(root, {
                title: 'About My Music',
                icon: 'info32',
                text:
                  'My Music — Manish XP Edition\n\n' +
                  'Metadata, search, lyrics, and Up Next queue powered by ytmusic-api (unauthenticated, no cookies or login).\n' +
                  'Video playback runs via the official YouTube IFrame Player API (>= 200x200 px, click to play, skips blocked embeds).',
              }),
          },
        ],
      },
    ]);

    // ---- Left pane: Visible Official YouTube IFrame Player (>= 200x200 px) + Transport
    const ytMountId = 'ym-yt-' + Math.random().toString(36).slice(2, 9);
    const ytSlot = h('div', { id: ytMountId, class: 'ym-yt-slot' });
    const videoBox = h('div', { class: 'ym-videobox', 'aria-label': 'YouTube video player' }, ytSlot);

    const nowTitle = h('div', { class: 'ym-now-title', text: 'Loading playlist…' });
    const nowSub = h('div', { class: 'ym-now-sub', text: 'Click Play or pick a track to start listening' });
    const nowBadge = h('span', { class: 'ym-state-pill', text: 'CUED · CLICK TO PLAY' });

    const btnPrev = h(
      'button',
      { class: 'xp-btn ym-ctl', type: 'button', title: 'Previous track', 'aria-label': 'Previous track' },
      h('span', { html: iconSVG('prev', 15) }),
    );
    const btnPlay = h(
      'button',
      { class: 'xp-btn default ym-ctl ym-play', type: 'button', title: 'Play / Pause', 'aria-label': 'Play' },
      h('span', { class: 'ym-play-ico', html: iconSVG('play', 16) }),
      h('span', { class: 'ym-play-lbl', text: 'Play' }),
    );
    const btnNext = h(
      'button',
      { class: 'xp-btn ym-ctl', type: 'button', title: 'Next track', 'aria-label': 'Next track' },
      h('span', { html: iconSVG('next', 15) }),
    );
    const btnMute = h(
      'button',
      { class: 'xp-btn ym-ctl', type: 'button', title: 'Mute / Unmute', 'aria-label': 'Mute' },
      h('span', { class: 'ym-vol-ico', html: iconSVG('volume', 15) }),
    );
    const volSlider = h('input', {
      class: 'ym-vol',
      type: 'range',
      min: '0',
      max: '100',
      step: '1',
      value: String(volume),
      'aria-label': 'Volume',
      title: 'Volume',
    });
    const volPct = h('span', { class: 'ym-vol-pct', text: `${volume}%` });

    const controls = h(
      'div',
      { class: 'ym-controls' },
      h('div', { class: 'ym-btns' }, btnPrev, btnPlay, btnNext),
      h('div', { class: 'ym-vol-wrap' }, btnMute, volSlider, volPct),
    );

    const leftPane = h(
      'section',
      { class: 'ym-left' },
      videoBox,
      h('div', { class: 'ym-now' }, nowBadge, nowTitle, nowSub),
      controls,
    );

    // ---- Right pane: Header + XP Tabs (Playlist | Search | Lyrics | Up Next)
    const plHeadTitle = h('div', { class: 'ym-pl-title', text: playlistTitle });
    const plHeadMeta = h('div', { class: 'ym-pl-meta', text: 'Manish Aadhar Motirale · ytmusic-api + YouTube IFrame API' });
    const openExtBtn = h('a', {
      class: 'xp-btn ym-ext',
      href: playlistUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      text: 'Open Playlist ↗',
    });

    const mkTab = (id, label) => {
      const b = h('button', { type: 'button', class: 'ym-tab', dataset: { tab: id }, text: label });
      b.addEventListener('click', () => setTab(id));
      return b;
    };
    const tabsBar = h(
      'div',
      { class: 'ym-tabs', role: 'tablist' },
      mkTab('playlist', 'Playlist'),
      mkTab('search', 'Search'),
      mkTab('lyrics', 'Lyrics'),
      mkTab('upnext', 'Up Next'),
    );

    const searchInput = h('input', {
      type: 'search',
      class: 'xp-input ym-search-in',
      placeholder: 'Search YouTube Music songs…',
      'aria-label': 'Search YouTube Music songs',
      maxlength: '100',
    });
    const searchBtn = h('button', { type: 'submit', class: 'xp-btn default', text: 'Search' });
    const searchBar = h('form', { class: 'ym-search-bar', hidden: true }, searchInput, searchBtn);

    const trackListEl = h('ol', { class: 'ym-list xp-scroll', tabindex: '0', 'aria-label': 'Playlist tracks' });
    const lyricsBox = h('div', { class: 'ym-lyrics xp-scroll', hidden: true, 'aria-live': 'polite' });

    const rightPane = h(
      'section',
      { class: 'ym-right' },
      h('div', { class: 'ym-pl-head' }, h('div', { class: 'ym-pl-headings' }, plHeadTitle, plHeadMeta), openExtBtn),
      tabsBar,
      searchBar,
      trackListEl,
      lyricsBox,
    );

    const body = h('div', { class: 'ym-body' }, leftPane, rightPane);
    const status = statusbar([
      { text: 'Ready — playback starts only when you click Play', flex: true },
      { text: 'ytmusic-api · Public', width: 148 },
    ]);

    root.append(menus, body, status);

    function syncButtons() {
      const lbl = btnPlay.querySelector('.ym-play-lbl');
      const ico = btnPlay.querySelector('.ym-play-ico');
      if (lbl) lbl.textContent = isPlaying ? 'Pause' : 'Play';
      if (ico) ico.innerHTML = iconSVG(isPlaying ? 'pause' : 'play', 16);
      btnPlay.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
      nowBadge.textContent = isPlaying ? 'PLAYING' : userStarted ? 'PAUSED' : 'CUED · CLICK TO PLAY';
      nowBadge.classList.toggle('on', isPlaying);
      btnMute.classList.toggle('muted', isMuted || volume === 0);
      volPct.textContent = isMuted ? 'Muted' : `${volume}%`;
    }

    function updateNowPlayingFromState() {
      const t = currentTrack || activeList[currentIdx];
      let ytData = null;
      try {
        if (player && typeof player.getVideoData === 'function') ytData = player.getVideoData();
      } catch (_) {}
      const title = (t && t.title) || (ytData && ytData.title) || playlistTitle;
      const author = (t && t.author) || (ytData && ytData.author) || 'Manish Aadhar Motirale Playlist';
      nowTitle.textContent = title;
      nowSub.textContent = author;
      highlightActiveRow();
    }

    function highlightActiveRow() {
      const curId = currentTrack ? currentTrack.videoId : activeList[currentIdx]?.videoId;
      const rows = trackListEl.querySelectorAll('.ym-row');
      rows.forEach((r) => {
        const vid = r.dataset.vid;
        r.classList.toggle('active', !!curId && vid === curId);
        r.classList.toggle('blocked', !!vid && blockedIds.has(vid));
      });
    }

    function renderList(list, emptyMsg, sourceTag) {
      trackListEl.textContent = '';
      if (!list || !list.length) {
        trackListEl.append(h('li', { class: 'ym-empty', text: emptyMsg }));
        return;
      }
      list.forEach((tr, idx) => {
        const num = h('span', { class: 'ym-num', text: String(idx + 1).padStart(2, '0') });
        const ttl = h('span', { class: 'ym-tr-title', text: tr.title || `Track ${idx + 1}` });
        const art = h('span', { class: 'ym-tr-art', text: tr.author || '' });
        const dur = h('span', { class: 'ym-tr-dur', text: blockedIds.has(tr.videoId) ? 'Skipped' : tr.duration || '' });
        const li = h(
          'li',
          {
            class:
              'ym-row' +
              (currentTrack && currentTrack.videoId === tr.videoId ? ' active' : '') +
              (blockedIds.has(tr.videoId) ? ' blocked' : ''),
            role: 'button',
            tabindex: '0',
            dataset: { vid: tr.videoId },
          },
          num,
          h('div', { class: 'ym-tr-main' }, ttl, art),
          dur,
        );
        const pick = () => {
          activeList = list;
          currentIdx = idx;
          if (blockedIds.has(tr.videoId)) {
            status.set(0, 'That video blocks embedded playback — picking next playable track…');
            stepTrack(1, true);
            return;
          }
          userStarted = true;
          consecutiveSkips = 0;
          playIndex(idx, true);
        };
        li.addEventListener('click', pick);
        li.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });
        trackListEl.append(li);
      });
      if (sourceTag) status.set(1, sourceTag);
    }

    function renderPlaylistTab() {
      plHeadTitle.textContent = playlistTitle;
      plHeadMeta.textContent = `Manish Aadhar Motirale · ${playlistTracks.length} tracks · ${dataSource}`;
      openExtBtn.href = playlistUrl;
      renderList(
        playlistTracks,
        'Playlist loaded directly in the YouTube player on the left. Use Play, Next, or the player controls.',
        `${dataSource} · Public`,
      );
    }

    async function runSearch(query) {
      const q = String(query || '').trim();
      if (!q) {
        renderList([], 'Type a song or artist name above to search YouTube Music via ytmusic-api.');
        return;
      }
      renderList([], `Searching YouTube Music for "${q}"…`);
      try {
        const r = await fetch(`/api/youtube?q=${encodeURIComponent(q)}`, {
          headers: { Accept: 'application/json' },
        });
        const data = await r.json();
        if (!alive || activeTab !== 'search') return;
        searchTracks = Array.isArray(data.tracks) ? data.tracks : [];
        renderList(
          searchTracks,
          `No songs matched "${q}".`,
          `ytmusic-api · ${searchTracks.length} results`,
        );
      } catch (_) {
        if (!alive || activeTab !== 'search') return;
        renderList([], 'Search unavailable right now. Please try again.');
      }
    }

    async function loadLyricsForCurrent() {
      const tr = currentTrack || activeList[0];
      if (!tr || !tr.videoId) {
        lyricsBox.textContent = 'Play or select a track to load lyrics from YouTube Music.';
        return;
      }
      if (lyricsCache.has(tr.videoId)) {
        paintLyrics(tr, lyricsCache.get(tr.videoId));
        return;
      }
      lyricsBox.textContent = `Loading lyrics for "${tr.title}"…`;
      try {
        const r = await fetch(`/api/youtube?lyrics=${encodeURIComponent(tr.videoId)}`);
        const data = await r.json();
        if (!alive || activeTab !== 'lyrics') return;
        const lines = Array.isArray(data.lines) ? data.lines : null;
        lyricsCache.set(tr.videoId, lines);
        paintLyrics(tr, lines);
      } catch (_) {
        if (!alive || activeTab !== 'lyrics') return;
        lyricsBox.textContent = 'Lyrics could not be loaded right now.';
      }
    }

    function paintLyrics(tr, lines) {
      lyricsBox.textContent = '';
      lyricsBox.append(h('div', { class: 'ym-lyr-head', text: `${tr.title}${tr.author ? ' — ' + tr.author : ''}` }));
      if (!lines || !lines.length) {
        lyricsBox.append(h('p', { class: 'ym-empty', text: 'No public lyrics available for this track on YouTube Music.' }));
        return;
      }
      lyricsBox.append(h('pre', { class: 'ym-lyr-text', text: lines.join('\n') }));
    }

    async function loadUpNextForCurrent() {
      const tr = currentTrack || activeList[0];
      if (!tr || !tr.videoId) {
        renderList([], 'Select a track first to load Up Next recommendations.');
        return;
      }
      if (upNextCache.has(tr.videoId)) {
        upNextTracks = upNextCache.get(tr.videoId);
        renderList(upNextTracks, 'No Up Next tracks found.', 'ytmusic-api · Up Next');
        return;
      }
      renderList([], `Fetching Up Next after "${tr.title}"…`);
      try {
        const r = await fetch(`/api/youtube?upnext=${encodeURIComponent(tr.videoId)}`);
        const data = await r.json();
        if (!alive || activeTab !== 'upnext') return;
        upNextTracks = Array.isArray(data.tracks) ? data.tracks : [];
        upNextCache.set(tr.videoId, upNextTracks);
        renderList(upNextTracks, 'No Up Next tracks returned for this item.', 'ytmusic-api · Up Next');
      } catch (_) {
        if (!alive || activeTab !== 'upnext') return;
        renderList([], 'Up Next unavailable right now.');
      }
    }

    function setTab(tab) {
      activeTab = tab;
      tabsBar.querySelectorAll('.ym-tab').forEach((b) => {
        const on = b.dataset.tab === tab;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      searchBar.hidden = tab !== 'search';
      lyricsBox.hidden = tab !== 'lyrics';
      trackListEl.hidden = tab === 'lyrics';

      if (tab === 'playlist') {
        activeList = playlistTracks;
        renderPlaylistTab();
      } else if (tab === 'search') {
        renderList(
          searchTracks,
          'Type a song or artist name above to search YouTube Music via ytmusic-api.',
          'ytmusic-api · Search',
        );
        setTimeout(() => searchInput.focus({ preventScroll: true }), 40);
      } else if (tab === 'lyrics') {
        loadLyricsForCurrent();
      } else if (tab === 'upnext') {
        loadUpNextForCurrent();
      }
    }

    function playIndex(idx, shouldPlay) {
      if (!activeList.length) {
        if (!player || !playerReady) return;
        try {
          if (shouldPlay) player.playVideo();
        } catch (_) {}
        return;
      }
      currentIdx = ((idx % activeList.length) + activeList.length) % activeList.length;
      const tr = activeList[currentIdx];
      currentTrack = tr;
      updateNowPlayingFromState();
      if (activeTab === 'lyrics') loadLyricsForCurrent();
      const rowEl = trackListEl.querySelector(`.ym-row[data-vid="${tr.videoId}"]`);
      if (rowEl && rowEl.scrollIntoView) {
        try { rowEl.scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      if (!player || !playerReady || !tr) return;
      try {
        if (shouldPlay && userStarted) {
          player.loadVideoById(tr.videoId);
          status.set(0, `Playing: ${tr.title}`);
        } else {
          player.cueVideoById(tr.videoId);
          status.set(0, `Cued: ${tr.title} — click Play to listen`);
        }
      } catch (_) {}
    }

    function togglePlay() {
      userStarted = true;
      consecutiveSkips = 0;
      if (!player || !playerReady) {
        status.set(0, 'Initializing YouTube player…');
        return;
      }
      try {
        const st = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
        if (st === 1 || st === 3) {
          player.pauseVideo();
        } else if (st === 5 || st === -1) {
          const target = currentTrack || activeList[currentIdx];
          if (target) {
            currentTrack = target;
            player.loadVideoById(target.videoId);
          } else {
            player.playVideo();
          }
        } else {
          player.playVideo();
        }
      } catch (_) {}
    }

    function stepTrack(delta, fromUser = false) {
      if (fromUser) {
        userStarted = true;
        consecutiveSkips = 0;
      }
      if (activeList.length > 0) {
        let next = currentIdx;
        for (let tries = 0; tries < activeList.length; tries++) {
          next = ((next + delta) % activeList.length + activeList.length) % activeList.length;
          if (!blockedIds.has(activeList[next].videoId)) break;
        }
        playIndex(next, userStarted);
      } else if (player && playerReady) {
        try {
          if (delta >= 0) player.nextVideo();
          else player.previousVideo();
        } catch (_) {}
      }
    }

    function handleEmbedOrPlaybackError(code) {
      const cur = currentTrack || activeList[currentIdx];
      if (cur) {
        blockedIds.add(cur.videoId);
        writeBlockedSet(blockedIds);
        const rowEl = trackListEl.querySelector(`.ym-row[data-vid="${cur.videoId}"]`);
        if (rowEl) {
          rowEl.classList.add('blocked');
          const d = rowEl.querySelector('.ym-tr-dur');
          if (d) d.textContent = 'Skipped';
        }
      }
      consecutiveSkips++;
      const maxTries = Math.max(8, activeList.length || 12);
      if (consecutiveSkips >= maxTries) {
        isPlaying = false;
        syncButtons();
        status.set(0, 'Remaining tracks block embedded playback. Use "Open Playlist ↗" to play on YouTube Music.');
        return;
      }
      status.set(
        0,
        code === 101 || code === 150
          ? 'Track blocks embedded playback — skipping to next playable track…'
          : `Track unavailable (code ${code}) — skipping to next track…`,
      );
      setTimeout(() => {
        if (!alive) return;
        stepTrack(1, false);
      }, 280);
    }

    function setVol(v) {
      volume = Math.max(0, Math.min(100, Number(v) || 0));
      volSlider.value = String(volume);
      if (volume > 0 && isMuted) isMuted = false;
      if (player && playerReady) {
        try {
          if (isMuted || volume === 0) player.mute();
          else {
            player.unMute();
            player.setVolume(volume);
          }
        } catch (_) {}
      }
      syncButtons();
    }

    function toggleMute() {
      isMuted = !isMuted;
      if (player && playerReady) {
        try {
          if (isMuted) player.mute();
          else {
            player.unMute();
            player.setVolume(volume || 80);
          }
        } catch (_) {}
      }
      syncButtons();
    }

    bag.on(searchBar, 'submit', (e) => {
      e.preventDefault();
      runSearch(searchInput.value);
    });
    bag.on(btnPlay, 'click', () => togglePlay());
    bag.on(btnPrev, 'click', () => stepTrack(-1, true));
    bag.on(btnNext, 'click', () => stepTrack(1, true));
    bag.on(btnMute, 'click', () => toggleMute());
    bag.on(volSlider, 'input', () => setVol(volSlider.value));
    bag.on(root, 'keydown', (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
      if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        stepTrack(1, true);
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        stepTrack(-1, true);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
      }
    });

    function applyHandoff(st) {
      if (!st || typeof st !== 'object') return;
      if (Array.isArray(st.blockedIds)) {
        st.blockedIds.forEach((id) => blockedIds.add(id));
        writeBlockedSet(blockedIds);
      }
      if (typeof st.volume === 'number') {
        volume = Math.max(0, Math.min(100, Math.round(st.volume)));
        volSlider.value = String(volume);
      }
      if (typeof st.muted === 'boolean') isMuted = st.muted;
      if (st.videoId && playlistTracks.length) {
        const found = playlistTracks.findIndex((t) => t.videoId === st.videoId);
        if (found >= 0) {
          currentIdx = found;
          currentTrack = playlistTracks[found];
        }
      }
      const startSeconds = Math.max(0, Math.floor(Number(st.time) || 0));
      if (st.playing) userStarted = true;
      updateNowPlayingFromState();
      syncButtons();
      if (player && playerReady && currentTrack) {
        try {
          if (isMuted || volume === 0) player.mute();
          else { player.unMute(); player.setVolume(volume); }
          if (st.playing) {
            player.loadVideoById({ videoId: currentTrack.videoId, startSeconds });
            status.set(0, `Picked up from Room Radio: ${currentTrack.title}`);
          } else {
            player.cueVideoById({ videoId: currentTrack.videoId, startSeconds });
            status.set(0, `Synced from Room Radio: ${currentTrack.title}`);
          }
        } catch (_) {}
      }
    }

    const onParentMsg = (e) => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.kz === 'pause-music') {
        if (player && playerReady) {
          try { player.pauseVideo(); } catch (_) {}
        }
        isPlaying = false;
        syncButtons();
        return;
      }
      if (e.data.kz !== 'radio-state') return;
      if (e.data.state && typeof e.data.state === 'object') {
        handoffState = e.data.state;
        try {
          sessionStorage.setItem(RADIO_STATE_KEY, JSON.stringify({ ...e.data.state, active: false, handoff: false }));
        } catch (_) {}
        if (playerReady) applyHandoff(e.data.state);
      }
    };
    window.addEventListener('message', onParentMsg);

    async function init() {
      try {
        const site = await ctx.site;
        const cfgUrl = site?.settings?.youtubePlaylist;
        if (cfgUrl && typeof cfgUrl === 'string') {
          playlistUrl = cfgUrl;
          playlistId = parseYouTubePlaylistId(cfgUrl);
        }
      } catch (_) {}
      if (!alive) return;

      try {
        const r = await fetch(`/api/youtube?list=${encodeURIComponent(playlistId)}`, {
          headers: { Accept: 'application/json' },
        });
        if (r.ok) {
          const data = await r.json();
          if (data && Array.isArray(data.tracks) && data.tracks.length > 0) {
            playlistTracks = data.tracks;
            activeList = playlistTracks;
            // Start on handoff track from Room Radio if present, otherwise first non-blocked track
            let startIdx = 0;
            if (handoffState && handoffState.videoId) {
              const fIdx = playlistTracks.findIndex((t) => t.videoId === handoffState.videoId);
              if (fIdx >= 0) startIdx = fIdx;
            } else {
              const okIdx = playlistTracks.findIndex((t) => !blockedIds.has(t.videoId));
              if (okIdx >= 0) startIdx = okIdx;
            }
            currentIdx = startIdx;
            currentTrack = playlistTracks[startIdx];
            if (data.title) playlistTitle = data.title;
            if (data.source) dataSource = data.source;
          }
        }
      } catch (_) {}
      if (!alive) return;

      setTab('playlist');
      updateNowPlayingFromState();

      try {
        const YT = await loadYouTubeIframeAPI();
        if (!alive) return;

        const firstVideoId = (currentTrack && currentTrack.videoId) || playlistTracks[0]?.videoId;
        const startSeconds = handoffState ? Math.max(0, Math.floor(Number(handoffState.time) || 0)) : 0;
        const resumeOnReady = !!(handoffState && handoffState.playing);
        const playerConfig = {
          width: '100%',
          height: '100%',
          host: 'https://www.youtube.com',
          playerVars: {
            autoplay: resumeOnReady ? 1 : 0,
            controls: 1,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            origin: location.origin,
            ...(startSeconds > 0 ? { start: startSeconds } : {}),
            ...(firstVideoId ? {} : { listType: 'playlist', list: playlistId }),
          },
          ...(firstVideoId ? { videoId: firstVideoId } : {}),
          events: {
            onReady: () => {
              if (!alive) return;
              playerReady = true;
              try {
                const st = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
                if (isMuted || volume === 0) player.mute();
                else { player.unMute(); player.setVolume(volume); }
                if (!firstVideoId) {
                  player.cuePlaylist({ listType: 'playlist', list: playlistId, index: 0 });
                } else if (resumeOnReady && (st === -1 || st === 5)) {
                  player.loadVideoById({ videoId: firstVideoId, startSeconds });
                }
              } catch (_) {}
              updateNowPlayingFromState();
              syncButtons();
              status.set(
                0,
                resumeOnReady && currentTrack
                  ? `Picked up from Room Radio: ${currentTrack.title}`
                  : 'Ready — click Play or choose any track to begin',
              );
              handoffState = null;
            },
            onStateChange: (ev) => {
              if (!alive) return;
              if (ev.data === 1) {
                userStarted = true;
                isPlaying = true;
                consecutiveSkips = 0;
                updateNowPlayingFromState();
                syncButtons();
                if (currentTrack) status.set(0, `Playing: ${currentTrack.title}`);
              } else if (ev.data === 2) {
                isPlaying = false;
                syncButtons();
                status.set(0, 'Paused');
              } else if (ev.data === 0) {
                if (userStarted) stepTrack(1, false);
              } else if (ev.data === 5) {
                isPlaying = false;
                updateNowPlayingFromState();
                syncButtons();
              }
            },
            onError: (ev) => {
              if (!alive) return;
              handleEmbedOrPlaybackError(ev.data);
            },
          },
        };

        player = new YT.Player(ytMountId, playerConfig);
      } catch (err) {
        if (!alive) return;
        nowTitle.textContent = 'YouTube Player Unavailable';
        nowSub.textContent = 'Check your network connection or open the playlist directly on YouTube Music.';
        status.set(0, err?.message || 'Could not load YouTube IFrame API');
      }
    }

    syncButtons();
    init();

    return {
      unmount() {
        alive = false;
        window.removeEventListener('message', onParentMsg);
        bag.dispose();
        if (player && typeof player.destroy === 'function') {
          try { player.destroy(); } catch (_) {}
        }
        player = null;
      },
    };
  },
};
