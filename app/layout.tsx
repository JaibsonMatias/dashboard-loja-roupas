
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "@/app/components/Navigation";
import AuthGate from "@/app/components/AuthGate";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema de Gestão de Loja de Roupas",
  description: "Gestão de vendas, produtos e estoque.",
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
    children: import("react").ReactNode;
}>) {
  return (
      <html
          lang="pt-BR"
          className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
      <body className="flex min-h-full flex-col">
      <Suspense fallback={<div className="h-14 bg-white" />}>
          <Navigation />
      </Suspense>

      <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
          <AuthGate>{children}</AuthGate>
      </Suspense>
      </body>
      </html>
  );
}
