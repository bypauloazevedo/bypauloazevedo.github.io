import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display-face",
  weight: ["500", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body-face",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paulo Azevedo | Frontend & Mobile Software Engineer",
  description:
    "Engenheiro de Software Frontend e Mobile construindo plataformas multi-tela para iOS, Android, Smart TVs, Desktop e Web.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} dark`}
    >
      <body className="font-sans bg-obsidian text-aluminum selection:bg-copper selection:text-copper-fg">
        {children}
      </body>
    </html>
  );
}
