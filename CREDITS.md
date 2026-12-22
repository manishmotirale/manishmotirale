# Credits & Attribution — Manish XP

## 3D Room & Voxel Desktop Engine
- **3D Room & Voxel Luna Desktop Architecture**: Adapted from [`lefotugrapher/kayzee-xp`](https://github.com/lefotugrapher/kayzee-xp) (dual-viewpoint Blender Cycles camera projection + Draco `room.glb`, volumetric sunbeam & dust shaders, Three.js `r187` 260,000-blade swaying grass hill, voxel desktop icons, and CSS3D + WebGL bevelled window manager), completely customized with **Manish Aadhar Motirale's** identity, studio portrait, 3D surface overlays, verified resume, and 10 software/AI projects.

## Original Content, Graphics & Identity
- **Portfolio Owner & Projects**: Manish Aadhar Motirale (`MyCity`, `Api-Pilot`, `NexaChat`, `DeckGen`, `Gen-V`, `PulseBoard`, `BarCode`, `Rivet-Vibe-Code-Editor`, `Krypton`, `video_hub`).
- **Project Cover Cards & Wall Posters**: Custom SVG cards generated specifically for Manish's projects and achievements (`public/data/covers/*.svg`, `public/room/art/*.svg`).
- **Portrait**: Studio blazer portrait generated from Manish Aadhar Motirale's personal photograph (`public/images/manish-portrait.jpg`).

## Libraries & Typography
- **Three.js** (`0.187.0`, MIT License) — 3D WebGL room projection, volumetric shaders, and swaying grass-hill world.
- **Next.js** (`16.5.1`, MIT License) — App Router, Route Handlers (`/api/site`, `/api/contact`, `/api/guestbook`, `/api/link`, `/api/youtube`, `/api/hit`), and zero-config Vercel rewrites.
- **Fonts**: Caveat (SIL Open Font License 1.1 via Google Fonts for handwritten sticky notes) and Tahoma/Verdana system UI typography.
- **Audio & Media**: Procedural Web Audio API UI sound effects (`public/lib/sound.js`), official **YouTube IFrame Player API** for visible video playback inside both the 3D room radio (`public/room/radio.js`) and desktop My Music app (`public/apps/music.js`), and [`ytmusic-api`](https://www.npmjs.com/package/ytmusic-api) (`6.0.0`, GPL-3.0, inspired by [`sigma67/ytmusicapi`](https://github.com/sigma67/ytmusicapi)) for unauthenticated public YouTube Music playlist metadata, song search, lyrics, and Up Next suggestions (`src/app/api/youtube/route.ts` — no cookies, logins, or passwords used).
- **Favicon**: Custom retro CRT + sunny XP grass-hill SVG monogram (`public/favicon.svg`, `src/app/icon.svg`, `public/favicon-32x32.png`, `public/apple-touch-icon.png`).
