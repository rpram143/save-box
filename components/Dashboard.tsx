import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home, Target, History, User, Bell,
  Crown, Smartphone, Flame, LayoutDashboard,
  LogOut, TrendingUp, ArrowUpRight,
  ArrowDownLeft, Plus, Wallet, PieChart, Sparkles, ChevronRight,
  QrCode, CreditCard, CheckCircle, X, ShieldCheck, Clock, Loader2, PiggyBank
} from 'lucide-react';
import { getFinancialInsight } from '../services/gemini';
import { GoalsTab } from './GoalsTab';
import { TransactionsTab } from './TransactionsTab';
import { AnalyticsTab } from './AnalyticsTab';
import { ProfileTab } from './ProfileTab';
import { Goal, Transaction } from '../types';
import { saveboxService, UserProfile } from '../services/db';

export const Dashboard: React.FC<{ currentUser: string, onLogout: () => void }> = ({ currentUser, onLogout }) => {
  // Real Data State
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [insightData, setInsightData] = useState<InsightData>({
    insight: "Analyzing your finances...",
    suggestion: "Please wait a moment.",
    actionLabel: "Loading..."
  });
  const [loadingInsight, setLoadingInsight] = useState(true);

  // Custom Piggy Bank Image State (Now part of profile, but kept local for UI optimistically or unused if profile has it)
  // We will use profile.customPiggyImage

  useEffect(() => {
    // Subscribe to User Profile (Balance, Name, etc.)
    const unsubProfile = saveboxService.subscribeProfile(currentUser, (data) => {
      setProfile(data);
    });

    // Subscribe to Goals
    const unsubGoals = saveboxService.subscribeGoals(currentUser, (data) => {
      setGoals(data);
    });

    // Subscribe to Transactions
    const unsubTx = saveboxService.subscribeTransactions(currentUser, (data) => {
      setTransactions(data);
    });

    return () => {
      unsubProfile();
      unsubGoals();
      unsubTx();
    };
  }, [currentUser]);

  useEffect(() => {
    const fetchInsight = async () => {
      try {
        const subText = goals.map(g => `${g.title} (${Math.round((g.currentAmount / g.targetAmount) * 100)}%)`).join(', ');
        const result = await getFinancialInsight(`₹${profile?.balance || 0}`, subText || "No active goals", transactions);
        setInsightData(result);
      } catch (e) {
        setInsightData({
          insight: "You're saving well!",
          suggestion: "Keep feeding the pig to reach your goals.",
          actionLabel: "Feed Pig"
        });
      } finally {
        setLoadingInsight(false);
      }
    };
    if (profile) fetchInsight();
  }, [profile?.balance, goals, transactions]);

  // Derived State
  const balance = profile?.balance || 0;
  const piggyImage = profile?.customPiggyImage || null;
  const userName = profile?.name || 'Saver';

  // State lifting for GoalsTab (it expects setGoals, but we should probably handle updates via DB)
  // For now, we will wrap the DB calls in a handleUpdateGoal if commonly used, 
  // or modify GoalsTab to take an onUpdate prop instead of setGoals.
  // Converting setGoals to a dummy or wrapper isn't ideal but simplest for refactor:
  const handleSetGoals = (newGoals: any) => {
    // This is a hack because GoalsTab might be trying to set local state.
    // Ideally GoalsTab should call saveboxService.addGoal or updateGoal directly.
    // We will leave this empty or log warning, assuming we update GoalsTab later 
    // OR we just pass the raw data and let GoalsTab be read-only for now?
    // Better: Create a wrapper that GoalsTab can call to "add" a goal.
    console.warn("Direct setGoals not supported in DB mode. Use saveboxService.");
  };

  return (
    <>
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(10px, -20px); }
        }
        .animate-float-slow {
          animation: float-slow 4s ease-in-out infinite;
        }
        @keyframes float-up {
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          20% { opacity: 1; transform: translateY(-20px) scale(1); }
          100% { transform: translateY(-150px) scale(0.8); opacity: 0; }
        }
        .animate-float-up {
          animation: float-up 1s ease-out forwards;
        }
        .ease-spring {
          transition-timing-function: cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        .animate-wiggle {
          animation: wiggle 0.3s ease-in-out infinite;
        }
        @keyframes happy-jump {
          0% { transform: scale(1) translateY(0); }
          25% { transform: scale(1.05) translateY(-15px) rotate(-2deg); }
          50% { transform: scale(1.1) translateY(-5px) rotate(2deg); }
          75% { transform: scale(1.05) translateY(-8px) rotate(-1deg); }
          100% { transform: scale(1) translateY(0) rotate(0); }
        }
        .animate-happy {
          animation: happy-jump 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes burst-ring {
          0% { transform: scale(0.8); opacity: 0; border-width: 20px; }
          50% { opacity: 0.5; }
          100% { transform: scale(2.5); opacity: 0; border-width: 0; }
        }
        .animate-burst {
          animation: burst-ring 0.6s ease-out forwards;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
        .animate-bounce-slow {
          animation: bounce 3s infinite;
        }
        .animate-bounce-slower {
          animation: bounce 4s infinite;
        }
      `}</style>
      {/* Mobile View */}
      <div className="block md:hidden h-[100dvh] w-full overflow-hidden">
        <MobileDashboard
          goals={goals}
          transactions={transactions}
          piggyImage={piggyImage}
          balance={balance}
          userName={userName}
          currentUser={currentUser}
          profile={profile}
          insightData={insightData}
          loadingInsight={loadingInsight}
        />
      </div>

      {/* Desktop View */}
      <div className="hidden md:block min-h-screen w-full">
        <DesktopDashboard
          goals={goals}
          transactions={transactions}
          piggyImage={piggyImage}
          balance={balance}
          userName={userName}
          currentUser={currentUser}
          profile={profile}
          onLogout={onLogout}
          insightData={insightData}
          loadingInsight={loadingInsight}
        />
      </div>
    </>
  );
};

// ==========================================
// PAYMENT MODAL COMPONENT
// ==========================================
const PaymentModal: React.FC<{
  isOpen: boolean;
  amount: number;
  onClose: () => void;
  onSuccess: () => void;
  userName: string;
  phoneNumber: string;
}> = ({ isOpen, amount, onClose, onSuccess, userName, phoneNumber }) => {
  const [method, setMethod] = useState<'qr' | 'razorpay'>('qr');
  const [status, setStatus] = useState<'select' | 'waiting' | 'success' | 'error'>('select');
  const [isProcessing, setIsProcessing] = useState(false);
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    if (isOpen) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
      return () => {
        document.body.removeChild(script);
      };
    }
  }, [isOpen]);

  const handleManualPayment = async () => {
    if (!upiId) {
      alert("Please enter your UPI ID for verification.");
      return;
    }
    setIsProcessing(true);
    setStatus('waiting');

    try {
      const requestId = await saveboxService.createPaymentRequest(phoneNumber, userName, amount, upiId);

      const unsubscribe = saveboxService.subscribeToRequest(requestId, (req) => {
        if (req.status === 'approved') {
          setStatus('success');
          unsubscribe();
          setTimeout(() => {
            onSuccess();
            onClose();
            setStatus('select');
            setIsProcessing(false);
          }, 3000);
        } else if (req.status === 'rejected') {
          setStatus('error');
          unsubscribe();
          setIsProcessing(false);
        }
      });
    } catch (err) {
      console.error(err);
      setStatus('error');
      setIsProcessing(false);
    }
  };

  const handleRazorpay = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount), receipt: `receipt_${Date.now()}` })
      });
      const data = await response.json();

      const options = {
        key: 'rzp_test_YOUR_KEY_HERE',
        amount: data.order.amount,
        currency: 'INR',
        name: 'SaveBox',
        description: 'Feeding the Piggy Bank',
        order_id: data.order.id,
        handler: function (response: any) {
          saveboxService.addTransaction(phoneNumber, {
            id: response.razorpay_payment_id,
            title: 'Razorpay Deposit',
            date: new Date().toISOString(),
            amount: Number(amount),
            type: 'credit',
            category: 'deposit'
          });
          setStatus('success');
          setTimeout(() => {
            onSuccess();
            onClose();
            setStatus('select');
            setIsProcessing(false);
          }, 2000);
        },
        prefill: { name: userName, contact: phoneNumber },
        theme: { color: '#10b981' }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl p-6 shadow-2xl transform transition-all animate-in slide-in-from-bottom-4 duration-300">

        {status === 'select' && (
          <>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Add Money</h3>
                <p className="text-gray-500 text-sm">₹{amount} to reach your goal</p>
              </div>
              <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="flex bg-gray-100 p-1 rounded-2xl mb-6">
              <button
                onClick={() => setMethod('qr')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${method === 'qr' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}
              >
                Manual QR
              </button>
              <button
                onClick={() => setMethod('razorpay')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${method === 'razorpay' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}
              >
                Instant Pay
              </button>
            </div>

            {method === 'qr' ? (
              <div className="space-y-6">
                <div className="bg-emerald-50 border border-emerald-100 rounded-[2rem] p-6 flex flex-col items-center">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">Scan & Pay via any UPI App</p>
                  <div className="w-44 h-44 bg-white p-2 rounded-2xl shadow-inner border border-emerald-100">
                    <img src="/qr-payment.png" alt="QR Code" className="w-full h-full object-contain" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-800 mt-4 px-3 py-1 bg-white rounded-lg shadow-sm border border-emerald-50">harikrishnanm02642@okhdfcbank</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Your UPI ID (For Verification)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. user@okaxis"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-start space-x-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-amber-800">After payment, click the button below. An admin will verify and add the money to your bank.</p>
                </div>

                <button
                  onClick={handleManualPayment}
                  disabled={isProcessing}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>I've Transferred ₹{amount}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-slate-50 rounded-2xl p-6 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                    <LockIcon className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h4 className="font-bold text-slate-800">Secure Instant Payment</h4>
                  <p className="text-xs text-slate-500 mt-1">Direct deposit via Razorpay gateway.</p>
                </div>

                <button
                  onClick={handleRazorpay}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 active:scale-95 transition-all text-lg"
                >
                  Pay ₹{amount} Now
                </button>
              </div>
            )}
          </>
        )}

        {status === 'waiting' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-full border-4 border-emerald-100"></div>
              <div className="absolute top-0 left-0 w-20 h-20 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Clock className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Awaiting Verification</h3>
            <p className="text-gray-500 max-w-xs font-medium">Your request for ₹{amount} has been sent to the Admin. Please stay on this screen.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center justify-center py-12 animate-in zoom-in duration-300 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-600">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Success!</h3>
            <p className="text-gray-500 font-medium">Admin has verified your payment.<br />₹{amount} added to your bank.</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mb-6 text-rose-600">
              <X className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Request Rejected</h3>
            <p className="text-gray-500 font-medium">The payment verification failed.<br />Please contact support.</p>
            <button
              onClick={() => setStatus('select')}
              className="mt-6 px-8 py-3 bg-slate-900 text-white font-bold rounded-xl active:scale-95 transition-all"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// WITHDRAW MODAL COMPONENT
// ==========================================
interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (amount: number) => void;
  currentBalance: number;
  userName: string;
  phoneNumber: string;
}

const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose, onSuccess, currentBalance, userName, phoneNumber }) => {
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [status, setStatus] = useState<'input' | 'waiting' | 'success' | 'error'>('input');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleWithdraw = async () => {
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (numAmount > currentBalance) {
      setError('Insufficient balance');
      return;
    }
    if (!upiId) {
      setError('Please enter your UPI ID');
      return;
    }

    setLoading(true);
    setStatus('waiting');

    try {
      const requestId = await saveboxService.createWithdrawRequest(phoneNumber, userName, numAmount, upiId);

      const unsubscribe = saveboxService.subscribeToRequest(requestId, (req) => {
        if (req.status === 'approved') {
          setStatus('success');
          unsubscribe();
          setTimeout(() => {
            onSuccess(numAmount);
            onClose();
            setStatus('input');
            setLoading(false);
            setAmount('');
            setUpiId('');
          }, 3000);
        } else if (req.status === 'rejected') {
          setStatus('error');
          unsubscribe();
          setLoading(false);
        }
      });
    } catch (err) {
      console.error(err);
      setStatus('error');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl p-6 shadow-2xl transform transition-all animate-in slide-in-from-bottom-full duration-300">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Withdraw Money</h3>
            <p className="text-gray-500 text-sm">Transfer to your bank account</p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {status === 'input' && (
          <>
            <div className="mb-6 text-center bg-gray-50 py-4 rounded-2xl border border-gray-100">
              <span className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-0.5">Available Balance</span>
              <span className="text-xl font-bold text-gray-700">₹{currentBalance.toLocaleString()}</span>
            </div>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Amount to Withdraw</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</div>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setError('');
                    }}
                    className={`w-full pl-8 pr-4 py-4 rounded-2xl border ${error && !upiId ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} text-gray-900 font-bold text-2xl focus:ring-2 focus:ring-emerald-200 outline-none transition-all`}
                    placeholder="0"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Your UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => {
                    setUpiId(e.target.value);
                    setError('');
                  }}
                  className={`w-full px-4 py-4 rounded-2xl border ${error && !upiId ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} text-gray-900 font-bold focus:ring-2 focus:ring-emerald-200 outline-none transition-all`}
                  placeholder="user@upi"
                  disabled={loading}
                />
              </div>
              {error && <p className="text-red-500 text-xs mt-2 font-medium px-1">{error}</p>}
            </div>

            <button
              onClick={handleWithdraw}
              disabled={loading || !amount || !upiId}
              className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center text-lg disabled:opacity-50"
            >
              Request Withdrawal
            </button>

            <p className="text-center text-[10px] text-gray-400 mt-4 leading-relaxed">
              Withdrawals are reviewed by admins. <br /> Approved requests are credited within 24 hours.
            </p>
          </>
        )}

        {status === 'waiting' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-full border-4 border-slate-100"></div>
              <div className="absolute top-0 left-0 w-20 h-20 rounded-full border-4 border-slate-900 border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Clock className="w-6 h-6 text-slate-900" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Awaiting Approval</h3>
            <p className="text-gray-500 max-w-xs font-medium">Your request for ₹{amount} is being reviewed. Please wait...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center justify-center py-12 text-center animate-in zoom-in">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-600">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Withdrawal Approved!</h3>
            <p className="text-gray-500 font-medium">₹{amount} has been Deducted from your Bank.<br />Transferring to UPI: {upiId}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mb-6 text-rose-600">
              <X className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Request Rejected</h3>
            <p className="text-gray-500 font-medium">Your withdrawal request was not approved.<br />Please check your details or contact support.</p>
            <button
              onClick={() => setStatus('input')}
              className="mt-6 px-8 py-3 bg-slate-900 text-white font-bold rounded-xl active:scale-95 transition-all"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


const LockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

// ==========================================
// DYNAMIC SVG PIGGY COMPONENT
// ==========================================
const PiggySvg: React.FC<{ scale: number, isAnimating: boolean }> = ({ scale, isAnimating }) => {
  return (
    <div
      className={`relative transition-all duration-700 ease-spring ${isAnimating ? 'animate-happy' : ''}`}
      style={{ transform: `scale(${scale})` }}
    >
      <svg width="300" height="240" viewBox="0 0 300 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-2xl">
        {/* Shadow */}
        <ellipse cx="150" cy="220" rx="100" ry="15" fill="black" fillOpacity="0.1" />

        {/* Legs */}
        <rect x="80" y="180" width="30" height="40" rx="15" fill="#FF8BA7" />
        <rect x="190" y="180" width="30" height="40" rx="15" fill="#FF8BA7" />
        <rect x="100" y="190" width="30" height="40" rx="15" fill="#FF6B8B" />
        <rect x="170" y="190" width="30" height="40" rx="15" fill="#FF6B8B" />

        {/* Tail */}
        <path d="M250 120 C 280 100, 280 150, 260 140" stroke="#FF8BA7" strokeWidth="8" strokeLinecap="round" fill="none" />

        {/* Body */}
        <rect x="40" y="40" width="220" height="160" rx="80" fill="url(#piggyGradient)" />

        {/* Ears */}
        <path d="M70 50 L 50 10 L 100 35 Z" fill="#FF8BA7" stroke="#FF6B8B" strokeWidth="4" strokeLinejoin="round" />
        <path d="M230 50 L 250 10 L 200 35 Z" fill="#FF8BA7" stroke="#FF6B8B" strokeWidth="4" strokeLinejoin="round" />

        {/* Eyes */}
        <circle cx="90" cy="100" r="8" fill="#1A1A1A" />
        <circle cx="170" cy="100" r="8" fill="#1A1A1A" />
        <circle cx="93" cy="97" r="3" fill="white" />
        <circle cx="173" cy="97" r="3" fill="white" />

        {/* Snout */}
        <rect x="105" y="115" width="50" height="35" rx="17.5" fill="#FF8BA7" stroke="#FF6B8B" strokeWidth="3" />
        <circle cx="120" cy="132" r="5" fill="#FF6B8B" />
        <circle cx="140" cy="132" r="5" fill="#FF6B8B" />

        {/* Coin Slot */}
        <rect x="125" y="40" width="50" height="8" rx="4" fill="#662D3D" fillOpacity="0.3" />

        {/* Shine/Highlight */}
        <path d="M80 60 C 100 50, 150 50, 180 60" stroke="white" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.3" />

        <defs>
          <linearGradient id="piggyGradient" x1="40" y1="40" x2="260" y2="200" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFC2D1" />
            <stop offset="1" stopColor="#FF8BA7" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating Coin Animation during feeding */}
      {isAnimating && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-20 animate-float-up">
          <div className="w-10 h-10 bg-yellow-400 rounded-full border-4 border-yellow-500 flex items-center justify-center shadow-lg">
            <span className="text-yellow-700 font-black text-xl">₹</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// SHARED PIGGY BANK COMPONENT
// ==========================================
const PiggyBankInteract: React.FC<{
  initialBalance: number,
  fullScreen?: boolean,
  customImage?: string | null,
  currentUser: string,
  userName: string
}> = ({ initialBalance, fullScreen = false, customImage, currentUser, userName }) => {
  const [balance, setBalance] = useState(initialBalance);
  const [isAnimating, setIsAnimating] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(0);

  useEffect(() => {
    setBalance(initialBalance);
  }, [initialBalance]);

  const initiatePayment = (amount: number) => {
    setPendingAmount(amount);
    setShowPayment(true);
  };

  const handlePaymentSuccess = async () => {
    await saveboxService.addTransaction(currentUser, {
      id: Date.now().toString(),
      title: "Piggy Bank Feed",
      date: new Date().toISOString(),
      amount: pendingAmount,
      type: 'credit',
      category: 'Savings'
    });
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 800);
  };

  const handleMainButtonFeed = () => {
    const custom = parseInt(customAmount);
    if (!isNaN(custom) && custom > 0) {
      initiatePayment(custom);
      setCustomAmount('');
    } else {
      initiatePayment(500);
    }
  };

  const maxGrowthBalance = 100000;
  const growthRatio = Math.min(Math.max(0, balance) / maxGrowthBalance, 1);
  const baseScale = 1 + (growthRatio * 0.2);

  return (
    <>
      <PaymentModal
        isOpen={showPayment}
        amount={pendingAmount}
        onClose={() => setShowPayment(false)}
        onSuccess={handlePaymentSuccess}
        userName={userName}
        phoneNumber={currentUser}
      />

      <div className={`relative flex flex-col items-center justify-center w-full h-full overflow-hidden p-12 transition-all duration-700 ${isAnimating ? 'bg-emerald-500/5' : ''}`}>

        {/* Immersive Atmosphere */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-400/10 rounded-full blur-[120px] animate-pulse-slow"></div>
          <div className={`absolute inset-0 transition-opacity duration-700 ${isAnimating ? 'opacity-100' : 'opacity-0'}`}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/20 rounded-full blur-[160px]"></div>
          </div>
        </div>

        {/* Main Stage */}
        <div className="relative z-10 w-full max-w-[400px] aspect-square flex flex-col items-center justify-center group">

          <PiggySvg scale={baseScale} isAnimating={isAnimating} />

          <div className="text-center mt-12 mb-10 w-full animate-fade-in">
            <h2 className="text-6xl font-black text-slate-950 tracking-tighter mb-2 italic">₹{balance.toLocaleString()}</h2>
            <div className="flex items-center justify-center space-x-3">
              <div className="px-3 py-1 bg-emerald-100 text-[10px] font-black uppercase tracking-widest text-emerald-600 rounded-full">Active Wallet</div>
              <div className="flex items-center text-[10px] font-black text-slate-400 space-x-1">
                <Flame className="w-3 h-3 text-orange-500" />
                <span>12 DAY STREAK</span>
              </div>
            </div>
          </div>

          {/* Quick Action Dock */}
          <div className="w-full max-w-sm flex flex-col gap-4 animate-slide-up">
            <div className="relative group">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleMainButtonFeed()}
                placeholder="Enter amount to feed..."
                className="w-full px-8 py-5 bg-white border border-slate-100 rounded-[2rem] text-xl font-black text-slate-950 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 placeholder:text-slate-200 text-center shadow-xl shadow-slate-200/50 transition-all font-display"
              />
              <button
                onClick={handleMainButtonFeed}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-emerald-500 text-white rounded-2xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30 active:scale-90"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>

            <div className="flex justify-between gap-3 px-2">
              {[10, 50, 100, 500].map(amt => (
                <button
                  key={amt}
                  onClick={() => initiatePayment(amt)}
                  className="flex-1 py-4 glass text-xs font-black text-slate-400 uppercase tracking-widest rounded-2xl border border-white hover:bg-emerald-500 hover:text-white hover:border-emerald-400 transition-all active:scale-95"
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ==========================================
// COMPONENT HELPERS
// ==========================================

// ==========================================
// DESKTOP DASHBOARD IMPLEMENTATION
// ==========================================
interface InsightData {
  insight: string;
  suggestion: string;
  actionLabel: string;
}

interface DashboardProps {
  goals: Goal[];
  transactions: Transaction[];
  piggyImage?: string | null;
  balance: number;
  userName: string;
  currentUser: string;
  profile: UserProfile | null;
  insightData: InsightData;
  loadingInsight: boolean;
  onLogout?: () => void;
}

const DesktopDashboard: React.FC<DashboardProps> = ({ goals, transactions, piggyImage, balance, userName, currentUser, profile, onLogout, insightData, loadingInsight }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const navigate = useNavigate();

  const handleWithdrawSuccess = async (amount: number) => {
    await saveboxService.addTransaction(currentUser, {
      id: Date.now().toString(),
      title: "Self Withdrawal",
      date: new Date().toISOString(),
      amount: amount,
      type: 'debit',
      category: 'Withdrawal'
    });
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'goals', label: 'My Goals', icon: <Target className="w-5 h-5" /> },
    { id: 'history', label: 'History', icon: <History className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-5 h-5" /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'goals': return <GoalsTab goals={goals} currentUser={currentUser} profile={profile} />;
      case 'history': return <TransactionsTab transactions={transactions} />;
      case 'analytics': return <AnalyticsTab />;
      case 'profile': return <ProfileTab setCustomPiggy={() => { }} />;
      case 'overview':
      default:
        return (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Top Stat Row: Now Spanning Full Width */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-emerald-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-emerald-500/20 group hover:-translate-y-1 transition-all">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Total Savings</p>
                <h3 className="text-4xl font-black italic tracking-tighter mb-4">₹{balance.toLocaleString()}</h3>
                <div className="flex items-center text-[10px] font-bold bg-white/10 w-fit px-3 py-1 rounded-full">
                  <ArrowUpRight className="w-3 h-3 mr-1" /> ACTIVE GROWTH
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-xl group hover:-translate-y-1 transition-all">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Total Goals</p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4">₹{(goals.reduce((a, b) => a + b.targetAmount, 0)).toLocaleString()}</h3>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full w-2/3"></div>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl group hover:-translate-y-1 transition-all">
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">Active Streak</p>
                <h3 className="text-4xl font-black italic tracking-tighter mb-4">12 DAYS</h3>
                <div className="flex items-center text-[10px] font-bold text-emerald-400">
                  <Flame className="w-3 h-3 mr-1" /> SAVING HOT
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-xl group hover:-translate-y-1 transition-all">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Monthly Saved</p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4">₹{(transactions.filter(t => t.type === 'credit').reduce((a, b) => a + b.amount, 0)).toLocaleString()}</h3>
                <div className="flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 w-fit px-3 py-1 rounded-full">
                  <TrendingUp className="w-3 h-3 mr-1" /> +15% vs Last Mo
                </div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              {/* Left Column: The Main Stage */}
              <div className="md:col-span-8">
                <div className="relative min-h-[650px] h-full flex flex-col rounded-[3.5rem] bg-white border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden">
                  <div className="absolute top-8 left-10 z-10 flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Live Vault Stage</h2>
                  </div>
                  <PiggyBankInteract initialBalance={balance} customImage={piggyImage} currentUser={currentUser} userName={userName} />
                </div>
              </div>

              {/* Right Column: AI & Goals Intelligence */}
              <div className="md:col-span-4 flex flex-col gap-10">
                {/* AI Card */}
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-teal-600 rounded-[3rem] opacity-25 group-hover:opacity-100 transition duration-1000 blur-2xl"></div>
                  <div className="relative bg-slate-950 rounded-[3rem] p-8 text-white overflow-hidden shadow-2xl">
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="p-3 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">AI Intelligence</h3>
                    </div>
                    <p className="text-2xl font-black leading-tight mb-10 min-h-[5rem] italic tracking-tight">
                      {loadingInsight ? (
                        <span className="animate-pulse opacity-50">Synthesizing data...</span>
                      ) : insightData.insight}
                    </p>
                    {!loadingInsight && (
                      <div className="space-y-6">
                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-xl">
                          <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mb-3">Next Step</p>
                          <p className="text-md text-slate-300 font-medium leading-relaxed">{insightData.suggestion}</p>
                        </div>
                        <button className="w-full bg-emerald-500 hover:bg-emerald-600 py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center group shadow-xl shadow-emerald-500/20">
                          Take Action
                          <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Compact Goals Card */}
                <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-100 dark:border-slate-800 shadow-xl flex-1 flex flex-col">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-black italic tracking-tighter text-slate-950 dark:text-white">Milestones</h3>
                    <button onClick={() => setActiveTab('goals')} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-emerald-50 transition-all text-emerald-600">
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="space-y-8 flex-1">
                    {goals.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center opacity-30">
                        <Target className="w-12 h-12 mb-4" />
                        <p className="text-[10px] font-black uppercase tracking-widest">No goals set</p>
                      </div>
                    ) : (
                      goals.slice(0, 3).map((g) => (
                        <div key={g.id} className="group cursor-pointer">
                          <div className="flex justify-between items-end mb-3">
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{g.category}</p>
                              <h4 className="text-lg font-black text-slate-900 dark:text-white">{g.title}</h4>
                            </div>
                            <span className="text-sm font-black text-emerald-600 tracking-tighter italic">72%</span>
                          </div>
                          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full ${g.color || 'bg-emerald-500'} rounded-full transition-all duration-1000`} style={{ width: '72%' }}></div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <button onClick={() => setActiveTab('goals')} className="w-full mt-10 py-5 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 hover:border-emerald-500 hover:text-emerald-500 transition-all">
                    Show Roadmap
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col selection:bg-emerald-500 selection:text-white">
      <WithdrawModal
        isOpen={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        onSuccess={handleWithdrawSuccess}
        currentBalance={balance}
        userName={userName}
        phoneNumber={currentUser}
      />

      {/* Unified Dashboard Header */}
      <header className="sticky top-0 z-50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-2xl border-b border-slate-100 dark:border-slate-800/50">
        <div className="w-full px-10 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-12">
            <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => setActiveTab('overview')}>
              <div className="p-2 bg-emerald-500 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:rotate-12 transition-all">
                <PiggyBank className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tighter text-slate-950 dark:text-white">SaveBox</span>
            </div>

            {/* In-Header Navigation */}
            <nav className="hidden md:flex items-center space-x-2">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === item.id
                    ? 'bg-slate-950 text-white shadow-xl dark:bg-white dark:text-slate-950'
                    : 'text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center space-x-6">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Verified Member</p>
              <p className="text-xs font-black text-slate-900 dark:text-white">{userName}</p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center group cursor-pointer hover:bg-emerald-500 transition-all overflow-hidden border border-slate-200 dark:border-slate-700">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`} alt="Profile" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
            </div>

            <div className="h-8 w-px bg-slate-100 dark:bg-slate-800 mx-2"></div>

            <button
              onClick={onLogout}
              className="p-3 bg-rose-50 dark:bg-rose-900/10 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all group shadow-sm shadow-rose-200/50"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-10 py-10">
        {renderContent()}
      </main>
    </div>
  );
};

