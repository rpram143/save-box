import React, { useState, useEffect, useMemo } from 'react';
import {
    LayoutDashboard, Users, History, Landmark, Target, Settings,
    Bell, LogOut, Search, Filter, ArrowUpRight, ArrowDownLeft,
    TrendingUp, Wallet, CheckCircle, Clock, X, ChevronRight, User as UserIcon
} from 'lucide-react';
import { saveboxService, UserProfile, PaymentRequest, WithdrawRequest } from '../services/db';
import { Transaction } from '../types';

interface AdminDashboardProps {
    onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [allTransactions, setAllTransactions] = useState<(Transaction & { userId?: string })[]>([]);
    const [pendingRequests, setPendingRequests] = useState<PaymentRequest[]>([]);
    const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const unsubUsers = saveboxService.subscribeAllUsers((data) => {
            setUsers(data);
        });

        const unsubTXs = saveboxService.subscribeAllTransactions((txs) => {
            setAllTransactions(txs as (Transaction & { userId?: string })[]);
            setLoading(false);
        });

        const unsubRequests = saveboxService.subscribePaymentRequests((data) => {
            setPendingRequests(data);
        });

        const unsubWithdraws = saveboxService.subscribeWithdrawRequests((data) => {
            setWithdrawRequests(data);
        });

