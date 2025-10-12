import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Creane School",
  description: "Creane School Management App",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--background)] text-[var(--foreground)]`}>
        <div className="min-h-[100svh] bg-[radial-gradient(125%_125%_at_50%_10%,#dbeafe_10%,#ffffff_40%,#eef2ff_60%,#ffffff_100%)] dark:bg-[radial-gradient(125%_125%_at_50%_10%,#0b1220_0%,#111827_35%,#0f172a_65%,#0a0a0a_100%)]">
          {children}
        </div>
      </body>
    </html>
  );
}
