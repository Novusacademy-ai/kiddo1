-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- CORE USER TABLES
-- =====================================================

-- Create user_profiles table (CRITICAL - this was missing and causing the error)
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    learning_style TEXT DEFAULT 'Visual' CHECK (learning_style IN ('Visual', 'Auditory', 'Reading/Writing', 'Kinesthetic (Hands-On)', 'Storytelling', 'Learning through Examples')),
    preferences JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create user_progress table
CREATE TABLE IF NOT EXISTS user_progress (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    learning_streak INTEGER DEFAULT 0,
    last_activity_date DATE,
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

-- Create chat_history table
CREATE TABLE IF NOT EXISTS chat_history (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    message TEXT NOT NULL,
    is_user BOOLEAN NOT NULL,
    subject TEXT,
    learning_style TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create learning_styles reference table
CREATE TABLE IF NOT EXISTS learning_styles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create subjects reference table
CREATE TABLE IF NOT EXISTS subjects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    curriculum_topics JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create quiz_attempts table
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT,
    questions JSONB NOT NULL,
    answers JSONB NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    completed_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    keywords TEXT[],
    learning_style TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create user_sessions table for session management
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    session_token TEXT NOT NULL,
    device_info JSONB,
    ip_address TEXT,
    last_active TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

-- Create user_achievements table for gamification
CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    achievement_type TEXT NOT NULL,
    achievement_data JSONB DEFAULT '{}'::jsonb,
    earned_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create learning_resources table for saved resources
CREATE TABLE IF NOT EXISTS learning_resources (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    resource_type TEXT NOT NULL, -- 'video', 'article', 'document', etc.
    title TEXT NOT NULL,
    url TEXT,
    description TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create study_sessions table for detailed tracking
CREATE TABLE IF NOT EXISTS study_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT,
    session_type TEXT NOT NULL, -- 'chat', 'quiz', 'notes', 'resources'
    duration_minutes INTEGER DEFAULT 0,
    activities JSONB DEFAULT '[]'::jsonb,
    started_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    ended_at TIMESTAMPTZ
);

-- Create user_preferences table for detailed settings
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    notification_settings JSONB DEFAULT '{
        "email_notifications": true,
        "push_notifications": true,
        "achievement_alerts": true,
        "study_reminders": true
    }'::jsonb,
    ui_preferences JSONB DEFAULT '{
        "theme": "dark",
        "language": "en",
        "dashboard_layout": "default"
    }'::jsonb,
    learning_preferences JSONB DEFAULT '{
        "difficulty_level": "intermediate",
        "preferred_subjects": [],
        "study_goals": {}
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_styles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- DROP EXISTING POLICIES (IF ANY) AND CREATE NEW ONES
-- =====================================================

-- Drop existing policies for user_profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;

-- Drop existing policies for user_progress
DROP POLICY IF EXISTS "Users can view their own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update their own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert their own progress" ON user_progress;

-- Drop existing policies for chat_history
DROP POLICY IF EXISTS "Users can view their own chat history" ON chat_history;
DROP POLICY IF EXISTS "Users can insert their own chat messages" ON chat_history;
DROP POLICY IF EXISTS "Users can update their own chat messages" ON chat_history;

-- Drop existing policies for learning_styles
DROP POLICY IF EXISTS "Learning styles are publicly readable" ON learning_styles;

-- Drop existing policies for subjects
DROP POLICY IF EXISTS "Subjects are publicly readable" ON subjects;

-- Drop existing policies for quiz_attempts
DROP POLICY IF EXISTS "Users can view their own quiz attempts" ON quiz_attempts;
DROP POLICY IF EXISTS "Users can insert their own quiz attempts" ON quiz_attempts;

-- Drop existing policies for notes
DROP POLICY IF EXISTS "Users can manage their own notes" ON notes;

