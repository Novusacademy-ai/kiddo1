
export const APP_NAME = "Novus Academy AI";
export const COPYRIGHT_NOTICE = `© ${new Date().getFullYear()} Novus Academy AI Tech. All rights reserved.`;
export const API_MODEL_TEXT = "gemini-2.5-flash-preview-04-17";
export const API_MODEL_IMAGE = "imagen-3.0-generate-002"; // Example, not used in this iteration

export const DEFAULT_SUBJECT = "Maths"; // Using string to match enum value representation later
export const DEFAULT_LEARNING_STYLE = "Visual"; // Using string for default selection

export const SUBJECT_COLORS: { [key: string]: string } = {
  Maths: "bg-blue-600 hover:bg-blue-700",
  Physics: "bg-purple-600 hover:bg-purple-700",
  Chemistry: "bg-green-600 hover:bg-green-700",
  Biology: "bg-yellow-500 hover:bg-yellow-600 text-slate-800",
  Coding: "bg-red-600 hover:bg-red-700",
};

export const LEARNING_STYLE_DESCRIPTIONS: { [key: string]: string } = {
  Visual: "Focus on visual aids, diagrams, and spatial understanding.",
  Auditory: "Learn through listening, discussions, and verbal explanations.",
  ReadingWriting: "Prefer text-based information, taking notes, and reading.",
  Kinesthetic: "Learn by doing, hands-on activities, and simulations.",
  Storytelling: "Grasp concepts through narratives, real-world scenarios, and stories.",
  Examples: "Understand best by seeing concrete examples and case studies.",
};

// MOCK_AUTH_SALT is deprecated as Firebase handles real hashing.
// export const MOCK_AUTH_SALT = "novusacademyai_very_secret_mock_salt_#@!";

// localStorage keys
export const LOCAL_STORAGE_USER_UID_KEY = 'novusacademyaiUserUid'; // For persisting session

// Deprecated localStorage keys (Firebase handles auth and data persistence via backend)
// export const LOCAL_STORAGE_USER_NAME_KEY = 'novusacademyaiUserName';
// export const LOCAL_STORAGE_USER_EMAIL_KEY = 'novusacademyaiUserEmail';
// export const LOCAL_STORAGE_USER_PASSWORD_HASH_KEY = 'novusacademyaiUserPasswordHash';
// export const LOCAL_STORAGE_IS_AUTHENTICATED_KEY = 'novusacademyaiIsAuthenticated';
// export const LOCAL_STORAGE_USER_PROGRESS_KEY = 'novusacademyaiUserProgress';
// export const LOCAL_STORAGE_LEARNING_STYLE_KEY = 'novusacademyaiUserLearningStyle';
    