import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { signupIllustration, logo } from '../images';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await register(name, email, password);
      toast.success(data.message || 'OTP sent to your email');
      navigate(`/verify-otp?email=${encodeURIComponent(email)}`, {
        state: { email, expiresAt: data.expiresAt }
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      {/* Illustration — Signup.png */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-stone-100 dark:bg-stone-900 order-2 lg:order-1">
        <img
          src={signupIllustration}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-l from-black/40 via-black/20 to-transparent dark:from-black/50" />
        <div className="relative z-10 p-12 flex flex-col justify-end text-white max-w-md ml-auto text-right">
          <p className="text-sm uppercase tracking-widest text-white/80 mb-2">Join us</p>
          <p className="text-2xl font-display font-semibold leading-tight">
            Start swapping and build a greener wardrobe.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12 order-1 lg:order-2">
        <div className="w-full max-w-md">
          <div className="card p-8 sm:p-10 shadow-xl shadow-stone-200/50 dark:shadow-none border border-stone-200/80 dark:border-stone-800">
            <div className="text-center mb-8">
              <img
                src={logo}
                alt="ReWear"
                className="h-14 w-14 mx-auto mb-4 rounded-2xl object-cover shadow-lg shadow-brand-500/20 ring-2 ring-stone-100 dark:ring-stone-700"
              />
              <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-2">
                Create an account
              </h1>
              <p className="text-stone-500 dark:text-stone-400">
                Join ReWear and start exchanging clothes
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  placeholder="Your name"
                  required
                />
              </div>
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
                <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  placeholder="Min. 6 characters"
                  minLength={6}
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
                    Creating account...
                  </>
                ) : (
                  'Sign Up'
                )}
              </button>
            </form>
            <p className="mt-6 text-center text-stone-500 dark:text-stone-400 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
