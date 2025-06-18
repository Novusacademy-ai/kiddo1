import React, { useState, useEffect } from 'react';
import { UserSignUpData, LearningStyle } from '../../types';
import { APP_NAME, DEFAULT_LEARNING_STYLE, LEARNING_STYLE_DESCRIPTIONS } from '../../constants';
import Button from '../common/Button';

interface SignUpViewProps {
  onSignUp: (data: UserSignUpData) => Promise<{ success: boolean; message?: string }>;
  onNavigateToLogin: () => void;
}

const SignUpView: React.FC<SignUpViewProps> = ({ onSignUp, onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(DEFAULT_LEARNING_STYLE as LearningStyle);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
  });

  const validatePasswordStrength = (passwordInput: string) => {
    setPasswordRequirements({
      length: passwordInput.length >= 8,
      uppercase: /[A-Z]/.test(passwordInput),
      lowercase: /[a-z]/.test(passwordInput),
      number: /\d/.test(passwordInput),
    });
  };

  useEffect(() => {
    validatePasswordStrength(password);
  }, [password]);

  const allPasswordRequirementsMet = Object.values(passwordRequirements).every(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!allPasswordRequirementsMet) {
      setError('Password does not meet all requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    
    setIsLoading(true);
    const result = await onSignUp({ name, email, password, learningStyle });
    setIsLoading(false);

    if (!result.success) {
      setError(result.message || 'Sign up failed. Please try again.');
    }
  };

  const PasswordRequirement: React.FC<{ requirement: string; met: boolean }> = ({ requirement, met }) => (
    <li className={`flex items-center text-xs ${met ? 'text-green-400' : 'text-gray-400'}`}>
      <span className={`w-4 h-4 rounded-full mr-2 flex items-center justify-center ${met ? 'bg-green-500' : 'bg-gray-600'}`}>
        {met ? '✓' : '○'}
      </span>
      {requirement}
    </li>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-pattern px-4 py-8">
      {/* Background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center animate-pulse-glow">
            <span className="text-2xl">✨</span>
          </div>
          <h1 className="text-3xl font-bold gradient-text">{APP_NAME}</h1>
          <p className="text-gray-400 mt-2">Start your personalized learning journey</p>
        </div>

        {/* Sign Up Form */}
        <div className="card-glass rounded-3xl p-8 animate-scale-in">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white">Create Account</h2>
            <p className="text-gray-400 mt-1">Join thousands of learners worldwide</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white placeholder-gray-400 focus-ring"
                placeholder="Enter your full name"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white placeholder-gray-400 focus-ring"
                placeholder="you@example.com"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white placeholder-gray-400 focus-ring"
                placeholder="Create a strong password"
                disabled={isLoading}
              />
              <ul className="mt-3 space-y-1">
                <PasswordRequirement requirement="At least 8 characters" met={passwordRequirements.length} />
                <PasswordRequirement requirement="One uppercase letter" met={passwordRequirements.uppercase} />
                <PasswordRequirement requirement="One lowercase letter" met={passwordRequirements.lowercase} />
                <PasswordRequirement requirement="One number" met={passwordRequirements.number} />
              </ul>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white placeholder-gray-400 focus-ring"
                placeholder="Confirm your password"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="learningStyle" className="block text-sm font-medium text-gray-300 mb-2">
                Preferred Learning Style
              </label>
              <select
                id="learningStyle"
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value as LearningStyle)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white focus-ring"
                disabled={isLoading}
              >
                {Object.values(LearningStyle).map((style) => (
                  <option key={style} value={style} className="bg-gray-800">
                    {style}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-2">
                {LEARNING_STYLE_DESCRIPTIONS[learningStyle]}
              </p>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center animate-slide-up">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="gradient"
              size="lg"
              fullWidth
              isLoading={isLoading}
              disabled={!allPasswordRequirementsMet || password !== confirmPassword}
              className="shadow-2xl"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-transparent text-gray-400">Already have an account?</span>
              </div>
            </div>

            <button 
              onClick={onNavigateToLogin} 
              className="mt-4 text-purple-400 hover:text-purple-300 font-medium transition-colors" 
              disabled={isLoading}
            >
              Sign in here →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpView;