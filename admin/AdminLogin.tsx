import React, { useState } from 'react';
import { LayoutDashboard, Lock, Mail, ChevronRight, X, Sparkles, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
    onLoginSuccess: () => void;
    onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onCancel }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Hardcoded Admin Credentials
    const ADMIN_CREDENTIALS = [
        { email: 'admin@savebox.com', password: 'admin123' },
        { email: 'finance@savebox.com', password: 'savebox2026' }
    ];

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        setTimeout(() => {
            const isValid = ADMIN_CREDENTIALS.find(
                c => c.email === email.toLowerCase() && c.password === password
            );

            if (isValid) {
                onLoginSuccess();
            } else {
                setError('Invalid admin credentials. Access denied.');
                setIsLoading(false);
            }
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Dynamic Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px] animate-pulse"></div>

            {/* Floating Coins for Style */}
            <div className="absolute top-20 right-[20%] text-4xl opacity-20 animate-bounce delay-75">🪙</div>
            <div className="absolute bottom-40 left-[15%] text-4xl opacity-20 animate-bounce">🪙</div>

            <div className="w-full max-w-md relative z-10">
                {/* Logo Section */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center shadow-2xl mb-4 rotate-3">
                        <LayoutDashboard className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">SaveBox <span className="text-emerald-400">Admin</span></h1>
                    <p className="text-gray-400 mt-2 font-medium">Enterprise Management Portal</p>
                </div>

                {/* Login Card with Glassmorphism */}
                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                    <div className="relative">
                        <div className="flex items-center space-x-2 mb-6">
                            <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Secure Authentication</span>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2 ml-1">Work Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium"
                                        placeholder="admin@savebox.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-300 mb-2 ml-1">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="bg-rose-500/10 border border-rose-500/50 rounded-xl p-4 text-rose-400 text-sm font-medium animate-in fade-in slide-in-from-top-2">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center text-lg disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        Authorize Access
                                        <ChevronRight className="w-5 h-5 ml-2" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Back Button */}
                <button
                    onClick={onCancel}
                    className="mt-8 mx-auto flex items-center space-x-2 text-gray-500 hover:text-white transition-colors"
                >
                    <X className="w-4 h-4" />
                    <span className="text-sm font-bold">Return to Public Site</span>
                </button>

                {/* Footer */}
                <p className="text-center text-[10px] text-gray-600 mt-12 uppercase tracking-[0.2em] font-bold">
                    SaveBox Security Systems © 2026 <br />
                    Highly Restricted Area
                </p>
            </div>
        </div>
    );
};
