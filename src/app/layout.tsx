import type { Metadata } from "next";
import { Orbitron, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { THEME_KEY } from "@/components/theme";
import SmoothScroll from "@/components/SmoothScroll";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "HSA | AI Automation Engineer & Full-Stack Developer",
  description:
    "Haider Sajjad Azmat — AI Automation Engineer & Full-Stack Web Developer building intelligent automation systems and modern web applications.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/svg+xml" }],
    shortcut: [{ url: "/profile.png", type: "image/png" }],
    apple: [{ url: "/profile.png", type: "image/png" }],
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
      className={`${orbitron.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Puts back the visitor's colours before anything is drawn. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("${THEME_KEY}");if(t)document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <div className="noise-overlay" />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
