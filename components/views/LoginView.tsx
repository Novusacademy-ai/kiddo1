import React, { useState } from 'react';
import { UserLoginData } from '../../types';
import { APP_NAME } from '../../constants';
import Button from '../common/Button';

interface LoginViewProps {
  onLogin: (data: UserLoginData) => Promise<{ success: boolean; message?: string }>;
  onNavigateToSignUp: () => void;
  onNavigateToForgotPassword: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ 
  onLogin, 
  onNavigateToSignUp, 
  onNavigateToForgotPassword 
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    const result = await onLogin({ email, password });
    setIsLoading(false);

    if (!result.success) {
      setError(result.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pattern px-4">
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
          <p className="text-gray-400 mt-2">Welcome back to your learning journey</p>
        </div>

        {/* Login Form */}
        <div className="card-glass rounded-3xl p-8 animate-scale-in">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white">Sign In</h2>
            <p className="text-gray-400 mt-1">Continue your personalized learning experience</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                  Password
                </label>
                <button 
                  type="button" 
                  onClick={onNavigateToForgotPassword} 
                  className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                  disabled={isLoading}
                >
                  Forgot Password?
                </button>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white placeholder-gray-400 focus-ring"
                placeholder="••••••••"
                disabled={isLoading}
              />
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
              className="shadow-2xl"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-transparent text-gray-400">New to {APP_NAME}?</span>
              </div>
            </div>

            <button 
              onClick={onNavigateToSignUp} 
              className="mt-4 text-purple-400 hover:text-purple-300 font-medium transition-colors" 
              disabled={isLoading}
            >
              Create your account →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;