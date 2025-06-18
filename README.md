
# Novus Academy AI: Personalized Learning Platform (Full-Stack with Firebase)

Novus Academy AI is an AI-powered platform designed to personalize education by adapting to individual learning styles. It offers assistance in various subjects, provides quizzes, helps generate notes, curates learning resources, and tracks user progress. This version includes a Python (Flask) backend that securely handles AI interactions and integrates with Google Firebase for authentication and database services.

## ✨ Core Features

*   **Firebase Authentication:** Secure user sign-up, login, and password reset (via Firebase-sent emails).
*   **Firestore Database:** Persistent storage for user profiles (name, email, learning style) and learning progress (quiz scores, study time, etc.).
*   **Optional Learning Style Selection at Sign-up:** Users can choose their preferred learning style when creating an account, or it defaults. This can be updated later in their profile.
*   **Personalized Dashboard:** At-a-glance overview of learning streak, concepts mastered, study time, and average quiz scores, all fetched from Firestore.
*   **Subject Exploration:** View subjects and their curriculum topics. Select a topic to get tailored learning resources.
*   **Secure AI Interactions via Backend:**
    *   **AI Chat Assistant:** Interactive AI tutor leveraging Google Gemini.
    *   **AI Quiz Generator:** Dynamically creates quizzes tailored to learning style.
    *   **AI Learning Resources:** Fetches video suggestions, visual aid ideas, etc., tailored to learning style.
    *   **AI Note Generator:** Creates structured study notes tailored to learning style.
    *   All calls to Google Gemini API are routed through the Python backend, protecting the API key.
*   **Progress Tracking:** Monitors quiz history and overall learning statistics, saved in Firestore.
*   **User Profile Management:** Users can update their display name and preferred learning style, saved to Firestore.
*   **Notification System:** In-app alerts for achievements, reminders, and important events.
*   **Simplified Password Policy:** Requires 8+ characters, uppercase, lowercase, and at least one number. (Symbol requirement removed).
*   **Responsive Design:** Modern dark theme, adapting to various screen sizes.
*   **Footer:** Includes copyright.

## 🛠️ Tech Stack

*   **Frontend:** React, TypeScript, Tailwind CSS
    *   **Client-Side Storage:** `localStorage` for user session UID persistence.
*   **Backend:** Python, Flask
    *   Handles all communication with the Google Gemini API.
    *   Interacts with Firebase for authentication and database operations.
*   **Database & Auth:** Google Firebase (Firestore for database, Firebase Authentication for users)
*   **AI Integration:** Google Gemini API (`google.generativeai` SDK on the backend, specifically using `GenerativeModel`)
*   **Deployment:** Vercel (for both frontend and Python serverless backend)
*   **Dependencies:**
    *   Frontend: Served via CDN using an import map in `index.html`.
    *   Backend: Python dependencies listed in `api/requirements.txt`.

## 🚀 Getting Started: Local Development (Full-Stack)

Follow these steps to set up and run Novus Academy AI (Frontend + Backend with Firebase) on your local machine.

**Prerequisites:**
*   Node.js (for `vercel dev`)
*   Python 3.8+ (for the backend)
*   Git
*   A Google Firebase Project (see Step 2)

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
    cd YOUR_REPOSITORY_NAME
    ```

2.  **Set Up Google Firebase Project:**
    *   Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project (or use an existing one).
    *   **Enable Authentication:** In your Firebase project, go to "Authentication" (under Build), click "Get started", and enable the "Email/Password" sign-in provider.
    *   **Enable Firestore Database:** Go to "Firestore Database" (under Build), click "Create database".
        *   Start in **Production mode** (recommended).
        *   Choose a Firestore location (e.g., `us-central`).
        *   **Security Rules:** For initial development, you can set permissive rules. Go to Firestore Database > Rules and set:
            ```
            rules_version = '2';
            service cloud.firestore {
              match /databases/{database}/documents {
                // Allow read/write access for authenticated users for users collection
                match /users/{userId} {
                  allow read, write: if request.auth != null && request.auth.uid == userId;
                }
                // Allow read/write access for authenticated users for userProgress collection
                 match /userProgress/{userId} {
                  allow read, write: if request.auth != null && request.auth.uid == userId;
                }
              }
            }
            ```
            **Important:** Review and tighten these rules before going to production with real users.
    *   **Generate Service Account Key:**
        *   In your Firebase project, go to "Project settings" (click the gear icon ⚙️).
        *   Select the "Service accounts" tab.
        *   Click "Generate new private key" and confirm. A JSON file will be downloaded. **Keep this file secure and do not commit it to your repository.**

3.  **Set Up Environment Variables for Backend:**
    *   Navigate to the `api/` directory: `cd api`
    *   Create a `.env` file by copying the example: `cp .env.example .env` (If `.env.example` is not present, create `api/.env`).
    *   Edit `api/.env`:
        ```env
        API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
        FIREBASE_ADMIN_SDK_CONFIG_BASE64="YOUR_BASE64_ENCODED_FIREBASE_SERVICE_ACCOUNT_JSON_CONTENT"
        # PORT=5001 # Optional
        ```
        *   Replace `YOUR_ACTUAL_GEMINI_API_KEY` with your Google Gemini API key.
        *   **For `FIREBASE_ADMIN_SDK_CONFIG_BASE64`:**
            1.  Open the JSON service account file you downloaded from Firebase.
            2.  Copy its entire content.
            3.  Encode this content as a Base64 string. You can use an online tool or command line:
                *   Linux/macOS: `base64 -w 0 path/to/your-service-account-file.json`
                *   PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("path\to\your-service-account-file.json"))`
            4.  Paste the resulting single-line Base64 string as the value for `FIREBASE_ADMIN_SDK_CONFIG_BASE64`.
    *   **Important:** Ensure `api/.env` is in your `.gitignore` file.

