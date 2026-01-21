import React, { useState } from 'react';
import { ArrowRight, Loader2, Lock, AtSign, Sparkles } from 'lucide-react';
import { saveboxService } from '../services/db';

interface LoginProps {
    onLoginSuccess: (email: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const profile = await saveboxService.getUserByUsername(username);
            if (profile && profile.password === password) {
                onLoginSuccess(profile.phoneNumber); // phoneNumber is the email/ID
            } else {
                setError('Invalid username or password');
            }
        } catch (err) {
            setError('Account doesn\'t exist or connection failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-mesh flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Atmosphere */}
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-teal-400/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>

            <div className="max-w-xl w-full">
                <div className="glass p-8 md:p-12 rounded-[3.5rem] shadow-2xl border border-white/50 backdrop-blur-3xl relative overflow-hidden animate-in zoom-in duration-500">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 bg-emerald-50/50 border border-emerald-100 mb-6 font-sans">
                            <Sparkles className="w-3 h-3 mr-1.5" /> WELCOME BACK
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-950 italic tracking-tighter mb-4">
                            Log In
                        </h2>
                        <p className="text-slate-500 font-medium">
                            Access your vault and continue growing.
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleLogin}>
                        {error && (
                            <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center animate-in shake">
                                <div className="w-1 h-1 bg-rose-600 rounded-full mr-2"></div>
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="relative group">
                                <AtSign className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-[2rem] text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                    placeholder="Username"
                                />
                            </div>

                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-[2rem] text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                    placeholder="Password"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-5 bg-slate-950 hover:bg-slate-900 text-white rounded-[2rem] font-black text-lg tracking-widest uppercase transition-all shadow-2xl shadow-slate-950/20 active:scale-95 flex items-center justify-center group disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    ENTER VAULT
                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                        <div className="text-center">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                NEW TO SAVEBOX? <a href="/register" className="text-emerald-600 hover:text-emerald-700 underline">CREATE ACCOUNT</a>
                            </p>
                        </div>
                    </form>
                </div>

                {/* Footer Badges */}
                <div className="mt-12 flex justify-center gap-10 opacity-30 grayscale pointer-events-none">
                    <div className="flex items-center space-x-2 font-black text-[10px] tracking-tighter">
                        <span>🛡️</span> ENCRYPTED LOGIN
                    </div>
                    <div className="flex items-center space-x-2 font-black text-[10px] tracking-tighter">
                        <span>🔋</span> 99.9% UPTIME
                    </div>
                </div>
            </div>
        </div>
    );
};
