
export enum Subject {
  Maths = "Mathematics",
  Physics = "Physics",
  Chemistry = "Chemistry",
  Biology = "Biology",
  Coding = "Coding",
}

export enum LearningStyle {
  Visual = "Visual",
  Auditory = "Auditory",
  ReadingWriting = "Reading/Writing",
  Kinesthetic = "Kinesthetic (Hands-On)",
  Storytelling = "Storytelling",
  Examples = "Learning through Examples",
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai" | "system";
  text: string;
  timestamp: Date;
  avatar?: React.ReactNode; // For AI Tutor widget
  isProactiveSuggestion?: boolean; // For AI Tutor widget styling
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  userAnswerIndex?: number;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  retrievedContext?: {
    uri: string;
    title: string;
  };
}

// New types for Learning Resources
export interface VideoResource {
  titleOrQuery: string;
  keywords: string[];
  searchUrl?: string; // Optional: A direct search URL
  videoId?: string; // Optional: YouTube video ID for direct embedding
}

export interface VisualAidResource {
  type: string; // e.g., "Graph", "3D Model", "Diagram"
  description: string;
}

export interface ReadingResource {
  concept: string;
}

export interface FetchedLearningResources {
  videoSuggestions?: VideoResource[];
  visualAids?: VisualAidResource[];
  furtherReading?: ReadingResource[];
  // Potentially add mainExplanation: string here if AI is to generate it
}

// For new UI structure
export type View =
  | 'welcome'
  | 'login'
  | 'signUp'
  | 'forgotPassword' // New
  | 'resetPassword'  // New
  | 'dashboard'
  | 'subjects'
  | 'subjectDetail'
  | 'topicDetail'
  | 'quizzes'
  | 'progress'
  | 'chat_assistant'
  | 'noteGenerator'
  | 'profile';

export interface StatCardData {
  id: string;
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string; // Tailwind color class e.g. text-red-400
}

export interface SubjectCurriculumTopic {
  id: string; // e.g., "linear-equations"
  title: string; // e.g., "Linear Equations"
  description?: string; // Short description
}

export interface SubjectProgress {
  id: Subject;
  name: string;
  tagline: string; // e.g., "Algebra & Calculus"
  progress: number; // 0-100
  nextTopic: string;
  icon?: React.ReactNode; // Optional: specific icon for subject
  colorAccent?: string; // Tailwind class for card accents, e.g., 'border-blue-500' or 'bg-blue-100'
  sampleTopics?: string[]; // Used in SubjectsListingView
  curriculumTopics?: SubjectCurriculumTopic[]; // Used in SubjectDetailView - a more structured list
}

// For dynamic progress tracking
export interface QuizScoreRecord {
  score: number;
  total: number;
  subject: Subject; // To track which subject the quiz was for
  date: string; // ISO date string
  topic?: string; // Optional: topic of the quiz
}

export interface UserProgress {
  learningStreak: number;
  lastActivityDate: string | null; // ISO date string YYYY-MM-DD
  conceptsMastered: number;
  studyTimeMinutes: number;
  quizScoresHistory: QuizScoreRecord[];
  subjects: Record<Subject, SubjectProgressData>;
}

export interface SubjectProgressData {
  progress: number;
  nextTopic: string;
}

// For Note Generator
export interface GeneratedNotes {
    title: string;
    notes: string;
    summary?: string;
    keywords?: string[];
}

// For Sign Up
export interface UserSignUpData {
  name: string;
  email: string;
  password: string;
  learningStyle: LearningStyle; // Added learning style
}

// For Login
export interface UserLoginData {
  email: string;
  password: string;
}

// For Profile Update
export interface UserProfileUpdateData {
  name?: string;
  learningStyle?: LearningStyle;
  // avatar?: string; // Could be a URL or identifier for a pre-defined avatar
}

// For Password Reset
export interface ResetPasswordData {
  email: string;
  code: string; // Kept for structure, though Firebase link flow makes it less direct
  newPassword: string;
}


// For Notifications
export interface AppNotification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'reminder' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  link?: View; // Optional: view to navigate to when notification is clicked
  linkData?: { subject?: Subject, topicId?: string }; // Data for the linked view
}
