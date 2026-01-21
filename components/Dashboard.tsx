import React, { useState, useEffect } from 'react';
import {
  Home, Target, History, User, Bell,
  Crown, Smartphone, Flame, LayoutDashboard,
  LogOut, TrendingUp, ArrowUpRight,
  ArrowDownLeft, Plus, Wallet, PieChart, Sparkles, ChevronRight,
  QrCode, CreditCard, CheckCircle, X, ShieldCheck, Clock, Loader2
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
      <div className="block lg:hidden h-[100dvh] w-full overflow-hidden">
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
      <div className="hidden lg:flex h-screen bg-gray-50 w-full font-sans text-gray-900">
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
  const [coins, setCoins] = useState<{ id: number, x: number, y: number, delay: number }[]>([]);
  const [clickCoins, setClickCoins] = useState<{ id: number, left: number }[]>([]);
  const [customAmount, setCustomAmount] = useState('');

  // Payment Modal State
  const [showPayment, setShowPayment] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(0);

  // Sync internal balance with prop
  useEffect(() => {
    setBalance(initialBalance);
  }, [initialBalance]);

  // Initialize background floating coins
  useEffect(() => {
    const initialCoins = Array.from({ length: 8 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5
    }));
    setCoins(initialCoins);
  }, []);

  const initiatePayment = (amount: number) => {
    setPendingAmount(amount);
    setShowPayment(true);
  };

  const handlePaymentSuccess = async () => {
    // Add funds via service
    await saveboxService.addTransaction(currentUser, {
      id: Date.now().toString(),
      title: "Piggy Bank Feed",
      date: new Date().toISOString(),
      amount: pendingAmount,
      type: 'credit',
      category: 'Savings'
    });

    setIsAnimating(true);

    // Trigger click coin animation
    const newId = Date.now();
    setClickCoins(prev => [...prev, { id: newId, left: Math.random() * 60 + 20 }]);

    // Reset animations
    setTimeout(() => setIsAnimating(false), 600);
    setTimeout(() => {
      setClickCoins(prev => prev.filter(c => c.id !== newId));
    }, 1000);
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

  // Dynamic Base Scale Calculation
  const maxGrowthBalance = 100000;
  const growthRatio = Math.min(Math.max(0, balance) / maxGrowthBalance, 1);
  const baseScale = 1 + (growthRatio * 0.35);

  const displayCustomAmount = !isNaN(parseInt(customAmount)) && parseInt(customAmount) > 0 ? customAmount : "500";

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

      <div className={`relative flex flex-col items-center w-full ${fullScreen ? 'min-h-full pt-2 sm:pt-6 pb-28 justify-start' : 'h-full justify-center overflow-hidden rounded-3xl bg-white border border-gray-100 shadow-sm p-8'}`}>

        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -right-[20%] w-[80%] h-[50%] bg-emerald-100/40 rounded-full blur-3xl"></div>
          <div className="absolute top-[40%] -left-[20%] w-[60%] h-[40%] bg-teal-100/40 rounded-full blur-3xl"></div>

          {coins.map((coin) => (
            <div
              key={coin.id}
              className="absolute text-xl animate-float-slow opacity-60 text-yellow-400 drop-shadow-sm"
              style={{
                left: `${coin.x}%`,
                top: `${coin.y}%`,
                animationDelay: `${coin.delay}s`
              }}
            >
              🪙
            </div>
          ))}
        </div>

        {clickCoins.map(coin => (
          <div
            key={coin.id}
            className="absolute top-1/2 text-4xl animate-float-up pointer-events-none z-30 filter drop-shadow-lg"
            style={{ left: `${coin.left}%` }}
          >
            💰
          </div>
        ))}

        <div className="relative w-full max-w-[200px] sm:max-w-[280px] aspect-square mb-2 sm:mb-6 flex items-center justify-center z-10 shrink-0">

          {isAnimating && (
            <div className="absolute inset-0 m-auto w-full h-full rounded-full border-emerald-400 animate-burst pointer-events-none z-0"></div>
          )}

          <div
            className={`absolute top-0 z-20 transition-all duration-500 ease-spring origin-bottom`}
            style={{
              transform: `translateY(${isAnimating ? '-40px' : '-55px'}) scale(${baseScale}) rotate(${isAnimating ? '15deg' : '0deg'})`
            }}
          >
            <Crown className="w-14 h-14 text-yellow-400 fill-yellow-400 drop-shadow-lg" />
          </div>

          <div
            className={`absolute inset-8 bg-emerald-400/20 rounded-full blur-3xl transition-all duration-500 ${isAnimating ? 'bg-emerald-400/50 scale-125' : 'animate-pulse-slow'}`}
          ></div>

          <div
            className="relative z-10 w-full h-full flex items-center justify-center transition-transform duration-700 ease-spring"
            style={{ transform: `scale(${baseScale})` }}
          >
            <div className={`w-full h-full flex items-center justify-center ${isAnimating ? 'animate-happy' : ''}`}>
              <img
                src={customImage || "https://cdn3d.iconscout.com/3d/premium/thumb/piggy-bank-5665809-4721798.png"}
                alt="Piggy Bank"
                className="w-[90%] h-[90%] object-contain drop-shadow-2xl"
              />
            </div>
          </div>

          <div className="absolute top-[10%] right-[0%] w-12 h-12 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full shadow-lg border-2 border-white flex items-center justify-center animate-bounce-slow z-20">
            <span className="text-yellow-900 font-bold text-lg">₹</span>
          </div>
          <div className="absolute bottom-[10%] left-[0%] w-8 h-8 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full shadow-lg border-2 border-white flex items-center justify-center animate-bounce-slower z-20">
            <span className="text-yellow-900 font-bold text-xs">₹</span>
          </div>
        </div>

        <div className="text-center mb-4 sm:mb-6 relative w-full z-10 shrink-0">
          <h1 className="text-5xl font-extrabold text-emerald-950 tracking-tight mb-2 sm:mb-3 transition-all font-display">
            ₹{balance.toLocaleString()}
          </h1>

          <div className="flex items-center justify-center space-x-2 text-gray-600 mb-2 sm:mb-3">
            <span className="text-base font-medium">Saved so far</span>
            <Smartphone className="w-4 h-4 text-gray-800" />
          </div>

          <div className="inline-flex items-center space-x-2">
            <span className="text-sm font-semibold text-gray-500">7-day saving streak</span>
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
          </div>
        </div>

        <div className="w-full max-w-sm px-4 sm:px-0 z-20 flex flex-col gap-3 mt-2 sm:mt-4 shrink-0">

          <div className="relative group w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-emerald-600 font-bold">₹</span>
            </div>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleMainButtonFeed()}
              placeholder="Enter custom amount..."
              className="block w-full pl-8 pr-10 py-3 bg-white/60 backdrop-blur-md border border-gray-200 rounded-xl leading-5 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all shadow-sm text-center font-bold text-lg appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <Plus className="w-5 h-5 text-emerald-500 opacity-50" />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 w-full">
            {[10, 20, 50, 100].map((amt) => (
              <button
                key={amt}
                onClick={() => initiatePayment(amt)}
                className="bg-white/80 hover:bg-white text-emerald-900 font-bold py-3 rounded-xl border border-yellow-100 active:scale-95 transition-all shadow-sm text-base sm:text-lg relative overflow-hidden group backdrop-blur-sm pointer-events-auto"
              >
                <span className="relative z-10">₹{amt}</span>
              </button>
            ))}
          </div>

          <button
            onClick={handleMainButtonFeed}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl shadow-lg shadow-emerald-200 active:scale-95 transition-all flex flex-col items-center justify-center group relative overflow-hidden pointer-events-auto"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            <span className="text-xl font-bold relative z-10">Feed the Pig (₹{displayCustomAmount})</span>
          </button>
        </div>

      </div>
    </>
  );
};

