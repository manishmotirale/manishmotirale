import type { Metadata, Viewport } from "next";
import { PROFILE, SKILL_CATEGORIES } from "@content/profile";
import "./globals.css";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://manishmotirale.vercel.app"
).replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#245edc",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  title: {
    default: `${PROFILE.fullName} | ${PROFILE.workshopTitle}`,
    template: `%s | ${PROFILE.fullName}`,
  },
  description:
    "Explore Manish XP: step into Manish Aadhar Motirale's sunlit 3D room, power on the CRT computer, and browse projects, résumé, games, and contact on a 3D desktop (B.E. Computer Engineering @ SPPU · 9.02 CGPA).",
  authors: [{ name: PROFILE.fullName, url: PROFILE.links.github }],
  creator: PROFILE.fullName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: PROFILE.osName,
    title: `${PROFILE.fullName} — ${PROFILE.workshopTitle}`,
    description: PROFILE.summary,
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.fullName} — ${PROFILE.workshopTitle}`,
    description: PROFILE.summary,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    url: siteUrl,
    image: `${siteUrl}${PROFILE.portraitPath}`,
    email: PROFILE.links.mailto,
    jobTitle: PROFILE.targetRole,
    description: PROFILE.summary,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "D. Y. Patil College of Engineering, Akurdi (SPPU)",
    },
    knowsLanguage: PROFILE.spokenLanguages,
    knowsAbout: SKILL_CATEGORIES.flatMap((c) => c.items),
    sameAs: [
      PROFILE.links.github,
      PROFILE.links.linkedin,
      PROFILE.links.leetcode,
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="bg-[#245edc] text-white antialiased"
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
