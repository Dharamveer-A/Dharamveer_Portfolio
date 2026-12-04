import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { dharamveerData } from "@/data/portfolio";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: `${dharamveerData.profile.name} — AI/ML & Software Engineering Portfolio`,
  description: dharamveerData.profile.summary,
  icons: {
    icon: [
      { url: `${basePath}/icon.svg`, type: "image/svg+xml" },
      { url: `${basePath}/favicon-32x32.png`, type: "image/png", sizes: "32x32" },
    ],
    shortcut: `${basePath}/favicon-32x32.png`,
    apple: [{ url: `${basePath}/apple-touch-icon.png`, sizes: "180x180" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${spaceGrotesk.variable} dark h-full antialiased`}
    >
      <body className="portfolio-canvas min-h-full text-zinc-100 flex flex-col">
        {children}
      </body>
    </html>
  );
}
