import React, { useState } from 'react';
import Button from '../common/Button';
import SparklesIcon from '../icons/SparklesIcon'; 
import LoadingSpinner from '../common/LoadingSpinner';

interface ForgotPasswordViewProps {
  onRequestPasswordReset: (email: string) => Promise<{ success: boolean; message?: string }>; // demo_code removed
  onNavigateToLogin: () => void;
}

const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({ 
    onRequestPasswordReset, 
    onNavigateToLogin,
}) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsSuccess(false);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('Please enter a valid email address.');
        return;
    }
    
    setIsLoading(true);
    const result = await onRequestPasswordReset(email);
    setIsLoading(false);

    if (result.success) {
      setIsSuccess(true);
      setMessage(result.message || "If an account with this email exists, password reset instructions have been sent by Firebase. Please check your email.");
      // App.tsx no longer navigates to ResetPasswordView automatically from here.
      // User must use the link in the email sent by Firebase.
    } else {
      setError(result.message || 'Failed to request password reset. Please try again.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-slate-950 p-4">
      <div className="w-full max-w-md p-6 sm:p-8 space-y-6 bg-slate-900 shadow-2xl rounded-2xl border border-slate-700/50">
        <div className="text-center">
          <SparklesIcon className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-sky-400 mb-3" />
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-100">Forgot Password</h1>
          <p className="mt-2 text-slate-400">Enter your email to receive a password reset link from Firebase.</p>
        </div>

        {!isSuccess ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email-forgot" className="block text-sm font-medium text-slate-300 mb-1">
                Email Address
              </label>
              <input
                id="email-forgot"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-colors"
                placeholder="you@example.com"
                disabled={isLoading}
              />
            </div>

            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            
            <div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full !py-3"
                disabled={isLoading}
                leftIcon={isLoading ? <LoadingSpinner size="sm" color="primary" /> : null}
              >
                {isLoading ? 'Sending Link...' : 'Send Password Reset Link'}
              </Button>
            </div>
          </form>
        ) : (
            <div className="text-center space-y-4">
                {message && <p className="text-sm text-green-400 p-3 bg-green-800/30 border border-green-700 rounded-md">{message}</p>}
                <p className="text-slate-400 text-xs">
                    Please check your email inbox (and spam folder) for a message from Firebase containing a link to reset your password.
                </p>
            </div>
        )}
         <p className="text-center text-sm text-slate-400">
            Remember your password?{' '}
            <button onClick={onNavigateToLogin} className="font-medium text-sky-400 hover:text-sky-300 hover:underline disabled:opacity-50" disabled={isLoading}>
              Login here
            </button>
          </p>
      </div>
    </div>
  );
};

export default ForgotPasswordView;
    