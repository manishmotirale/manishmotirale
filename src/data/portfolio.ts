/**
 * ============================================================================
 * SINGLE SOURCE OF TRUTH — MANISH AADHAR MOTIRALE PORTFOLIO DATA
 * ============================================================================
 * Edit any text, link, project, skill, milestone, or placeholder below.
 * Both the 3D Command Center and Recruiter Quick View read directly from here.
 *
 * PRIVACY NOTE:
 * Do NOT add your phone number to this file or any UI component.
 * Keep phone details strictly inside `/public/resume/Manish_Motirale_Resume.pdf`.
 */

// ----------------------------------------------------------------------------
// EXTERNAL & ASSET LINKS (kept in single constants)
// ----------------------------------------------------------------------------
export const GITHUB_URL = "https://github.com/manishmotirale";
export const LEETCODE_URL = "https://leetcode.com/u/manish_is_here";

// TODO: Confirm canonical LinkedIn slug. Two variants exist across your profiles:
//   1) https://www.linkedin.com/in/manish-motirale (used here as requested)
//   2) https://www.linkedin.com/in/manishmotirale (linked on your GitHub profile sidebar)
export const LINKEDIN_URL = "https://www.linkedin.com/in/manish-motirale";

export const EMAIL_ADDRESS = "manishmotirale@gmail.com";
export const EMAIL_MAILTO = `mailto:${EMAIL_ADDRESS}`;
export const RESUME_URL = "/resume/Manish_Motirale_Resume.pdf";

// Optional social links — intentionally hidden per preference. Uncomment/expose if desired later:
// export const INSTAGRAM_URL = "https://www.instagram.com/m_manish.exe/";
// export const X_TWITTER_URL = "https://x.com/manishmotirale";

// ----------------------------------------------------------------------------
// TYPES
// ----------------------------------------------------------------------------
export type StationId =
  | "hero"
  | "about"
  | "journey"
  | "projects"
  | "skills"
  | "achievements"
  | "contact";

export interface StationMeta {
  id: StationId;
  index: number;
  code: string;
  navLabel: string;
  eyebrow: string;
  headline: string; // Plain-language takeaway for recruiters & non-technical readers
  cameraPos: [number, number, number];
  cameraLookAt: [number, number, number];
}

export interface StatOrb {
  value: string;
  label: string;
  detail: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  boardOrUniversity: string;
  period: string;
  score: string;
  highlights: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  bullets: string[];
}

export interface JourneyMilestone {
  id: string;
  period: string;
  title: string;
  subtitle: string;
  badge: string;
  category: "education" | "competition" | "experience" | "leadership";
  summary: string;
  details: string[];
  isTodo?: boolean;
}

export interface FeaturedProject {
  slug: "mycity" | "nexachat" | "algoarena" | "gen-v";
  title: string;
  subtitle: string;
  pitch: string;
  description: string;
  badge?: string;
  repoUrl: string | null;
  liveUrl: string | null;
  /** Drop a 16:10 or 16:9 PNG at `/public/projects/<slug>.png` to override preview art */
  screenshot: string;
  /** Fallback SVG banner pulled directly from your GitHub README when available */
  readmePreview: string | null;
  accentFrom: string;
  accentTo: string;
  tech: string[];
  features: string[];
}

export interface SecondaryRepo {
  name: string;
  description: string;
  language: string;
  repoUrl: string;
  liveUrl: string | null;
}

export type SkillCategoryKey =
  | "Languages"
  | "Core CS"
  | "Frontend"
  | "Backend"
  | "Databases & Data"
  | "Tools";

export interface SkillGroup {
  category: SkillCategoryKey;
  shortLabel: string;
  orbitColor: string;
  items: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  period: string;
  kind: "award" | "ambassador" | "certification" | "github";
  highlight: string;
  description: string;
  linkUrl?: string;
  linkLabel?: string;
  isTodo?: boolean;
}

export interface MemoryCardItem {
  id: string;
  tag: string;
  title: string;
  caption: string;
  isTodo: boolean;
}