4.  **Set Up and Run the Python Backend (via Vercel CLI for best results):**
    *   Navigate to your project's **root directory**.
    *   Install Vercel CLI globally (if you haven't already): `npm install -g vercel`
    *   Run the Vercel development server:
        ```bash
        vercel dev
        ```
    This command will:
    *   Read your `vercel.json`.
    *   Start your Python Flask backend (from the `api` directory), making environment variables from `api/.env` available to it locally.
    *   Serve your frontend static files.
    *   Proxy API calls from the frontend (to `/api/...`) to your local Python backend.
    *   Typically starts on `http://localhost:3000`.

5.  **Access in Browser:**
    Open your web browser and navigate to `http://localhost:3000` (or the address provided by `vercel dev`). You should now be able to sign up, log in, and use features that interact with Firebase.

## 🌐 Deployment to Vercel (Full-Stack with Firebase)

1.  **Prerequisites:**
    *   Ensure your project code (including the `api` directory, `requirements.txt`, and `vercel.json`) is pushed to a GitHub repository.
    *   You have completed Step 2 (Firebase Project Setup) from the local development instructions.

2.  **Vercel Project Setup:**
    *   **Sign Up/Login:** Go to [vercel.com](https://www.vercel.com/) and connect your GitHub account.
    *   **New Project:** From your Vercel dashboard, click "Add New..." > "Project".
    *   Import your Novus Academy AI Git repository from GitHub.
    *   Vercel should automatically detect the Python API in the `api` folder and the static frontend. It will use `vercel.json` for build and routing configuration.

3.  **Configure Environment Variables on Vercel:**
    *   In your Vercel project settings, navigate to "Settings" > "Environment Variables".
    *   **Google Gemini API Key:**
        *   **Name:** `gemini_api_key` (as referenced by `@gemini_api_key` in `vercel.json`)
        *   **Value:** `YOUR_GEMINI_API_KEY`
    *   **Firebase Service Account Key (Base64 Encoded):**
        *   **Name:** `firebase_service_account_b64` (as referenced by `@firebase_service_account_b64` in `vercel.json`, which then maps to `FIREBASE_ADMIN_SDK_CONFIG_BASE64` for your Python code)
        *   **Value:** Paste the **Base64 encoded string** of your Firebase service account JSON file's content (see Step 3 of local setup for how to encode).
    *   Ensure these variables are available for the Production environment (and Preview/Development if needed).

4.  **Deploy:**
    *   Vercel will usually trigger a deployment automatically when you push to your connected branch (e.g., `main`).
    *   You can also manually trigger deployments from the Vercel dashboard.

5.  **Access Your Deployed App:**
    *   Vercel will provide you with a public URL (e.g., `your-app-name.vercel.app`).

## 🔐 Authentication & Data Flow

*   **User Authentication:** Handled by Firebase Authentication. Sign-up, login, and password resets (via Firebase-sent email links) are managed through Firebase.
*   **User Data:** Profiles (name, email, learning style) and user progress are stored in Firebase Firestore.
*   **API Key Security:** The Google Gemini API key is stored securely as a backend environment variable on Vercel and is never exposed to the frontend.
*   **"Forgot Password" Flow:**
    1.  User requests a password reset by providing their email.
    2.  The backend calls Firebase Authentication, which (when using client SDKs or Firebase console flows) sends a secure password reset link to the user's email. For our backend initiated flow, it confirms the request.
    3.  The user clicks this link and resets their password on a Firebase-hosted page (or a custom domain you configure in Firebase).
    4.  The `ResetPasswordView` in the frontend is simplified, as the actual reset mechanism is handled by Firebase.

## 📁 Project Structure Overview

```
/
├── api/                  # Python Flask Backend
│   ├── index.py          # Flask app, API routes for AI & Firebase
│   ├── requirements.txt  # Python dependencies (Flask, firebase-admin, google-generativeai)
│   └── .env.example      # Example for API_KEY and FIREBASE_ADMIN_SDK_CONFIG_BASE64
├── components/           # React UI components
│   ├── common/
│   ├── dashboard/
│   ├── icons/
│   ├── layout/           # Header, Footer
│   └── views/
├── services/             # Frontend service (geminiService.ts - calls backend)
├── types.ts
├── constants.ts
├── authUtils.ts          # Deprecated mock frontend authentication utilities
├── App.tsx
├── index.html
├── index.tsx
├── metadata.json
├── vercel.json           # Vercel deployment configuration
├── .gitignore
└── README.md             # This file
```

## 📝 License

This project is not currently under a specific open-source license. All rights are reserved by the creator unless otherwise specified.
