import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotIllustration, logo } from '../images';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setSent(true);
    toast.success('If an account exists, you’ll hear from us soon.');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      <div className="lg:w-1/2 relative min-h-[220px] lg:min-h-0 bg-stone-100 dark:bg-stone-900">
        <img
          src={forgotIllustration}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-black/50 via-black/25 to-transparent" />
        <div className="relative z-10 p-8 lg:p-12 flex flex-col justify-end lg:justify-center h-full text-white max-w-lg">
          <p className="text-sm uppercase tracking-widest text-white/80 mb-2">Account help</p>
          <p className="text-2xl font-display font-semibold">
            We’ll help you get back into ReWear.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="card p-8 sm:p-10 shadow-xl border border-stone-200/80 dark:border-stone-800">
            <div className="text-center mb-8">
              <img
                src={logo}
                alt="ReWear"
                className="h-12 w-12 mx-auto mb-4 rounded-xl object-cover ring-2 ring-stone-100 dark:ring-stone-700"
              />
              <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-2">
                Forgot password?
              </h1>
              <p className="text-stone-500 dark:text-stone-400 text-sm">
                Enter your email and we’ll send reset instructions when email is enabled on the server.
              </p>
            </div>

            {!sent ? (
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
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3.5 disabled:opacity-70"
                >
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
            ) : (
              <p className="text-center text-stone-600 dark:text-stone-300 text-sm">
                Check your inbox for next steps. You can also return to{' '}
                <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">
                  Sign in
                </Link>
                .
              </p>
            )}

            <p className="mt-6 text-center text-sm">
              <Link to="/login" className="text-brand-600 dark:text-brand-400 hover:underline">
                ← Back to login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
