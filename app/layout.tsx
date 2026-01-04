import type { Metadata } from "next";
import { Orbitron, Exo_2 } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  display: 'swap',
});

const exo2 = Exo_2({
  variable: "--font-exo-2",
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Holidays Halt AI Progress - CLI Release Trends",
  description: "Visualizing how holidays impact AI tool development through npm release data",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${orbitron.variable} ${exo2.variable} antialiased font-sans bg-neutral-950 text-neutral-100`}
      >
        {children}
      </body>
    </html>
  );
}