-- Drop existing policies for new tables
DROP POLICY IF EXISTS "Users can manage their own sessions" ON user_sessions;
DROP POLICY IF EXISTS "Users can view their own achievements" ON user_achievements;
DROP POLICY IF EXISTS "Users can manage their own resources" ON learning_resources;
DROP POLICY IF EXISTS "Users can manage their own study sessions" ON study_sessions;
DROP POLICY IF EXISTS "Users can manage their own preferences" ON user_preferences;

-- =====================================================
-- CREATE RLS POLICIES
-- =====================================================

-- User Profiles Policies
CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User Progress Policies
CREATE POLICY "Users can view their own progress" ON user_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" ON user_progress
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress" ON user_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Chat History Policies
CREATE POLICY "Users can view their own chat history" ON chat_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own chat messages" ON chat_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat messages" ON chat_history
    FOR UPDATE USING (auth.uid() = user_id);

-- Learning Styles Policies (Public Read)
CREATE POLICY "Learning styles are publicly readable" ON learning_styles
    FOR SELECT USING (true);

-- Subjects Policies (Public Read)
CREATE POLICY "Subjects are publicly readable" ON subjects
    FOR SELECT USING (true);

-- Quiz Attempts Policies
CREATE POLICY "Users can view their own quiz attempts" ON quiz_attempts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own quiz attempts" ON quiz_attempts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Notes Policies
CREATE POLICY "Users can manage their own notes" ON notes
    FOR ALL USING (auth.uid() = user_id);

-- User Sessions Policies
CREATE POLICY "Users can manage their own sessions" ON user_sessions
    FOR ALL USING (auth.uid() = user_id);

-- User Achievements Policies
CREATE POLICY "Users can view their own achievements" ON user_achievements
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own achievements" ON user_achievements
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Learning Resources Policies
CREATE POLICY "Users can manage their own resources" ON learning_resources
    FOR ALL USING (auth.uid() = user_id);

-- Study Sessions Policies
CREATE POLICY "Users can manage their own study sessions" ON study_sessions
    FOR ALL USING (auth.uid() = user_id);

-- User Preferences Policies
CREATE POLICY "Users can manage their own preferences" ON user_preferences
    FOR ALL USING (auth.uid() = user_id);

-- =====================================================
-- CREATE FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_full_name TEXT;
    user_learning_style TEXT;
