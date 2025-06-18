import React, { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, ArrowRight, Sparkles, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { UserLoginData } from '../../types';
import { APP_NAME } from '../../constants';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { signInWithGoogle, testSupabaseConnection } from '../../authUtils';

interface ModernLoginViewProps {
  onLogin: (data: UserLoginData) => Promise<{ success: boolean; message?: string }>;
  onNavigateToSignUp: () => void;
  onNavigateToForgotPassword: () => void;
}

// DotMap Component for animated background
const DotMap = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const routes = [
    {
      start: { x: 100, y: 150, delay: 0 },
      end: { x: 200, y: 80, delay: 2 },
      color: "#8b5cf6",
    },
    {
      start: { x: 200, y: 80, delay: 2 },
      end: { x: 260, y: 120, delay: 4 },
      color: "#3b82f6",
    },
    {
      start: { x: 50, y: 50, delay: 1 },
      end: { x: 150, y: 180, delay: 3 },
      color: "#06b6d4",
    },
    {
      start: { x: 280, y: 60, delay: 0.5 },
      end: { x: 180, y: 180, delay: 2.5 },
      color: "#8b5cf6",
    },
  ];

  const generateDots = (width: number, height: number) => {
    const dots = [];
    const gap = 15;
    const dotRadius = 1.5;

    for (let x = 0; x < width; x += gap) {
      for (let y = 0; y < height; y += gap) {
        const isInMapShape =
          ((x < width * 0.25 && x > width * 0.05) && 
           (y < height * 0.4 && y > height * 0.1)) ||
          ((x < width * 0.25 && x > width * 0.15) && 
           (y < height * 0.8 && y > height * 0.4)) ||
          ((x < width * 0.45 && x > width * 0.3) && 
           (y < height * 0.35 && y > height * 0.15)) ||
          ((x < width * 0.5 && x > width * 0.35) && 
           (y < height * 0.65 && y > height * 0.35)) ||
          ((x < width * 0.7 && x > width * 0.45) && 
           (y < height * 0.5 && y > height * 0.1)) ||
          ((x < width * 0.8 && x > width * 0.65) && 
           (y < height * 0.8 && y > height * 0.6));

        if (isInMapShape && Math.random() > 0.4) {
          dots.push({
            x,
            y,
            radius: dotRadius,
            opacity: Math.random() * 0.6 + 0.2,
          });
        }
      }
    }
    return dots;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeObserver = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setDimensions({ width, height });
      canvas.width = width;
      canvas.height = height;
    });

    resizeObserver.observe(canvas.parentElement as Element);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!dimensions.width || !dimensions.height) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dots = generateDots(dimensions.width, dimensions.height);
    let animationFrameId: number;
    let startTime = Date.now();

    function drawDots() {
      if (!ctx) return;
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);
      
      dots.forEach(dot => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 92, 246, ${dot.opacity})`;
        ctx.fill();
      });
    }

    function drawRoutes() {
      if (!ctx) return;
      const currentTime = (Date.now() - startTime) / 1000;
      
      routes.forEach(route => {
        const elapsed = currentTime - route.start.delay;
        if (elapsed <= 0) return;
        
        const duration = 4;
        const progress = Math.min(elapsed / duration, 1);
        
        const x = route.start.x + (route.end.x - route.start.x) * progress;
        const y = route.start.y + (route.end.y - route.start.y) * progress;
        
        ctx.beginPath();
        ctx.moveTo(route.start.x, route.start.y);
        ctx.lineTo(x, y);
        ctx.strokeStyle = route.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(route.start.x, route.start.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = route.color;
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#60a5fa";
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(96, 165, 250, 0.3)";
        ctx.fill();
        
        if (progress >= 1) {
          ctx.beginPath();
          ctx.arc(route.end.x, route.end.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = route.color;
          ctx.fill();
        }
      });
    }
    
    function animate() {
      drawDots();
      drawRoutes();
      
      const currentTime = (Date.now() - startTime) / 1000;
      if (currentTime > 20) {
        startTime = Date.now();
      }
      
      animationFrameId = requestAnimationFrame(animate);
    }
    
    animate();

    return () => cancelAnimationFrame(animationFrameId);
  }, [dimensions]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

const ModernLoginView: React.FC<ModernLoginViewProps> = ({ 
  onLogin, 
  onNavigateToSignUp, 
  onNavigateToForgotPassword 
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showGoogleSetupHelp, setShowGoogleSetupHelp] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    console.log('Form submitted with:', { email, password });

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setIsLoading(true);
      console.log('Attempting login...');
      const result = await onLogin({ email, password });
      console.log('Login result:', result);
      
      if (!result.success) {
        setError(result.message || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsGoogleLoading(true);
      setError(null);
      setShowGoogleSetupHelp(false);
      
      console.log('🚀 Initiating Google Sign-in...');
      
      // Test Supabase connection first
      const connectionTest = await testSupabaseConnection();
      if (!connectionTest.success) {
        throw new Error(`Connection test failed: ${connectionTest.message}`);
      }
      
      await signInWithGoogle();
      
      // If we reach here without redirect, there might be an issue
      console.log('⚠️ Google sign-in initiated but no redirect occurred');
      
    } catch (error: any) {
      console.error('❌ Google sign-in error:', error);
      setIsGoogleLoading(false);
      
      // Show specific error messages and help
      if (error.message?.includes('OAuth is not properly configured') || 
          error.message?.includes('refused to connect') ||
          error.message?.includes('OAuth setup')) {
        setError('Google Sign-in is not yet configured. Please use email login below.');
        setShowGoogleSetupHelp(true);
      } else if (error.message?.includes('popup')) {
        setError('Please allow popups for Google sign-in or try again.');
      } else if (error.message?.includes('network')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(`Google sign-in failed: ${error.message || 'Please try email login instead.'}`);
      }
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#060818] to-[#0d1023] p-2 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[95vw] xl:max-w-[90vw] 2xl:max-w-[85vw] overflow-hidden rounded-3xl flex bg-[#090b13] text-white shadow-2xl border border-white/10"
      >
        {/* Left side - Animated Map */}
        <div className="hidden lg:block w-2/5 h-[700px] relative overflow-hidden border-r border-[#1f2130]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f1120] via-[#151929] to-[#1a1a2e]">
            <DotMap />
            
            {/* Logo and text overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 z-10">
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="mb-8"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 flex items-center justify-center animate-pulse">
                  <Sparkles className="text-white h-8 w-8" />
                </div>
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="text-4xl font-bold mb-4 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400"
              >
                {APP_NAME}
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="text-lg text-center text-gray-300 max-w-sm leading-relaxed"
              >
                Welcome back to your personalized AI-powered learning journey. 
                <span className="text-purple-400 font-medium"> Unlock your potential</span> with adaptive education.
              </motion.p>
            </div>
          </div>
        </div>
        
        {/* Right side - Login Form */}
        <div className="w-full lg:w-3/5 p-6 sm:p-8 lg:p-16 xl:p-24 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-4xl mx-auto"
          >
            {/* Mobile logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                <Sparkles className="text-white h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">{APP_NAME}</h1>
            </div>

            <div className="hidden lg:block mb-12">
              <h1 className="text-5xl xl:text-7xl font-bold mb-6 text-white">Welcome back</h1>
              <p className="text-gray-400 text-2xl xl:text-3xl">Continue your learning journey</p>
            </div>
            
            {/* Google Sign-in Button */}
            <div className="mb-10">
              <Button 
                variant="outline"
                disabled={isGoogleLoading || isLoading}
                className="w-full flex items-center justify-center gap-4 bg-[#13151f] border-[#2a2d3a] rounded-2xl p-6 xl:p-8 h-auto hover:bg-[#1a1d2b] transition-all duration-300 group text-white border text-xl xl:text-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleGoogleSignIn}
              >
                {isGoogleLoading ? (
                  <>
                    <div className="w-7 h-7 xl:w-8 xl:h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span className="font-medium">Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-7 w-7 xl:h-8 xl:w-8 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="font-medium">Continue with Google</span>
                  </>
                )}
              </Button>

              {/* Google Setup Help */}
              {showGoogleSetupHelp && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl"
                >
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="text-blue-300 font-medium mb-2">Google Sign-in Setup Required</p>
                      <p className="text-blue-200 text-xs leading-relaxed">
                        To enable Google sign-in, you'll need to configure OAuth in Google Cloud Console and Supabase. 
                        For now, please use the email login form below - it works perfectly!
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
            
            <div className="relative my-10">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#2a2d3a]"></div>
              </div>
              <div className="relative flex justify-center text-lg xl:text-xl">
                <span className="px-6 bg-[#090b13] text-gray-400">or continue with email</span>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-8 xl:space-y-10">
              <div>
                <label htmlFor="email" className="block text-lg xl:text-xl font-medium text-gray-300 mb-4">
                  Email Address <span className="text-purple-400">*</span>
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  disabled={isLoading || isGoogleLoading}
                  className="bg-[#13151f] border-[#2a2d3a] placeholder:text-gray-500 text-gray-200 rounded-2xl px-6 xl:px-8 py-5 xl:py-7 text-xl xl:text-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent h-auto"
                />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label htmlFor="password" className="block text-lg xl:text-xl font-medium text-gray-300">
                    Password <span className="text-purple-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={onNavigateToForgotPassword}
                    className="text-base xl:text-lg text-purple-400 hover:text-purple-300 transition-colors"
                    disabled={isLoading || isGoogleLoading}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={isPasswordVisible ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={isLoading || isGoogleLoading}
                    className="bg-[#13151f] border-[#2a2d3a] placeholder:text-gray-500 text-gray-200 rounded-2xl px-6 xl:px-8 py-5 xl:py-7 pr-16 xl:pr-20 text-xl xl:text-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent h-auto"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-6 xl:pr-8 text-gray-400 hover:text-gray-300 transition-colors"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  >
                    {isPasswordVisible ? <EyeOff size={28} /> : <Eye size={28} />}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 xl:p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-base xl:text-lg text-center"
                >
                  {error}
                </motion.div>
              )}
              
              <motion.div 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
                className="pt-6"
              >
                <Button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className={cn(
                    "w-full bg-gradient-to-r relative overflow-hidden from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-6 xl:py-8 h-auto rounded-2xl transition-all duration-300 font-semibold text-2xl xl:text-3xl disabled:opacity-50 disabled:cursor-not-allowed",
                    isHovered ? "shadow-lg shadow-purple-500/25" : ""
                  )}
                >
                  <span className="flex items-center justify-center">
                    {isLoading ? (
                      <>
                        <div className="w-7 h-7 xl:w-8 xl:h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mr-4"></div>
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="ml-4 h-7 w-7 xl:h-8 xl:w-8" />
                      </>
                    )}
                  </span>
                  {isHovered && !isLoading && (
                    <motion.span
                      initial={{ left: "-100%" }}
                      animate={{ left: "100%" }}
                      transition={{ duration: 1, ease: "easeInOut" }}
                      className="absolute top-0 bottom-0 left-0 w-20 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      style={{ filter: "blur(8px)" }}
                    />
                  )}
                </Button>
              </motion.div>
            </form>

            <div className="mt-12 text-center">
              <p className="text-gray-400 text-xl xl:text-2xl">
                Don't have an account?{' '}
                <button
                  onClick={onNavigateToSignUp}
                  className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                  disabled={isLoading || isGoogleLoading}
                >
                  Sign up here →
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ModernLoginView;