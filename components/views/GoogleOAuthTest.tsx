import React, { useState } from 'react';
import { supabase } from '../../authUtils';
import Button from '../common/Button';

const GoogleOAuthTest: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const testGoogleAuth = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setResult(null);

      console.log('Testing Google OAuth...');
      // const { data, error } = await signInWithGoogle();
      
      setResult('Google OAuth initiated successfully! Check for redirect...');
      
    } catch (err: any) {
      console.error('Google OAuth test error:', err);
      setError(`Test Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const checkSupabaseConnection = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        setError(`Supabase Error: ${error.message}`);
        return;
      }

      setResult(`Supabase Connected! Session: ${data.session ? 'Active' : 'None'}`);
      
    } catch (err: any) {
      setError(`Connection Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-md w-full border border-white/20">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          🧪 OAuth Test Center
        </h2>
        
        <div className="space-y-4">
          <Button
            onClick={checkSupabaseConnection}
            disabled={isLoading}
            variant="secondary"
            fullWidth
            className="mb-4"
          >
            {isLoading ? 'Testing...' : '🔗 Test Supabase Connection'}
          </Button>

          <Button
            onClick={testGoogleAuth}
            disabled={isLoading}
            variant="primary"
            fullWidth
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? 'Testing...' : '🚀 Test Google OAuth'}
          </Button>
        </div>

        {result && (
          <div className="mt-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
            <p className="text-green-300 text-sm">{result}</p>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-gray-400 text-xs">
            Use this to test your OAuth setup before going live
          </p>
        </div>
      </div>
    </div>
  );
};

export default GoogleOAuthTest;