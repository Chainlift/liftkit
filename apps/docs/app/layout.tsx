import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { AppIconProvider } from "@/components/app-icon-provider";
import { ThemeProvider } from "./docs/theme-panel/theme-context";
import { ThemeCSSInjector } from "./docs/theme-panel/theme-css-injector";
import { THEME_BOOT_SCRIPT } from "./docs/theme-panel/theme-boot";

/** The docs site's own page font: the theme's Default typeface inherits it until a typeface is picked. Self-hosted at build time. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LiftKit",
  description: "The UI framework for perfectionists. Components built on Base UI with golden-ratio scaling, optical correction, and Material-based color.",
  // Two favicons, picked by the system color scheme. (No app/favicon.ico: it would add a third icon with no media query.)
  icons: {
    icon: [
      { url: "/favicon-light.png", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/favicon-dark.png", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Puts a returning visitor's saved theme on the page before first paint, so a full page load doesn't flash the default one */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {/* The Customizer's theme (saved in localStorage) applies to every page, not just /customizer */}
        <AppIconProvider>
          <ThemeProvider>
            <ThemeCSSInjector />
            {children}
          </ThemeProvider>
        </AppIconProvider>
      </body>
    </html>
  );
}
