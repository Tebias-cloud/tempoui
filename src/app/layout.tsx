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
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e5edf1" },
    { media: "(prefers-color-scheme: dark)", color: "#060d15" },
  ],
};

/**
 * Synchronous pre-paint script that applies persisted color mode, visual theme,
 * and matching <meta name="theme-color"> to <html> before first paint,
 * eliminating light/dark flicker and iOS safe-area gutter mismatches.
 */
const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem('tempo-storage');var mode='dark';var theme='zen';if(raw){var parsed=JSON.parse(raw);var s=parsed&&parsed.state;if(s){mode=s.isDark===false?'light':'dark';var valid={zen:1,enderman:1,galaxy:1,matcha:1,paper:1};theme=valid[s.theme]?s.theme:'zen';}}var root=document.documentElement;root.dataset.mode=mode;root.dataset.theme=theme;root.style.colorScheme=mode;var map={dark:{zen:'#060d15',enderman:'#0a0612',galaxy:'#0f0806',matcha:'#070e0a',paper:'#111110'},light:{zen:'#e5edf1',enderman:'#ebe6f2',galaxy:'#eed8c7',matcha:'#e5ebe1',paper:'#e5e4e0'}};var bg=(map[mode]&&map[mode][theme])||'#060d15';root.style.backgroundColor=bg;var metas=document.querySelectorAll('meta[name="theme-color"]');if(metas.length>0){metas[0].removeAttribute('media');metas[0].setAttribute('content',bg);for(var i=1;i<metas.length;i++){metas[i].parentNode&&metas[i].parentNode.removeChild(metas[i]);}}else if(document.head){var m=document.createElement('meta');m.name='theme-color';m.content=bg;document.head.appendChild(m);}}catch(e){}})();`;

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
