import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { loginIllustration, logo } from '../images';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      const code = err.response?.data?.code;
      const emailHint = err.response?.data?.email;
      if (err.response?.status === 403 && code === 'EMAIL_NOT_VERIFIED' && emailHint) {
        toast.error(msg);
        navigate(`/verify-otp?email=${encodeURIComponent(emailHint)}`, { state: { email: emailHint } });
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      {/* Illustration — Login.png */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-stone-100 dark:bg-stone-900">
        <img
          src={loginIllustration}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent dark:from-black/50" />
        <div className="relative z-10 p-12 flex flex-col justify-end text-white max-w-md">
          <p className="text-sm uppercase tracking-widest text-white/80 mb-2">ReWear</p>
          <p className="text-2xl font-display font-semibold leading-tight">
            Welcome back to sustainable style.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="card p-8 sm:p-10 shadow-xl shadow-stone-200/50 dark:shadow-none border border-stone-200/80 dark:border-stone-800">
            <div className="text-center mb-8">
              <img
                src={logo}
                alt="ReWear"
                className="h-14 w-14 mx-auto mb-4 rounded-2xl object-cover shadow-lg shadow-brand-500/20 ring-2 ring-stone-100 dark:ring-stone-700"
              />
              <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-2">
                Welcome back
              </h1>
              <p className="text-stone-500 dark:text-stone-400">
                Sign in to continue to ReWear
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-stone-700 dark:text-stone-300">Password</label>
                  <Link to="/forgot-password" className="text-xs text-brand-600 dark:text-brand-400 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
            <p className="mt-6 text-center text-stone-500 dark:text-stone-400 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
