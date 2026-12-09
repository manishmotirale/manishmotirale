import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import {
  EMAIL_ADDRESS,
  GITHUB_URL,
  LEETCODE_URL,
  LINKEDIN_URL,
  PROFILE,
  SKILL_GROUPS,
} from "@/data/portfolio";
import "./globals.css";

const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-Latin.woff2",
  weight: "500 700",
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/Inter-Latin.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Latin.woff2",
  weight: "400 600",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://manishmotirale.vercel.app"
).replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${PROFILE.fullName} | Full-Stack Developer & Computer Engineering (SPPU)`,
    template: `%s | ${PROFILE.fullName}`,
  },
  description:
    "Interactive 3D portfolio and Recruiter Quick View of Manish Aadhar Motirale — Final-year B.E. Computer Engineering student at DYPCOE Akurdi (SPPU, 9.02 CGPA), Full-Stack Developer, Avishkar Winner, and Google Gemini Student Ambassador.",
  keywords: [
    "Manish Motirale",
    "Manish Aadhar Motirale",
    "Full-Stack Developer",
    "Next.js Developer Pune",
    "SPPU Computer Engineering",
    "DYPCOE Akurdi",
    "React Three Fiber Portfolio",
    "TypeScript Developer",
    "MyCity",
    "NexaChat",
    "Gen-V",
  ],
  authors: [{ name: PROFILE.fullName, url: GITHUB_URL }],
  creator: PROFILE.fullName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: `${PROFILE.fullName} — 3D Portfolio`,
    title: `${PROFILE.fullName} | Full-Stack Developer (SPPU · 9.02 CGPA)`,
    description:
      "Explore The Architect's Command Center in interactive 3D or switch to the 60-second Recruiter Quick View. Shipped full-stack apps, internship delivery, and Avishkar competition win.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.fullName} | Full-Stack Developer`,
    description:
      "Interactive 3D portfolio + Recruiter Quick View — Next.js, TypeScript, React, C++, 9.02 CGPA @ SPPU.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Structured JSON-LD Person schema (strictly omits phone number for privacy)
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    alternateName: "Manish Motirale",
    url: siteUrl,
    image: `${siteUrl}${PROFILE.portrait.jpgPath}`,
    email: `mailto:${EMAIL_ADDRESS}`,
    jobTitle: "Full-Stack Developer",
    description: PROFILE.summary,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "D. Y. Patil College of Engineering, Akurdi (Savitribai Phule Pune University)",
    },
    knowsLanguage: PROFILE.spokenLanguages,
    knowsAbout: SKILL_GROUPS.flatMap((g) => g.items),
    sameAs: [GITHUB_URL, LINKEDIN_URL, LEETCODE_URL],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#050505] text-[#f5f0e6] antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
