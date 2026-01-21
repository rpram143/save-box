import React from 'react';
import { Target, TrendingUp, Lock, Smartphone } from 'lucide-react';

export const Features: React.FC = () => {
  const features = [
    {
      icon: <Target className="w-8 h-8 text-white" />,
      color: "from-blue-500 to-indigo-600",
      title: "Goal Tracking",
      desc: "Set unlimited savings goals with custom deadlines and track your progress in real-time."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-white" />,
      color: "from-emerald-400 to-teal-600",
      title: "Smart Analytics",
      desc: "Understand your spending habits and find hidden opportunities to save more every month."
    },
    {
      icon: <Lock className="w-8 h-8 text-white" />,
      color: "from-purple-500 to-pink-600",
      title: "Secure Vaults",
      desc: "Your data is encrypted. Lock specific goals to prevent accidental spending before the deadline."
    },
    {
      icon: <Smartphone className="w-8 h-8 text-white" />,
      color: "from-rose-500 to-orange-600",
      title: "Direct Feeding",
      desc: "Simply tap to feed your piggy bank. Instant deposits via secure payment gateways."
    }
  ];

  return (
    <section id="features" className="py-32 bg-white dark:bg-slate-900 transition-colors duration-300 relative overflow-hidden">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        <div className="text-center mb-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h2 className="text-5xl md:text-7xl font-black text-slate-950 dark:text-white mb-6 tracking-tighter italic">Master your finances.</h2>
          <p className="max-w-3xl mx-auto text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            Every feature is designed to help you save more and reach your financial dreams faster than ever before. We built the tools; you build the wealth.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

          {features.map((f, i) => (
            <div
              key={i}
              className={`group p-8 rounded-[2.5rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 hover:-translate-y-4 ${i % 2 !== 0 ? 'lg:translate-y-12' : ''
                }`}
            >
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform duration-500`}>
                {f.icon}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{f.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-medium text-sm">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Decorative center element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10 pointer-events-none opacity-50 dark:opacity-20 flex items-center justify-center">
        <div className="w-[500px] h-[500px] border-[40px] border-emerald-50 dark:border-emerald-950/20 rounded-full scale-150 animate-pulse"></div>
      </div>
    </section>
  );
};