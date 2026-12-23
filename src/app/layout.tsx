import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const FAVICON_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='32' y2='32' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%238b5cf6'/%3E%3Cstop offset='100%25' stop-color='%23d946ef'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='32' height='32' rx='8' fill='%2309090b'/%3E%3Cpath d='M7 23V10L16 18L25 10V23' fill='none' stroke='url(%23g)' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

export const metadata: Metadata = {
  title: "MonExp — Daily Safe-to-Spend",
  description:
    "Dark-mode-first personal finance dashboard with daily safe-to-spend, rollover tracking, and INR precision.",
  applicationName: "MonExp",
  manifest: "/manifest.json",
  icons: {
    icon: FAVICON_DATA_URI,
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MonExp",
  },
};

export const viewport: Viewport = {
  themeColor: "#a855f7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-zinc-950 text-zinc-50 relative overflow-x-hidden">
        {/* Subtle large radial grape-purple glows in top-right and bottom-left corners */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -top-40 -right-40 z-0 h-[520px] w-[520px] rounded-full bg-fuchsia-600/[0.08] blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -bottom-44 -left-44 z-0 h-[540px] w-[540px] rounded-full bg-violet-600/[0.09] blur-[150px]"
        />
        {/* Faint living animated mesh background (4% opacity) */}
        <div
          aria-hidden="true"
          className="living-bg-mesh pointer-events-none fixed inset-0 z-0 opacity-[0.04]"
        />
        {/* Subtle 3% opacity SVG noise texture overlay */}
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-50 opacity-[0.03]"
        />
        <div className="relative z-10">
          <AppShell>{children}</AppShell>
        </div>
      </body>
    </html>
  );
}