// ----------------------------------------------------------------------------
// 7 COMMAND CENTER STATIONS (3D CAMERA WAYPOINTS + PLAIN-LANGUAGE HEADLINES)
// ----------------------------------------------------------------------------
export const STATIONS: StationMeta[] = [
  {
    id: "hero",
    index: 0,
    code: "STN-01",
    navLabel: "Overview",
    eyebrow: "THE ARCHITECT'S COMMAND CENTER",
    headline:
      "I build reliable full-stack web applications from requirement to deployment.",
    cameraPos: [0, 1.4, 9.5],
    cameraLookAt: [0, 0.7, 0],
  },
  {
    id: "about",
    index: 1,
    code: "STN-02",
    navLabel: "About",
    eyebrow: "IDENTITY & PROOF",
    headline:
      "A disciplined Computer Engineering student pairing a 9.02 CGPA with real software delivery.",
    cameraPos: [-2.4, 1.5, -9.5],
    cameraLookAt: [0, 1.1, -18],
  },
  {
    id: "journey",
    index: 2,
    code: "STN-03",
    navLabel: "Journey",
    eyebrow: "CHRONOLOGICAL TRAJECTORY",
    headline:
      "Consistent progression from strong academic foundations to hackathon wins, internship delivery, and campus leadership.",
    cameraPos: [2.5, 2.2, -27.5],
    cameraLookAt: [0, 0.9, -36],
  },
  {
    id: "projects",
    index: 3,
    code: "STN-04",
    navLabel: "Projects",
    eyebrow: "THE ARSENAL // SHIPPED WORK",
    headline:
      "Four end-to-end platforms built to solve real civic, multi-model AI, coding practice, and UI generation problems.",
    cameraPos: [0, 1.8, -45.5],
    cameraLookAt: [0, 1.0, -54],
  },
  {
    id: "skills",
    index: 4,
    code: "STN-05",
    navLabel: "Skills",
    eyebrow: "TECHNICAL CAPABILITY MATRIX",
    headline:
      "Full-stack JavaScript/TypeScript and C++ fundamentals backed by careful testing and data validation.",
    cameraPos: [-2.2, 1.6, -63.5],
    cameraLookAt: [0, 1.1, -72],
  },
  {
    id: "achievements",
    index: 5,
    code: "STN-06",
    navLabel: "Achievements",
    eyebrow: "HALL OF PROOF & LEADERSHIP",
    headline:
      "Validated through university innovation awards, hackathon qualification, and national student ambassador roles.",
    cameraPos: [2.2, 1.7, -81.5],
    cameraLookAt: [0, 1.0, -90],
  },
  {
    id: "contact",
    index: 6,
    code: "STN-07",
    navLabel: "Contact",
    eyebrow: "BEYOND THE CODE & DIRECT COMMS",
    headline:
      "Curious builder outside the editor—and ready to contribute to your engineering team.",
    cameraPos: [0, 1.5, -99.5],
    cameraLookAt: [0, 1.0, -108],
  },
];

// ----------------------------------------------------------------------------
// PROFILE & 30-SECOND RECRUITER SUMMARY
// ----------------------------------------------------------------------------
export const PROFILE = {
  fullName: "Manish Aadhar Motirale",
  heroDisplayName: "MANISH MOTIRALE",
  firstName: "Manish",
  lastName: "Motirale",
  location: "Pune, Maharashtra",
  email: EMAIL_ADDRESS,
  typedSubtitle:
    "Full-Stack Developer | Computer Engineering @ SPPU | 9.02 CGPA",
  githubTagline:
    "Web Developer | Backend & DSA Enthusiast | Exploring System Design & Modern Web Tech",
  summary:
    "Final-year Computer Engineering student (SPPU) with 9.02/10 CGPA and no active backlogs. Full-stack developer experienced across the full software development lifecycle: requirement analysis, coding, testing, defect tracking, debugging, deployment and technical documentation. Strong fundamentals in DSA and OOP; comfortable validating data accuracy (SQL, MongoDB) and coordinating across cross-functional teams. Quick learner.",
  spokenLanguages: ["English", "Hindi", "Marathi"],
  portrait: {
    jpgPath: "/images/profile.jpg",
    cutoutPath: "/images/profile-cutout.png",
    alt: "Head-and-shoulders portrait of Manish Aadhar Motirale wearing a navy blazer and patterned tie",
  },
  thirtySecondSummary: {
    whoIAm:
      "Final-year B.E. Computer Engineering student at D. Y. Patil College of Engineering, Akurdi (SPPU) in Pune, building and testing full-stack web applications end to end.",
    strongestProof: [
      "Avishkar (SPPU) Winner for MyCity civic issue reporting platform",
      "Completed Web Development Internship at The Developers Arena (Jan–Mar 2026)",
      "9.02/10 CGPA through Semester 6 with zero active backlogs",
      "4 shipped full-stack & AI platforms + 30+ public GitHub repositories",
    ],
    openTo: [
      "Full-Stack Software Roles",
      "SDE / Web Dev Internships",
      "Open-Source Collaborations",
      "Hackathons",
    ],
  },
} as const;

