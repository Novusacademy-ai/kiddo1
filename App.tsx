import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Subject, LearningStyle, ChatMessage, QuizQuestion, FetchedLearningResources, View, StatCardData, SubjectProgress, UserProgress, SubjectProgressData, SubjectCurriculumTopic, GeneratedNotes, UserSignUpData, UserLoginData, UserProfileUpdateData, AppNotification } from './types';
import { getAIResponseStream, generateQuiz, getLearningResources, generateNotes } from './services/geminiService';
import { APP_NAME, DEFAULT_SUBJECT, DEFAULT_LEARNING_STYLE, LOCAL_STORAGE_USER_UID_KEY } from './constants';
import { ToastProvider } from './components/common/ToastProvider';
import { QueryClient, QueryClientProvider } from 'react-query';
import { supabase, signOut } from './authUtils';

import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import WelcomeView from './components/views/WelcomeView';
import ModernLoginView from './components/views/ModernLoginView';
import ModernSignUpView from './components/views/ModernSignUpView';
import ForgotPasswordView from './components/views/ForgotPasswordView';
import ResetPasswordView from './components/views/ResetPasswordView';
import DashboardView from './components/views/DashboardView';
import ChatView from './components/views/ChatView';
import QuizView from './components/views/QuizView';
import ResourcesView from './components/views/ResourcesView';
import SubjectsListingView from './components/views/SubjectsListingView';
import ProgressView from './components/views/ProgressView';
import SubjectDetailView from './components/views/SubjectDetailView';
import NoteGeneratorView from './components/views/NoteGeneratorView';
import ProfileView from './components/views/ProfileView';
import AuthCallback from './components/views/AuthCallback';

import SparklesIcon from './components/icons/SparklesIcon';
import VideoPlayerModal from './components/VideoPlayerModal';

// Icons for Stats & Subjects
import FlameIcon from './components/icons/FlameIcon';
import TrophyIcon from './components/icons/TrophyIcon';
import ClockIcon from './components/icons/ClockIcon';
import PresentationChartLineIcon from './components/icons/PresentationChartLineIcon';
import AcademicCapIcon from './components/icons/AcademicCapIcon';
import LightBulbIcon from './components/icons/LightBulbIcon';
import CubeIcon from './components/icons/CubeIcon';
import BookOpenIcon from './components/icons/BookOpenIcon';

const API_BASE_URL_FRONTEND = '/api';

const initialSubjectProgressData = (subject: Subject): SubjectProgressData => {
  const details = [
    { progress: 0, nextTopic: "Introduction" },
    { progress: 0, nextTopic: "Fundamentals" },
    { progress: 0, nextTopic: "Core Concepts" },
    { progress: 0, nextTopic: "Basic Principles" },
    { progress: 0, nextTopic: "Getting Started" }
  ];
  const subjectValues = Object.values(Subject);
  return details[subjectValues.indexOf(subject) % details.length];
};

const defaultUserProgress = (): UserProgress => {
    const initialSubjects: Record<Subject, SubjectProgressData> = {} as Record<Subject, SubjectProgressData>;
    Object.values(Subject).forEach(s => {
      initialSubjects[s] = initialSubjectProgressData(s);
    });
    return {
      learningStreak: 0,
      lastActivityDate: null,
      conceptsMastered: 0,
      studyTimeMinutes: 0,
      quizScoresHistory: [],
      subjects: initialSubjects,
    };
};

