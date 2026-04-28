import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import React from "react";
import { PpsProvider } from "./lib/pps-context";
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
  title: "SiamBoretec PPS",
  description: "Piling precheck workflow prototype",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900">
        <div className="min-h-full">
          <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-3 px-4 py-4 md:px-8">
              <Link href="/" className="mr-4 text-sm font-semibold tracking-wide text-slate-900">
                SiamBoretec PPS
              </Link>
              <nav className="flex flex-wrap gap-2">
                <Link
                  href="/"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-900 hover:shadow-sm"
                >
                  Home
                </Link>
                <Link
                  href="/technician"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-900 hover:shadow-sm"
                >
                  Technician Portal
                </Link>
                <Link
                  href="/surveyor"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-900 hover:shadow-sm"
                >
                  Surveyor Portal
                </Link>
                <Link
                  href="/manager"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-900 hover:shadow-sm"
                >
                  Manager Dashboard
                </Link>
                <Link
                  href="/storage"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-900 hover:shadow-sm"
                >
                  Storage Management
                </Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">
            <PpsProvider>{children}</PpsProvider>
          </main>
        </div>
      </body>
    </html>
  );
}