// ----------------------------------------------------------------------------
// ABOUT STAT ORBS
// ----------------------------------------------------------------------------
export const STAT_ORBS: StatOrb[] = [
  {
    value: "9.02",
    label: "CGPA / 10",
    detail: "B.E. Computer Engineering @ SPPU (through Sem 6), no active backlogs",
  },
  {
    value: "4",
    label: "Major Projects",
    detail: "Civic-tech, multi-model AI chat, online code judge & AI UI generator",
  },
  {
    value: "1",
    label: "Internship",
    detail: "Web Development Intern at The Developers Arena (Jan–Mar 2026)",
  },
  {
    value: "2",
    label: "Ambassador Roles",
    detail: "Google Gemini Student Ambassador & Internshala Student Ambassador",
  },
  {
    value: "1",
    label: "Competition Win",
    detail: "Avishkar (SPPU) Winner + Smart India Hackathon qualifier",
  },
];

// ----------------------------------------------------------------------------
// EDUCATION & EXPERIENCE
// ----------------------------------------------------------------------------
export const EDUCATION: EducationItem[] = [
  {
    institution: "D. Y. Patil College of Engineering, Akurdi",
    degree: "B.E. in Computer Engineering",
    boardOrUniversity: "Savitribai Phule Pune University (SPPU)",
    period: "2023 – 2027",
    score: "CGPA 9.02 / 10 (through Semester 6)",
    highlights: [
      "No active backlogs",
      "Strong coursework foundation in Data Structures & Algorithms, OOP, DBMS, and System Design Fundamentals",
    ],
  },
  {
    institution: "Higher Secondary Certificate (Class XII)",
    degree: "HSC — Science Stream",
    boardOrUniversity: "Maharashtra State Board",
    period: "2023",
    score: "73.33%",
    highlights: ["Mathematics, Physics, Chemistry & Computer Science foundation"],
  },
  {
    institution: "Secondary School Certificate (Class X)",
    degree: "SSC",
    boardOrUniversity: "Maharashtra State Board",
    period: "2021",
    score: "89.4%",
    highlights: ["Distinction-level academic performance"],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Web Development Intern",
    company: "The Developers Arena",
    period: "Jan 2026 – Mar 2026",
    location: "Remote / Pune",
    summary:
      "Delivered frontend features and structured QA validation across a full development-to-release workflow.",
    bullets: [
      "Reviewed requirements and validated web app features for accuracy (form validation, edge cases, cross-browser checks) in a structured dev + QA cycle.",
      "Built a React-based e-commerce frontend with client-side routing and state management, mirroring product-catalog and cart workflows.",
      "Identified and tracked defects to resolution, coordinating fixes with the dev team.",
      "Maintained technical documentation and organized records in GitHub repos for traceability and smooth handovers.",
      "Collaborated with a small cross-functional team so delivered work matched requirements before release.",
    ],
  },
];

