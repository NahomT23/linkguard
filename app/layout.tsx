import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Bagel_Fat_One,
} from "next/font/google";
import "./globals.css";

// Next has no size data for the two Atkinson fonts, so it can't adjust a fallback.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  adjustFontFallback: false,
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  variable: "--font-atkinson-mono",
  adjustFontFallback: false,
});

const bagel = Bagel_Fat_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bagel",
});

export const metadata: Metadata = {
  title: "LinkGuard: see what’s behind the bait",
  description:
    "Paste a link you’re not sure about and see where it really goes. The check happens on your device.",
};

// The same colours as --color-sky in globals.css.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffd21f" },
    { media: "(prefers-color-scheme: dark)", color: "#021a1d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${atkinson.variable} ${atkinsonMono.variable} ${bagel.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
