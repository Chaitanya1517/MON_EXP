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

export const metadata: Metadata = {
  title: "MonExp — Daily Safe-to-Spend",
  description:
    "Dark-mode-first personal finance dashboard with daily safe-to-spend, rollover tracking, and INR precision.",
  applicationName: "MonExp",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MonExp",
  },
};

export const viewport: Viewport = {
  themeColor: "#6d28d9",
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
