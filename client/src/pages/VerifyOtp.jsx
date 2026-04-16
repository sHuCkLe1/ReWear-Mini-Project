import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { logo } from '../images';

const OTP_TTL_SEC = 10 * 60;
const RESEND_COOLDOWN_SEC = 30;

export default function VerifyOtp() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();

  const emailFromQuery = searchParams.get('email') || '';
  const emailFromState = location.state?.email || '';
  const expiresAtFromState = location.state?.expiresAt;

  const [email] = useState(emailFromState || emailFromQuery);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [expiresAt, setExpiresAt] = useState(expiresAtFromState ? new Date(expiresAtFromState) : null);
  const [remainingSec, setRemainingSec] = useState(OTP_TTL_SEC);
  const [resendCooldown, setResendCooldown] = useState(RESEND_COOLDOWN_SEC);

  useEffect(() => {
    if (!email) {
      toast.error('Missing email. Please register again.');
      navigate('/register', { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (!expiresAt) {
      setRemainingSec(OTP_TTL_SEC);
      return;
    }
    const tick = () => {
      const end = expiresAt.getTime();
      const left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setRemainingSec(left);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setInterval(() => {
      setResendCooldown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [resendCooldown]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit code');
      return;
    }
    setLoading(true);
    try {
      await verifyOtp(email, otp);
      toast.success('Email verified! Welcome to ReWear.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resendLoading) return;
    setResendLoading(true);
    try {
      const { data } = await api.post('/auth/resend-otp', { email });
      toast.success(data.message || 'OTP sent');
      if (data.expiresAt) {
        setExpiresAt(new Date(data.expiresAt));
      }
      setResendCooldown(RESEND_COOLDOWN_SEC);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend');
    } finally {
      setResendLoading(false);
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8 sm:p-10 shadow-xl border border-stone-200/80 dark:border-stone-800">
          <div className="text-center mb-8">
            <img
              src={logo}
              alt="ReWear"
              className="h-14 w-14 mx-auto mb-4 rounded-2xl object-cover ring-2 ring-stone-100 dark:ring-stone-700"
            />
            <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-2">
              Verify your email
            </h1>
            <p className="text-stone-500 dark:text-stone-400 text-sm">
              OTP sent to <span className="font-medium text-stone-700 dark:text-stone-300">{email}</span>
            </p>
            <p className="mt-3 text-sm text-brand-600 dark:text-brand-400 font-medium">
              Code expires in {formatTime(remainingSec)}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                6-digit code
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="input text-center text-2xl tracking-[0.5em] font-mono"
                placeholder="••••••"
                autoComplete="one-time-code"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="btn-primary w-full py-3.5 disabled:opacity-70"
            >
              {loading ? 'Verifying...' : 'Verify & continue'}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || resendLoading}
              className="text-sm text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline"
            >
              {resendLoading
                ? 'Sending...'
                : resendCooldown > 0
                  ? `Resend OTP in ${resendCooldown}s`
                  : 'Resend OTP'}
            </button>
            <p className="text-sm text-stone-500">
              <Link to="/login" className="text-stone-600 dark:text-stone-400 hover:underline">
                Back to login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
