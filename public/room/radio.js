// In-room YouTube Music radio (boombox & headphones in the 3D room).
// Plays directly in the room without zooming into the CRT desktop.
// Powered by unauthenticated `ytmusic-api` (/api/youtube) + official YouTube IFrame Player API
// (strictly >= 200x200 px visible frame while open, zero cookies/login/passwords, auto-skips blocked embeds).

export const DEFAULT_PLAYLIST_URL =
  'https://music.youtube.com/playlist?list=LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w&si=-vS_kk0xEx82F_gE&drli=1';
export const DEFAULT_PLAYLIST_ID = 'LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w';
export const BLOCKED_STORE_KEY = 'mm.blockedYt';
export const RADIO_STATE_KEY = 'mm.radioState';

const YT_API_SRC = 'https://www.youtube.com/iframe_api';

function parsePlaylistId(raw) {
  if (!raw || typeof raw !== 'string') return DEFAULT_PLAYLIST_ID;
  const s = raw.trim();
  const m = s.match(/[?&]list=([A-Za-z0-9_-]{10,80})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{10,80}$/.test(s)) return s;
  return DEFAULT_PLAYLIST_ID;
}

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

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else n.setAttribute(k, String(v));
  }
  for (const c of kids) {
    if (c == null || c === false) continue;
    n.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return n;
}

