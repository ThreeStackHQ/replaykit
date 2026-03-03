import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ReplayKit — Session Replay & JS Error Tracking",
    template: "%s | ReplayKit",
  },
  description:
    "Session replay + JS error tracking for indie SaaS. See exactly what users do on your app. FullStory at 1/50th the price.",
  metadataBase: new URL("https://replaykit.threestack.io"),
  openGraph: {
    title: "ReplayKit — Session Replay & JS Error Tracking",
    description: "Session replay + JS error tracking. Free forever for indie devs.",
    url: "https://replaykit.threestack.io",
    siteName: "ReplayKit",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ReplayKit — Session Replay & JS Error Tracking",
    description: "Session replay + JS error tracking. Free forever for indie devs.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0d1117] text-[#e6edf3] antialiased">{children}</body>
    </html>
  );
}