// ----------------------------------------------------------------------------
// STATION 3: JOURNEY TIMELINE MILESTONES (Chronological)
// ----------------------------------------------------------------------------
export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: "ssc-2021",
    period: "2021",
    title: "SSC (Class X) — 89.4%",
    subtitle: "Maharashtra State Board",
    badge: "89.4%",
    category: "education",
    summary:
      "Completed Class X with 89.4%, building an early habit of structured problem-solving and quantitative discipline.",
    details: [
      "Maharashtra State Board Secondary School Certificate (2021)",
      "Scored 89.4% overall",
    ],
  },
  {
    id: "hsc-2023",
    period: "2023",
    title: "HSC (Class XII) — 73.33%",
    subtitle: "Maharashtra State Board",
    badge: "73.33%",
    category: "education",
    summary:
      "Completed Class XII Science and transitioned into full-time Computer Engineering at SPPU.",
    details: [
      "Maharashtra State Board Higher Secondary Certificate (2023)",
      "Scored 73.33% and qualified for B.E. Computer Engineering admission",
    ],
  },
  {
    id: "be-sppu",
    period: "2023 – 2027",
    title: "B.E. Computer Engineering @ DYPCOE, Akurdi",
    subtitle: "Savitribai Phule Pune University (SPPU)",
    badge: "9.02 CGPA",
    category: "education",
    summary:
      "Maintaining a 9.02/10 CGPA through Semester 6 with no active backlogs while shipping full-stack web and AI projects.",
    details: [
      "D. Y. Patil College of Engineering, Akurdi (SPPU), 2023–2027",
      "9.02/10 CGPA through Semester 6, zero active backlogs",
      "Focused on DSA, OOP, SQL/MongoDB data accuracy, and modern full-stack engineering",
    ],
  },
  {
    id: "sih-qualifier",
    period: "B.E. Milestone",
    title: "Smart India Hackathon Qualifier",
    subtitle: "Disaster Alert & Rescue Platform",
    badge: "SIH Qualifier",
    category: "competition",
    summary:
      "Qualified at the college level in Smart India Hackathon by engineering a disaster alert and rescue coordination platform.",
    details: [
      "Built rapid alerting and rescue workflow prototypes under hackathon constraints",
      "Coordinated requirement breakdown, UI workflows, and presentation delivery with teammates",
    ],
  },
  {
    id: "avishkar-winner",
    period: "SPPU Innovation",
    title: "Avishkar (SPPU) Winner",
    subtitle: "MyCity — Civic Issue Reporting Platform",
    badge: "Winner",
    category: "competition",
    // TODO: Confirm exact Avishkar competition level (college / zonal) — GitHub README notes "Winner / Zonal Level Representation".
    summary:
      "Won at Avishkar (SPPU) for MyCity, a crowdsourced civic issue reporting and proof-verified resolution platform.",
    details: [
      "Recognized for practical civic-tech impact: GPS issue reporting, community upvoting escalation, and mandatory proof-of-work verification",
      "Linked directly to the full-stack MyCity Next.js + TypeScript civic platform",
    ],
    isTodo: true,
  },
  {
    id: "internship-tda",
    period: "Jan 2026 – Mar 2026",
    title: "Web Development Intern",
    subtitle: "The Developers Arena",
    badge: "Internship",
    category: "experience",
    summary:
      "Built a React e-commerce frontend, validated feature accuracy across browsers and edge cases, and tracked defects to closure.",
    details: [
      "Reviewed requirements and validated web app features for form validation, edge cases, and cross-browser consistency",
      "Built a React e-commerce frontend mirroring product-catalog and cart workflows",
      "Tracked defects to resolution and maintained traceable GitHub documentation for handovers",
    ],
  },
  {
    id: "gemini-ambassador",
    period: "May 2026 – Present",
    title: "Google Gemini Student Ambassador",
    subtitle: "Campus AI Leadership (following Internshala Ambassador, Feb–Apr 2026)",
    badge: "Leadership",
    category: "leadership",
    summary:
      "Representing Google Gemini on campus to help peers explore practical AI workflows and modern developer tools.",
    details: [
      "Student Ambassador, Google Gemini (May 2026 – Present)",
      "Previously served as Student Ambassador, Internshala (Feb 2026 – Apr 2026)",
    ],
  },
];

