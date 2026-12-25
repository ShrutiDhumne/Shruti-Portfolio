import type { Metadata, Viewport } from "next";
import { Anton, Geist, Instrument_Serif } from "next/font/google";
import { profile } from "@/content/resume";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif", display: "swap" });
const title = `${profile.name}, ${profile.role}`;

export const metadata: Metadata = {
  title: { default: title, template: `%s | ${profile.name}` },
  description: profile.summary,
  openGraph: { title, description: profile.summary, type: "profile" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { colorScheme: "dark light", themeColor: "#08080b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${anton.variable} ${serif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <SmoothScroll />
        <Motion />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
