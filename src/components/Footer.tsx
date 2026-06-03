"use client";
import { Zap, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm text-slate-400">
              © {new Date().getFullYear()} <span className="text-white font-semibold">SkillSphere</span> by NAYODA
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-slate-400">
            <span>Made by</span>
            <span className="font-bold text-white">Santoshini Nahak</span>
            <span className="text-slate-600 mx-1">|</span>
            <a
              href="mailto:santoshini012@gmail.com"
              className="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              <Mail className="w-3 h-3" />
              santoshini012@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