// ----------------------------------------------------------------------------
// STATION 4: FEATURED PROJECTS ("THE ARSENAL")
// ----------------------------------------------------------------------------
export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    slug: "mycity",
    title: "MyCity",
    subtitle: "Crowdsourced Civic Issue Reporting Platform",
    pitch:
      "Report a pothole or garbage pile like you post a photo, and track it until it is actually fixed.",
    description:
      "A Next.js civic-tech platform that connects citizens with municipal authorities through transparent reporting, community-driven prioritization, real-time tracking, and proof-verified issue closure. Linked to the Avishkar (SPPU) competition win.",
    badge: "Avishkar (SPPU) Winner",
    repoUrl: "https://github.com/manishmotirale/MyCity",
    liveUrl: null,
    screenshot: "/projects/mycity.png",
    readmePreview: "/projects/mycity-readme.svg",
    accentFrom: "#dc2626",
    accentTo: "#7f1d1d",
    tech: [
      "Next.js",
      "TypeScript",
      "React.js",
      "Prisma",
      "SQL / PostgreSQL",
      "NextAuth",
      "Tailwind CSS",
    ],
    features: [
      "Photo and video issue uploads with auto-detected GPS location and structured category tags",
      "Community upvoting with automatic escalation to the relevant municipal authority",
      "Real-time status tracking across every stage of issue resolution",
      "Mandatory proof-of-work photo verification before any issue can be marked resolved",
      "Civic recognition badges including Civic Watchdog and Impact Hero",
    ],
  },
  {
    slug: "nexachat",
    title: "NexaChat",
    subtitle: "Real-Time Multi-Model AI Chat App",
    pitch:
      "Chat with multiple AI models in real time with streaming answers, saved history, and resilient failover.",
    description:
      "A real-time multi-model AI chat workspace built with Next.js, TypeScript, and the Vercel AI SDK, engineered and tested specifically for connection resilience and multi-provider reliability.",
    badge: "Multi-Model AI",
    repoUrl: "https://github.com/manishmotirale/NexaChat",
    liveUrl: null,
    screenshot: "/projects/nexachat.png",
    readmePreview: "/projects/nexachat-readme.svg",
    accentFrom: "#ef4444",
    accentTo: "#991b1b",
    tech: [
      "Next.js",
      "TypeScript",
      "Vercel AI SDK",
      "MongoDB",
      "React.js",
      "REST APIs",
      "Tailwind CSS",
    ],
    features: [
      "Low-latency token streaming responses across multiple AI model providers",
      "Persistent conversation threads and searchable chat history with MongoDB persistence",
      "Designed and executed test cases for dropped connections and delayed upstream responses",
      "Verified multi-provider switching and error recovery workflows prior to deployment",
    ],
  },
  {
    slug: "algoarena",
    title: "AlgoArena",
    subtitle: "Online Coding Practice & Judge Platform",
    pitch:
      "Solve categorized DSA problems in an in-browser VS Code-style editor and get instant automated verdicts.",
    description:
      "An online coding practice and automated evaluation platform featuring a categorized DSA problem set, an embedded Monaco code editor, and multi-language test-case validation.",
    badge: "DSA & Code Judge",
    // TODO: Set repoUrl & liveUrl once AlgoArena repository is published publicly on GitHub.
    repoUrl: null,
    liveUrl: null,
    screenshot: "/projects/algoarena.png",
    readmePreview: null,
    accentFrom: "#b91c1c",
    accentTo: "#450a0a",
    tech: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Monaco Editor",
      "Node.js",
      "C++",
      "REST APIs",
    ],
    features: [
      "Categorized DSA problem bank organized by topic and difficulty",
      "In-browser Monaco code editor with syntax highlighting and multi-language support",
      "Automated code execution judge comparing user submissions against expected test outputs",
      "Validation logic thoroughly tested against boundary and edge-case inputs for verdict accuracy",
    ],
  },
  {
    slug: "gen-v",
    title: "Gen-V",
    subtitle: "AI-Powered Code Generation Tool",
    pitch:
      "Describe a user interface in plain English, preview the generated React/Next.js component live, and export clean code.",
    description:
      "An AI-powered developer tool that transforms natural-language UI prompts into ready-to-use React and Next.js components with an interactive live preview and output verification pass.",
    badge: "AI DevTool",
    repoUrl: "https://github.com/manishmotirale/Gen-V",
    liveUrl: null,
    screenshot: "/projects/gen-v.png",
    readmePreview: "/projects/gen-v-readme.svg",
    accentFrom: "#dc2626",
    accentTo: "#571111",
    tech: [
      "Next.js",
      "React.js",
      "JavaScript",
      "TypeScript",
      "Prisma",
      "Tailwind CSS",
      "REST APIs",
    ],
    features: [
      "Generates modular React and Next.js UI components directly from natural-language prompts",
      "Interactive live preview pane for inspecting layout and responsiveness immediately",
      "Generated component output reviewed and tested for syntactic and rendering correctness before display",
      "Clean code view for rapid copy-paste or project export",
    ],
  },
];

