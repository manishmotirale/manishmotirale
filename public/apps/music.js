// My Music: XP-styled music player powered by the official YouTube IFrame Player API.
// - Visible player (>= 200x200 px at all times)
// - Play / Pause / Previous / Next / Mute / Volume (0-100)
// - Starts ONLY on explicit user click (autoplay: 0, cues playlist without starting audio)
// - Automatically skips videos whose owners block embedded playback (codes 101 / 150 / 100 / 2 / 5)
// - Zero login, cookies, or API secrets.

import { h, setupRoot, menubar, statusbar, msgbox, iconSVG } from './projects.kit.js';

export const DEFAULT_PLAYLIST_URL =
  'https://music.youtube.com/playlist?list=LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w&si=-vS_kk0xEx82F_gE&drli=1';
export const DEFAULT_PLAYLIST_ID = 'LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w';

const YT_API_SRC = 'https://www.youtube.com/iframe_api';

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
  size: [760, 520],
  minSize: [420, 400],
  single: true,
  resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    root.classList.add('ym-root');

    let alive = true;
    let player = null;
    let playerReady = false;
    let userStarted = false; // Strictly false until the user explicitly clicks Play, a track, or the YT player
    let isPlaying = false;
    let isMuted = false;
    let volume = 80;
    let playlistId = DEFAULT_PLAYLIST_ID;
    let playlistUrl = DEFAULT_PLAYLIST_URL;
    let playlistTitle = '2026 Recap — YouTube Music';
    let tracks = []; // [{ videoId, title, author, duration }]
    const blockedIds = new Set();
    let currentIdx = 0;
    let consecutiveSkips = 0;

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
                  'Streams Manish Aadhar Motirale\'s YouTube Music playlist via the official YouTube IFrame Player API.\n' +
                  'Playback starts only on click, and tracks blocking embed playback are skipped automatically.',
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

    // ---- Right pane: Playlist header + scrollable track table
    const plHeadTitle = h('div', { class: 'ym-pl-title', text: playlistTitle });
    const plHeadMeta = h('div', { class: 'ym-pl-meta', text: 'Manish Aadhar Motirale · YouTube IFrame Player API' });
    const openExtBtn = h(
      'a',
      {
        class: 'xp-btn ym-ext',
        href: playlistUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: 'Open Playlist ↗',
      },
    );
    const trackListEl = h('ol', { class: 'ym-list xp-scroll', tabindex: '0', 'aria-label': 'Playlist tracks' });

    const rightPane = h(
      'section',
      { class: 'ym-right' },
      h('div', { class: 'ym-pl-head' }, h('div', { class: 'ym-pl-headings' }, plHeadTitle, plHeadMeta), openExtBtn),
      trackListEl,
    );

    const body = h('div', { class: 'ym-body' }, leftPane, rightPane);
    const status = statusbar([
      { text: 'Ready — playback starts only when you click Play', flex: true },
      { text: 'YouTube IFrame API', width: 136 },
    ]);

    root.append(menus, body, status);

    // ---- UI sync helpers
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
      const t = tracks[currentIdx];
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
      const rows = trackListEl.querySelectorAll('.ym-row');
      rows.forEach((r, idx) => {
        const active = idx === currentIdx;
        r.classList.toggle('active', active);
        const blocked = tracks[idx] && blockedIds.has(tracks[idx].videoId);
        r.classList.toggle('blocked', !!blocked);
      });
    }

    function renderTrackList() {
      trackListEl.textContent = '';
      plHeadTitle.textContent = playlistTitle;
      openExtBtn.href = playlistUrl;

      if (!tracks.length) {
        trackListEl.append(
          h(
            'li',
            { class: 'ym-empty' },
            'Playlist loaded directly in the YouTube player on the left. Use Play, Next, or the player controls.',
          ),
        );
        return;
      }

      plHeadMeta.textContent = `Manish Aadhar Motirale · ${tracks.length} tracks`;
      tracks.forEach((tr, idx) => {
        const num = h('span', { class: 'ym-num', text: String(idx + 1).padStart(2, '0') });
        const ttl = h('span', { class: 'ym-tr-title', text: tr.title || `Track ${idx + 1}` });
        const art = h('span', { class: 'ym-tr-art', text: tr.author || '' });
        const dur = h('span', { class: 'ym-tr-dur', text: blockedIds.has(tr.videoId) ? 'Skipped' : tr.duration || '' });
        const li = h(
          'li',
          {
            class: 'ym-row' + (idx === currentIdx ? ' active' : '') + (blockedIds.has(tr.videoId) ? ' blocked' : ''),
            role: 'button',
            tabindex: '0',
          },
          num,
          h('div', { class: 'ym-tr-main' }, ttl, art),
          dur,
        );
        const pick = () => {
          if (blockedIds.has(tr.videoId)) {
            status.set(0, 'That video blocks embedded playback — picking next playable track…');
            currentIdx = idx;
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
    }

    // ---- Playback control (never autoplays unless userStarted === true)
    function playIndex(idx, shouldPlay) {
      if (!tracks.length) {
        if (!player || !playerReady) return;
        try {
          if (shouldPlay) player.playVideo();
        } catch (_) {}
        return;
      }
      currentIdx = ((idx % tracks.length) + tracks.length) % tracks.length;
      const tr = tracks[currentIdx];
      updateNowPlayingFromState();
      const rowEl = trackListEl.children[currentIdx];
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
          if (tracks.length && tracks[currentIdx]) {
            player.loadVideoById(tracks[currentIdx].videoId);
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
      if (tracks.length > 0) {
        let next = currentIdx;
        for (let tries = 0; tries < tracks.length; tries++) {
          next = ((next + delta) % tracks.length + tracks.length) % tracks.length;
          if (!blockedIds.has(tracks[next].videoId)) break;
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
      // YouTube IFrame API error codes:
      // 2 = invalid param, 5 = HTML5 error, 100 = removed/private, 101 & 150 = owner blocks embedded playback
      const cur = tracks[currentIdx];
      if (cur) {
        blockedIds.add(cur.videoId);
        const rowEl = trackListEl.children[currentIdx];
        if (rowEl) {
          rowEl.classList.add('blocked');
          const d = rowEl.querySelector('.ym-tr-dur');
          if (d) d.textContent = 'Skipped';
        }
      }
      consecutiveSkips++;
      const maxTries = Math.max(8, tracks.length || 12);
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

    // ---- Wire transport controls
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

    // ---- Bootstrap playlist metadata + official YT.Player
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

      // Fetch public track titles (no login, no cookies) so user sees the full playlist & can click any track
      try {
        const r = await fetch(`/api/youtube?list=${encodeURIComponent(playlistId)}`, {
          headers: { Accept: 'application/json' },
        });
        if (r.ok) {
          const data = await r.json();
          if (data && Array.isArray(data.tracks) && data.tracks.length > 0) {
            tracks = data.tracks;
            if (data.title) playlistTitle = data.title;
          }
        }
      } catch (_) {}
      if (!alive) return;

      renderTrackList();
      updateNowPlayingFromState();

      try {
        const YT = await loadYouTubeIframeAPI();
        if (!alive) return;

        const firstVideoId = tracks[0]?.videoId;
        const playerConfig = {
          width: '100%',
          height: '100%',
          host: 'https://www.youtube.com',
          playerVars: {
            autoplay: 0, // Strictly never autoplay on mount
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
              if (!alive) return;
              playerReady = true;
              try {
                player.setVolume(volume);
                if (!firstVideoId) {
                  player.cuePlaylist({ listType: 'playlist', list: playlistId, index: 0 });
                }
              } catch (_) {}
              updateNowPlayingFromState();
              syncButtons();
              status.set(0, 'Ready — click Play or choose any track to begin');
            },
            onStateChange: (ev) => {
              if (!alive) return;
              // YT.PlayerState: ENDED=0, PLAYING=1, PAUSED=2, BUFFERING=3, CUED=5
              if (ev.data === 1) {
                userStarted = true; // User may have clicked directly inside the visible YouTube iframe
                isPlaying = true;
                consecutiveSkips = 0;
                updateNowPlayingFromState();
                syncButtons();
                const cur = tracks[currentIdx];
                if (cur) status.set(0, `Playing: ${cur.title}`);
              } else if (ev.data === 2) {
                isPlaying = false;
                syncButtons();
                status.set(0, 'Paused');
              } else if (ev.data === 0) {
                // Advance to next playable track automatically when current track finishes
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
        bag.dispose();
        if (player && typeof player.destroy === 'function') {
          try { player.destroy(); } catch (_) {}
        }
        player = null;
      },
    };
  },
};
