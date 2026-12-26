import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://tempomo.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tempo — Minimalist ASMR Pomodoro Timer",
    template: "%s — Tempo",
  },
  description:
    "Minimalist ASMR Pomodoro timer with calming visual biomes, Brown Noise, Rain & Vinyl soundscapes, and fluid 60fps focus cycles.",
  keywords: [
    "Tempo",
    "Pomodoro",
    "Pomodoro timer",
    "ASMR timer",
    "Brown Noise",
    "Rain sounds",
    "Focus timer",
    "Study timer",
    "Minimalist productivity",
  ],
  authors: [{ name: "TebDev", url: "https://tebdev.tech" }],
  creator: "TebDev",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Tempo",
    title: "Tempo — Minimalist ASMR Pomodoro",
    description:
      "Minimalist ASMR Pomodoro timer with calming visual biomes, Brown Noise, Rain & Vinyl soundscapes, and fluid 60fps focus cycles.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tempo — Minimalist ASMR Pomodoro",
    description:
      "Minimalist ASMR Pomodoro timer with calming visual biomes, Brown Noise, Rain & Vinyl soundscapes, and fluid 60fps focus cycles.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e5edf1" },
    { media: "(prefers-color-scheme: dark)", color: "#060d15" },
  ],
};

/**
 * Synchronous pre-paint script that applies persisted color mode & visual theme
 * to <html> before first paint, eliminating light/dark flicker on reload.
 */
const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem('tempo-storage');if(!raw)return;var parsed=JSON.parse(raw);var s=parsed&&parsed.state;if(!s)return;var mode=s.isDark===false?'light':'dark';var valid={zen:1,enderman:1,galaxy:1,matcha:1,paper:1};var theme=valid[s.theme]?s.theme:'zen';var root=document.documentElement;root.dataset.mode=mode;root.dataset.theme=theme;root.style.colorScheme=mode;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mode="dark"
      data-theme="zen"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