// ----------------------------------------------------------------------------
// SECONDARY GITHUB REPOSITORIES ("MORE ON GITHUB" — VERIFIED PUBLIC REPOS)
// ----------------------------------------------------------------------------
export const MORE_ON_GITHUB: SecondaryRepo[] = [
  {
    name: "DeckGen",
    description:
      "AI-powered presentation generator built with TanStack Start, React 19, Prisma, and PostgreSQL with AI Chat Copilot and PPTX export.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/DeckGen",
    liveUrl: null,
  },
  {
    name: "BarCode",
    description:
      "AI rap lyrics intelligence studio with 5-catalog search, synced LRC playback, multilingual bar decoding (English/Hindi/Marathi), and rhyme analysis.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/BarCode",
    liveUrl: "https://barcode-two-delta.vercel.app",
  },
  {
    name: "Api-Pilot",
    description:
      "Self-hostable API testing & collaboration studio supporting REST, GraphQL, WebSocket, SSE, collection runners, and encrypted secrets.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/Api-Pilot",
    liveUrl: null,
  },
  {
    name: "Krypton",
    description:
      "Personal AI assistant and automation bot (CLI, WhatsApp, Telegram) built with Bun, TypeScript, Vercel AI SDK, and live web research tools.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/Krypton",
    liveUrl: null,
  },
  {
    name: "sortsonix-daa-visualizer",
    description:
      "Multi-sensory sorting algorithm visualizer (13 algorithms, Dual Compare mode) paired with a Web Audio API acoustic synthesizer.",
    language: "JavaScript",
    repoUrl: "https://github.com/manishmotirale/sortsonix-daa-visualizer",
    liveUrl: "https://sortsonix-daa-visualizer.vercel.app",
  },
  {
    name: "karya",
    description:
      "Real-time task management web app built with Next.js, TypeScript, reactive Convex backend, GitHub OAuth, and shadcn/ui.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/karya",
    liveUrl: null,
  },
  {
    name: "video_hub",
    description:
      "Full-stack short-video hosting and sharing platform built with Next.js, MongoDB, NextAuth, and ImageKit media delivery.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/video_hub",
    liveUrl: null,
  },
  {
    name: "get-me-a-chai",
    description:
      "Creator crowdfunding platform built with Next.js, Tailwind CSS, MongoDB, GitHub OAuth via NextAuth, and Razorpay payment integration.",
    language: "JavaScript",
    repoUrl: "https://github.com/manishmotirale/get-me-a-chai",
    liveUrl: null,
  },
  {
    name: "manageIt-social",
    description:
      "Animated creative agency web experience featuring custom geometric motion, responsive hero showcase, and scroll-triggered reveals.",
    language: "TypeScript",
    repoUrl: "https://github.com/manishmotirale/manageIt-social",
    liveUrl: "https://manage-it-social.vercel.app",
  },
  {
    name: "QuizMaster",
    description:
      "Full-stack timed quiz application with Next.js, MongoDB, instant score analytics, leaderboard rankings, and an admin CRUD dashboard.",
    language: "JavaScript",
    repoUrl: "https://github.com/manishmotirale/QuizMaster",
    liveUrl: null,
  },
  {
    name: "shopee-ecommerce",
    description:
      "Responsive React e-commerce storefront with client-side routing, Context state management, persistent cart workflows, and checkout UI.",
    language: "JavaScript",
    repoUrl: "https://github.com/manishmotirale/shopee-ecommerce",
    liveUrl: null,
  },
  {
    name: "Daily-Coding",
    description:
      "Structured C++ repository of LeetCode problem solutions and algorithmic patterns for consistent Data Structures & Algorithms practice.",
    language: "C++",
    repoUrl: "https://github.com/manishmotirale/Daily-Coding",
    liveUrl: null,
  },
];

