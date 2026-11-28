import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../../fonts/Archivo-400.ttf", weight: "400" },
    { path: "../../fonts/Archivo-600.ttf", weight: "600" },
    { path: "../../fonts/Archivo-800.ttf", weight: "800" },
  ],
  variable: "--font-archivo",
});
const mono = localFont({ src: [{ path: "../../fonts/MartianMono-500.ttf", weight: "500" }], variable: "--font-martian" });

export const metadata: Metadata = {
  title: "Bakeoff · Compare packages, then write the decision down",
  description: "Put two to four npm or PyPI packages side by side on live data (downloads, releases, dependencies, advisories, licence, OpenSSF Scorecard) and get the Architecture Decision Record, the team email and a card. Built with Hyper Elements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
