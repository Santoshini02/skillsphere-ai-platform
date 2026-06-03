import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "SkillSphere – Intelligent Hyperlocal Freelance Ecosystem | NAYODA",
  description:
    "SkillSphere by NAYODA – Connect with verified local freelancers. AI-powered job matching, milestone payments, reputation scoring & real-time collaboration. Developed by Santoshini Nahak.",
  authors: [{ name: "Santoshini Nahak", url: "mailto:santoshini012@gmail.com" }],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-bg text-slate-900 antialiased min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
