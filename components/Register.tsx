import React, { useState } from 'react';
import { Mail, ShieldCheck, ArrowRight, Loader2, User, School, Lock, AtSign, Sparkles } from 'lucide-react';
import { saveboxService } from '../services/db';

interface RegisterProps {
    onLoginSuccess: (email: string) => void;
}

export const Register: React.FC<RegisterProps> = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [fullName, setFullName] = useState('');
    const [university, setUniversity] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [step, setStep] = useState<'email' | 'otp' | 'info'>('email');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();
            if (data.success) {
                setStep('otp');
            } else {
                setError(data.message || 'Failed to send OTP');
            }
        } catch (err) {
            setError('Connection error. Is the server running?');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: otp }),
            });
            const data = await response.json();
            if (data.success) {
                setStep('info');
            } else {
                setError(data.message || 'Invalid OTP');
            }
        } catch (err) {
            setError('Connection error. Is the server running?');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await saveboxService.createProfile(email, fullName, university, username, password);
            onLoginSuccess(email);
        } catch (err) {
            setError('Failed to create profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const renderHeader = () => {
        switch (step) {
            case 'email':
                return { title: 'Start Savings', subtitle: 'JOIN THE REVOLUTION', desc: 'Secure your financial future today.' };
            case 'otp':
                return { title: 'Verify Email', subtitle: 'SAFETY FIRST', desc: `We've sent a code to ${email}` };
            case 'info':
                return { title: 'Final Step', subtitle: 'KNOW YOUR HERO', desc: 'Personalize your savings experience.' };
        }
    };

    const { title, subtitle, desc } = renderHeader();

    return (
        <div className="min-h-screen bg-mesh flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Atmosphere */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-400/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>

            <div className="max-w-xl w-full translate-y-0 opacity-100 transition-all duration-700">
                <div className="glass p-8 md:p-12 rounded-[3.5rem] shadow-2xl border border-white/50 backdrop-blur-3xl relative overflow-hidden">
                    {/* Progress Indicator */}
                    <div className="absolute top-0 left-0 h-1.5 bg-emerald-500 transition-all duration-500" style={{ width: step === 'email' ? '33.33%' : step === 'otp' ? '66.66%' : '100%' }}></div>

                    <div className="text-center mb-10">
                        <div className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 bg-emerald-50/50 border border-emerald-100 mb-6">
                            <Sparkles className="w-3 h-3 mr-1.5" /> {subtitle}
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-950 italic tracking-tighter mb-4">
                            {title}
                        </h2>
                        <p className="text-slate-500 font-medium">
                            {desc}
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={step === 'email' ? handleSendOtp : step === 'otp' ? handleVerifyOtp : handleRegister}>
                        {error && (
                            <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center animate-in shake">
                                <div className="w-1 h-1 bg-rose-600 rounded-full mr-2"></div>
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            {step === 'email' && (
                                <div className="group relative">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2">
                                        <Mail className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-[2rem] text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                        placeholder="Enter your email"
                                    />
                                </div>
                            )}

                            {step === 'otp' && (
                                <div className="relative group">
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="w-full px-6 py-6 bg-white/50 border border-slate-100 rounded-[2rem] text-slate-900 font-black text-center text-4xl tracking-[0.5em] placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                        placeholder="000000"
                                    />
                                </div>
                            )}

                            {step === 'info' && (
                                <div className="space-y-4 animate-in slide-in-from-bottom-8 duration-500">
                                    <div className="relative group">
                                        <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500" />
                                        <input
                                            type="text"
                                            required
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                            placeholder="Full Name"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <School className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500" />
                                        <input
                                            type="text"
                                            required
                                            value={university}
                                            onChange={(e) => setUniversity(e.target.value)}
                                            className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                            placeholder="University / School"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <AtSign className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500" />
                                        <input
                                            type="text"
                                            required
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                            placeholder="Create Username"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500" />
                                        <input
                                            type="password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-16 pr-6 py-5 bg-white/50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                                            placeholder="Secure Password"
                                        />
                                    </div>
                                </div>
                            )}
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
                                    {step === 'email' ? 'SEND CODE' : step === 'otp' ? 'VERIFY CODE' : 'CREATE ACCOUNT'}
                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                        <div className="text-center">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                {step === 'otp' ? (
                                    <button type="button" onClick={() => setStep('email')} className="text-emerald-600 hover:text-emerald-700 underline">CHANGE EMAIL</button>
                                ) : (
                                    <>ALREADY A MEMBER? <a href="/login" className="text-emerald-600 hover:text-emerald-700 underline">LOG IN</a></>
                                )}
                            </p>
                        </div>
                    </form>
                </div>

                {/* Footer Badges */}
                <div className="mt-12 flex justify-center gap-10 opacity-30 grayscale pointer-events-none">
                    <div className="flex items-center space-x-2 font-black text-[10px] tracking-tighter">
                        <span>🔒</span> BANK-LEVEL SECURITY
                    </div>
                    <div className="flex items-center space-x-2 font-black text-[10px] tracking-tighter">
                        <span>⚡</span> INSTANT ACTIVATION
                    </div>
                </div>
            </div>
        </div>
    );
};
