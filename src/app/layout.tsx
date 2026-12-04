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

export const metadata: Metadata = {
  title: `${dharamveerData.profile.name} — AI/ML & Software Engineering Portfolio`,
  description: dharamveerData.profile.summary,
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
