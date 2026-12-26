import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Tempo UI — Minimalist Pomodoro Timer",
  description:
    "An immersive, minimalist Pomodoro focus timer with ambient themes, audio cues, and customizable cycles.",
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