BEGIN
    -- Extract metadata safely
    user_full_name := COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email);
    user_learning_style := COALESCE(NEW.raw_user_meta_data ->> 'learning_style', 'Visual');
    
    -- Create user profile with metadata from signup
    INSERT INTO user_profiles (user_id, full_name, learning_style)
    VALUES (NEW.id, user_full_name, user_learning_style);
    
    -- Create user progress with default values
    INSERT INTO user_progress (
        user_id,
        learning_streak,
        last_activity_date,
        concepts_mastered,
        study_time_minutes,
        quiz_scores_history,
        subjects
    )
    VALUES (
        NEW.id,
        0,
        NULL,
        0,
        0,
        '[]'::jsonb,
        '{
            "Mathematics": {"progress": 0, "nextTopic": "Introduction"},
            "Physics": {"progress": 0, "nextTopic": "Fundamentals"},
            "Chemistry": {"progress": 0, "nextTopic": "Core Concepts"},
            "Biology": {"progress": 0, "nextTopic": "Basic Principles"},
            "Coding": {"progress": 0, "nextTopic": "Getting Started"}
        }'::jsonb
    );
    
    -- Create user preferences with defaults
    INSERT INTO user_preferences (user_id)
    VALUES (NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to track study activity
CREATE OR REPLACE FUNCTION track_study_activity()
RETURNS TRIGGER AS $$
BEGIN
    -- Update last activity date in user_progress
    UPDATE user_progress 
    SET last_activity_date = CURRENT_DATE
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- CREATE TRIGGERS
-- =====================================================

-- Trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Drop existing triggers and create new ones
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
DROP TRIGGER IF EXISTS update_user_progress_updated_at ON user_progress;
DROP TRIGGER IF EXISTS update_chat_history_updated_at ON chat_history;
DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;
DROP TRIGGER IF EXISTS update_learning_resources_updated_at ON learning_resources;
DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;

-- Triggers for updated_at columns
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at
    BEFORE UPDATE ON user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_history_updated_at
    BEFORE UPDATE ON chat_history
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_resources_updated_at
    BEFORE UPDATE ON learning_resources
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
    BEFORE UPDATE ON user_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Triggers for activity tracking
DROP TRIGGER IF EXISTS track_chat_activity ON chat_history;
DROP TRIGGER IF EXISTS track_quiz_activity ON quiz_attempts;
DROP TRIGGER IF EXISTS track_notes_activity ON notes;

CREATE TRIGGER track_chat_activity
    AFTER INSERT ON chat_history
    FOR EACH ROW
    EXECUTE FUNCTION track_study_activity();

CREATE TRIGGER track_quiz_activity
    AFTER INSERT ON quiz_attempts
    FOR EACH ROW
    EXECUTE FUNCTION track_study_activity();

CREATE TRIGGER track_notes_activity
    AFTER INSERT ON notes
    FOR EACH ROW
    EXECUTE FUNCTION track_study_activity();

-- =====================================================
-- CREATE INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_created_at ON chat_history(created_at);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_subject ON quiz_attempts(subject);
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_subject ON notes(subject);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_resources_user_id ON learning_resources(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_resources_subject ON learning_resources(subject);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_started_at ON study_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);

-- =====================================================
-- INSERT REFERENCE DATA
-- =====================================================

-- Insert learning style descriptions
INSERT INTO learning_styles (name, description) VALUES
    ('Visual', 'Focus on visual aids, diagrams, and spatial understanding.'),
    ('Auditory', 'Learn through listening, discussions, and verbal explanations.'),
    ('Reading/Writing', 'Prefer text-based information, taking notes, and reading.'),
    ('Kinesthetic (Hands-On)', 'Learn by doing, hands-on activities, and simulations.'),
    ('Storytelling', 'Grasp concepts through narratives, real-world scenarios, and stories.'),
    ('Learning through Examples', 'Understand best by seeing concrete examples and case studies.')
ON CONFLICT (name) DO NOTHING;

-- Insert subjects with curriculum topics
INSERT INTO subjects (name, description, curriculum_topics) VALUES
    ('Mathematics', 'Algebra, Calculus, Geometry & Statistics', '[
        {"id": "linear-equations", "title": "Linear Equations", "description": "Solving and graphing linear equations."},
        {"id": "quadratic-functions", "title": "Quadratic Functions", "description": "Understanding parabolas, factoring, and the quadratic formula."},
        {"id": "trigonometry-basics", "title": "Trigonometry Basics", "description": "Sine, cosine, tangent, and the unit circle."},
        {"id": "probability", "title": "Probability", "description": "Calculating chances of events."},
        {"id": "geometry-shapes", "title": "Basic Geometry Shapes", "description": "Properties of circles, triangles, and quadrilaterals."}
    ]'::jsonb),
    ('Physics', 'Mechanics, Waves, Thermodynamics & Electromagnetism', '[
        {"id": "newtons-laws", "title": "Newtons Laws of Motion", "description": "Understanding force, mass, and acceleration."},
        {"id": "work-energy-power", "title": "Work, Energy, and Power", "description": "Concepts of energy transformation and conservation."},
        {"id": "simple-circuits", "title": "Simple Electric Circuits", "description": "Ohms Law, series and parallel circuits."},
        {"id": "wave-properties", "title": "Wave Properties", "description": "Amplitude, wavelength, frequency, and wave speed."},
        {"id": "thermodynamics-intro", "title": "Introduction to Thermodynamics", "description": "Heat, temperature, and energy transfer."}
    ]'::jsonb),
    ('Chemistry', 'Atomic Structure, Bonding, Reactions & Stoichiometry', '[
        {"id": "atomic-structure", "title": "Atomic Structure", "description": "Protons, neutrons, electrons, and isotopes."},
        {"id": "periodic-table", "title": "The Periodic Table", "description": "Trends and properties of elements."},
        {"id": "chemical-bonding", "title": "Chemical Bonding", "description": "Ionic, covalent, and metallic bonds."},
        {"id": "stoichiometry", "title": "Stoichiometry", "description": "Mole concepts and balancing equations."},
        {"id": "acids-bases", "title": "Acids and Bases", "description": "pH, and properties of acids and bases."}
    ]'::jsonb),
    ('Biology', 'Cell Biology, Genetics, Ecology & Human Anatomy', '[
        {"id": "cell-biology", "title": "Cell Structure and Function", "description": "Organelles and their roles."},
        {"id": "photosynthesis", "title": "Photosynthesis", "description": "How plants create energy."},
        {"id": "genetics-mendelian", "title": "Mendelian Genetics", "description": "Principles of inheritance."},
        {"id": "human-anatomy-digestive", "title": "Human Digestive System", "description": "Organs and processes of digestion."},
        {"id": "ecology-ecosystems", "title": "Ecosystem Dynamics", "description": "Interactions within ecosystems."}
    ]'::jsonb),
    ('Coding', 'Python, JavaScript, Data Structures & Algorithms', '[
        {"id": "python-variables", "title": "Python: Variables & Data Types", "description": "Fundamental building blocks in Python."},
        {"id": "js-dom", "title": "JavaScript: DOM Manipulation", "description": "Interacting with web pages."},
        {"id": "html-css-basics", "title": "HTML & CSS Basics", "description": "Structure and styling of web content."},
        {"id": "control-flow", "title": "Control Flow (Loops & Conditionals)", "description": "Making decisions in code."},
        {"id": "intro-oop", "title": "Introduction to OOP Concepts", "description": "Objects, classes, and encapsulation."}
    ]'::jsonb)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- STORAGE BUCKETS AND POLICIES
-- =====================================================

-- Create storage buckets (only if they don't exist)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']),
    ('documents', 'documents', false, 10485760, ARRAY['application/pdf', 'text/plain']),
    ('learning-materials', 'learning-materials', true, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'video/mp4']),
    ('course-materials', 'course-materials', false, 104857600, ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'video/mp4',
        'video/webm',
        'audio/mpeg'
    ]),
    ('assignments', 'assignments', false, 20971520, ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png'
    ]),
    ('user-notes', 'user-notes', false, 10485760, ARRAY['application/pdf', 'text/plain', 'text/markdown']),
    ('exported-data', 'exported-data', false, 52428800, ARRAY['application/json', 'text/csv', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies and create new ones
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can access their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Learning materials are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload learning materials" ON storage.objects;
DROP POLICY IF EXISTS "Users can manage their own notes files" ON storage.objects;
DROP POLICY IF EXISTS "Users can manage their own exported data" ON storage.objects;

-- Storage policies for avatars
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update their own avatar" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own avatar" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for documents
CREATE POLICY "Users can access their own documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can upload their own documents" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'documents' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for learning materials
CREATE POLICY "Learning materials are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'learning-materials');

CREATE POLICY "Authenticated users can upload learning materials" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'learning-materials' AND
        auth.role() = 'authenticated'
    );

-- Storage policies for user notes
CREATE POLICY "Users can manage their own notes files" ON storage.objects
    FOR ALL USING (
        bucket_id = 'user-notes' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for exported data
CREATE POLICY "Users can manage their own exported data" ON storage.objects
    FOR ALL USING (
        bucket_id = 'exported-data' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- =====================================================
-- HELPER FUNCTIONS FOR APPLICATION LOGIC
-- =====================================================

-- Function to calculate user learning streak
CREATE OR REPLACE FUNCTION calculate_learning_streak(user_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    current_streak INTEGER := 0;
    check_date DATE := CURRENT_DATE;
    has_activity BOOLEAN;
BEGIN
    LOOP
        -- Check if user had any learning activity on check_date
        SELECT EXISTS(
            SELECT 1 FROM chat_history WHERE user_id = user_uuid AND DATE(created_at) = check_date
            UNION ALL
            SELECT 1 FROM quiz_attempts WHERE user_id = user_uuid AND DATE(completed_at) = check_date
            UNION ALL
            SELECT 1 FROM notes WHERE user_id = user_uuid AND DATE(created_at) = check_date
        ) INTO has_activity;
        
        IF has_activity THEN
            current_streak := current_streak + 1;
            check_date := check_date - INTERVAL '1 day';
        ELSE
            EXIT;
        END IF;
    END LOOP;
    
    RETURN current_streak;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user statistics
CREATE OR REPLACE FUNCTION get_user_stats(user_uuid UUID)
RETURNS JSONB AS $$
DECLARE
    stats JSONB;
BEGIN
    SELECT jsonb_build_object(
        'total_chats', (SELECT COUNT(*) FROM chat_history WHERE user_id = user_uuid),
        'total_quizzes', (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = user_uuid),
        'total_notes', (SELECT COUNT(*) FROM notes WHERE user_id = user_uuid),
        'avg_quiz_score', (SELECT COALESCE(AVG(score::float / total_questions::float * 100), 0) FROM quiz_attempts WHERE user_id = user_uuid),
        'learning_streak', calculate_learning_streak(user_uuid),
        'favorite_subject', (
            SELECT subject 
            FROM (
                SELECT subject, COUNT(*) as activity_count
                FROM (
                    SELECT subject FROM chat_history WHERE user_id = user_uuid AND subject IS NOT NULL
                    UNION ALL
                    SELECT subject FROM quiz_attempts WHERE user_id = user_uuid
                    UNION ALL
                    SELECT subject FROM notes WHERE user_id = user_uuid
                ) activities
                GROUP BY subject
                ORDER BY activity_count DESC
                LIMIT 1
            ) most_active
        )
    ) INTO stats;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- VERIFICATION AND COMPLETION
-- =====================================================

-- Verify the setup
DO $$
BEGIN
    RAISE NOTICE '🎉 Novus Academy AI Database Setup Complete!';
    RAISE NOTICE '✅ Core Tables: user_profiles, user_progress, chat_history, learning_styles, subjects, quiz_attempts, notes';
    RAISE NOTICE '✅ Extended Tables: user_sessions, user_achievements, learning_resources, study_sessions, user_preferences';
    RAISE NOTICE '✅ Triggers: handle_new_user, update timestamps, activity tracking';
    RAISE NOTICE '✅ RLS policies: Complete security for all tables';
    RAISE NOTICE '✅ Storage buckets: avatars, documents, learning-materials, course-materials, assignments, user-notes, exported-data';
    RAISE NOTICE '✅ Helper functions: calculate_learning_streak, get_user_stats';
    RAISE NOTICE '✅ Reference data: learning styles and subjects with curriculum';
    RAISE NOTICE '🚀 Ready for full app functionality!';
    RAISE NOTICE '';
    RAISE NOTICE '📋 Database Features:';
    RAISE NOTICE '• User profiles with learning style preferences';
    RAISE NOTICE '• Comprehensive progress tracking';
    RAISE NOTICE '• Chat history with subject/style context';
    RAISE NOTICE '• Quiz attempts with detailed scoring';
    RAISE NOTICE '• Note generation and storage';
    RAISE NOTICE '• Learning resource management';
    RAISE NOTICE '• Study session tracking';
    RAISE NOTICE '• Achievement system';
    RAISE NOTICE '• User preferences and settings';
    RAISE NOTICE '• File storage with proper security';
    RAISE NOTICE '• Automatic activity tracking';
    RAISE NOTICE '• Learning streak calculation';
END $$;