const subjectCurriculum: Record<Subject, SubjectCurriculumTopic[]> = {
  [Subject.Maths]: [
    { id: "linear-equations", title: "Linear Equations", description: "Solving and graphing linear equations." },
    { id: "quadratic-functions", title: "Quadratic Functions", description: "Understanding parabolas, factoring, and the quadratic formula." },
    { id: "trigonometry-basics", title: "Trigonometry Basics", description: "Sine, cosine, tangent, and the unit circle." },
    { id: "probability", title: "Probability", description: "Calculating chances of events." },
    { id: "geometry-shapes", title: "Basic Geometry Shapes", description: "Properties of circles, triangles, and quadrilaterals." },
    { id: "calculus-derivatives", title: "Calculus: Derivatives", description: "Understanding rates of change and differentiation." },
    { id: "calculus-integrals", title: "Calculus: Integrals", description: "Area under curves and accumulation of change." },
    { id: "statistics-basics", title: "Statistics Basics", description: "Mean, median, mode, and data analysis." },
    { id: "matrices", title: "Matrices", description: "Matrix operations and applications." },
    { id: "complex-numbers", title: "Complex Numbers", description: "Working with imaginary and complex numbers." }
  ],
  [Subject.Physics]: [
    { id: "newtons-laws", title: "Newton's Laws of Motion", description: "Understanding force, mass, and acceleration." },
    { id: "work-energy-power", title: "Work, Energy, and Power", description: "Concepts of energy transformation and conservation." },
    { id: "simple-circuits", title: "Simple Electric Circuits", description: "Ohm's Law, series and parallel circuits." },
    { id: "wave-properties", title: "Wave Properties", description: "Amplitude, wavelength, frequency, and wave speed." },
    { id: "thermodynamics-intro", title: "Introduction to Thermodynamics", description: "Heat, temperature, and energy transfer." },
    { id: "quantum-basics", title: "Quantum Physics Basics", description: "Introduction to quantum mechanics and particle behavior." },
    { id: "relativity", title: "Relativity", description: "Special and general relativity concepts." },
    { id: "optics", title: "Optics", description: "Light behavior, reflection, and refraction." },
    { id: "magnetism", title: "Magnetism", description: "Magnetic fields and electromagnetic induction." },
    { id: "nuclear-physics", title: "Nuclear Physics", description: "Atomic structure and nuclear reactions." }
  ],
  [Subject.Chemistry]: [
    { id: "atomic-structure", title: "Atomic Structure", description: "Protons, neutrons, electrons, and isotopes." },
    { id: "periodic-table", title: "The Periodic Table", description: "Trends and properties of elements." },
    { id: "chemical-bonding", title: "Chemical Bonding", description: "Ionic, covalent, and metallic bonds." },
    { id: "stoichiometry", title: "Stoichiometry", description: "Mole concepts and balancing equations." },
    { id: "acids-bases", title: "Acids and Bases", description: "pH, and properties of acids and bases." },
    { id: "organic-chemistry", title: "Organic Chemistry", description: "Carbon compounds and their reactions." },
    { id: "thermochemistry", title: "Thermochemistry", description: "Heat changes in chemical reactions." },
    { id: "electrochemistry", title: "Electrochemistry", description: "Chemical reactions and electricity." },
    { id: "kinetics", title: "Chemical Kinetics", description: "Reaction rates and mechanisms." },
    { id: "equilibrium", title: "Chemical Equilibrium", description: "Dynamic balance in reactions." }
  ],
  [Subject.Biology]: [
    { id: "cell-biology", title: "Cell Structure and Function", description: "Organelles and their roles." },
    { id: "photosynthesis", title: "Photosynthesis", description: "How plants create energy." },
    { id: "genetics-mendelian", title: "Mendelian Genetics", description: "Principles of inheritance." },
    { id: "human-anatomy-digestive", title: "Human Digestive System", description: "Organs and processes of digestion." },
    { id: "ecology-ecosystems", title: "Ecosystem Dynamics", description: "Interactions within ecosystems." },
    { id: "evolution", title: "Evolution", description: "Natural selection and species adaptation." },
    { id: "biochemistry", title: "Biochemistry", description: "Chemical processes in living organisms." },
    { id: "microbiology", title: "Microbiology", description: "Study of microorganisms." },
    { id: "immunology", title: "Immunology", description: "Immune system and disease defense." },
    { id: "neuroscience", title: "Neuroscience", description: "Nervous system and brain function." }
  ],
  [Subject.Coding]: [
    { id: "python-variables", title: "Python: Variables & Data Types", description: "Fundamental building blocks in Python." },
    { id: "js-dom", title: "JavaScript: DOM Manipulation", description: "Interacting with web pages." },
    { id: "html-css-basics", title: "HTML & CSS Basics", description: "Structure and styling of web content." },
    { id: "control-flow", title: "Control Flow (Loops & Conditionals)", description: "Making decisions in code." },
    { id: "intro-oop", title: "Introduction to OOP Concepts", description: "Objects, classes, and encapsulation." },
    { id: "data-structures", title: "Data Structures", description: "Arrays, linked lists, trees, and graphs." },
    { id: "algorithms", title: "Algorithms", description: "Sorting, searching, and algorithm complexity." },
    { id: "web-development", title: "Web Development", description: "Full-stack development concepts." },
    { id: "database-design", title: "Database Design", description: "SQL, NoSQL, and data modeling." },
    { id: "software-architecture", title: "Software Architecture", description: "Design patterns and system design." }
  ]
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  const [uid, setUid] = useState<string | null>(() => {
    // Bypass authentication - always set a default user ID
    const defaultUid = 'default-user-123';
    localStorage.setItem(LOCAL_STORAGE_USER_UID_KEY, defaultUid);
    return defaultUid;
  });
  const [userName, setUserName] = useState<string>("Test User");
  const [userEmail, setUserEmail] = useState<string | null>("test@example.com");

  const [currentView, setCurrentView] = useState<View>(() => {
    // Always start with dashboard view
    return 'dashboard';
  });
  
  const [emailForPasswordReset, setEmailForPasswordReset] = useState<string | null>(null);

  const [selectedSubject, setSelectedSubject] = useState<Subject>(DEFAULT_SUBJECT as Subject);
  const [selectedLearningStyle, setSelectedLearningStyle] = useState<LearningStyle>(DEFAULT_LEARNING_STYLE as LearningStyle);
  const [selectedTopicForDetail, setSelectedTopicForDetail] = useState<SubjectCurriculumTopic | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [useGoogleSearch, setUseGoogleSearch] = useState<boolean>(false);

  const [quizTopic, setQuizTopic] = useState<string>('');
  const [numQuizQuestions, setNumQuizQuestions] = useState<number>(5);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[] | null>(null);
  const [quizResults, setQuizResults] = useState<{ score: number; total: number } | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState<boolean>(false);

  const [resourceTopicQuery, setResourceTopicQuery] = useState<string>('');
  const [fetchedLearningResources, setFetchedLearningResources] = useState<FetchedLearningResources | null>(null);
  const [isFetchingResources, setIsFetchingResources] = useState<boolean>(false);
  const [resourceFetchError, setResourceFetchError] = useState<string | null>(null);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const [noteGeneratorTopic, setNoteGeneratorTopic] = useState<string>('');
  const [noteGeneratorKeywords, setNoteGeneratorKeywords] = useState<string>('');
  const [generatedNotes, setGeneratedNotes] = useState<GeneratedNotes | null>(null);
  const [isGeneratingNotes, setIsGeneratingNotes] = useState<boolean>(false);
  const [noteGenerationError, setNoteGenerationError] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const MAX_NOTIFICATIONS = 20;

  const chatHistoryRef = useRef<Array<{role: "user" | "model", parts: {text: string}[]}>>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>(defaultUserProgress());

  // --- Utility: Add Notification ---
  const addNotification = useCallback((title: string, message: string, type: AppNotification['type'], link?: View, linkData?: AppNotification['linkData']) => {
    setNotifications((prev: AppNotification[]) => {
      const newNotification: AppNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title,
        message,
        type,
        timestamp: new Date(),
        read: false,
        link,
        linkData
      };
      return [newNotification, ...prev].slice(0, MAX_NOTIFICATIONS);
    });
  }, []);

  // --- Supabase Auth State Listener ---
  useEffect(() => {
    // Skip auth state listener since we're bypassing authentication
    console.log('Auth bypassed - using default user session');
  }, [addNotification]);

  // --- Authentication Handlers ---
  const handleLogin = async (data: UserLoginData): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log('Login attempt started with email:', data.email);
      
      // Attempt login with detailed error logging
      console.log('Attempting login with credentials...');
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password
      });

      if (error) {
        console.error('Login error details:', {
          message: error.message,
          status: error.status,
          name: error.name,
          stack: error.stack
        });
        
        if (error.message.includes('Invalid login credentials')) {
          return { success: false, message: 'Invalid email or password. Please try again.' };
        }
        if (error.message.includes('Email not confirmed')) {
          return { success: false, message: 'Please verify your email before logging in.' };
        }
        if (error.message.includes('Failed to fetch')) {
          return { success: false, message: 'Network error. Please check your internet connection and try again.' };
        }
        return { success: false, message: error.message };
      }

      if (!authData.user) {
        console.error('No user data returned from auth');
        return { success: false, message: 'No user data returned from login' };
      }

      if (!authData.session) {
        console.error('No session created');
        return { success: false, message: 'Failed to create session. Please try again.' };
      }

      console.log('Login successful, full auth data:', authData);

      // Get user profile data from public.users table
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError) {
        console.error('Error fetching user profile:', profileError);
        // Continue with basic user data if profile fetch fails
      }

      // Set user data
      setUid(authData.user.id);
      setUserName(userProfile?.name || authData.user.user_metadata.name || 'User');
      setUserEmail(authData.user.email ?? null);
      setSelectedLearningStyle(userProfile?.learning_style || authData.user.user_metadata.learning_style || DEFAULT_LEARNING_STYLE as LearningStyle);
      
      // Initialize user progress if not exists
      if (!userProfile?.progress) {
        const { error: progressError } = await supabase
          .from('users')
          .update({ progress: defaultUserProgress() })
          .eq('id', authData.user.id);
        
        if (progressError) {
          console.error('Error initializing user progress:', progressError);
        }
      }

      setCurrentView('dashboard');

      addNotification('Login Success', 'Successfully logged in!', 'success');

      return { success: true };
    } catch (error) {
      console.error('Unexpected error during login:', error);
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        return { 
          success: false, 
          message: 'Network error. Please check your internet connection and try again.'
        };
      }
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'An unexpected error occurred during login'
      };
    }
  };

  const handleSignUp = async (data: UserSignUpData): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log('Sign up attempt started with:', { email: data.email, name: data.name });
      
      // First check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', data.email)
        .single();

      if (existingUser) {
        return { 
          success: false, 
          message: 'An account with this email already exists. Please log in instead.'
        };
      }

      // Proceed with sign up
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
            learning_style: data.learningStyle
          }
        }
      });

      if (error) {
        console.error('Sign up error:', error);
        return { success: false, message: error.message };
      }

      if (!authData.user) {
        console.error('No user data returned from sign up');
        return { success: false, message: 'Failed to create account. Please try again.' };
      }

      console.log('Sign up successful, user data:', authData.user);

      // Set user data
      setUid(authData.user.id);
      setUserName(data.name);
      setUserEmail(data.email);
      setSelectedLearningStyle(data.learningStyle);
      setCurrentView('dashboard');

      addNotification('Account Created', 'Account created successfully!', 'success');

      return { success: true };
    } catch (error) {
      console.error('Unexpected error during sign up:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'An unexpected error occurred during sign up'
      };
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setUid(null);
      setUserName("");
      setUserEmail("");
      setSelectedLearningStyle(DEFAULT_LEARNING_STYLE as LearningStyle);
      setCurrentView('welcome');
      addNotification('Logout', 'Successfully logged out', 'success');
    } catch (error) {
      console.error('Logout error:', error);
      addNotification('Logout Error', 'Failed to log out. Please try again.', 'error');
    }
  };
  
  const handleUpdateProfile = async (data: UserProfileUpdateData): Promise<{ success: boolean; message?: string }> => {
    if (!uid) return { success: false, message: "User not authenticated." };
    try {
        const response = await fetch(`${API_BASE_URL_FRONTEND}/user/profile/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid, ...data }),
        });
        const result = await response.json();
        if (!response.ok) {
            return { success: false, message: result.error || "Failed to update profile." };
        }
        if (data.name) setUserName(data.name);
        if (data.learningStyle) setSelectedLearningStyle(data.learningStyle);
        addNotification("Profile Updated", result.message || "Profile updated successfully!", "success");
        return { success: true, message: result.message };
    } catch (err) {
        console.error("Profile update error:", err);
        return { success: false, message: "An unexpected error occurred." };
    }
  };

  const handleRequestPasswordReset = async (email: string): Promise<{ success: boolean; message?: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL_FRONTEND}/request-password-reset`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });
        const data = await response.json();
        if (!response.ok) {
            return { success: false, message: data.error || "Failed to request password reset." };
        }
        setEmailForPasswordReset(email); 
        addNotification("Password Reset Requested", data.message, "info");
        return { success: true, message: data.message };
    } catch (err) {
        console.error("Error requesting password reset:", err);
        return { success: false, message: "An unexpected error occurred." };
    }
  };

  const handleSubmitResetPassword = async (): Promise<{ success: boolean; message?: string }> => {
    addNotification("Check Your Email", "Please use the link sent to your email by Supabase to reset your password.", "info");
    setCurrentView('login');
    setEmailForPasswordReset(null); 
    return { success: true, message: "Password reset is handled via the link sent to your email." };
  };

  // --- Activity & Other Handlers ---
  const recordActivity = useCallback((timeSpentMinutes = 1) => {
    if (!uid) return;
    
    setUserProgress(prev => {
      const today = new Date().toISOString().split('T')[0];
      let newStreak = prev.learningStreak;
      
      // Update streak
      if (prev.lastActivityDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (prev.lastActivityDate === yesterday.toISOString().split('T')[0]) {
          newStreak++;
        } else {
          newStreak = 1;
        }
        
        // Show streak notification every 5 days
        if (newStreak > 0 && newStreak % 5 === 0) {
          addNotification(
            "Great Streak!", 
            `You're on a ${newStreak}-day learning streak! Keep it up!`, 
            'success', 
            'progress'
          );
        }
      } else if (prev.lastActivityDate === today && prev.learningStreak === 0) {
        newStreak = 1;
      }

      // Update study time
      const newStudyTime = prev.studyTimeMinutes + timeSpentMinutes;
      
      // Show milestone notifications
      if (newStudyTime >= 60 && prev.studyTimeMinutes < 60) {
        addNotification(
          "Study Milestone!", 
          "You've completed 1 hour of learning! Keep going!", 
          'success', 
          'progress'
        );
      } else if (newStudyTime >= 300 && prev.studyTimeMinutes < 300) {
        addNotification(
          "Amazing Progress!", 
          "You've completed 5 hours of learning! You're doing great!", 
          'success', 
          'progress'
        );
      }

      return {
        ...prev,
        lastActivityDate: today,
        learningStreak: newStreak,
        studyTimeMinutes: newStudyTime
      };
    });
  }, [uid, addNotification]);

  const aiTutorInitialMessage: ChatMessage = {
    id: 'ai-tutor-prompt-0',
    sender: 'ai',
    text: `I see you're focusing on ${selectedSubject}, ${userName}. Need help with a topic or a practice problem?`,
    timestamp: new Date(),
    avatar: <SparklesIcon className="w-10 h-10 text-sky-400 rounded-full p-2 bg-slate-700" />,
    isProactiveSuggestion: true,
  };
  
  // --- Effects for View Changes & Initial Load ---
  useEffect(() => {
    if (uid && notifications.length === 0 && userName !== "Learner") { 
        const alreadyWelcomedThisSession = notifications.some(n => n.title.includes("Welcome Back"));
        if (!alreadyWelcomedThisSession) {
             addNotification("Welcome Back!", `Ready to learn, ${userName}? Your learning style is set to ${selectedLearningStyle}. Check your dashboard.`, 'info', 'dashboard');
        }
    }
  }, [uid, userName, selectedLearningStyle, notifications.length, addNotification]); 

  useEffect(() => {
    setAiError(null);
    setResourceFetchError(null);
    setNoteGenerationError(null);
  }, [currentView]);

  useEffect(() => {
    if (uid && currentView === 'topicDetail' && selectedSubject && selectedTopicForDetail && !isFetchingResources && !fetchedLearningResources) {
      setResourceTopicQuery(selectedTopicForDetail.title);
      handleFetchLearningResources(selectedTopicForDetail.title);
    }
  }, [currentView, selectedSubject, selectedTopicForDetail, uid]);

  useEffect(() => {
    if (uid && currentView === 'chat_assistant' && chatMessages.length === 0 ) {
        const welcomeMessage: ChatMessage = {
            id: `system-welcome-${Date.now()}`,
            sender: 'ai',
            text: `Hello ${userName}! I'm ${APP_NAME}, your AI tutor for ${selectedSubject}. Your learning style is set to ${selectedLearningStyle}. How can I help you today?`,
            timestamp: new Date(),
        };
        setChatMessages([welcomeMessage]);
        chatHistoryRef.current = [];
    }
  }, [currentView, selectedSubject, selectedLearningStyle, userName, uid]);

  // --- Core AI Interaction Handlers (Chat, Quiz, Resources, Notes) ---
  const handleSendMessage = useCallback(async () => {
    if (!userInput.trim() || !uid) return;
    recordActivity(2);

    const newUserMessage: ChatMessage = {
      id: Date.now().toString(), 
      sender: 'user', 
      text: userInput, 
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, newUserMessage]);
    
    const historyForBackend: { role: "user" | "model"; parts: {text: string}[] }[] = chatMessages
      .filter(msg => msg.sender === 'user' || msg.sender === 'ai') 
      .map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text.split("\n\nSources:")[0].trim() }] 
      }));
    
    setUserInput('');
    setIsAiLoading(true);
    setAiError(null);

    try {
      const response = await getAIResponseStream(
        historyForBackend,
        userInput,
        selectedSubject,
        selectedLearningStyle,
        useGoogleSearch
      );

      const aiResponseMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.textChunk,
        timestamp: new Date(),
      };
      
      setChatMessages(prev => [...prev, aiResponseMessage]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      setAiError(message);
      setChatMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        sender: 'system', 
        text: `Error: ${message}`, 
        timestamp: new Date() 
      }]);
    } finally {
      setIsAiLoading(false);
    }
  }, [userInput, selectedSubject, selectedLearningStyle, useGoogleSearch, chatMessages, recordActivity, uid]);

  const handleGenerateQuiz = useCallback(async () => {
    if (!quizTopic.trim() || !uid) {
      setAiError("Please enter a topic for the quiz.");
      return;
    }
    setIsGeneratingQuiz(true);
    setCurrentQuiz(null);
    setQuizResults(null);
    setAiError(null);

    try {
      const questions = await generateQuiz(
        selectedSubject,
        quizTopic,
        numQuizQuestions,
        selectedLearningStyle
      );
      setCurrentQuiz(questions.map(q => ({ ...q, userAnswerIndex: undefined })));
      recordActivity(3);
    } catch (error) {
      console.error("Error generating quiz:", error);
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      setAiError(`Quiz generation failed: ${message}`);
    } finally {
      setIsGeneratingQuiz(false);
    }
  }, [selectedSubject, quizTopic, numQuizQuestions, recordActivity, uid, selectedLearningStyle]);

  const handleQuizSubmit = useCallback(() => {
    if (!currentQuiz || !uid) return;
    
    let score = 0;
    currentQuiz.forEach(q => {
      if (q.userAnswerIndex === q.correctOptionIndex) score++;
    });

    // Calculate mastery level based on score
    const masteryLevel = score / currentQuiz.length >= 0.7 ? 'mastered' : 'learning';
    
    setQuizResults({ score, total: currentQuiz.length });
    
    // Record activity and update progress
    recordActivity(5); // 5 minutes for completing a quiz
    
    // Update user progress
    setUserProgress(prev => {
      const newHistory = [...prev.quizScoresHistory, { 
        score, 
        total: currentQuiz.length, 
        subject: selectedSubject, 
        topic: quizTopic, 
        date: new Date().toISOString() 
      }];

      // Update concepts mastered
      let newConceptsMastered = prev.conceptsMastered;
      if (masteryLevel === 'mastered') {
        newConceptsMastered++;
      }

      // Update subject progress
      const newSubjectsData = { ...prev.subjects };
      const currentProgress = newSubjectsData[selectedSubject]?.progress || 0;
      const progressIncrement = masteryLevel === 'mastered' ? 15 : 5;
      
      newSubjectsData[selectedSubject] = {
        ...newSubjectsData[selectedSubject],
        progress: Math.min(100, currentProgress + progressIncrement)
      };

      return {
        ...prev,
        quizScoresHistory: newHistory,
        conceptsMastered: newConceptsMastered,
        subjects: newSubjectsData,
        studyTimeMinutes: prev.studyTimeMinutes + 5 // Add 5 minutes for quiz completion
      };
    });

    // Show appropriate notification
    addNotification(
      "Quiz Completed!", 
      `You scored ${score}/${currentQuiz.length} on the ${quizTopic || selectedSubject} quiz. ${
        masteryLevel === 'mastered' 
          ? 'Great job! You\'ve mastered this concept!' 
          : 'Keep practicing to master this concept!'
      }`, 
      masteryLevel === 'mastered' ? "success" : "info", 
      "progress"
    );
  }, [currentQuiz, selectedSubject, quizTopic, recordActivity, addNotification, uid]);

  const handleFetchLearningResources = useCallback(async (topicToFetch?: string) => {
    const currentTopic = topicToFetch || resourceTopicQuery;
    if (!currentTopic.trim() || !uid) {
      setResourceFetchError("Please enter a topic to find resources.");
      setFetchedLearningResources(null);
      return;
    }

    setIsFetchingResources(true);
    setFetchedLearningResources(null);
    setResourceFetchError(null);
    setAiError(null);
    
    try {
      console.log('Fetching resources for:', {
        subject: selectedSubject,
        topic: currentTopic,
        learningStyle: selectedLearningStyle
      });

      const resources = await getLearningResources(
        selectedSubject,
        selectedLearningStyle,
        currentTopic
      );

      if (!resources) {
        throw new Error('No resources returned');
      }

      // Validate the resources structure
      if (
        !Array.isArray(resources.videoSuggestions) ||
        !Array.isArray(resources.visualAids) ||
        !Array.isArray(resources.furtherReading)
      ) {
        throw new Error('Invalid resources format');
      }

      console.log('Resources fetched successfully:', resources);
      setFetchedLearningResources(resources);
      recordActivity(3); // Record 3 minutes for viewing resources

    } catch (error) {
      console.error("Error fetching learning resources:", error);
      let errorMessage = 'Failed to fetch resources. ';
      
      if (error instanceof Error) {
        if (error.message.includes('JSON')) {
          errorMessage += 'There was an error processing the resources. Please try again.';
        } else if (error.message.includes('network')) {
          errorMessage += 'Please check your internet connection and try again.';
        } else {
          errorMessage += error.message;
        }
      }
      
      setResourceFetchError(errorMessage);
      setFetchedLearningResources(null);
    } finally {
      setIsFetchingResources(false);
    }
  }, [selectedSubject, selectedLearningStyle, resourceTopicQuery, recordActivity, uid]);

  const handleGenerateNotes = useCallback(async () => {
    if (!noteGeneratorTopic.trim() || !uid) {
      setNoteGenerationError("Please enter a topic for the notes.");
      return;
    }
    setIsGeneratingNotes(true);
    setGeneratedNotes(null);
    setNoteGenerationError(null);
    recordActivity(4);

    try {
      // Store current auth state
      const currentUid = uid;
      
      const notes = await generateNotes(
        selectedSubject,
        noteGeneratorTopic,
        selectedLearningStyle,
        noteGeneratorKeywords
      );

      // Check if user is still authenticated
      if (currentUid !== uid) {
        throw new Error('Authentication state changed during note generation');
      }

      setGeneratedNotes(notes);
      addNotification("Notes Generated", `AI notes for "${noteGeneratorTopic}" are ready!`, "success", "noteGenerator");
    } catch (error) {
      console.error("Error generating notes:", error);
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      setNoteGenerationError(`Failed to generate notes: ${message}`);
      
      // If authentication error, redirect to login
      if (message.includes('Authentication state changed')) {
        setCurrentView('login');
        addNotification("Session Expired", "Please log in again to continue.", "error");
      }
    } finally {
      setIsGeneratingNotes(false);
    }
  }, [selectedSubject, noteGeneratorTopic, selectedLearningStyle, noteGeneratorKeywords, recordActivity, addNotification, uid]);

  // --- Dynamic Data Getters for Views ---
  const getDynamicStatsData = (): StatCardData[] => {
    const avgQuizScore = userProgress.quizScoresHistory.length > 0
      ? (userProgress.quizScoresHistory.reduce((acc, curr) => acc + (curr.score / curr.total), 0) / userProgress.quizScoresHistory.length) * 100
      : 0;
    const studyTimeHours = (userProgress.studyTimeMinutes / 60).toFixed(1);
    return [
      { id: 'streak', label: 'Learning Streak', value: `${userProgress.learningStreak} day${userProgress.learningStreak === 1 ? '' : 's'}`, icon: <FlameIcon className="w-8 h-8" />, color: 'text-red-400' },
      { id: 'mastered', label: 'Concepts Mastered', value: userProgress.conceptsMastered.toString(), icon: <TrophyIcon className="w-8 h-8" />, color: 'text-yellow-400' },
      { id: 'studyTime', label: 'Study Time', value: `${studyTimeHours}h`, icon: <ClockIcon className="w-8 h-8" />, color: 'text-purple-400' },
      { id: 'quizScore', label: 'Avg. Quiz Score', value: `${avgQuizScore.toFixed(0)}%`, icon: <PresentationChartLineIcon className="w-8 h-8" />, color: 'text-green-400' },
    ];
  };

  const getDynamicSubjectsProgressData = (): SubjectProgress[] => {
    const subjectDetailsMap: Record<Subject, { tagline: string, icon?: React.ReactNode, colorAccent?: string, sampleTopics: string[], curriculumTopics?: SubjectCurriculumTopic[] }> = {
      [Subject.Maths]: { tagline: "Algebra, Calculus, Geometry & Statistics", icon: <AcademicCapIcon className="w-7 h-7 text-blue-400"/>, colorAccent:'bg-blue-900/30 border-blue-700', sampleTopics: subjectCurriculum[Subject.Maths].slice(0,3).map(t => t.title), curriculumTopics: subjectCurriculum[Subject.Maths]},
      [Subject.Physics]: { tagline: "Mechanics, Waves, Thermodynamics & Electromagnetism", icon: <CubeIcon className="w-7 h-7 text-purple-400"/>, colorAccent:'bg-purple-900/30 border-purple-700', sampleTopics: subjectCurriculum[Subject.Physics].slice(0,3).map(t => t.title), curriculumTopics: subjectCurriculum[Subject.Physics]},
      [Subject.Chemistry]: { tagline: "Atomic Structure, Bonding, Reactions & Stoichiometry", icon: <LightBulbIcon className="w-7 h-7 text-green-400"/>, colorAccent:'bg-green-900/30 border-green-700', sampleTopics: subjectCurriculum[Subject.Chemistry].slice(0,3).map(t => t.title), curriculumTopics: subjectCurriculum[Subject.Chemistry]},
      [Subject.Biology]: { tagline: "Cell Biology, Genetics, Ecology & Human Anatomy", icon: <BookOpenIcon className="w-7 h-7 text-yellow-400"/>, colorAccent:'bg-yellow-900/30 border-yellow-700', sampleTopics: subjectCurriculum[Subject.Biology].slice(0,3).map(t => t.title), curriculumTopics: subjectCurriculum[Subject.Biology]},
      [Subject.Coding]: { tagline: "Python, JavaScript, Data Structures & Algorithms", icon: <SparklesIcon className="w-7 h-7 text-red-400"/>, colorAccent:'bg-red-900/30 border-red-700', sampleTopics: subjectCurriculum[Subject.Coding].slice(0,3).map(t => t.title), curriculumTopics: subjectCurriculum[Subject.Coding]},
    };
    return Object.values(Subject).map(subj => {
      const progressData = userProgress.subjects[subj] || initialSubjectProgressData(subj);
      const displayDetails = subjectDetailsMap[subj];
      return {
        id: subj, name: subj, tagline: displayDetails.tagline, progress: progressData.progress,
        nextTopic: progressData.nextTopic, icon: displayDetails.icon, colorAccent: displayDetails.colorAccent,
        sampleTopics: displayDetails.sampleTopics, curriculumTopics: displayDetails.curriculumTopics,
      };
    });
  };

  // --- Navigation ---
  const handleNavigateToSubjectDetail = (subject: Subject) => {
    setSelectedSubject(subject); setSelectedTopicForDetail(null); setFetchedLearningResources(null); setResourceFetchError(null); setCurrentView('subjectDetail');
  };
  const handleNavigateToTopicDetail = (subject: Subject, topic: SubjectCurriculumTopic) => {
    setSelectedSubject(subject); setSelectedTopicForDetail(topic); setResourceTopicQuery(topic.title); setFetchedLearningResources(null); setResourceFetchError(null); setCurrentView('topicDetail');
  };
  const handleNavigate = (view: View | 'logout') => {
    if (view === 'logout') { handleLogout(); } 
    else {
       if (view !== 'topicDetail' && view !== 'subjectDetail') { setSelectedTopicForDetail(null); setResourceTopicQuery(''); setFetchedLearningResources(null); } 
       else if (view === 'subjectDetail' && currentView !== 'topicDetail') { setSelectedTopicForDetail(null); }
       if (view !== 'noteGenerator') { setGeneratedNotes(null); setNoteGenerationError(null); }
       if (view !== 'forgotPassword' && view !== 'resetPassword') { setEmailForPasswordReset(null); }
       setCurrentView(view);
    }
  };

  // --- Notification Management ---
  const dismissNotification = useCallback((id: string) => { setNotifications(prev => prev.filter(n => n.id !== id)); }, []);
  const markAllNotificationsAsRead = useCallback(() => { setNotifications(prev => prev.map(n => ({ ...n, read: true }))); }, []);

  // --- View Rendering ---
  const renderView = () => {
    const isAuthenticated = !!uid; 

    // Handle auth callback route
    if (window.location.pathname === '/auth/callback') {
      return <AuthCallback />;
    }

    if (!isAuthenticated) {
      switch (currentView) {
        case 'welcome': return <WelcomeView onGetStarted={() => setCurrentView('login')} />;
        case 'signUp': return <ModernSignUpView onSignUp={handleSignUp} onNavigateToLogin={() => setCurrentView('login')} />;
        case 'forgotPassword': return <ForgotPasswordView onRequestPasswordReset={handleRequestPasswordReset} onNavigateToLogin={() => setCurrentView('login')} />;
        case 'resetPassword': return <ResetPasswordView emailForReset={emailForPasswordReset} onSubmitResetPassword={handleSubmitResetPassword} onNavigateToLogin={() => setCurrentView('login')} />;
        case 'login': default: return <ModernLoginView onLogin={handleLogin} onNavigateToSignUp={() => setCurrentView('signUp')} onNavigateToForgotPassword={() => setCurrentView('forgotPassword')} />;
      }
    }

    // Authenticated views
    switch (currentView) {
      case 'dashboard': return <DashboardView userName={userName} statsData={getDynamicStatsData()} subjectsProgressData={getDynamicSubjectsProgressData()} selectedLearningStyle={selectedLearningStyle} onLearningStyleChange={(newStyle) => handleUpdateProfile({learningStyle: newStyle})} learningStyleOptions={Object.values(LearningStyle)} aiTutorMessage={aiTutorInitialMessage} onStartLearningWithAI={() => setCurrentView('chat_assistant')} onSubjectCardClick={handleNavigateToSubjectDetail} onAITutorWidgetClick={() => setCurrentView('chat_assistant')} />;
      case 'chat_assistant': return <ChatView 
        chatMessages={chatMessages} 
        userInput={userInput} 
        onUserInput={setUserInput} 
        onSendMessage={handleSendMessage} 
        isAiLoading={isAiLoading} 
        aiError={aiError} 
        useGoogleSearch={useGoogleSearch} 
        onToggleGoogleSearch={() => setUseGoogleSearch(prev => !prev)} 
        selectedSubject={selectedSubject} 
        selectedLearningStyle={selectedLearningStyle} 
      />;
      case 'quizzes': return <QuizView selectedSubject={selectedSubject} onSelectedSubjectChange={setSelectedSubject} subjectOptions={Object.values(Subject)} quizTopic={quizTopic} onQuizTopicChange={setQuizTopic} numQuizQuestions={numQuizQuestions} onNumQuizQuestionsChange={setNumQuizQuestions} onGenerateQuiz={handleGenerateQuiz} isGeneratingQuiz={isGeneratingQuiz} currentQuiz={currentQuiz} onQuizAnswer={(qIdx, aIdx) => { setCurrentQuiz(prevQuiz => { if (!prevQuiz) return null; const updatedQuiz = [...prevQuiz]; updatedQuiz[qIdx] = { ...updatedQuiz[qIdx], userAnswerIndex: aIdx }; return updatedQuiz; }); }} onSubmitQuiz={handleQuizSubmit} quizResults={quizResults} onRetakeQuiz={() => {setCurrentQuiz(null); setQuizResults(null); setQuizTopic('');}} aiError={aiError} setAiError={setAiError} />;
      case 'subjects': return <SubjectsListingView subjectsData={getDynamicSubjectsProgressData()} onViewSubjectDetail={handleNavigateToSubjectDetail} />;
      case 'subjectDetail': { const subjectData = getDynamicSubjectsProgressData().find(s => s.id === selectedSubject); if (!subjectData) return <div>Subject not found.</div>; return <SubjectDetailView subject={subjectData} onSelectTopic={(topic) => handleNavigateToTopicDetail(subjectData.id, topic)} />; }
      case 'topicDetail': return <ResourcesView selectedSubject={selectedSubject} selectedLearningStyle={selectedLearningStyle} resourceTopicQuery={selectedTopicForDetail?.title || resourceTopicQuery} onResourceTopicQueryChange={setResourceTopicQuery} onFetchLearningResources={() => handleFetchLearningResources(selectedTopicForDetail?.title || resourceTopicQuery)} isFetchingResources={isFetchingResources} fetchedLearningResources={fetchedLearningResources} resourceFetchError={resourceFetchError} onPlayVideo={(videoId) => setPlayingVideoId(videoId)} isPreloadedTopic={!!selectedTopicForDetail} currentTopicDetail={selectedTopicForDetail} />;
      case 'progress': return <ProgressView userProgress={userProgress} />;
      case 'noteGenerator': return <NoteGeneratorView selectedSubject={selectedSubject} onSelectedSubjectChange={setSelectedSubject} subjectOptions={Object.values(Subject)} selectedLearningStyle={selectedLearningStyle} noteTopic={noteGeneratorTopic} onNoteTopicChange={setNoteGeneratorTopic} noteKeywords={noteGeneratorKeywords} onNoteKeywordsChange={setNoteGeneratorKeywords} onGenerateNotes={handleGenerateNotes} isGeneratingNotes={isGeneratingNotes} generatedNotes={generatedNotes} noteGenerationError={noteGenerationError} setNoteGenerationError={setNoteGenerationError} />;
      case 'profile': return <ProfileView user={{ name: userName, email: userEmail || "" }} currentLearningStyle={selectedLearningStyle} learningStyleOptions={Object.values(LearningStyle)} onUpdateProfile={handleUpdateProfile} onLogout={handleLogout} />;
      default: setCurrentView('dashboard'); return <DashboardView userName={userName} statsData={getDynamicStatsData()} subjectsProgressData={getDynamicSubjectsProgressData()} selectedLearningStyle={selectedLearningStyle} onLearningStyleChange={(newStyle) => handleUpdateProfile({learningStyle: newStyle})} learningStyleOptions={Object.values(LearningStyle)} aiTutorMessage={aiTutorInitialMessage} onStartLearningWithAI={() => setCurrentView('chat_assistant')} onSubjectCardClick={handleNavigateToSubjectDetail} onAITutorWidgetClick={() => setCurrentView('chat_assistant')} />;
    }
  };
  const isAuthenticated = !!uid; 

  return (
    <QueryClientProvider client={queryClient}>
      <div className={`flex flex-col min-h-screen text-slate-100 selection:bg-sky-500 selection:text-white ${!isAuthenticated ? 'bg-slate-950' : 'bg-slate-900'}`}>
        <ToastProvider />
        {isAuthenticated && (
            <Header 
              appName={APP_NAME} 
              userName={userName} 
              currentView={currentView} 
              onNavigate={handleNavigate} 
              notifications={notifications} 
              onDismissNotification={dismissNotification} 
              onMarkAllNotificationsAsRead={markAllNotificationsAsRead} 
            />
        )}
        <main className={`flex-1 overflow-y-auto ${!isAuthenticated ? 'flex items-center justify-center' : 'bg-slate-900/50'}`} 
              style={isAuthenticated ? { backgroundImage: 'radial-gradient(circle at top left, #1e293b, #0f172a 70%)'} : {}}>
          <div className={isAuthenticated ? "min-h-full" : ""}>
            {renderView()}
          </div>
        </main>
        {isAuthenticated && <Footer />}
        {playingVideoId && <VideoPlayerModal videoId={playingVideoId} onClose={() => setPlayingVideoId(null)} />}
      </div>
    </QueryClientProvider>
  );
};

export default App;