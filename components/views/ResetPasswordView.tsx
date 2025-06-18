import React, { useState, useEffect } from 'react';
import { ResetPasswordData } from '../../types'; // ResetPasswordData might need adjustment if 'code' is removed
import Button from '../common/Button';
import SparklesIcon from '../icons/SparklesIcon';
import LoadingSpinner from '../common/LoadingSpinner';
import CheckCircleIcon from '../icons/CheckCircleIcon';

interface ResetPasswordViewProps {
  emailForReset: string | null;
  onSubmitResetPassword: (data: ResetPasswordData) // Data might now only need email and newPassword if code is handled by Firebase link
    => Promise<{ success: boolean; message?: string }>;
  onNavigateToLogin: () => void;
}

const XCircleIconReact: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
    </svg>
);

const PasswordRequirement: React.FC<{ requirement: string; met: boolean }> = ({ requirement, met }) => (
  <li className={`flex items-center text-xs ${met ? 'text-green-400' : 'text-slate-400'}`}>
    {met ? <CheckCircleIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" /> : <XCircleIconReact className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 text-slate-500" />}
    {requirement}
  </li>
);

const ResetPasswordView: React.FC<ResetPasswordViewProps> = ({ emailForReset, onSubmitResetPassword, onNavigateToLogin }) => {
  const [email, setEmail] = useState(emailForReset || '');
  // Code field is removed as Firebase handles reset via email link primarily
  // const [code, setCode] = useState(''); 
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>("Please check your email for a password reset link from Firebase. Use that link to securely reset your password.");
  const [isLoading, setIsLoading] = useState(false);

  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    // symbol: false, // Symbol requirement removed
  });

  const validatePasswordStrength = (passwordInput: string) => {
    setPasswordRequirements({
      length: passwordInput.length >= 8,
      uppercase: /[A-Z]/.test(passwordInput),
      lowercase: /[a-z]/.test(passwordInput),
      number: /\d/.test(passwordInput),
      // symbol: /[@$!%*?&]/.test(passwordInput),
    });
  };

  useEffect(() => {
    validatePasswordStrength(newPassword);
  }, [newPassword]);

  useEffect(() => {
    if(emailForReset) setEmail(emailForReset);
  }, [emailForReset]);

  const allPasswordRequirementsMet = Object.values(passwordRequirements).every(Boolean);

  // This form submission is now less critical as Firebase handles the reset.
  // Kept for UI demonstration or if a custom flow is later implemented.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email.trim()) {
        setError('Email is required to associate this attempt (though reset is via email link).');
        return;
    }
    if (!allPasswordRequirementsMet) {
      setError('New password does not meet all requirements.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    
    setIsLoading(true);
    // The 'code' here is now a dummy value or not used by backend if Firebase handles reset
    const result = await onSubmitResetPassword({ email, code: "FIREBASE_LINK_USED", newPassword });
    setIsLoading(false);

    if (!result.success) {
      setError(result.message || 'Failed to acknowledge password reset. Please ensure you used the email link.');
    } else {
      setMessage(result.message || "Password reset process acknowledged. Please login with your new password if you've completed the steps in your email.");
      // App.tsx will navigate to login on success.
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-slate-950 p-4">
      <div className="w-full max-w-md p-6 sm:p-8 space-y-6 bg-slate-900 shadow-2xl rounded-2xl border border-slate-700/50">
        <div className="text-center">
          <SparklesIcon className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-sky-400 mb-3" />
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-100">Reset Your Password</h1>
        </div>

        {message && <p className="text-sm text-sky-300 text-center bg-sky-800/50 p-3 rounded-md border border-sky-700">{message}</p>}

        <form onSubmit={handleSubmit} className="space-y-5">
           <div>
            <label htmlFor="email-reset-confirm" className="block text-sm font-medium text-slate-300 mb-1">
              Your Email Address
            </label>
            <input
              id="email-reset-confirm"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-colors"
              placeholder="you@example.com"
              disabled={isLoading || !!emailForReset}
            />
          </div>
          {/* Code input removed as Firebase handles this via link */}
          {/* <div>
            <label htmlFor="reset-code" className="block text-sm font-medium text-slate-300 mb-1">
              Reset Code (From Email)
            </label>
            <input ... />
          </div> */}
          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-slate-300 mb-1">
              New Password (Enter after using email link)
            </label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-colors"
              placeholder="Enter your new password"
              disabled={isLoading}
            />
             <ul className="mt-2 space-y-0.5 pl-1">
              <PasswordRequirement requirement="At least 8 characters" met={passwordRequirements.length} />
              <PasswordRequirement requirement="At least one uppercase letter (A-Z)" met={passwordRequirements.uppercase} />
              <PasswordRequirement requirement="At least one lowercase letter (a-z)" met={passwordRequirements.lowercase} />
              <PasswordRequirement requirement="At least one number (0-9)" met={passwordRequirements.number} />
              {/* <PasswordRequirement requirement="At least one special symbol (@$!%*?&)" met={passwordRequirements.symbol} /> */}
            </ul>
          </div>
           <div>
            <label htmlFor="confirm-new-password" className="block text-sm font-medium text-slate-300 mb-1">
              Confirm New Password
            </label>
            <input
              id="confirm-new-password"
              name="confirmNewPassword"
              type="password"
              required
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-colors"
              placeholder="Confirm your new password"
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
              disabled={isLoading || !allPasswordRequirementsMet || newPassword !== confirmNewPassword}
              leftIcon={isLoading ? <LoadingSpinner size="sm" color="primary" /> : null}
            >
              {isLoading ? 'Processing...' : 'Acknowledge Password Reset'}
            </Button>
          </div>
        </form>
         <p className="text-center text-sm text-slate-400">
            Finished resetting?{' '}
            <button onClick={onNavigateToLogin} className="font-medium text-sky-400 hover:text-sky-300 hover:underline disabled:opacity-50" disabled={isLoading}>
              Back to Login
            </button>
          </p>
      </div>
    </div>
  );
};

export default ResetPasswordView;
    