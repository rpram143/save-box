import React, { useState, useEffect } from 'react';
import { X, Loader2, ArrowRight } from 'lucide-react';
import { saveboxService } from '../services/db';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (phoneNumber: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [step, setStep] = useState<'PHONE' | 'OTP' | 'NAME'>('PHONE');
  const [loading, setLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setStep('PHONE');
    setPhoneNumber('');
    setOtp('');
    setName('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || loading) return;
    setLoading(true);

    const cleanPhone = phoneNumber.replace(/\s+/g, '');
    const formattedPhoneNumber = `+91${cleanPhone}`;

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: formattedPhoneNumber }),
      });
      const data = await response.json();

      if (data.success) {
        setStep('OTP');
      } else {
        alert(`Failed to send OTP: ${data.message}`);
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      alert("Failed to connect to OTP server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || loading) return;
    setLoading(true);

    const cleanPhone = phoneNumber.replace(/\s+/g, '');
    const cleanOtp = otp.replace(/\s+/g, '');
    const formattedPhoneNumber = `+91${cleanPhone}`;

    try {
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: formattedPhoneNumber, code: cleanOtp }),
      });
      const data = await response.json();

      if (data.success) {
        // OTP Verified. Now Check DB
        const { isNew } = await saveboxService.syncUser(formattedPhoneNumber);
        if (isNew) {
          setStep('NAME');
        } else {
          onLoginSuccess(formattedPhoneNumber);
          onClose();
        }
      } else {
        alert(data.message || "Invalid OTP. Please try again.");
      }
    } catch (error: any) {
      console.error("Error verifying OTP", error);
      alert(`Verification failed: ${error.message || 'Unknown error'}. Check your browser console for details.`);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    const formattedPhoneNumber = `+91${phoneNumber}`;

    try {
      await saveboxService.createProfile(formattedPhoneNumber, name);
      onLoginSuccess(formattedPhoneNumber);
      onClose();
    } catch (e) {
      console.error("Error creating profile", e);
      alert("Could not create profile. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl transform transition-all scale-100 animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {step === 'PHONE' ? 'Welcome to SaveBox' : step === 'OTP' ? 'Verify Phone' : 'One Last Step'}
          </h2>
          <p className="text-gray-500 mt-2">
            {step === 'PHONE'
              ? 'Login or create an account to start saving.'
              : step === 'OTP'
                ? `Enter the code sent to +91 ${phoneNumber}`
                : 'What should we call you?'
            }
          </p>
        </div>

        {step === 'PHONE' && (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
              <div className="relative">
                <div className="absolute left-4 top-3.5 text-gray-400 font-medium border-r border-gray-200 pr-3 mr-3">
                  +91
                </div>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-20 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all font-medium text-gray-900 placeholder:text-gray-400"
                  placeholder="98765 43210"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || phoneNumber.length < 10}
              className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 active:scale-95 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Continue'}
            </button>
          </form>
        )}

        {step === 'OTP' && (
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">One-Time Password</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full text-center tracking-[1em] text-2xl font-bold py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-gray-900"
                placeholder="••••"
                maxLength={6}
                autoFocus
              />
              <div className="flex justify-between items-center mt-4 text-sm">
                <button type="button" onClick={() => setStep('PHONE')} className="text-gray-500 hover:text-gray-900 font-medium">
                  Change number
                </button>
                <button type="button" className="text-emerald-600 font-bold hover:text-emerald-700">
                  Resend OTP
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 active:scale-95 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>
                  Verify & Login <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {step === 'NAME' && (
          <form onSubmit={handleCompleteProfile} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-gray-900"
                placeholder="John Doe"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={loading || !name}
              className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 active:scale-95 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Get Started'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};