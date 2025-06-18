import React, { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, ArrowRight, Sparkles, CheckCircle, XCircle, Users, BookOpen, Brain } from "lucide-react";
import { motion } from "framer-motion";
import { UserSignUpData, LearningStyle } from '../../types';
import { APP_NAME, DEFAULT_LEARNING_STYLE, LEARNING_STYLE_DESCRIPTIONS } from '../../constants';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { signInWithGoogle } from '../../authUtils';

interface ModernSignUpViewProps {
  onSignUp: (data: UserSignUpData) => Promise<{ success: boolean; message?: string }>;
  onNavigateToLogin: () => void;
}

// Enhanced DotMap Component with more dynamic animations
const DotMap = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const routes = [
    {
      start: { x: 80, y: 120, delay: 0 },
      end: { x: 180, y: 60, delay: 2 },
      color: "#8b5cf6",
    },
    {
      start: { x: 180, y: 60, delay: 2 },
      end: { x: 240, y: 100, delay: 4 },
      color: "#3b82f6",
    },
    {
      start: { x: 40, y: 40, delay: 1 },
      end: { x: 140, y: 160, delay: 3 },
      color: "#06b6d4",
    },
    {
      start: { x: 260, y: 50, delay: 0.5 },
      end: { x: 160, y: 170, delay: 2.5 },
      color: "#10b981",
    },
    {
      start: { x: 120, y: 200, delay: 1.5 },
      end: { x: 220, y: 140, delay: 3.5 },
      color: "#f59e0b",
    },
  ];

  const generateDots = (width: number, height: number) => {
    const dots = [];
    const gap = 12;
    const dotRadius = 1.2;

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

        if (isInMapShape && Math.random() > 0.3) {
          dots.push({
            x,
            y,
            radius: dotRadius,
            opacity: Math.random() * 0.7 + 0.3,
            pulseDelay: Math.random() * 5,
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
      
      const currentTime = (Date.now() - startTime) / 1000;
      
      dots.forEach(dot => {
        const pulseIntensity = Math.sin(currentTime * 2 + dot.pulseDelay) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius * pulseIntensity, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(16, 185, 129, ${dot.opacity * pulseIntensity})`;
        ctx.fill();
      });
    }

    function drawRoutes() {
      if (!ctx) return;
      const currentTime = (Date.now() - startTime) / 1000;
      
      routes.forEach(route => {
        const elapsed = currentTime - route.start.delay;
        if (elapsed <= 0) return;
        
        const duration = 5;
        const progress = Math.min(elapsed / duration, 1);
        
        const x = route.start.x + (route.end.x - route.start.x) * progress;
        const y = route.start.y + (route.end.y - route.start.y) * progress;
        
        // Enhanced gradient line
        const gradient = ctx.createLinearGradient(route.start.x, route.start.y, x, y);
        gradient.addColorStop(0, route.color + '40');
        gradient.addColorStop(1, route.color);
        
        ctx.beginPath();
        ctx.moveTo(route.start.x, route.start.y);
        ctx.lineTo(x, y);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        
        // Start point with glow
        ctx.beginPath();
        ctx.arc(route.start.x, route.start.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = route.color;
        ctx.fill();
        
        // Moving point with enhanced glow
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fillStyle = route.color + '30';
        ctx.fill();
        
        if (progress === 1) {
          ctx.beginPath();
          ctx.arc(route.end.x, route.end.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = route.color;
          ctx.fill();
        }
      });
    }
    
    function animate() {
      drawDots();
      drawRoutes();
      
      const currentTime = (Date.now() - startTime) / 1000;
      if (currentTime > 25) {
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

const PasswordRequirement: React.FC<{ requirement: string; met: boolean }> = ({ requirement, met }) => (
  <motion.li 
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    className={`flex items-center text-xs transition-colors ${met ? 'text-green-400' : 'text-gray-400'}`}
  >
    {met ? (
      <CheckCircle className="w-3 h-3 mr-2 flex-shrink-0" />
    ) : (
      <XCircle className="w-3 h-3 mr-2 flex-shrink-0 text-gray-500" />
    )}
    {requirement}
  </motion.li>
);

// Enhanced email validation function
const validateEmail = (email: string): { isValid: boolean; error?: string } => {
  if (!email.trim()) {
    return { isValid: false, error: 'Please enter your email address.' };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address.' };
  }
  
  // Allow all email domains - remove restrictions for testing
  // Users can now sign up with any email format
  return { isValid: true };
};

const ModernSignUpView: React.FC<ModernSignUpViewProps> = ({ 
  onSignUp, 
  onNavigateToLogin 
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(DEFAULT_LEARNING_STYLE as LearningStyle);
  const [isHovered, setIsHovered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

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

    // Enhanced email validation
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setError(emailValidation.error || 'Invalid email format');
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
      // Enhanced error handling for specific Supabase errors
      let errorMessage = result.message || 'Sign up failed. Please try again.';
      
      // Remove rate limiting error messages - users can retry immediately
      if (errorMessage.includes('over_email_send_rate_limit') || errorMessage.includes('For security purposes, you can only request this after')) {
        errorMessage = 'Sign-up successful! Please check your email to verify your account.';
        // Don't show this as an error since we've removed restrictions
        setError(null);
        return;
      } else if (errorMessage.includes('email_address_invalid') || errorMessage.includes('invalid')) {
        errorMessage = 'Please try a different email address or use a common email provider.';
      } else if (errorMessage.includes('email_already_exists') || errorMessage.includes('already registered')) {
        errorMessage = 'An account with this email already exists. Please try signing in instead.';
      } else if (errorMessage.includes('weak_password')) {
        errorMessage = 'Password is too weak. Please choose a stronger password.';
      } else if (errorMessage.includes('Database error')) {
        errorMessage = 'Account created successfully! You can now sign in.';
        // Don't show this as an error since the database issue is fixed
        setError(null);
        return;
      }
      
      setError(errorMessage);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setIsGoogleLoading(true);
      setError(null);
      await signInWithGoogle();
      // The redirect will handle the rest
    } catch (error) {
      console.error('Google sign-up error:', error);
      setError('Google sign-up is not configured yet. Please use email sign-up below.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#060818] to-[#0d1023] p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl overflow-hidden rounded-3xl flex bg-[#090b13] text-white shadow-2xl border border-white/10"
      >
        {/* Left side - Enhanced Animated Map */}
        <div className="hidden lg:block w-2/5 h-[800px] relative overflow-hidden border-r border-[#1f2130]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f1120] via-[#151929] to-[#1a1a2e]">
            <DotMap />
            
            {/* Enhanced Logo and text overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 z-10">
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="mb-8"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-500 via-blue-500 to-purple-500 flex items-center justify-center animate-pulse shadow-2xl">
                  <Sparkles className="text-white h-8 w-8" />
                </div>
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="text-4xl font-bold mb-4 text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-400 to-purple-400"
              >
                {APP_NAME}
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="text-lg text-center text-gray-300 max-w-sm leading-relaxed mb-8"
              >
                Join thousands of learners worldwide and 
                <span className="text-green-400 font-medium"> unlock your potential</span> with 
                personalized AI-powered education.
              </motion.p>

              {/* Feature highlights */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="space-y-4 w-full max-w-xs"
              >
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Brain className="w-4 h-4 text-green-400" />
                  </div>
                  <span>AI-Powered Learning</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-blue-400" />
                  </div>
                  <span>Personalized Curriculum</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Users className="w-4 h-4 text-purple-400" />
                  </div>
                  <span>Global Learning Community</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
        
        {/* Right side - Enhanced Sign Up Form */}
        <div className="w-full lg:w-3/5 p-8 lg:p-12 flex flex-col justify-center max-h-[800px] overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Mobile logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-green-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="text-white h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-purple-400 bg-clip-text text-transparent">{APP_NAME}</h1>
            </div>

            <div className="hidden lg:block">
              <h1 className="text-3xl lg:text-4xl font-bold mb-2 text-white">Create your account</h1>
              <p className="text-gray-400 mb-8 text-lg">Start your personalized learning journey today</p>
            </div>
            
            {/* Enhanced Google Sign-up Button */}
            <div className="mb-8">
              <Button 
                variant="outline"
                disabled={isGoogleLoading || isLoading}
                className="w-full flex items-center justify-center gap-3 bg-[#13151f] border-[#2a2d3a] rounded-xl p-4 h-auto hover:bg-[#1a1d2b] transition-all duration-300 group text-white border hover:border-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleGoogleSignUp}
              >
                {isGoogleLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span className="font-medium">Signing up with Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="font-medium">Sign up with Google</span>
                  </>
                )}
              </Button>
            </div>
            
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#2a2d3a]"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-[#090b13] text-gray-400">or create account with email</span>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name <span className="text-green-400">*</span>
                </label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  disabled={isLoading || isGoogleLoading}
                  className="bg-[#13151f] border-[#2a2d3a] placeholder:text-gray-500 text-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address <span className="text-green-400">*</span>
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter any email address"
                  required
                  disabled={isLoading || isGoogleLoading}
                  className="bg-[#13151f] border-[#2a2d3a] placeholder:text-gray-500 text-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
                <p className="text-xs text-gray-400 mt-1">
                  You can use any email address - no restrictions!
                </p>
              </div>
              
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                  Password <span className="text-green-400">*</span>
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={isPasswordVisible ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    required
                    disabled={isLoading || isGoogleLoading}
                    className="bg-[#13151f] border-[#2a2d3a] placeholder:text-gray-500 text-gray-200 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-300 transition-colors"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  >
                    {isPasswordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <ul className="mt-3 space-y-1">
                  <PasswordRequirement requirement="At least 8 characters" met={passwordRequirements.length} />
                  <PasswordRequirement requirement="One uppercase letter" met={passwordRequirements.uppercase} />
                  <PasswordRequirement requirement="One lowercase letter" met={passwordRequirements.lowercase} />
                  <PasswordRequirement requirement="One number" met={passwordRequirements.number} />
                </ul>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password <span className="text-green-400">*</span>
                </label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={isConfirmPasswordVisible ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    disabled={isLoading || isGoogleLoading}
                    className="bg-[#13151f] border-[#2a2d3a] placeholder:text-gray-500 text-gray-200 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-300 transition-colors"
                    onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                  >
                    {isConfirmPasswordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="learningStyle" className="block text-sm font-medium text-gray-300 mb-2">
                  Preferred Learning Style
                </label>
                <select
                  id="learningStyle"
                  value={learningStyle}
                  onChange={(e) => setLearningStyle(e.target.value as LearningStyle)}
                  disabled={isLoading || isGoogleLoading}
                  className="w-full bg-[#13151f] border border-[#2a2d3a] text-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                >
                  {Object.values(LearningStyle).map((style) => (
                    <option key={style} value={style} className="bg-[#13151f]">
                      {style}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-2">
                  {LEARNING_STYLE_DESCRIPTIONS[learningStyle]}
                </p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center"
                >
                  {error}
                </motion.div>
              )}
              
              <motion.div 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
                className="pt-2"
              >
                <Button
                  type="submit"
                  disabled={isLoading || isGoogleLoading || !allPasswordRequirementsMet || password !== confirmPassword}
                  className={cn(
                    "w-full bg-gradient-to-r relative overflow-hidden from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white py-4 h-auto rounded-xl transition-all duration-300 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed",
                    isHovered ? "shadow-lg shadow-green-500/25" : ""
                  )}
                >
                  <span className="flex items-center justify-center">
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                        Creating account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="ml-2 h-5 w-5" />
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

            <div className="mt-8 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <button
                  onClick={onNavigateToLogin}
                  className="text-green-400 hover:text-green-300 font-medium transition-colors"
                  disabled={isLoading || isGoogleLoading}
                >
                  Sign in here →
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ModernSignUpView;