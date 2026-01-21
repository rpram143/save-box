import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeroProps {
  onOpenAuth: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenAuth }) => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(72);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative isolate overflow-hidden bg-mesh min-h-screen flex items-center pt-20">
      {/* Decorative background blobs */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#10b981] to-[#0ea5e9] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
      </div>

      <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center gap-12 xl:gap-24">

        {/* Left Column: Content */}
        <div className="w-full lg:w-1/2 text-center lg:text-left flex flex-col items-center lg:items-start animate-slide-right">
          <div className="inline-flex items-center px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 bg-emerald-50/50 border border-emerald-100 mb-8 backdrop-blur-md">
            <Sparkles className="w-4 h-4 mr-2" /> Next Gen: AI Saving Intelligence
          </div>

          <h1 className="text-6xl md:text-8xl xl:text-9xl font-black text-slate-950 leading-[0.85] mb-8 tracking-tighter">
            Saving <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">Simplified.</span>
          </h1>

          <p className="max-w-2xl text-lg md:text-xl text-slate-600 mb-12 font-medium leading-relaxed">
            Experience the future of personal finance. SaveBox combines advanced AI insights with a beautiful interactive companion that helps you reach your goals 3x faster.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-10 py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xl transition-all shadow-2xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 flex items-center justify-center group"
            >
              Start Saving Now
              <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </button>

            <div className="flex items-center space-x-4 px-4 py-2 glass rounded-2xl border border-white/50 shadow-sm">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 overflow-hidden shadow-sm">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=user${i}`} alt="User" />
                  </div>
                ))}
              </div>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <span className="block text-slate-900 leading-none mb-1">24k+</span>
                Active Savers
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap justify-center lg:justify-start gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center space-x-2 font-black text-xs tracking-tighter">
              <span className="text-2xl pt-1">★</span> 4.9/5 RATING
            </div>
            <div className="flex items-center space-x-2 font-black text-xs tracking-tighter">
              <span className="text-2xl pt-1">🔒</span> BANK-LEVEL SECURITY
            </div>
          </div>
        </div>

        {/* Right Column: Immersive Visual Container */}
        <div className="w-full lg:w-1/2 relative flex items-center justify-center animate-fade-in">
          <div className="relative w-full aspect-[4/5] sm:aspect-square flex items-center justify-center group">

            {/* Background Atmosphere */}
            <div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-[120px] transition-all duration-700 group-hover:scale-125"></div>

            {/* Main Stage */}
            <div className="relative z-10 w-[90%] h-[90%] animate-float">
              <div className="w-full h-full bg-white/20 backdrop-blur-3xl rounded-[3rem] border border-white/30 shadow-2xl overflow-hidden relative group">
                <img
                  src="https://img.freepik.com/premium-psd/3d-realistic-piggy-bank-illustration_961502-311.jpg?w=740"
                  alt="3D Piggy Bank"
                  className="w-full h-full object-cover mix-blend-multiply opacity-90 scale-110 group-hover:scale-125 transition-transform duration-700"
                />

                {/* Floating goal Overlay */}
                <div className="absolute bottom-8 left-8 right-8 glass p-6 rounded-[2rem] shadow-2xl border border-white/50 backdrop-blur-3xl translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2.5 bg-emerald-500 rounded-xl">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Goal Tracking Active</span>
                  </div>
                  <h4 className="font-extrabold text-slate-950 text-xl md:text-2xl mb-4 italic tracking-tight">Luxury World Tour</h4>
                  <div className="h-3 bg-emerald-100 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-1000"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span>₹1,45,000 Saved</span>
                    <span>72%</span>
                  </div>
                </div>
              </div>

              {/* External floating elements */}
              <div className="absolute -top-6 -right-6 w-20 h-20 bg-yellow-400 rounded-3xl shadow-2xl flex items-center justify-center transform rotate-12 animate-bounce cursor-default hover:rotate-0 transition-transform">
                <span className="text-4xl">💰</span>
              </div>
              <div className="absolute top-1/4 -left-10 glass px-6 py-3 rounded-2xl shadow-xl border border-white/50 animate-float delay-1000 hidden xl:block">
                <div className="flex items-center space-x-3 text-slate-900 font-bold">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-sm">AI advisor is typing...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};