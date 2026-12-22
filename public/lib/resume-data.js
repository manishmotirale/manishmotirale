// Structured résumé data for Manish XP (the on-screen CV, About Me window, Guided Tour, and Desktop Helper).
// Kept strictly in sync with Manish Aadhar Motirale's verified resume & GitHub repositories.
// Deliberately excluded for privacy: phone number and home street address.

export const resume = {
  name: 'Manish Aadhar Motirale',
  nickname: 'Manish Aadhar Motirale',
  tagline: 'Full-Stack Software Engineer | AI & LLM Workflows | B.E. Computer Engineering @ SPPU (9.02 CGPA)',
  location: 'Pune, Maharashtra, India',

  summary:
    'Full-stack software engineer based in Pune, Maharashtra, with hands-on experience designing, building, and deploying ' +
    'scalable web applications using React.js, Next.js, Node.js, TypeScript, PostgreSQL, and MongoDB. Strong practical knowledge ' +
    'of Large Language Models (LLMs), AI agent workflows, and multi-provider AI integrations, backed by solid fundamentals ' +
    'in C/C++, Data Structures & Algorithms, Object-Oriented Programming, and System Design. Open to half-time internships ' +
    'and full-time software engineering roles across Pune, Maharashtra, and pan-India.',

  stats: [
    { n: '9.02 / 10', l: 'B.E. Computer Engineering CGPA' },
    { n: '1st Place', l: 'Avishkar Competition (SPPU)' },
    { n: '30+', l: 'public GitHub repositories' },
    { n: '0', l: 'active academic backlogs' },
  ],

  experience: [
    {
      title: 'Web Development Intern',
      org: 'The Developers Arena',
      location: 'Pune, Maharashtra',
      dates: 'Jan 2026 - Mar 2026',
      note: 'Full-stack web development, client-side routing, state management, REST APIs & QA.',
      bullets: [
        'Developed full-stack web applications and responsive frontend interfaces using React.js, HTML5, CSS3, and JavaScript.',
        'Implemented client-side routing and modular state management to build end-to-end product catalog and shopping cart workflows.',
        'Integrated backend RESTful APIs, validated edge cases, tracked defects to resolution, and delivered features via Git/GitHub workflows.',
      ],
    },
  ],

  leadership: [
    {
      title: 'Google Gemini Student Ambassador',
      org: 'Google Gemini Campus Program · DYPCOE Akurdi',
      location: 'Pune, India',
      dates: 'May 2026 - Present',
      bullets: [
        'Organizing campus AI workshops, product trials, and hands-on technical sessions helping students build with generative AI and LLM workflows.',
      ],
    },
    {
      title: 'Internshala Student Partner',
      org: 'Internshala Campus Program',
      location: 'Pune, India',
      dates: 'Feb 2026 - Apr 2026',
      bullets: [
        'Led campus outreach and guided peers on technical skill-building, portfolio preparation, and early internship opportunities.',
      ],
    },
  ],

  projects: [
    {
      title: 'MyCity — Gamified Civic Issue Reporting Platform (Live)',
      org: 'Next.js 16 · TypeScript · PostgreSQL · Prisma · NextAuth · Gemini 2.5 Flash Vision · Leaflet',
      location: '1st Place · Avishkar',
      dates: '2026',
      bullets: [
        'Built a full-stack civic platform with AI Vision photo report drafting, OpenStreetMap GPS pinning, 5-upvote community escalation into Authority queues, mandatory proof-of-resolution photos, and transactional Civic Coins + medals (1st Place Winner, Avishkar SPPU).',
      ],
    },
    {
      title: 'Api-Pilot — Self-Hostable AI API Testing & Collaboration Studio',
      org: 'Next.js 16 · React 19 · TypeScript · Prisma 7 · PostgreSQL · Better Auth · WebSockets / GraphQL',
      location: 'Developer Tooling',
      dates: '2026',
      bullets: [
        'Engineered a dark-mode multi-protocol API workspace supporting REST, GraphQL, WebSocket, SSE, and Socket.IO with pre/post scripts, collection runners, encrypted environment secrets, scheduled monitors, and an AI Copilot.',
      ],
    },
    {
      title: 'NexaChat — Multi-Model Streaming AI Assistant Workspace',
      org: 'Next.js 16 · React 19 · TypeScript · Vercel AI SDK v7 · OpenRouter · Better Auth · PostgreSQL',
      location: 'AI & LLMs',
      dates: '2026',
      bullets: [
        'Built a multi-model AI workspace with real-time token streaming, multimodal attachments with smart provider failover, adaptive personas, Markdown/code/LaTeX/Mermaid rendering, and Prisma 7 conversation persistence.',
      ],
    },
    {
      title: 'DeckGen — AI Presentation Studio & PPTX Exporter (Live)',
      org: 'TanStack Start · React 19 · TypeScript · Vite + Nitro · Prisma 7 · PostgreSQL · Better Auth',
      location: 'AI Productivity',
      dates: '2026',
      bullets: [
        'Developed a full-stack presentation generator that turns raw notes into topic-illustrated multi-slide narratives with an AI Chat Copilot for live edits, slideshow mode, and direct PowerPoint (.pptx) export.',
      ],
    },
    {
      title: 'PulseBoard — MERN Uptime Monitoring & Incident Tracker (Live)',
      org: 'MongoDB · Express.js · React.js · Node.js · JWT Auth · Playwright E2E · GitHub Actions CI',
      location: 'Full-Stack MERN',
      dates: '2026',
      bullets: [
        'Built an automated HTTP/HTTPS endpoint health monitor with scheduled probes, live uptime and latency telemetry dashboards, incident lifecycle management, and Playwright E2E tests in CI.',
      ],
    },
  ],

  honors: [
    '1st Place Winner — Avishkar Competition (SPPU) for crowdsourced civic platform MyCity',
    'College-Level Qualifier — Smart India Hackathon (SIH) for real-time disaster alert & rescue platform Res-Q',
    'Certification: Complete React and Next.js — AI-Powered Projects (Udemy, Aug 2026)',
    'Certification Path: Professional Cloud DevOps Engineer (Google Cloud Skills Boost, In Progress)',
    'GitHub Achievements: Pull Shark (x2), Quickdraw & YOLO across 30+ public repositories',
  ],

  education: [
    {
      title: 'Bachelor of Engineering (B.E.) in Computer Engineering',
      org: 'D. Y. Patil College of Engineering, Akurdi (Savitribai Phule Pune University)',
      location: 'Pune, Maharashtra',
      dates: '2023 - 2027',
      note: 'CGPA: 9.02 / 10 (through Semester 6) · Zero active backlogs.',
    },
    {
      title: 'Higher Secondary Certificate (HSC — Class XII, Science)',
      org: 'Maharashtra State Board',
      location: 'Maharashtra, India',
      dates: '2023',
      note: 'Score: 73.33%',
    },
    {
      title: 'Secondary School Certificate (SSC — Class X)',
      org: 'Maharashtra State Board',
      location: 'Maharashtra, India',
      dates: '2021',
      note: 'Score: 89.40%',
    },
  ],

  skills: [
    { label: 'Languages', items: ['C++', 'C (fundamentals)', 'JavaScript (ES6+)', 'TypeScript'] },
    { label: 'Core CS', items: ['Data Structures & Algorithms', 'Object-Oriented Programming (OOP)', 'System Design Fundamentals'] },
    { label: 'Frontend', items: ['React.js (React 19)', 'Next.js 16 (App Router)', 'TanStack Start', 'HTML5', 'CSS3', 'Tailwind CSS v4', 'Shadcn/ui'] },
    { label: 'Backend & DB', items: ['Node.js', 'Bun', 'Express.js', 'RESTful APIs', 'GraphQL', 'WebSockets / SSE', 'PostgreSQL', 'MongoDB', 'Prisma 7', 'Drizzle ORM', 'Supabase', 'Convex'] },
    { label: 'AI & Agents', items: ['Large Language Models (LLMs)', 'Vercel AI SDK v7', 'OpenRouter', 'Gemini Vision', 'Inngest Agent Kit', 'E2B Sandboxes', 'Prompt Engineering'] },
    { label: 'Tools & Spoken', items: ['Git & GitHub', 'Playwright E2E', 'Google Cloud DevOps', 'NextAuth / Better Auth / Clerk', 'Postman', 'VS Code', 'English', 'Hindi', 'Marathi'] },
  ],

  tools: ['Git & GitHub', 'VS Code', 'Postman', 'Vercel AI SDK', 'Prisma', 'Playwright', 'NextAuth / Better Auth'],
  languages: ['English', 'Hindi', 'Marathi'],
  interests: ['Large Language Models & Agents', 'System Design', 'Algorithmic Problem Solving', 'Multilingual Hip-Hop Lyrics Decoding'],

  highlights: [
    { key: 'avishkar', title: '1st Place Winner — Avishkar (SPPU)', text: 'Won 1st place for MyCity, a gamified AI-Vision civic reporting & proof-verified resolution platform.' },
    { key: 'intern', title: 'Web Dev Intern — The Developers Arena', text: 'Built React.js e-commerce catalog/cart workflows, integrated REST APIs, and drove Git team releases in Pune.' },
    { key: 'gemini', title: 'Google Gemini Student Ambassador', text: 'Leading campus generative AI workshops, product trials, and hands-on LLM sessions at DYPCOE Akurdi.' },
    { key: 'academics', title: '9.02 / 10 CGPA & SIH Qualifier', text: 'Final-year B.E. Computer Engineering @ SPPU (0 backlogs) and Smart India Hackathon qualifier (Res-Q).' },
  ],

  chips: [
    'C++', 'TypeScript', 'JavaScript', 'React 19', 'Next.js 16', 'TanStack Start', 'Node.js', 'Bun',
    'Vercel AI SDK', 'OpenRouter & Gemini', 'PostgreSQL', 'MongoDB', 'Prisma 7',
    'Data Structures & Algorithms', 'System Design', 'Playwright', 'Tailwind CSS', 'Git & GitHub',
  ],
};

export default resume;