// ----------------------------------------------------------------------------
// STATION 5: SKILLS (Grouped for 3D Orbiting Sphere + Accessible Matrix)
// ----------------------------------------------------------------------------
export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Languages",
    shortLabel: "LANG",
    orbitColor: "#ef4444",
    items: ["C++", "C (fundamentals)", "JavaScript", "TypeScript"],
  },
  {
    category: "Core CS",
    shortLabel: "CORE",
    orbitColor: "#f87171",
    items: [
      "Data Structures & Algorithms",
      "OOP",
      "System Design Fundamentals",
    ],
  },
  {
    category: "Frontend",
    shortLabel: "UI",
    orbitColor: "#dc2626",
    items: ["React.js", "Next.js", "HTML", "CSS"],
  },
  {
    category: "Backend",
    shortLabel: "API",
    orbitColor: "#b91c1c",
    items: ["Node.js", "Bun", "Express.js", "REST APIs", "NextAuth"],
  },
  {
    category: "Databases & Data",
    shortLabel: "DATA",
    orbitColor: "#f59e0b",
    items: ["SQL", "MongoDB", "MS Excel", "Prisma", "Supabase", "Convex", "Drizzle ORM"],
  },
  {
    category: "Tools",
    shortLabel: "TOOLS",
    orbitColor: "#e5e5e5",
    items: ["Git", "GitHub", "Postman", "VS Code", "Razorpay Integration"],
  },
];

