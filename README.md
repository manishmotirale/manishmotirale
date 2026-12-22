# Manish XP — 3D Room & Interactive Desktop Portfolio

An interactive **3D Dusk Bedroom + Retro CRT Push-In + 3D Grass-Hill Desktop OS Portfolio** built for **Manish Aadhar Motirale** — Final-Year B.E. Computer Engineering student at D. Y. Patil College of Engineering, Akurdi (SPPU), Pune (**9.02 / 10 CGPA**).

---

## Profile Snapshot

| Field | Details |
| --- | --- |
| **Name** | Manish Aadhar Motirale |
| **Role** | Full-Stack Software Engineer · AI & LLM Workflows |
| **Education** | B.E. Computer Engineering, DYPCOE Akurdi (SPPU), Pune (`2023 – 2027`, **9.02 / 10 CGPA**, zero active backlogs) |
| **Experience** | Web Development Intern — The Developers Arena, Pune (`Jan 2026 – Mar 2026`) |
| **Achievements** | **1st Place Winner** — Avishkar (SPPU) for *MyCity* · **SIH College Qualifier** (*Res-Q*) |
| **Leadership** | **Google Gemini Student Ambassador** (`May 2026 – Present`) · **Internshala Student Partner** (`Feb – Apr 2026`) |
| **Links** | [GitHub](https://github.com/manishmotirale) · [LinkedIn](https://www.linkedin.com/in/manish-motirale) · [LeetCode](https://leetcode.com/u/manish_is_here) · `manishmotirale@gmail.com` |

> **Privacy Rule:** Phone numbers and street addresses are completely redacted from the website UI, source code, and the downloadable 2-page PDF résumé (`public/data/Manish_Motirale_CV.pdf`).

---

## What Visitors Experience

### 1. The 3D Room (`/` and `/room`)
- **Photorealistic 3D Bedroom at Dusk**: Dual-viewpoint projected 3D geometry (`room.glb`) with a live volumetric sunbeam, 520 drifting dust motes, twinkling fairy lights, and subtle mouse parallax.
- **Seamless CRT Push-In**: Clicking the CRT computer plays a registered 48-frame push-in onto the monitor glass and hands control directly to the live **Manish XP** desktop inside the curved CRT frame (`‹ Back to room` pulls smoothly back out).
- **Recruiter Fast-Lane (`"In a hurry? Résumé + top work"`)**: One-click modal from the room corner offering instant PDF résumé download, Email/GitHub/LinkedIn/LeetCode links, and top 3 projects (*MyCity*, *NexaChat*, *API Pilot*) without waiting to boot the computer.
- **Interactive Props & Secrets Counter**: Clickable wall posters (*MyCity*, *NexaChat & API Pilot*, *Google Gemini Ambassador*) with an up-close lightbox, hanging DYPCOE/SPPU lanyard ID card (opens *My Resume*), camera (opens *My Projects*), Rubik's cube & floppy disks (*Games* & *CV.DOC*), working desk lamp switch, shelf boombox radio, and hidden room easter eggs (`Konami` code, typing `hire`, etc.).
- **Personalized Company Links (`/for/<company>` & `/hi/<company>`)**: Visiting `/for/keyence`, `/for/google`, `/for/vercel`, `/for/persistent`, etc. writes a custom handwritten greeting (`"Hi Keyence :)"`) directly onto the monitor's 3D sticky note.

### 2. Manish XP — 3D Grass-Hill Desktop (`/xp` and `/desktop`)
- **Live 3D World**: 260,000 swaying grass blades over a sunlit hill with drifting clouds, **Day / Sunset / Night** lighting switcher (in the system tray and login screen), 3D voxel desktop icons, and a bevelled Luna window manager.
- **Portfolio Apps**:
  - **About Me**: Studio portrait, bio, 4 highlight badges, and direct buttons to Resume, Projects, Contact, GitHub, LinkedIn, and LeetCode.
  - **My Resume**: Full 2-page A4 formatted résumé with zoom controls, `Print`, and one-click `Download PDF`.
  - **My Projects & Manish Explorer**: Categorized project explorer across **11 verified builds** (*MyCity*, *NexaChat*, *API Pilot*, *Gen-V*, *AlgoArena*, *BarCode*, *SortSonix*, *DeckGen*, *Krypton*, *Karya*, *ManageIt Social*) opening rich `Problem / What I Built / Outcome` pages with GitHub source links and live Vercel app previews.
  - **Contact Me (Mail)**: XP-style email composer posting to `/api/contact` (Resend / Formspree) with automatic `mailto:` fallback.
  - **Guestbook**: Interactive visitors' book backed by `/api/guestbook`.
  - **My Music, Notepad, Paint & Recycle Bin**: Extra desktop apps and developer easter eggs.
  - **7 Built-In Games**: *Mines*, *Solitaire*, *Pinball*, *Grass Snake*, *Inbox Zero*, *Reversi*, and *Headline Rush*.
  - **Start → Run...**: Supports quick commands like `resume`, `projects`, `hire manish`, `github`, `linkedin`, `leetcode`, `pinball`, and `chai`.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start development server on http://localhost:3000
npm run dev
```

### Production Build & Verification

```bash
npx next typegen
npm run typecheck
npm run lint
npm run build
npm run start -- --port 3000
```

---

## How to Edit Content

All portfolio data lives in clean data files—no need to edit 3D shader or window-manager code:

1. **Projects & Profile Settings** — [`public/data/site.json`](public/data/site.json)
   - Edit `settings` (`displayName`, `role`, `about`, `contactEmail`, `github`, `linkedin`, `leetcode`, `resumePdfUrl`) and the `projects` array (`title`, `category`, `badge`, `problem`, `built`, `result`, `tech`, `repoUrl`, `liveUrl`, `cover`).
2. **2-Page A4 Résumé Viewer Data** — [`public/lib/resume-data.js`](public/lib/resume-data.js)
   - Edit `PROFILE`, `STATS`, `EXPERIENCE`, `PROJECTS`, `EDUCATION`, `LEADERSHIP`, `SKILLS`, and `CERTS`.
3. **Personalized Recruiter Links (`/for/<slug>` & `/hi/<slug>`)** — [`content/profile.ts`](content/profile.ts)
   - Add or edit entries in `COMPANY_GREETINGS` (`displayName`, `stickyNote`, optional `openApp`).
4. **Downloadable PDF Résumé & Portrait**:
   - Replace `public/data/Manish_Motirale_CV.pdf` (and `public/room/Manish_Motirale_CV.pdf`) to update the downloadable PDF.
   - Replace `public/images/manish-portrait.jpg` to update your portrait across the login screen, Start menu, *About Me*, and 3D room lanyard card.

---

## Environment Variables & Vercel Deployment

1. Copy `.env.example` to `.env.local` (optional for local dev; the Contact app falls back to `mailto:` automatically if no API key is set):
   - `NEXT_PUBLIC_SITE_URL` — Canonical URL (e.g. `https://manishmotirale.vercel.app`)
   - `RESEND_API_KEY` — Free API key from [resend.com](https://resend.com) for direct inbox delivery
   - `CONTACT_TO` — Destination email (`manishmotirale@gmail.com`)
   - `FORMSPREE_ENDPOINT` — Optional alternative to Resend
2. Push to GitHub and import into [Vercel](https://vercel.com/new). Next.js (`next.config.ts`) handles all `/`, `/room`, `/xp`, `/for/:slug`, `/hi/:slug`, and `/api/*` routes out of the box with zero extra configuration.