export function createRadio({ sitePromise, say = () => {}, onState = () => {}, onStart = () => {} } = {}) {
  let playlistId = DEFAULT_PLAYLIST_ID;
  let playlistUrl = DEFAULT_PLAYLIST_URL;
  let playlistTitle = '2026 Recap';
  let tracks = [];
  let tracksPromise = null;
  const blockedIds = readBlockedSet();

  let active = false;       // radio panel opened & tuned in
  let playing = false;      // YouTube player reports PLAYING
  let userStarted = false;  // set true strictly on explicit click
  let player = null;
  let playerReady = false;
  let creating = false;
  let idx = 0;
  let volume = 75;
  let duckFactor = 1;
  let muted = false;
  let consecutiveSkips = 0;
  let syncTimer = 0;
  let gen = 0;              // cancels stale async callbacks on stop()

  // Build sleek retro radio dock UI (hidden until user clicks boombox / headphones)
  const slotId = 'rr-yt-' + Math.random().toString(36).slice(2, 8);
  const ytSlot = el('div', { id: slotId, class: 'rr-yt-slot' });
  const frameWrap = el('div', { class: 'rr-frame', 'aria-label': 'YouTube Music radio player' }, ytSlot);

  const led = el('span', { class: 'rr-led' });
  const headLabel = el('span', { class: 'rr-head-txt', text: 'ROOM RADIO' });
  const extLink = el('a', {
    class: 'rr-icon-btn',
    href: playlistUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
    title: 'Open playlist on YouTube Music',
    'aria-label': 'Open playlist on YouTube Music',
    text: '↗',
  });
  const closeBtn = el('button', {
    type: 'button',
    class: 'rr-icon-btn',
    title: 'Turn radio off',
    'aria-label': 'Turn radio off',
    text: '✕',
  });
  const header = el('div', { class: 'rr-head' }, el('div', { class: 'rr-brand' }, led, headLabel), el('div', { class: 'rr-head-acts' }, extLink, closeBtn));

  const titleEl = el('div', { class: 'rr-title', text: 'Tuning in…' });
  const subEl = el('div', { class: 'rr-sub', text: '2026 Recap · YouTube Music' });
  const statusEl = el('div', { class: 'rr-status', text: 'Click boombox to turn on' });

  const btnPrev = el('button', { type: 'button', class: 'rr-btn', title: 'Previous track', 'aria-label': 'Previous track', text: '⏮' });
  const btnPlay = el('button', { type: 'button', class: 'rr-btn rr-play', title: 'Play / Pause', 'aria-label': 'Play', text: '▶' });
  const btnNext = el('button', { type: 'button', class: 'rr-btn', title: 'Next track', 'aria-label': 'Next track', text: '⏭' });
  const btnShuf = el('button', { type: 'button', class: 'rr-btn', title: 'Shuffle track', 'aria-label': 'Shuffle track', text: '⇄' });
  const btnMute = el('button', { type: 'button', class: 'rr-btn', title: 'Mute / Unmute', 'aria-label': 'Mute', text: '🔊' });
  const volSlider = el('input', {
    type: 'range',
    class: 'rr-vol',
    min: '0',
    max: '100',
    step: '1',
    value: String(volume),
    'aria-label': 'Radio volume',
    title: 'Volume',
  });

  const controls = el(
    'div',
    { class: 'rr-ctls' },
    el('div', { class: 'rr-btns' }, btnPrev, btnPlay, btnNext, btnShuf),
    el('div', { class: 'rr-vol-row' }, btnMute, volSlider),
  );

  const dock = el(
    'aside',
    { id: 'radio-dock', class: 'rr-dock', 'aria-label': 'Room radio player', 'aria-hidden': 'true' },
    header,
    frameWrap,
    el('div', { class: 'rr-meta' }, titleEl, subEl, statusEl),
    controls,
  );
  document.body.append(dock);

  function effectiveVolume() {
    return Math.max(0, Math.min(100, Math.round(volume * duckFactor)));
  }

  function applyVolume() {
    if (!player || !playerReady) return;
    try {
      const ev = effectiveVolume();
      if (muted || ev === 0) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(ev);
      }
    } catch (_) {}
  }

  function currentTrack() {
    return tracks[idx] || null;
  }

  function snapshot(extra = {}) {
    const tr = currentTrack();
    let time = 0;
    try {
      if (player && playerReady && typeof player.getCurrentTime === 'function') {
        const t = player.getCurrentTime();
        if (Number.isFinite(t) && t > 0) time = t;
      }
    } catch (_) {}
    return {
      active,
      playing,
      playlistId,
      playlistUrl,
      playlistTitle,
      index: idx,
      videoId: tr?.videoId || '',
      title: tr?.title || '',
      author: tr?.author || '',
      duration: tr?.duration || '',
      time,
      volume,
      muted,
      blockedIds: [...blockedIds],
      ts: Date.now(),
      ...extra,
    };
  }

  function persistState(extra = {}) {
    const snap = snapshot(extra);
    try { sessionStorage.setItem(RADIO_STATE_KEY, JSON.stringify(snap)); } catch (_) {}
    onState(snap);
    return snap;
  }

  function syncUI() {
    dock.classList.toggle('on', active);
    dock.classList.toggle('playing', playing);
    dock.setAttribute('aria-hidden', String(!active));
    btnPlay.textContent = playing ? '❚❚' : '▶';
    btnPlay.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    btnMute.textContent = muted || volume === 0 ? '🔇' : '🔊';
    btnMute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    volSlider.value = String(volume);
    headLabel.textContent = `${playlistTitle}`;
    extLink.href = playlistUrl;

    const tr = currentTrack();
    if (tr) {
      titleEl.textContent = tr.title || `Track ${idx + 1}`;
      subEl.textContent = [tr.author || 'YouTube Music', tr.duration || ''].filter(Boolean).join(' · ');
    } else {
      titleEl.textContent = active ? 'Loading playlist…' : 'Room Radio';
      subEl.textContent = `${playlistTitle} · YouTube Music`;
    }
  }

  async function ensureConfig() {
    try {
      const site = sitePromise ? await sitePromise : null;
      const cfg = site?.settings?.youtubePlaylist;
      if (cfg && typeof cfg === 'string') {
        playlistUrl = cfg;
        playlistId = parsePlaylistId(cfg);
      }
    } catch (_) {}
  }

  function ensureTracks() {
    if (tracks.length) return Promise.resolve(tracks);
    if (tracksPromise) return tracksPromise;
    tracksPromise = (async () => {
      await ensureConfig();
      const r = await fetch(`/api/youtube?list=${encodeURIComponent(playlistId)}`, {
        headers: { Accept: 'application/json' },
      });
      if (!r.ok) throw new Error('Playlist request failed');
      const data = await r.json();
      if (data?.title) playlistTitle = data.title;
      if (Array.isArray(data?.tracks) && data.tracks.length > 0) {
        tracks = data.tracks;
      }
      syncUI();
      return tracks;
    })();
    tracksPromise.catch(() => { tracksPromise = null; });
    return tracksPromise;
  }

  function findPlayableIndex(startIdx, delta = 1) {
    if (!tracks.length) return 0;
    let cur = ((startIdx % tracks.length) + tracks.length) % tracks.length;
    for (let i = 0; i < tracks.length; i++) {
      if (!blockedIds.has(tracks[cur].videoId)) return cur;
      cur = ((cur + delta) % tracks.length + tracks.length) % tracks.length;
    }
    return ((startIdx % tracks.length) + tracks.length) % tracks.length;
  }

  function pickShuffledIndex() {
    if (tracks.length <= 1) return 0;
    const playable = [];
    for (let i = 0; i < tracks.length; i++) {
      if (i !== idx && !blockedIds.has(tracks[i].videoId)) playable.push(i);
    }
    if (playable.length) return playable[Math.floor(Math.random() * playable.length)];
    return Math.floor(Math.random() * tracks.length);
  }

  function startSyncLoop() {
    clearInterval(syncTimer);
    syncTimer = setInterval(() => {
      if (active && playing) persistState();
    }, 2000);
  }

  function stopSyncLoop() {
    clearInterval(syncTimer);
    syncTimer = 0;
  }

  function playIndex(nextIdx, autoPlay = true) {
    if (!tracks.length) return;
    idx = findPlayableIndex(nextIdx, 1);
    const tr = tracks[idx];
    syncUI();
    statusEl.textContent = autoPlay ? 'Loading track…' : 'Ready — click Play';
    persistState();
    if (!player || !playerReady || !tr) return;
    try {
      applyVolume();
      if (autoPlay && userStarted) player.loadVideoById(tr.videoId);
      else player.cueVideoById(tr.videoId);
    } catch (_) {}
  }

  function step(delta, fromUser = false) {
    if (fromUser) {
      userStarted = true;
      consecutiveSkips = 0;
    }
    if (!tracks.length) return;
    const next = findPlayableIndex(idx + delta, delta >= 0 ? 1 : -1);
    playIndex(next, userStarted);
  }

  function handleError(code, myGen) {
    if (myGen !== gen || !active) return;
    const cur = currentTrack();
    if (cur?.videoId) {
      blockedIds.add(cur.videoId);
      writeBlockedSet(blockedIds);
    }
    consecutiveSkips++;
    const maxTries = Math.max(8, Math.min(tracks.length || 12, 30));
    if (consecutiveSkips >= maxTries) {
      playing = false;
      stopSyncLoop();
      statusEl.textContent = 'Tracks block embedding — open playlist ↗';
      say('Remaining tracks block embedded playback. Use ↗ to open on YouTube Music.');
      syncUI();
      persistState();
      return;
    }
    statusEl.textContent =
      code === 101 || code === 150
        ? 'Embed blocked — skipping to next…'
        : `Unavailable (${code}) — skipping…`;
    setTimeout(() => {
      if (myGen !== gen || !active) return;
      step(1, false);
    }, 240);
  }

  function mountPlayer(YT, myGen, firstVideoId) {
    if (player || creating) return;
    creating = true;
    // Recreate a clean mount node so destroying/restarting always attaches cleanly
    let slot = document.getElementById(slotId);
    if (!slot) {
      frameWrap.textContent = '';
      slot = el('div', { id: slotId, class: 'rr-yt-slot' });
      frameWrap.append(slot);
    }
    const cfg = {
      width: '100%',
      height: '100%',
      host: 'https://www.youtube.com',
      playerVars: {
        autoplay: 1,
        controls: 1,
        rel: 0,
        playsinline: 1,
        modestbranding: 1,
        origin: location.origin,
        ...(firstVideoId ? {} : { listType: 'playlist', list: playlistId }),
      },
      ...(firstVideoId ? { videoId: firstVideoId } : {}),
      events: {
        onReady: () => {
          if (myGen !== gen) return;
          creating = false;
          playerReady = true;
          applyVolume();
          try {
            const st = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
            if (userStarted && active) {
              if (!firstVideoId) {
                player.loadPlaylist({ listType: 'playlist', list: playlistId, index: 0 });
              } else if (st === -1 || st === 5) {
                player.loadVideoById(firstVideoId);
              }
            } else if (!firstVideoId) {
              player.cuePlaylist({ listType: 'playlist', list: playlistId, index: 0 });
            }
          } catch (_) {}
          syncUI();
          persistState();
        },
        onStateChange: (ev) => {
          if (myGen !== gen || !active) return;
          if (ev.data === 1) {
            playing = true;
            consecutiveSkips = 0;
            statusEl.textContent = `Playing · ${idx + 1}/${tracks.length || '?'}`;
            startSyncLoop();
          } else if (ev.data === 2) {
            playing = false;
            statusEl.textContent = 'Paused';
            stopSyncLoop();
          } else if (ev.data === 0) {
            if (userStarted) step(1, false);
          } else if (ev.data === 3) {
            statusEl.textContent = 'Buffering…';
          } else if (ev.data === 5) {
            playing = false;
            statusEl.textContent = 'Ready — press Play';
          }
          syncUI();
          persistState();
        },
        onError: (ev) => handleError(ev.data, myGen),
      },
    };
    try {
      player = new YT.Player(slotId, cfg);
    } catch (_) {
      creating = false;
      statusEl.textContent = 'Could not start YouTube player.';
    }
  }

  function start({ shuffle = false } = {}) {
    active = true;
    userStarted = true;
    consecutiveSkips = 0;
    const myGen = ++gen;
    onStart();
    syncUI();
    statusEl.textContent = 'Starting radio…';

    // Fast path: tracks and YouTube IFrame API already warmed — stay inside click gesture!
    if (tracks.length && window.YT && typeof window.YT.Player === 'function') {
      idx = shuffle ? pickShuffledIndex() : findPlayableIndex(idx, 1);
      const firstId = tracks[idx]?.videoId;
      syncUI();
      say(`Radio on — ${tracks[idx]?.title || playlistTitle}`);
      if (player && playerReady) {
        try {
          applyVolume();
          player.loadVideoById(firstId);
        } catch (_) {}
      } else {
        mountPlayer(window.YT, myGen, firstId);
      }
      persistState();
      return;
    }

    // Async path: fetch playlist metadata + load IFrame API, then auto-start immediately
    say(`Tuning into ${playlistTitle}…`);
    Promise.all([ensureTracks().catch(() => []), loadYouTubeIframeAPI()])
      .then(([, YT]) => {
        if (myGen !== gen || !active) return;
        if (tracks.length) idx = shuffle ? pickShuffledIndex() : findPlayableIndex(idx, 1);
        const firstId = tracks[idx]?.videoId;
        syncUI();
        if (player && playerReady) {
          try {
            applyVolume();
            if (firstId) player.loadVideoById(firstId);
            else player.playVideo();
          } catch (_) {}
        } else {
          mountPlayer(YT, myGen, firstId);
        }
        persistState();
      })
      .catch(() => {
        if (myGen !== gen || !active) return;
        statusEl.textContent = 'YouTube player unavailable — use ↗';
        say('Could not load YouTube Music right now.');
      });
  }

  function stop({ silent = false, keepState = false } = {}) {
    const snap = keepState ? snapshot({ active: false }) : null;
    gen++;
    active = false;
    playing = false;
    creating = false;
    playerReady = false;
    stopSyncLoop();
    if (player && typeof player.destroy === 'function') {
      try { player.destroy(); } catch (_) {}
    }
    player = null;
    // Restore mount container so the next start() gets a clean div
    frameWrap.textContent = '';
    frameWrap.append(el('div', { id: slotId, class: 'rr-yt-slot' }));
    syncUI();
    if (snap) {
      try { sessionStorage.setItem(RADIO_STATE_KEY, JSON.stringify(snap)); } catch (_) {}
      onState(snap);
    } else {
      persistState({ active: false, playing: false });
    }
    if (!silent) say('Radio off.');
  }

  function handoff() {
    if (!active && !playing) return null;
    const snap = snapshot({ active: false, handoff: true });
    stop({ silent: true, keepState: true });
    try { sessionStorage.setItem(RADIO_STATE_KEY, JSON.stringify(snap)); } catch (_) {}
    return snap;
  }

  function togglePlay() {
    userStarted = true;
    consecutiveSkips = 0;
    if (!active) {
      start();
      return;
    }
    if (!player || !playerReady) {
      statusEl.textContent = 'Initializing player…';
      return;
    }
    try {
      const st = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
      if (st === 1 || st === 3) player.pauseVideo();
      else if (st === 5 || st === -1) {
        const tr = currentTrack();
        if (tr) player.loadVideoById(tr.videoId);
        else player.playVideo();
      } else player.playVideo();
    } catch (_) {}
  }

  function duck(factor = 1) {
    duckFactor = Math.max(0.1, Math.min(1, Number(factor) || 1));
    applyVolume();
  }

  function warm() {
    ensureTracks().catch(() => {});
    loadYouTubeIframeAPI().catch(() => {});
  }

  // Wire controls
  closeBtn.addEventListener('click', (e) => { e.stopPropagation(); stop(); });
  btnPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
  btnPrev.addEventListener('click', (e) => { e.stopPropagation(); step(-1, true); });
  btnNext.addEventListener('click', (e) => { e.stopPropagation(); step(1, true); });
  btnShuf.addEventListener('click', (e) => {
    e.stopPropagation();
    userStarted = true;
    consecutiveSkips = 0;
    if (!tracks.length) { start({ shuffle: true }); return; }
    playIndex(pickShuffledIndex(), true);
  });
  btnMute.addEventListener('click', (e) => {
    e.stopPropagation();
    muted = !muted;
    applyVolume();
    syncUI();
    persistState();
  });
  volSlider.addEventListener('input', (e) => {
    e.stopPropagation();
    volume = Math.max(0, Math.min(100, Number(volSlider.value) || 0));
    if (volume > 0 && muted) muted = false;
    applyVolume();
    syncUI();
    persistState();
  });

  syncUI();

  return {
    get on() { return active; },
    get playing() { return playing; },
    get state() { return snapshot(); },
    warm,
    start,
    stop,
    toggle() {
      if (active) {
        stop();
        return false;
      }
      start();
      return true;
    },
    shuffle() {
      start({ shuffle: true });
      return true;
    },
    duck,
    handoff,
  };
}
