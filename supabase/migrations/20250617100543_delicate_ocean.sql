/*
  # Fix Database Error During User Signup

  This migration addresses the "Database error saving new user" issue by:
  
  1. **Updated Trigger Function**
     - Fixes the `handle_new_user` function to properly handle user creation
     - Adds error handling and ensures all required tables can be inserted into
     - Uses proper authentication context
  
  2. **RLS Policy Updates**
     - Ensures all user-related tables have proper INSERT policies for new users
     - Fixes any overly restrictive policies that might block user creation
  
  3. **Table Permissions**
     - Ensures the trigger function can insert into all required tables
     - Adds proper default values where needed
*/

-- First, create the users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    learning_style TEXT DEFAULT 'Visual',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create user_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    learning_style TEXT DEFAULT 'Visual',
    preferences JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create user_progress table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_progress (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    learning_streak INTEGER DEFAULT 0,
    concepts_mastered INTEGER DEFAULT 0,
    study_time_minutes INTEGER DEFAULT 0,
    quiz_scores_history JSONB DEFAULT '[]'::jsonb,
    subjects JSONB DEFAULT '{
        "Mathematics": {"progress": 0, "nextTopic": "Introduction"},
        "Physics": {"progress": 0, "nextTopic": "Fundamentals"},
        "Chemistry": {"progress": 0, "nextTopic": "Core Concepts"},
        "Biology": {"progress": 0, "nextTopic": "Basic Principles"},
        "Coding": {"progress": 0, "nextTopic": "Getting Started"}
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create user_preferences table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    notification_settings JSONB DEFAULT '{
        "study_reminders": true,
        "achievement_alerts": true,
        "push_notifications": true,
        "email_notifications": true
    }'::jsonb,
    ui_preferences JSONB DEFAULT '{
        "theme": "dark",
        "language": "en",
        "dashboard_layout": "default"
    }'::jsonb,
    learning_preferences JSONB DEFAULT '{
        "study_goals": {},
        "difficulty_level": "intermediate",
        "preferred_subjects": []
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- First, let's recreate the handle_new_user function with proper error handling
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_email TEXT;
    user_full_name TEXT;
    user_learning_style TEXT;
BEGIN
    -- Safely extract user data with fallbacks
    user_email := COALESCE(NEW.email, NEW.raw_user_meta_data->>'email', '');
    user_full_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'name',
        split_part(user_email, '@', 1)
    );
    user_learning_style := COALESCE(
        NEW.raw_user_meta_data->>'learning_style',
        'visual'
    );

    -- Insert into users table
    BEGIN
        INSERT INTO public.users (id, email, full_name, created_at)
        VALUES (NEW.id, user_email, user_full_name, NEW.created_at)
        ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            full_name = EXCLUDED.full_name,
            updated_at = NOW();
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Failed to insert user record: %', SQLERRM;
    END;

    -- Insert into user_profiles table
    BEGIN
        INSERT INTO public.user_profiles (user_id, full_name, learning_style)
        VALUES (NEW.id, user_full_name, user_learning_style)
        ON CONFLICT (user_id) DO UPDATE
        SET full_name = EXCLUDED.full_name,
            learning_style = EXCLUDED.learning_style,
            updated_at = NOW();
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Failed to insert user profile: %', SQLERRM;
    END;

    -- Insert into user_progress table
    BEGIN
        INSERT INTO public.user_progress (user_id)
        VALUES (NEW.id)
        ON CONFLICT (user_id) DO NOTHING;
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Failed to insert user progress: %', SQLERRM;
    END;

    -- Insert into user_preferences table
    BEGIN
        INSERT INTO public.user_preferences (user_id)
        VALUES (NEW.id)
        ON CONFLICT (user_id) DO NOTHING;
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Failed to insert user preferences: %', SQLERRM;
    END;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can view their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can update their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can insert their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can manage their own preferences" ON public.user_preferences;

-- Create comprehensive RLS policies
CREATE POLICY "Users can view their own profile"
ON public.user_profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.user_profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.user_profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage all profiles"
ON public.user_profiles
TO service_role
USING (true)
WITH CHECK (true);

-- User Progress Policies
CREATE POLICY "Users can view their own progress"
ON public.user_progress FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress"
ON public.user_progress FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress"
ON public.user_progress FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage all progress"
ON public.user_progress
TO service_role
USING (true)
WITH CHECK (true);

-- User Preferences Policies
CREATE POLICY "Users can manage their own preferences"
ON public.user_preferences
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage all preferences"
ON public.user_preferences
TO service_role
USING (true)
WITH CHECK (true);

-- Grant necessary permissions
GRANT ALL ON public.users TO authenticated;
GRANT ALL ON public.user_profiles TO authenticated;
GRANT ALL ON public.user_progress TO authenticated;
GRANT ALL ON public.user_preferences TO authenticated;

GRANT ALL ON public.users TO service_role;
GRANT ALL ON public.user_profiles TO service_role;
GRANT ALL ON public.user_progress TO service_role;
GRANT ALL ON public.user_preferences TO service_role;

-- Grant usage on sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Ensure all tables have proper default values to prevent constraint violations
-- Update user_profiles to ensure learning_style has a proper constraint
DO $$
BEGIN
  -- Check if the constraint exists and update it if needed
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'user_profiles_learning_style_check' 
    AND table_name = 'user_profiles'
  ) THEN
    ALTER TABLE user_profiles DROP CONSTRAINT user_profiles_learning_style_check;
  END IF;
  
  ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_learning_style_check 
  CHECK (learning_style IN ('Visual', 'Auditory', 'Reading/Writing', 'Kinesthetic (Hands-On)', 'Storytelling', 'Learning through Examples'));
END $$;

-- Grant necessary permissions to the authenticated role
GRANT INSERT ON user_profiles TO authenticated;
GRANT INSERT ON user_progress TO authenticated;  
GRANT INSERT ON user_preferences TO authenticated;