// ==========================================
// COMPONENT HELPERS
// ==========================================

const StatCard: React.FC<{
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  subtext?: string;
  icon: React.ReactNode;
  color: string;
}> = ({ label, value, trend, trendUp, subtext, icon, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center shadow-md`}>
        {icon}
      </div>
      {trend && (
        <span className={`flex items-center text-xs font-bold px-2 py-1 rounded-lg ${trendUp ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
          {trendUp ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownLeft className="w-3 h-3 mr-1" />}
          {trend}
        </span>
      )}
    </div>
    <p className="text-gray-500 text-sm font-medium mb-1">{label}</p>
    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    {subtext && <p className="text-xs text-gray-400 mt-2 font-medium">{subtext}</p>}
  </div>
);

const GoalCard: React.FC<{
  title: string;
  target: number;
  current: number;
  icon: React.ReactNode;
  bg: string;
  bar: string;
}> = ({ title, target, current, icon, bg, bar }) => {
  const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  return (
    <div className="flex items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
      <div className={`w-12 h-12 rounded-xl ${bar} flex items-center justify-center shadow-sm mr-4`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex justify-between mb-1">
          <span className="font-bold text-gray-900 text-sm">{title}</span>
          <span className="text-xs font-bold text-gray-500">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className={`h-2 rounded-full ${bar}`} style={{ width: `${progress}%` }}></div>
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-gray-400">₹{current.toLocaleString()}</span>
          <span className="text-[10px] text-gray-400">₹{target.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

const SidebarItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-emerald-50 text-emerald-600 font-bold shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 font-medium'
      }`}
  >
    {React.cloneElement(icon as React.ReactElement, {
      className: `w-5 h-5 ${active ? 'text-emerald-600' : 'text-gray-400'}`,
    })}
    <span>{label}</span>
  </button>
);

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

  const renderContent = () => {
    switch (activeTab) {
      case 'goals':
        return <GoalsTab goals={goals} currentUser={currentUser} profile={profile} />;
      case 'history':
        return <TransactionsTab transactions={transactions} />;
      case 'analytics':
        return <AnalyticsTab />;
      case 'profile':
        return <ProfileTab setCustomPiggy={() => { }} />; // Read-only for now
      case 'overview':
      default:
        return (
          <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                label="Total Balance"
                value={`₹${balance.toLocaleString()}`}
                trend="+12%"
                trendUp={true}
                icon={<Wallet className="w-6 h-6 text-white" />}
                color="bg-emerald-500"
              />
              <StatCard
                label="Monthly Savings"
                value={`₹${transactions.filter(t => t.type === 'credit').reduce((a, b) => a + b.amount, 0).toLocaleString()}`}
                trend="+5%"
                trendUp={true}
                icon={<TrendingUp className="w-6 h-6 text-white" />}
                color="bg-blue-500"
              />
              <StatCard
                label="Active Goals"
                value={goals.length.toString()}
                subtext={`${goals.filter(g => g.currentAmount >= g.targetAmount).length} completed`}
                icon={<Target className="w-6 h-6 text-white" />}
                color="bg-rose-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              <div className="lg:col-span-2 min-h-[500px]">
                <PiggyBankInteract initialBalance={balance} customImage={piggyImage} currentUser={currentUser} userName={userName} />
              </div>

              <div className="space-y-6">

                {/* AI Insight Card */}
                <div className="relative group">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-[2rem] opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                  <div className="relative bg-gray-900 rounded-[1.7rem] p-6 text-white overflow-hidden">

                    <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-purple-500/30 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-pink-500/30 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                      <div className="flex items-center space-x-2 mb-4">
                        <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-purple-200">AI Financial Insight</h3>
                      </div>

                      <p className="text-lg font-medium leading-relaxed mb-4 text-white/95 min-h-[3.5rem]">
                        {loadingInsight ? "Analyzing..." : insightData.insight}
                      </p>

                      {!loadingInsight && (
                        <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                          <p className="text-xs text-gray-300 uppercase font-bold mb-1">Recommended Action</p>
                          <p className="text-sm text-purple-100 mb-3">{insightData.suggestion}</p>
                          <button className="w-full bg-white text-purple-900 font-bold py-2.5 rounded-lg text-sm hover:bg-purple-50 transition-colors flex items-center justify-center">
                            {insightData.actionLabel}
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Your Goals</h3>
                    <button
                      onClick={() => setActiveTab('goals')}
                      className="text-emerald-600 text-sm font-bold hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="space-y-6">
                    {goals.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center">No goals yet. Start saving!</p>
                    ) : (
                      goals.slice(0, 3).map((g, i) => (
                        <GoalCard
                          key={g.id}
                          title={g.title}
                          target={g.targetAmount}
                          current={balance} // Linking balance to goal progress
                          icon={g.icon === 'smartphone' ? <Smartphone className="w-5 h-5 text-white" /> : g.icon === 'flame' ? <Flame className="w-5 h-5 text-white" /> : <Crown className="w-5 h-5 text-white" />}
                          bg={g.color?.replace('500', '100') || 'bg-gray-100'}
                          bar={g.color || 'bg-gray-500'}
                        />
                      ))
                    )}
                  </div>
                </div>

              </div>

            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex w-full h-full">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 flex flex-col h-full">
        <div className="p-8 flex items-center space-x-3">
          <div className="bg-emerald-500 p-2 rounded-xl">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">SaveBox</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarItem icon={<Home />} label="Overview" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
          <SidebarItem icon={<Target />} label="My Goals" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />
          <SidebarItem icon={<History />} label="Transactions" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          <div className="pt-4 pb-2 px-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Actions</p>
          </div>
          <button
            onClick={() => setShowWithdraw(true)}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-gray-500 hover:bg-gray-50 hover:text-gray-900 font-medium"
          >
            <ArrowDownLeft className="w-5 h-5 text-gray-400" />
            <span>Withdraw Money</span>
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100 mb-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-700 font-bold shadow-sm">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{userName}</p>
                <p className="text-xs text-gray-500">Verified Member</p>
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center space-x-3 px-4 py-3 text-gray-500 hover:text-red-500 transition-colors w-full rounded-xl hover:bg-red-50"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gray-50/50">
        <header className="bg-white border-b border-gray-200 px-8 py-5 flex justify-between items-center sticky top-0 z-20">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 capitalize">{activeTab.replace('-', ' ')}</h1>
            <p className="text-sm text-gray-500">Welcome back, let's save some money today.</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowWithdraw(true)}
              className="px-5 py-2.5 rounded-xl font-medium border border-gray-200 hover:bg-gray-50 transition-all flex items-center text-gray-700"
            >
              <ArrowDownLeft className="w-4 h-4 mr-2" /> Withdraw
            </button>
            <button className="p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-600 relative transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-emerald-200 hover:bg-emerald-700 hover:shadow-xl transition-all flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" /> New Goal
            </button>
          </div>
        </header>

        <WithdrawModal
          isOpen={showWithdraw}
          onClose={() => setShowWithdraw(false)}
          onSuccess={handleWithdrawSuccess}
          currentBalance={balance}
          userName={userName}
          phoneNumber={currentUser}
        />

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
    <div className="relative h-full bg-white flex flex-col font-sans text-gray-900">
      <WithdrawModal
        isOpen={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        onSuccess={handleWithdrawSuccess}
        currentBalance={balance}
        userName={userName}
        phoneNumber={currentUser}
      />
      {/* Header */}
      <header className="px-6 pt-6 pb-2 flex justify-between items-center bg-white sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gray-900 flex items-center justify-center text-white shadow-lg">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Hey, {userName.split(' ')[0]}!👋</h1>
            <div className="flex items-center text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-yellow-500 mr-1" /> Premium Saver
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowWithdraw(true)}
            className="p-2.5 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all text-gray-900"
          >
            <ArrowDownLeft className="w-5 h-5" />
          </button>
          <button className="p-2.5 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all text-gray-900 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto pb-24">
        {activeTab === 'home' && (
          <div className="flex flex-col h-full">
            <div className="px-6 pb-6">
              {/* AI Insight Card for Mobile */}
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl opacity-75 animate-tilt"></div>
                <div className="relative bg-gray-900 rounded-[1.4rem] p-5 text-white overflow-hidden">
                  <div className="flex items-center space-x-2 mb-3">
                    <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-purple-200">AI Financial Insight</h3>
                  </div>
                  <p className="text-sm font-medium leading-relaxed mb-3 text-white/95">
                    {loadingInsight ? "Analyzing..." : insightData.insight}
                  </p>
                  {!loadingInsight && (
                    <div className="flex items-center justify-between gap-4 bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/10">
                      <div className="flex-1">
                        <p className="text-[10px] text-gray-300 uppercase font-bold mb-0.5">Advice</p>
                        <p className="text-xs text-purple-100 line-clamp-1">{insightData.suggestion}</p>
                      </div>
                      <button className="bg-white text-purple-900 font-bold px-3 py-1.5 rounded-lg text-[10px] hover:bg-purple-50 transition-colors shrink-0">
                        {insightData.actionLabel}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <PiggyBankInteract initialBalance={balance} fullScreen={true} customImage={piggyImage} currentUser={currentUser} userName={userName} />
          </div>
        )}
        {activeTab === 'goals' && <GoalsTab goals={goals} currentUser={currentUser} profile={profile} />}
        {activeTab === 'history' && <TransactionsTab transactions={transactions} />}
        {/* {activeTab === 'profile' && <ProfileTab setCustomPiggy={setPiggyImage} />} */}
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 pb-6 z-50 safe-area-bottom">
        <div className="flex justify-between items-center max-w-sm mx-auto">
          <NavItem icon={<Home />} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <NavItem icon={<Target />} label="Goals" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />
          <NavItem icon={<History />} label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          {/* <NavItem icon={<User />} label="Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} /> */}
        </div>
      </div>
    </div>
  );
};