// ----------------------------------------------------------------------------
// STATION 6: ACHIEVEMENTS, LEADERSHIP & CERTIFICATIONS
// ----------------------------------------------------------------------------
export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "avishkar",
    title: "Avishkar Research Convention (SPPU) — Winner",
    organization: "Savitribai Phule Pune University",
    period: "Academic Competition",
    kind: "award",
    highlight: "1st Place / Winner",
    // TODO: Confirm exact Avishkar competition level (College Winner vs. Zonal Level Representation)
    description:
      "Awarded Winner for MyCity, a crowdsourced civic issue reporting platform featuring community upvoting escalation and proof-of-work verification.",
    linkUrl: "https://github.com/manishmotirale/MyCity",
    linkLabel: "View MyCity Repo",
    isTodo: true,
  },
  {
    id: "sih",
    title: "Smart India Hackathon — College-Level Qualifier",
    organization: "Smart India Hackathon (SIH)",
    period: "Hackathon",
    kind: "award",
    highlight: "SIH Qualifier",
    description:
      "Qualified at the college level by designing and prototyping a real-time disaster alert and rescue coordination platform.",
  },
  {
    id: "gemini-ambassador",
    title: "Student Ambassador — Google Gemini",
    organization: "Google Gemini Campus Program",
    period: "May 2026 – Present",
    kind: "ambassador",
    highlight: "Active Leadership",
    description:
      "Championing practical AI developer workflows, peer workshops, and responsible generative AI adoption across campus.",
  },
  {
    id: "internshala-ambassador",
    title: "Student Ambassador — Internshala",
    organization: "Internshala",
    period: "Feb 2026 – Apr 2026",
    kind: "ambassador",
    highlight: "Campus Representative",
    description:
      "Guided fellow engineering students on internship readiness, skill-building initiatives, and career resources.",
  },
  {
    id: "cert-udemy-nextjs",
    title: "Complete React and Next.js — AI-Powered Projects",
    organization: "Udemy",
    period: "Aug 2026",
    kind: "certification",
    highlight: "Certification",
    description:
      "Hands-on certification covering modern React, Next.js App Router architecture, and full-stack AI integration.",
  },
  {
    id: "cert-gcp-devops",
    title: "Professional Cloud DevOps Engineer Learning Path",
    organization: "Google Cloud Skills Boost",
    period: "In Progress",
    kind: "certification",
    highlight: "In Progress",
    description:
      "Advancing practical cloud deployment, CI/CD pipelines, reliability monitoring, and container operations on Google Cloud.",
  },
  {
    id: "github-badges",
    title: "GitHub Achievements & Active Open Coding",
    organization: "GitHub (@manishmotirale)",
    period: "30+ Public Repositories",
    kind: "github",
    highlight: "Pull Shark x2 · Quickdraw · YOLO",
    description:
      "Earned Pull Shark (x2), Quickdraw, and YOLO badges across full-stack web apps, AI developer tools, and C++ DSA practice.",
    linkUrl: GITHUB_URL,
    linkLabel: "Open GitHub Profile",
  },
  {
    id: "leetcode-dsa",
    title: "Algorithmic Problem Solving on LeetCode",
    organization: "LeetCode (@manish_is_here)",
    period: "Ongoing Practice",
    kind: "github",
    highlight: "DSA & C++",
    description:
      "Consistent Data Structures & Algorithms practice in C++ covering arrays, trees, graphs, dynamic programming, and edge-case complexity.",
    linkUrl: LEETCODE_URL,
    linkLabel: "Open LeetCode Profile",
  },
];

// ----------------------------------------------------------------------------
// STATION 7: BEYOND THE CODE (EDITABLE PLACEHOLDERS — CLEARLY MARKED TODO)
// ----------------------------------------------------------------------------
export const HOBBIES: MemoryCardItem[] = [
  {
    id: "hobby-1",
    tag: "TODO // HOBBY 01",
    title: "Exploring System Design & Tech Deep-Dives",
    caption:
      "TODO: Replace with your favorite hobby outside coding (e.g., music, hip-hop lyric breakdown, chess, gaming, fitness, or photography).",
    isTodo: true,
  },
  {
    id: "hobby-2",
    tag: "TODO // HOBBY 02",
    title: "Anime & Story-Driven Thrillers",
    caption:
      "TODO: Add a personal note on shows, books, or creative inspirations (your GitHub README's Case File #902 theme hints at a classic!).",
    isTodo: true,
  },
  {
    id: "hobby-3",
    tag: "TODO // PERSONAL STORY",
    title: "Why I Love Building From Scratch",
    caption:
      "TODO: Share a 2-sentence personal story about what sparked your journey into software engineering in Pune.",
    isTodo: true,
  },
];

export const COLLEGE_LIFE: MemoryCardItem[] = [
  {
    id: "college-1",
    tag: "TODO // DYPCOE AKURDI",
    title: "Hackathon Nights & Team Sprints",
    caption:
      "TODO: Add your favorite memory from preparing for Smart India Hackathon or Avishkar with your DYPCOE teammates.",
    isTodo: true,
  },
  {
    id: "college-2",
    tag: "TODO // CAMPUS COMMUNITY",
    title: "Google Gemini & Peer Tech Sessions",
    caption:
      "TODO: Describe a memorable campus workshop, demo day, or student community moment as an ambassador.",
    isTodo: true,
  },
];

// Optional Easter Egg in Station 7 (Floating Black Notebook)
export const NOTEBOOK_EASTER_EGG = {
  coverTitle: "DEBUG NOTE",
  caseLabel: "CASE FILE #902",
  promptHint: "Click the floating black notebook",
  quote: "I'll take a critical production bug... and RESOLVE IT!",
  subtext: "Root cause isolated. Edge cases verified. Zero regressions.",
} as const;
