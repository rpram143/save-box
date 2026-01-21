import React from 'react';
import { PiggyBank, Twitter, Instagram, Linkedin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-white pt-24 pb-12 overflow-hidden relative">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-[1600px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid md:grid-cols-4 gap-16 mb-20">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <div className="p-2 bg-emerald-500 rounded-xl">
                <PiggyBank className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tighter">SaveBox</span>
            </div>
            <p className="text-slate-400 max-w-sm text-lg font-medium leading-relaxed">
              Redefining digital savings with AI-driven intelligence and beautiful interactions. Join the future of finance.
            </p>
          </div>

          <div>
            <h4 className="font-black text-[10px] uppercase tracking-[0.2em] mb-8 text-emerald-400">Product</h4>
            <ul className="space-y-4 text-slate-400 font-bold text-sm">
              <li><a href="#features" className="hover:text-emerald-400 transition-colors tracking-wide">Features</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors tracking-wide">Security</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors tracking-wide">AI Advisor</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors tracking-wide">Premium</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-[10px] uppercase tracking-[0.2em] mb-8 text-emerald-400">Legal</h4>
            <ul className="space-y-4 text-slate-400 font-bold text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors tracking-wide">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors tracking-wide">Terms of Service</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors tracking-wide">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-slate-500 text-sm font-bold tracking-tight">© 2026 SaveBox Digital. Made with 💚 for smart savers.</p>
          <div className="flex space-x-8">
            <Twitter className="w-5 h-5 text-slate-500 hover:text-emerald-400 cursor-pointer transition-colors" />
            <Instagram className="w-5 h-5 text-slate-500 hover:text-emerald-400 cursor-pointer transition-colors" />
            <Linkedin className="w-5 h-5 text-slate-500 hover:text-emerald-400 cursor-pointer transition-colors" />
          </div>
        </div>
      </div>
    </footer>
  );
};