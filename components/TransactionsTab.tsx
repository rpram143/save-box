import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownLeft, Search, Filter, Download, Coffee, ShoppingBag, Briefcase, Zap, Car, Landmark } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionsTabProps {
  transactions: Transaction[];
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit'>('all');

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || t.type === filterType;
    return matchesSearch && matchesType;
  });

  const getCategoryIcon = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('food') || c.includes('coffee')) return <Coffee className="w-5 h-5" />;
    if (c.includes('shop') || c.includes('grocery')) return <ShoppingBag className="w-5 h-5" />;
    if (c.includes('salary') || c.includes('income')) return <Briefcase className="w-5 h-5" />;
    if (c.includes('util') || c.includes('bill')) return <Zap className="w-5 h-5" />;
    if (c.includes('transport') || c.includes('uber')) return <Car className="w-5 h-5" />;
    return <Landmark className="w-5 h-5" />;
  };

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header and filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
          <p className="text-gray-500 text-sm">Keep track of your income and expenses</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>
          <button
            onClick={() => setFilterType(prev => prev === 'all' ? 'credit' : prev === 'credit' ? 'debit' : 'all')}
            className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors flex items-center gap-2 px-3 text-sm font-medium"
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline capitalize">{filterType === 'all' ? 'All Types' : filterType}</span>
          </button>
          <button className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="hidden md:flex bg-slate-50/50 dark:bg-slate-800/50 p-6 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
          <div className="w-1/2 pl-14">Transaction Details</div>
          <div className="w-1/4">Date & Time</div>
          <div className="w-1/4 text-right pr-6">Value (INR)</div>
        </div>

        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          {filteredTransactions.map((t, i) => (
            <div
              key={t.id}
              className="flex items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer group"
            >
              <div className="flex items-center space-x-6 w-full md:w-1/2">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all shadow-lg group-hover:scale-110 ${t.type === 'credit'
                    ? 'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 shadow-emerald-200/20'
                    : 'bg-rose-100 dark:bg-rose-950/30 text-rose-600 shadow-rose-200/20'
                  }`}>
                  {t.type === 'credit' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white text-lg tracking-tight line-clamp-1">{t.title}</h4>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
                      {getCategoryIcon(t.category)}
                      {t.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold md:hidden">{t.date}</span>
                  </div>
                </div>
              </div>

              <div className="hidden md:block w-1/4">
                <p className="text-sm text-slate-500 font-black tracking-tighter">
                  {new Date(t.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  {new Date(t.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div className="w-auto md:w-1/4 text-right">
                <p className={`text-xl font-black italic tracking-tighter ${t.type === 'credit' ? 'text-emerald-600' : 'text-slate-900 dark:text-white'}`}>
                  {t.type === 'credit' ? '+' : '-'}₹{t.amount.toLocaleString()}
                </p>
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Verified Transfer</p>
              </div>
            </div>
          ))}
        </div>

        {filteredTransactions.length === 0 && (
          <div className="p-12 text-center text-gray-400 flex flex-col items-center">
            <Search className="w-12 h-12 mb-4 opacity-20" />
            <p className="font-medium">No transactions found.</p>
            <p className="text-sm">Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};
