import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tberlaovjgcjaxrlgztg.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiZXJsYW92amdjamF4cmxnenRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAwNjYwMDksImV4cCI6MjA2NTY0MjAwOX0.wBBFwTxLGuYoVCHoyodvYVaFJDRc9zeVherzYIHWU1A';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Enhanced Google Sign-in function with better error handling and debugging
export const signInWithGoogle = async () => {
  try {
    console.log('🚀 Starting Google OAuth flow...');
    console.log('Supabase URL:', supabaseUrl);
    
    // Get current origin for redirect
    const currentOrigin = window.location.origin;
    const redirectTo = `${currentOrigin}/auth/callback`;
    
    console.log('🔗 Redirect URL:', redirectTo);
    
    // Test Supabase connection first
    const { error: testError } = await supabase.auth.getSession();
    if (testError) {
      console.error('❌ Supabase connection test failed:', testError);
      throw new Error(`Supabase connection failed: ${testError.message}`);
    }
    console.log('✅ Supabase connection test passed');

    // Initiate Google OAuth
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
        skipBrowserRedirect: false, // Ensure browser redirect happens
      },
    });
    
    if (error) {
      console.error('❌ Supabase OAuth error:', error);
      
      // Provide specific error messages based on error type
      if (error.message?.includes('Invalid login credentials')) {
        throw new Error('Google OAuth is not properly configured. Please check your Supabase settings.');
      } else if (error.message?.includes('Database error')) {
        throw new Error('Database connection issue. Please try again in a moment.');
      } else if (error.message?.includes('Invalid API key')) {
        throw new Error('Authentication service configuration error. Please contact support.');
      } else {
        throw new Error(`OAuth setup error: ${error.message}`);
      }
    }
    
    console.log('✅ OAuth initiation successful:', data);
    
    // The redirect should happen automatically
    // If we reach here without redirect, there might be an issue
    if (!data.url) {
      throw new Error('OAuth URL not generated. Please check your Google OAuth configuration.');
    }
    
    console.log('🔄 Redirecting to Google OAuth...');
    return data;
    
  } catch (error: any) {
    console.error('💥 Google sign-in error:', error);
    
    // Enhanced error handling with specific solutions
    if (error.message?.includes('Failed to fetch')) {
      throw new Error('Network connection issue. Please check your internet connection and try again.');
    } else if (error.message?.includes('popup')) {
      throw new Error('Popup was blocked. Please allow popups for this site and try again.');
    } else if (error.message?.includes('refused to connect')) {
      throw new Error('Google OAuth is not properly configured. Please use email login instead or contact support.');
    } else if (error.message?.includes('Invalid login credentials')) {
      throw new Error('Google OAuth setup incomplete. Please use email registration for now.');
    } else {
      throw error;
    }
  }
};

// Test function to check Supabase connectivity
export const testSupabaseConnection = async () => {
  try {
    const { error } = await supabase.auth.getSession();
    if (error) throw error;
    return { success: true, message: 'Supabase connection successful' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

// Authentication functions
export const signUp = async (email: string, password: string, metadata?: any) => {
  console.log('Starting sign up process with:', { email, metadata });
  console.log('Supabase URL:', supabaseUrl);
  console.log('Supabase Key exists:', !!supabaseAnonKey);
  
  if (!email || !password) {
    console.error('Missing email or password');
    throw new Error('Email and password are required');
  }

  if (password.length < 6) {
    console.error('Password too short');
    throw new Error('Password must be at least 6 characters');
  }

  try {
    console.log('Attempting to create user in Supabase...');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: `${window.location.origin}/auth/callback`
      },
    });
    
    if (error) {
      console.error('Supabase sign up error:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        name: error.name
      });
      throw error;
    }
    
    if (!data?.user) {
      console.error('No user data returned from sign up');
      throw new Error('No user data returned from sign up');
    }

    console.log('Sign up successful:', {
      userId: data.user.id,
      email: data.user.email,
      metadata: data.user.user_metadata
    });

    // Verify the user was created
    const { data: verifyData, error: verifyError } = await supabase.auth.getUser();
    if (verifyError) {
      console.error('Error verifying user creation:', verifyError);
    } else {
      console.log('User verification successful:', verifyData);
    }

    return data;
  } catch (error: any) {
    console.error('Unexpected error during sign up:', error);
    console.error('Error stack:', error.stack);
    throw error;
  }
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  
  if (error) throw error;
};

export const updatePassword = async (newPassword: string) => {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
};

export const getSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session;
};

// Listen to auth state changes
export const onAuthStateChange = (callback: (event: string, session: any) => void) => {
  return supabase.auth.onAuthStateChange(callback);
};

/**
 * @deprecated Mock password hashing. Supabase handles real hashing.
 */
export const mockHashPassword = (password: string, email: string): string => {
  console.warn("mockHashPassword is deprecated. Supabase handles hashing.");
  try {
    const saltedPassword = password + "::" + email.toLowerCase() + "::" + "deprecated_salt";
    return btoa(saltedPassword); 
  } catch (e) {
    console.error("Error during mock password hashing (btoa likely unavailable):", e);
    return `PLAIN:${password}::${email.toLowerCase()}::deprecated_salt`;
  }
};

/**
 * @deprecated Mock password verification. Supabase handles real verification.
 */
export const mockVerifyPassword = (password: string, email: string, storedHash: string): boolean => {
  console.warn("mockVerifyPassword is deprecated. Supabase handles verification.");
  const attemptHash = mockHashPassword(password, email);
  return attemptHash === storedHash;
};

/**
 * @deprecated Mock function to update a user's password hash in localStorage.
 * Password resets are handled via Supabase.
 */
export const mockUpdatePassword = (): boolean => {
  return true;
};