import React, { useEffect, useState } from 'react';
import { supabase } from '../../authUtils';
import { APP_NAME } from '../../constants';

const AuthCallback: React.FC = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Completing sign in...');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('Auth callback triggered');
        
        // Get the current URL hash/search params
        const urlParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        
        console.log('URL params:', urlParams.toString());
        console.log('Hash params:', hashParams.toString());
        
        // Check for error in URL
        const error = urlParams.get('error') || hashParams.get('error');
        const errorDescription = urlParams.get('error_description') || hashParams.get('error_description');
        
        if (error) {
          console.error('OAuth error from URL:', error, errorDescription);
          setStatus('error');
          setMessage(`Authentication failed: ${errorDescription || error}`);
          
          // Redirect to login with error after 3 seconds
          setTimeout(() => {
            window.location.href = '/login?error=oauth_failed';
          }, 3000);
          return;
        }
        
        // Try to get the session
        const { data, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          setStatus('error');
          setMessage('Failed to retrieve session. Redirecting to login...');
          
          setTimeout(() => {
            window.location.href = '/login?error=session_failed';
          }, 2000);
          return;
        }

        if (data.session) {
          console.log('Session found:', data.session.user.email);
          setStatus('success');
          setMessage('Sign in successful! Redirecting to dashboard...');
          
          // Successful authentication, redirect to dashboard
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 1500);
        } else {
          console.log('No session found, checking for auth code...');
          
          // No session yet, but might be processing OAuth code
          // Wait a bit for Supabase to process the OAuth callback
          setTimeout(async () => {
            const { data: retryData, error: retryError } = await supabase.auth.getSession();
            
            if (retryError || !retryData.session) {
              console.log('Still no session after retry');
              setStatus('error');
              setMessage('Authentication incomplete. Redirecting to login...');
              
              setTimeout(() => {
                window.location.href = '/login';
              }, 2000);
            } else {
              console.log('Session found on retry');
              setStatus('success');
              setMessage('Sign in successful! Redirecting to dashboard...');
              
              setTimeout(() => {
                window.location.href = '/dashboard';
              }, 1000);
            }
          }, 2000);
        }
      } catch (error) {
        console.error('Auth callback error:', error);
        setStatus('error');
        setMessage('An unexpected error occurred. Redirecting to login...');
        
        setTimeout(() => {
          window.location.href = '/login?error=callback_failed';
        }, 3000);
      }
    };

    handleAuthCallback();
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'loading': return 'text-blue-400';
      case 'success': return 'text-green-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'loading': return '⏳';
      case 'success': return '✅';
      case 'error': return '❌';
      default: return '🔄';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#060818] to-[#0d1023] p-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center animate-pulse">
          <span className="text-2xl">✨</span>
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2">{APP_NAME}</h1>
        
        <div className="mb-6">
          <div className="text-4xl mb-4">{getStatusIcon()}</div>
          <h2 className={`text-xl font-semibold mb-2 ${getStatusColor()}`}>
            {status === 'loading' && 'Completing Sign In...'}
            {status === 'success' && 'Welcome!'}
            {status === 'error' && 'Oops!'}
          </h2>
          <p className="text-gray-400">{message}</p>
        </div>

        {status === 'loading' && (
          <div className="flex justify-center">
            <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6">
            <button
              onClick={() => window.location.href = '/login'}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              Back to Login
            </button>
          </div>
        )}

        <div className="mt-8 text-xs text-gray-500">
          {status === 'loading' && 'Please wait while we set up your account...'}
          {status === 'success' && 'You will be redirected automatically.'}
          {status === 'error' && 'You can also try signing in with email and password.'}
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;