/**
 * ============================================================================
 * PROFILE METADATA & RECRUITER GREETINGS — MANISH AADHAR MOTIRALE ("Manish XP")
 * ============================================================================
 * Used by Next.js metadata (`layout.tsx`, `opengraph-image.tsx`) and
 * personalized recruiter links (`/for/<slug>` & `/hi/<slug>` via `/api/link`).
 *
 * PRIVACY RULE:
 * Never place phone numbers or street addresses in this file.
 */

export const PROFILE = {
  fullName: "Manish Aadhar Motirale",
  osName: "Manish XP",
  workshopTitle: "Manish XP — 3D Room & Interactive Portfolio",
  drawingNumber: "SPPU-9.02-CGPA",
  degreeLine:
    "Final-Year B.E. Computer Engineering · D. Y. Patil College of Engineering, Akurdi (SPPU), Pune (2023–2027)",
  cgpa: "9.02 / 10",
  targetRole: "Full-Stack Software Engineer & AI / LLM Builder",
  location: "Pune, Maharashtra, India",
  summary:
    "Full-stack software engineer based in Pune, Maharashtra, with hands-on experience designing, building, and deploying scalable web applications using React.js, Next.js, Node.js, TypeScript, SQL, and MongoDB. Strong practical knowledge of Large Language Models (LLMs), how AI systems operate, and multi-provider AI workflows, backed by solid fundamentals in C/C++, Data Structures & Algorithms, Object-Oriented Programming, and System Design.",
  spokenLanguages: ["English", "Hindi", "Marathi"],
  portraitPath: "/images/manish-portrait.jpg",
  resumePdfPath: "/data/Manish_Motirale_CV.pdf",
  links: {
    email: "manishmotirale@gmail.com",
    mailto: "mailto:manishmotirale@gmail.com",
    github: "https://github.com/manishmotirale",
    linkedin: "https://www.linkedin.com/in/manish-motirale",
    leetcode: "https://leetcode.com/u/manish_is_here",
  },
} as const;

export const SKILL_CATEGORIES: ReadonlyArray<{
  category: string;
  items: readonly string[];
}> = [
  {
    category: "Programming Languages",
    items: ["C++", "C (fundamentals)", "JavaScript (ES6+)", "TypeScript"],
  },
  {
    category: "Core Computer Science",
    items: [
      "Data Structures & Algorithms",
      "Object-Oriented Programming (OOP)",
      "System Design Fundamentals",
    ],
  },
  {
    category: "Frontend Development",
    items: [
      "React.js",
      "Next.js",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Shadcn/ui",
    ],
  },
  {
    category: "Backend & Databases",
    items: [
      "Node.js",
      "Bun",
      "Express.js",
      "RESTful APIs",
      "WebSockets",
      "SQL",
      "MongoDB",
      "PostgreSQL",
      "Prisma",
      "Drizzle ORM",
      "Supabase",
      "Convex",
    ],
  },
  {
    category: "AI & LLM Ecosystem",
    items: [
      "Large Language Models (LLMs)",
      "AI Workflows",
      "Vercel AI SDK",
      "Multi-Provider LLM Integration",
      "Streaming Responses",
      "Prompt Engineering",
    ],
  },
  {
    category: "Tools & Cloud Platforms",
    items: [
      "Git",
      "GitHub",
      "Google Cloud DevOps (Learning Path)",
      "NextAuth",
      "Better Auth",
      "Clerk",
      "Razorpay Integration",
      "Postman",
      "VS Code",
    ],
  },
];

export const COMPANY_GREETINGS: Record<
  string,
  { displayName: string; stickyNote?: string; openApp?: string; note?: string }
> = {
  keyence: {
    displayName: "Keyence",
    stickyNote: "Hi Keyence :)",
    note: "Built to bridge precision engineering mindset, clear technical communication, and real software execution.",
  },
  google: {
    displayName: "Google",
    stickyNote: "Hi Google :)",
    note: "Proudly serving as a Google Gemini Student Ambassador on campus at DYPCOE, Pune.",
  },
  vercel: {
    displayName: "Vercel",
    stickyNote: "Hi Vercel :)",
    note: "Shipped with Next.js App Router, TypeScript, Vercel AI SDK, and Three.js.",
  },
  persistent: {
    displayName: "Persistent",
    stickyNote: "Hi Persistent :)",
    note: "Pune-based final-year SPPU engineer (9.02 CGPA) ready to ship production full-stack & AI systems.",
  },
  tcs: {
    displayName: "TCS",
    stickyNote: "Hi TCS team :)",
  },
  infosys: {
    displayName: "Infosys",
    stickyNote: "Hi Infosys :)",
  },
  microsoft: {
    displayName: "Microsoft",
    stickyNote: "Hi Microsoft :)",
  },
  amazon: {
    displayName: "Amazon",
    stickyNote: "Hi Amazon :)",
  },
  razorpay: {
    displayName: "Razorpay",
    stickyNote: "Hi Razorpay :)",
  },
  postman: {
    displayName: "Postman",
    stickyNote: "Hi Postman :)",
    openApp: "projects",
  },
  zoho: {
    displayName: "Zoho",
    stickyNote: "Hi Zoho team :)",
  },
  atlassian: {
    displayName: "Atlassian",
    stickyNote: "Hi Atlassian :)",
  },
  accenture: {
    displayName: "Accenture",
    stickyNote: "Hi Accenture :)",
  },
  cognizant: {
    displayName: "Cognizant",
    stickyNote: "Hi Cognizant :)",
  },
  capgemini: {
    displayName: "Capgemini",
    stickyNote: "Hi Capgemini :)",
  },
  adobe: {
    displayName: "Adobe",
    stickyNote: "Hi Adobe :)",
  },
};