// ==========================================
// MOBILE DASHBOARD IMPLEMENTATION
// ==========================================
const NavItem: React.FC<{ icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center space-y-1 transition-colors group p-2 rounded-xl ${active ? 'text-emerald-600' : 'text-gray-400 hover:bg-gray-50'}`}
  >
    {React.cloneElement(icon as React.ReactElement<any>, {
      className: `w-6 h-6 transition-colors duration-300 ${active ? 'text-emerald-600 fill-emerald-600/10' : 'text-gray-400 group-hover:text-gray-600'}`
    })}
    <span className={`text-[10px] font-bold transition-colors duration-300 ${active ? 'text-emerald-700' : 'text-gray-400 group-hover:text-gray-600'}`}>{label}</span>
  </button>
);

const MobileDashboard: React.FC<DashboardProps> = ({ goals, transactions, piggyImage, balance, userName, currentUser, profile, insightData, loadingInsight }) => {
  const [activeTab, setActiveTab] = useState('home');
  const [showWithdraw, setShowWithdraw] = useState(false);

  const handleWithdrawSuccess = async (amount: number) => {
    await saveboxService.addTransaction(currentUser, {
      id: Date.now().toString(),
      title: "Self Withdrawal",
      date: new Date().toISOString(),
      amount: amount,
      type: 'debit',
      category: 'Withdrawal'
    });
  };

  return (
    <div className="relative h-full bg-slate-50 dark:bg-slate-950 flex flex-col font-sans text-slate-900 transition-colors duration-500">
      <WithdrawModal
        isOpen={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        onSuccess={handleWithdrawSuccess}
        currentBalance={balance}
        userName={userName}
        phoneNumber={currentUser}
      />

      {/* Header */}
      <header className="px-6 pt-8 pb-4 flex justify-between items-center bg-transparent sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight dark:text-white">Hey, {userName.split(' ')[0]}!</h1>
            <div className="flex items-center text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mt-0.5">
              <Sparkles className="w-3 h-3 mr-1" /> Premium Saver
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowWithdraw(true)}
            className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-slate-900 dark:text-white active:scale-90 transition-all"
          >
            <ArrowDownLeft className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-32">
        {activeTab === 'home' && (
          <div className="flex flex-col h-full animate-in fade-in duration-500">
            <div className="px-6 mb-8">
              {/* AI Insight Card for Mobile */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-[2rem] opacity-30 shadow-xl"></div>
                <div className="relative bg-slate-900 rounded-[2rem] p-6 text-white overflow-hidden shadow-2xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-400">AI Advice</h3>
                  </div>
                  <p className="text-md font-bold leading-snug mb-4 text-white/95">
                    {loadingInsight ? "Analyzing..." : insightData.insight}
                  </p>
                  {!loadingInsight && (
                    <div className="bg-white/5 rounded-2xl p-4 border border-white/10 backdrop-blur-sm">
                      <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest mb-1">Safe Tip</p>
                      <p className="text-xs text-slate-300 font-medium line-clamp-2">{insightData.suggestion}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-[400px]">
              <PiggyBankInteract initialBalance={balance} fullScreen={true} customImage={piggyImage} currentUser={currentUser} userName={userName} />
            </div>
          </div>
        )}

        {activeTab === 'goals' && (
          <div className="p-6 animate-in slide-in-from-right-4 duration-500">
            <GoalsTab goals={goals} currentUser={currentUser} profile={profile} />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="p-6 animate-in slide-in-from-right-4 duration-500">
            <TransactionsTab transactions={transactions} />
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <div className="fixed bottom-6 left-6 right-6 z-50">
        <div className="glass shadow-2xl shadow-emerald-500/10 rounded-[2.5rem] px-8 py-4 flex justify-between items-center max-w-sm mx-auto border border-emerald-500/10">
          <NavItem icon={<Home />} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <NavItem icon={<Target />} label="Goals" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />
          <NavItem icon={<History />} label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          <button
            onClick={() => setActiveTab('goals')}
            className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/40 active:scale-90 transition-all"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};