import { Link } from 'react-router-dom';
import { resetIllustration, logo } from '../images';

/**
 * Placeholder page for password reset confirmation (reset.png).
 * Wire to your backend reset token flow when available.
 */
export default function ResetPassword() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      <div className="order-2 lg:order-1 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center">
          <img
            src={logo}
            alt="ReWear"
            className="h-12 w-12 mx-auto mb-6 rounded-xl object-cover ring-2 ring-stone-100 dark:ring-stone-700"
          />
          <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white mb-3">
            Set a new password
          </h1>
          <p className="text-stone-500 dark:text-stone-400 text-sm mb-8">
            This page is ready for your reset token from email. Connect your API to enable password updates.
          </p>
          <Link to="/login" className="btn-primary inline-block">
            Back to login
          </Link>
        </div>
      </div>

      <div className="order-1 lg:order-2 lg:w-1/2 relative min-h-[200px] lg:min-h-[calc(100vh-4rem)] bg-stone-100 dark:bg-stone-900">
        <img
          src={resetIllustration}
          alt=""
          className="absolute inset-0 w-full h-full object-contain object-center p-8 lg:p-12"
          aria-hidden
        />
      </div>
    </div>
  );
}
