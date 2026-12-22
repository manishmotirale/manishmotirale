// Structured résumé data for Manish XP (the on-screen CV and the About Me window).
// Kept strictly in sync with Manish Aadhar Motirale's official 2-page Master Resume.
// Deliberately excluded for privacy: phone number and home street address.

export const resume = {
  name: 'Manish Aadhar Motirale',
  nickname: 'Manish Aadhar Motirale',
  tagline: 'Full-Stack Software Engineer | AI & LLM Workflows | B.E. Computer Engineering @ SPPU (9.02 CGPA)',
  location: 'Pune, Maharashtra, India',

  summary:
    'Full-stack software engineer based in Pune, Maharashtra, with hands-on experience designing, building, and deploying ' +
    'scalable web applications using React.js, Next.js, Node.js, TypeScript, SQL, and MongoDB. Strong practical knowledge ' +
    'of Large Language Models (LLMs), how AI systems operate, and multi-provider AI workflows, backed by solid fundamentals ' +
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
        'Integrated backend RESTful APIs and structured data flows to support dynamic user interactions across web modules.',
        'Reviewed requirements, validated edge cases, tracked defects to resolution, and maintained technical documentation in GitHub.',
        'Collaborated with a cross-functional engineering team using Git and GitHub workflows to deliver features on schedule.',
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
      title: 'MyCity — Crowdsourced Civic Issue Reporting Platform',
      org: 'Next.js · Node.js · MongoDB · NextAuth · Auto-GPS Mapping',
      location: '1st Place · Avishkar',
      dates: '2026',
      bullets: [
        'Built a full-stack civic platform enabling citizens to report local issues with photo/video uploads, category tags, and auto-detected GPS coordinates.',
        'Engineered community upvoting with automatic priority escalation to municipal authorities, real-time status tracking, and mandatory proof-of-work photo verification before closure.',
        'Won 1st Place at the Avishkar Competition (SPPU) and added civic contributor badges (Civic Watchdog, Impact Hero).',
      ],
    },
    {
      title: 'NexaChat — Real-Time Multi-Model AI Chat Application',
      org: 'Next.js · TypeScript · Vercel AI SDK · MongoDB · Multi-Provider LLMs',
      location: 'AI Workspace',
      dates: '2026',
      bullets: [
        'Developed a real-time conversational AI workspace supporting token-by-token streaming responses and multi-provider LLM routing.',
        'Architected persistent conversation history in MongoDB with mid-thread model switching and resilient error recovery for dropped or delayed API streams.',
      ],
    },
    {
      title: 'API Pilot — Self-Hostable AI-Powered API Testing Studio',
      org: 'Next.js · React.js · TypeScript · Prisma · PostgreSQL · WebSockets',
      location: 'Developer Tooling',
      dates: '2026',
      bullets: [
        'Built a self-hostable multi-protocol API studio supporting REST, GraphQL, WebSocket, SSE, and Socket.IO with collection runners and encrypted environment secrets.',
      ],
    },
    {
      title: 'Gen-V — AI-Powered UI Code Generation Tool',
      org: 'React.js · Next.js · Tailwind CSS · LLM APIs · Live Sandbox',
      location: 'AI Code Gen',
      dates: '2026',
      bullets: [
        'Created an AI UI generator that converts natural-language prompts into responsive React and Next.js components with syntax verification safeguards and a live preview sandbox.',
      ],
    },
    {
      title: 'AlgoArena — Online Coding Practice & Automated Judge Platform',
      org: 'React.js · Next.js · Node.js · Monaco Editor · C++ / C / JS / TS',
      location: 'Core CS & DSA',
      dates: '2026',
      bullets: [
        'Built an online coding platform with categorized DSA problem sets, an embedded VS Code-grade Monaco Editor, and an automated multi-language execution judge handling boundary inputs and timeouts.',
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
    { label: 'Frontend', items: ['React.js', 'Next.js (App Router)', 'HTML5', 'CSS3', 'Tailwind CSS', 'Shadcn/ui', 'Framer Motion'] },
    { label: 'Backend & DB', items: ['Node.js', 'Bun', 'Express.js', 'RESTful APIs', 'WebSockets', 'SQL', 'MongoDB', 'PostgreSQL', 'Prisma', 'Drizzle ORM', 'Supabase', 'Convex'] },
    { label: 'AI & LLMs', items: ['Large Language Models (LLMs)', 'Vercel AI SDK', 'Multi-Provider LLM Routing', 'Streaming Responses', 'Prompt Engineering'] },
    { label: 'Tools & Spoken', items: ['Git', 'GitHub', 'Google Cloud DevOps', 'NextAuth', 'Better Auth', 'Clerk', 'Razorpay', 'Postman', 'VS Code', 'English', 'Hindi', 'Marathi'] },
  ],

  tools: ['Git & GitHub', 'VS Code', 'Postman', 'Vercel AI SDK', 'Prisma', 'Drizzle ORM', 'NextAuth', 'Docker / Cloud DevOps'],
  languages: ['English', 'Hindi', 'Marathi'],
  interests: ['Large Language Models', 'System Design', 'Algorithmic Problem Solving', 'Multilingual Hip-Hop Lyrics Decoding'],

  highlights: [
    { key: 'avishkar', title: '1st Place Winner — Avishkar (SPPU)', text: 'Won 1st place for MyCity, a crowdsourced civic reporting & proof-verified resolution platform.' },
    { key: 'intern', title: 'Web Dev Intern — The Developers Arena', text: 'Built React.js e-commerce catalog/cart workflows, integrated REST APIs, and drove Git team releases in Pune.' },
    { key: 'gemini', title: 'Google Gemini Student Ambassador', text: 'Leading campus generative AI workshops, product trials, and hands-on LLM sessions at DYPCOE Akurdi.' },
    { key: 'academics', title: '9.02 / 10 CGPA & SIH Qualifier', text: 'Final-year B.E. Computer Engineering @ SPPU (0 backlogs) and Smart India Hackathon qualifier (Res-Q).' },
  ],

  chips: [
    'C++', 'TypeScript', 'JavaScript', 'React.js', 'Next.js', 'Node.js', 'Bun',
    'Vercel AI SDK', 'Multi-Provider LLMs', 'SQL', 'PostgreSQL', 'MongoDB',
    'Prisma', 'Convex', 'Data Structures & Algorithms', 'System Design',
    'Tailwind CSS', 'Git & GitHub',
  ],
};

export default resume;