        return () => {
            unsubUsers();
            unsubTXs();
            unsubRequests();
            unsubWithdraws();
        };
    }, []);

    // Map user IDs to names for easy lookup
    const userNamesMap = useMemo(() => {
        return users.reduce((acc, user) => {
            acc[user.phoneNumber] = user.name || user.phoneNumber;
            return acc;
        }, {} as Record<string, string>);
    }, [users]);

    // Calculate Global Stats
    const totalUsers = users.length;
    const totalSaved = useMemo(() => users.reduce((sum, u) => sum + (u.balance || 0), 0), [users]);

    const todayStr = new Date().toISOString().split('T')[0];
    const activeTodayCount = useMemo(() => {
        const uniqueUsersActivity = new Set(allTransactions.filter(t => t.date.startsWith(todayStr)).map(t => t.userId));
        return users.filter(u => u.joinDate?.startsWith(todayStr)).length + uniqueUsersActivity.size;
    }, [users, allTransactions, todayStr]);

    const systemWithdrawn = useMemo(() => {
        return allTransactions
            .filter(t => t.type === 'debit')
            .reduce((sum, t) => sum + t.amount, 0);
    }, [allTransactions]);

    // --- DYNAMIC GRAPH LOGIC ---
    const chartPath = useMemo(() => {
        if (allTransactions.length === 0) return "M0,150 L400,150";

        // 1. Sort transactions by date (ascending)
        const sortedTxs = [...allTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        // 2. Group by date and calculate cumulative balance
        const dailyBalances: { date: string, balance: number }[] = [];
        let currentBalance = 0;

        sortedTxs.forEach(tx => {
            const date = tx.date.split('T')[0];
            if (tx.type === 'credit') currentBalance += tx.amount;
            else currentBalance -= tx.amount;

            const lastEntry = dailyBalances[dailyBalances.length - 1];
            if (lastEntry && lastEntry.date === date) {
                lastEntry.balance = currentBalance;
            } else {
                dailyBalances.push({ date, balance: currentBalance });
            }
        });

        // Handle single data point
        if (dailyBalances.length === 1) {
            return `M0,150 L400,${150 - (dailyBalances[0].balance > 0 ? 75 : 0)}`;
        }

        // 3. Normalize to SVG coordinates (400x150)
        const maxBalance = Math.max(...dailyBalances.map(d => d.balance), 1);
        const minBalance = Math.min(...dailyBalances.map(d => d.balance), 0);
        const range = maxBalance - minBalance || 1;

        const points = dailyBalances.map((d, i) => {
            const x = (i / (dailyBalances.length - 1)) * 400;
            const y = 150 - ((d.balance - minBalance) / range) * 120 - 15; // Padding 15px
            return `${x},${y}`;
        });

        return `M${points.join(' L')}`;
    }, [allTransactions]);

    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.phoneNumber.includes(searchQuery)
    );

    const filteredTransactions = allTransactions.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        userNamesMap[t.userId || '']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.userId?.includes(searchQuery)
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen">
                <div className="p-8 flex items-center space-x-3">
                    <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                        <LayoutDashboard className="w-6 h-6" />
                    </div>
                    <span className="text-xl font-black tracking-tight text-slate-800">Piggy <span className="text-emerald-600 underline decoration-emerald-200 underline-offset-4">Admin</span></span>
                </div>

                <nav className="flex-1 px-4 space-y-2 py-4">
                    <SidebarItem icon={<LayoutDashboard />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                    <SidebarItem icon={<Users />} label="Users" active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
                    <SidebarItem icon={<History />} label="Transactions" active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} />
                    <SidebarItem icon={<CheckCircle />} label="Deposits" active={activeTab === 'approvals'} onClick={() => setActiveTab('approvals')} badge={pendingRequests.length > 0 ? pendingRequests.length : undefined} />
                    <SidebarItem icon={<ArrowDownLeft />} label="Withdrawals" active={activeTab === 'withdrawals'} onClick={() => setActiveTab('withdrawals')} badge={withdrawRequests.length > 0 ? withdrawRequests.length : undefined} />
                    <SidebarItem icon={<Landmark />} label="Escrow & Banks" active={activeTab === 'escrow'} onClick={() => setActiveTab('escrow')} />
                    <SidebarItem icon={<Target />} label="Campaigns" active={activeTab === 'campaigns'} onClick={() => setActiveTab('campaigns')} />
                    <SidebarItem icon={<Settings />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                </nav>

                <div className="p-6 border-t border-slate-100">
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-slate-500 hover:text-rose-600 transition-colors rounded-xl hover:bg-rose-50 font-bold text-sm"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>Terminate Session</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight capitalize">{activeTab} <span className="text-slate-400">View</span></h1>
                        <p className="text-slate-500 font-medium text-sm mt-1">Managed insight for SaveBox platform.</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 w-64 transition-all"
                            />
                        </div>
                        <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-slate-200">
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-800">Admin</p>
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Master Admin</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center">
                                <UserIcon className="w-6 h-6 text-slate-500" />
                            </div>
                        </div>
                    </div>
                </header>

                {activeTab === 'dashboard' && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <StatCard label="Total Users" value={totalUsers.toLocaleString()} trend="+ Live" icon={<Users className="text-blue-600" />} />
                            <StatCard label="Active Today" value={activeTodayCount.toLocaleString()} trend="Real-time" icon={<TrendingUp className="text-emerald-600" />} />
                            <StatCard label="Total Saved" value={`₹${totalSaved.toLocaleString()}`} trend="Live Balance" icon={<Wallet className="text-indigo-600" />} />
                            <StatCard label="Total Withdrawn" value={`₹${systemWithdrawn.toLocaleString()}`} trend="Cumulative" icon={<ArrowDownLeft className="text-rose-600" />} secondary />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-8">
                                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                                    <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8">Balance Overview</h3>
                                    <div className="h-64 relative">
                                        <svg className="w-full h-full" viewBox="0 0 400 150">
                                            <path d={chartPath} fill="none" stroke="#10b981" strokeWidth="4" className="drop-shadow-lg transition-all duration-700" strokeLinejoin="round" />
                                            <path d={`${chartPath} V150 H0 Z`} fill="url(#gradient)" className="opacity-10 transition-all duration-700" />
                                            <defs>
                                                <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                                    <stop offset="0%" stopColor="#10b981" />
                                                    <stop offset="100%" stopColor="transparent" />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                        <div className="absolute top-4 right-8 bg-white/80 backdrop-blur-md border border-emerald-100 p-4 rounded-2xl shadow-xl">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Escrow</p>
                                            <p className="text-xl font-black text-emerald-600">₹{totalSaved.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                                    <h3 className="text-xl font-black text-slate-800 tracking-tight mb-6">Top Savers</h3>
                                    <div className="space-y-4">
                                        {users.sort((a, b) => (b.balance || 0) - (a.balance || 0)).slice(0, 5).map((user) => (
                                            <div key={user.phoneNumber} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors rounded-2xl border border-transparent hover:border-slate-100 group">
                                                <div className="flex items-center space-x-4">
                                                    <div className="w-12 h-12 rounded-full border-2 border-emerald-100 p-0.5 flex items-center justify-center bg-emerald-50 text-emerald-600 font-bold uppercase">
                                                        {user.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800">{user.name || 'Anonymous User'}</p>
                                                        <p className="text-xs text-slate-500 font-medium">{user.phoneNumber}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-black text-slate-900">₹{(user.balance || 0).toLocaleString()}</p>
                                                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Balance</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm h-fit">
                                <h3 className="text-xl font-black text-slate-800 tracking-tight mb-6">Recent Global Activity</h3>
                                <div className="space-y-4">
                                    {allTransactions.slice(0, 10).map(tx => (
                                        <TransactionRow key={tx.id} name={tx.title} amount={tx.amount} type={tx.type} date={tx.date} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'users' && (
                    <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User Profile</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Current Balance</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Recent Activity</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.map(user => {
                                    const userTXs = allTransactions.filter(t => t.userId === user.phoneNumber).slice(0, 2);
                                    return (
                                        <tr key={user.phoneNumber} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center space-x-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-black text-lg">
                                                        {user.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-800">{user.name || 'Incognito'}</p>
                                                        <p className="text-xs text-slate-400 font-bold">{user.phoneNumber}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="inline-flex items-center px-4 py-2 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-700">
                                                    <Wallet className="w-4 h-4 mr-2 opacity-60" />
                                                    <span className="text-sm font-black">₹{(user.balance || 0).toLocaleString()}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex space-x-2">
                                                    {userTXs.map(tx => (
                                                        <div key={tx.id} className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold ${tx.type === 'credit' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                                                            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <button className="p-2.5 rounded-xl bg-slate-100 text-slate-500 hover:bg-emerald-600 hover:text-white transition-all">
                                                    <ChevronRight className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'transactions' && (
                    <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction ID</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User Name</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Type/Category</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Amount</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredTransactions.map(tx => (
                                    <tr key={tx.id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md uppercase tracking-wider">#{tx.id.slice(-6)}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                                                    {userNamesMap[tx.userId || '']?.charAt(0) || '?'}
                                                </div>
                                                <p className="text-sm font-bold text-slate-800">{userNamesMap[tx.userId || '']}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${tx.type === 'credit' ? 'text-emerald-500' : 'text-rose-500'}`}>{tx.type}</span>
                                                <span className="text-xs text-slate-500 font-medium">{tx.category || tx.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 font-black text-lg">
                                            <span className={tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}>
                                                {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <p className="text-sm font-bold text-slate-800">{new Date(tx.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                                                <p className="text-[10px] text-slate-400 font-bold">{new Date(tx.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'approvals' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-end mb-4">
                            <div>
                                <h3 className="text-xl font-black text-slate-800">Pending Deposit Confirmations</h3>
                                <p className="text-sm text-slate-500 font-medium">Verify UPI payments from users.</p>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
                            {pendingRequests.length === 0 ? (
                                <div className="py-20 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                                        <CheckCircle className="w-8 h-8" />
                                    </div>
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">All caught up!</p>
                                </div>
                            ) : (
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100">
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User & UPI</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {pendingRequests.map(req => (
                                            <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-9 h-9 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold">
                                                            {req.userName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-800">{req.userName}</p>
                                                            <p className="text-[10px] text-emerald-600 font-black">{req.upiId}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <p className="text-lg font-black text-slate-900">₹{req.amount.toLocaleString()}</p>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <p className="text-xs text-slate-500 font-medium">{new Date(req.timestamp).toLocaleTimeString()}</p>
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <div className="flex justify-end space-x-2">
                                                        <button
                                                            onClick={() => saveboxService.rejectPaymentRequest(req.id)}
                                                            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                        <button
                                                            onClick={() => saveboxService.approvePaymentRequest(req)}
                                                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-95"
                                                        >
                                                            Approve
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'withdrawals' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-end mb-4">
                            <div>
                                <h3 className="text-xl font-black text-slate-800">Pending Withdraw Requests</h3>
                                <p className="text-sm text-slate-500 font-medium">Approve and transfer funds to user UPI IDs.</p>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
                            {withdrawRequests.length === 0 ? (
                                <div className="py-20 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                                        <ArrowDownLeft className="w-8 h-8" />
                                    </div>
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No pending withdrawals!</p>
                                </div>
                            ) : (
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100">
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User & UPI</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {withdrawRequests.map(req => (
                                            <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-9 h-9 bg-rose-100 text-rose-700 rounded-xl flex items-center justify-center font-bold">
                                                            {req.userName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-800">{req.userName}</p>
                                                            <p className="text-[10px] text-rose-600 font-black">{req.upiId}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <p className="text-lg font-black text-rose-600">₹{req.amount.toLocaleString()}</p>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <p className="text-xs text-slate-500 font-medium">{new Date(req.timestamp).toLocaleTimeString()}</p>
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <div className="flex justify-end space-x-2">
                                                        <button
                                                            onClick={() => saveboxService.rejectWithdrawRequest(req.id)}
                                                            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                        <button
                                                            onClick={() => saveboxService.approveWithdrawRequest(req)}
                                                            className="px-6 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-lg active:scale-95"
                                                        >
                                                            Confirm Transfer
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {(activeTab === 'escrow' || activeTab === 'campaigns' || activeTab === 'settings') && (
                    <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 border-dashed rounded-[3rem]">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6 font-bold text-3xl">🔒</div>
                        <h3 className="text-xl font-black text-slate-800 mb-2 tracking-tight">Access Restricted</h3>
                        <p className="text-slate-400 font-medium max-w-xs text-center">The <span className="font-black text-slate-600 capitalize">{activeTab}</span> module is currently under active development.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

// --- HELPER COMPONENTS ---

const SidebarItem: React.FC<{ icon: React.ReactNode, label: string, active?: boolean, onClick: () => void, badge?: number }> = ({ icon, label, active, onClick, badge }) => (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-bold text-sm'}`}>
        <div className="flex items-center space-x-3">
            <div className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
                {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
            </div>
            <span className="font-bold tracking-tight">{label}</span>
        </div>
        {badge && (
            <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black ${active ? 'bg-white text-emerald-600' : 'bg-rose-500 text-white'}`}>
                {badge}
            </span>
        )}
    </button>
);

const StatCard: React.FC<{ label: string, value: string, trend: string, icon: React.ReactNode, secondary?: boolean }> = ({ label, value, trend, icon, secondary }) => (
    <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm group hover:border-emerald-200 transition-all hover:translate-y-[-4px]">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl ${secondary ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'} group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <span className="text-[10px] font-black px-2 py-1 rounded-full bg-slate-50 text-slate-600">{trend}</span>
        </div>
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
        </div>
    </div>
);

const TransactionRow: React.FC<{ name: string, amount: number, type: 'credit' | 'debit', date: string }> = ({ name, amount, type, date }) => (
    <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl transition-all group border-b border-slate-50">
        <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${type === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {type === 'credit' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
            </div>
            <div className="max-w-[120px]">
                <p className="text-[11px] font-bold text-slate-800 truncate">{name}</p>
                <p className="text-[9px] text-slate-400 font-bold truncate">{new Date(date).toLocaleDateString()}</p>
            </div>
        </div>
        <div className="text-right">
            <p className="text-[11px] font-black text-slate-900">₹{amount}</p>
            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${type === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {type}
            </span>
        </div>
    </div>
);
