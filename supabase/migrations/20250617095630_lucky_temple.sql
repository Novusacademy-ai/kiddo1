/*
# Complete Supabase Database Schema for Novus Academy AI

This migration creates the complete database schema for Novus Academy AI, including:

1. New Tables
   - `user_profiles` - User profile information (name, learning style, preferences)
   - `user_progress` - Learning progress tracking (streaks, study time, quiz scores)
   - `chat_history` - AI chat conversation history
   - `learning_styles` - Reference table for learning style descriptions
   - `subjects` - Reference table for subjects and curriculum
   - `quiz_attempts` - Quiz attempt records and scores
   - `notes` - AI-generated notes storage

2. Security
   - Enable RLS on all tables
   - Add policies for user data access control
   - Create secure triggers for user registration

3. Storage
   - Create storage buckets for avatars, documents, learning materials
   - Add storage policies for file access control

4. Reference Data
   - Insert learning styles with descriptions
   - Insert subjects with curriculum topics
*/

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

-- =====================================================
-- CREATE TRIGGERS
-- =====================================================

-- Trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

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
        {"id": "geometry-shapes", "title": "Basic Geometry Shapes", "description": "Properties of circles, triangles, and quadrilaterals."},
        {"id": "calculus-derivatives", "title": "Calculus: Derivatives", "description": "Understanding rates of change and differentiation."},
        {"id": "calculus-integrals", "title": "Calculus: Integrals", "description": "Area under curves and accumulation of change."},
        {"id": "statistics-basics", "title": "Statistics Basics", "description": "Mean, median, mode, and data analysis."},
        {"id": "matrices", "title": "Matrices", "description": "Matrix operations and applications."},
        {"id": "complex-numbers", "title": "Complex Numbers", "description": "Working with imaginary and complex numbers."}
    ]'::jsonb),
    ('Physics', 'Mechanics, Waves, Thermodynamics & Electromagnetism', '[
        {"id": "newtons-laws", "title": "Newtons Laws of Motion", "description": "Understanding force, mass, and acceleration."},
        {"id": "work-energy-power", "title": "Work, Energy, and Power", "description": "Concepts of energy transformation and conservation."},
        {"id": "simple-circuits", "title": "Simple Electric Circuits", "description": "Ohms Law, series and parallel circuits."},
        {"id": "wave-properties", "title": "Wave Properties", "description": "Amplitude, wavelength, frequency, and wave speed."},
        {"id": "thermodynamics-intro", "title": "Introduction to Thermodynamics", "description": "Heat, temperature, and energy transfer."},
        {"id": "quantum-basics", "title": "Quantum Physics Basics", "description": "Introduction to quantum mechanics and particle behavior."},
        {"id": "relativity", "title": "Relativity", "description": "Special and general relativity concepts."},
        {"id": "optics", "title": "Optics", "description": "Light behavior, reflection, and refraction."},
        {"id": "magnetism", "title": "Magnetism", "description": "Magnetic fields and electromagnetic induction."},
        {"id": "nuclear-physics", "title": "Nuclear Physics", "description": "Atomic structure and nuclear reactions."}
    ]'::jsonb),
    ('Chemistry', 'Atomic Structure, Bonding, Reactions & Stoichiometry', '[
        {"id": "atomic-structure", "title": "Atomic Structure", "description": "Protons, neutrons, electrons, and isotopes."},
        {"id": "periodic-table", "title": "The Periodic Table", "description": "Trends and properties of elements."},
        {"id": "chemical-bonding", "title": "Chemical Bonding", "description": "Ionic, covalent, and metallic bonds."},
        {"id": "stoichiometry", "title": "Stoichiometry", "description": "Mole concepts and balancing equations."},
        {"id": "acids-bases", "title": "Acids and Bases", "description": "pH, and properties of acids and bases."},
        {"id": "organic-chemistry", "title": "Organic Chemistry", "description": "Carbon compounds and their reactions."},
        {"id": "thermochemistry", "title": "Thermochemistry", "description": "Heat changes in chemical reactions."},
        {"id": "electrochemistry", "title": "Electrochemistry", "description": "Chemical reactions and electricity."},
        {"id": "kinetics", "title": "Chemical Kinetics", "description": "Reaction rates and mechanisms."},
        {"id": "equilibrium", "title": "Chemical Equilibrium", "description": "Dynamic balance in reactions."}
    ]'::jsonb),
    ('Biology', 'Cell Biology, Genetics, Ecology & Human Anatomy', '[
        {"id": "cell-biology", "title": "Cell Structure and Function", "description": "Organelles and their roles."},
        {"id": "photosynthesis", "title": "Photosynthesis", "description": "How plants create energy."},
        {"id": "genetics-mendelian", "title": "Mendelian Genetics", "description": "Principles of inheritance."},
        {"id": "human-anatomy-digestive", "title": "Human Digestive System", "description": "Organs and processes of digestion."},
        {"id": "ecology-ecosystems", "title": "Ecosystem Dynamics", "description": "Interactions within ecosystems."},
        {"id": "evolution", "title": "Evolution", "description": "Natural selection and species adaptation."},
        {"id": "biochemistry", "title": "Biochemistry", "description": "Chemical processes in living organisms."},
        {"id": "microbiology", "title": "Microbiology", "description": "Study of microorganisms."},
        {"id": "immunology", "title": "Immunology", "description": "Immune system and disease defense."},
        {"id": "neuroscience", "title": "Neuroscience", "description": "Nervous system and brain function."}
    ]'::jsonb),
    ('Coding', 'Python, JavaScript, Data Structures & Algorithms', '[
        {"id": "python-variables", "title": "Python: Variables & Data Types", "description": "Fundamental building blocks in Python."},
        {"id": "js-dom", "title": "JavaScript: DOM Manipulation", "description": "Interacting with web pages."},
        {"id": "html-css-basics", "title": "HTML & CSS Basics", "description": "Structure and styling of web content."},
        {"id": "control-flow", "title": "Control Flow (Loops & Conditionals)", "description": "Making decisions in code."},
        {"id": "intro-oop", "title": "Introduction to OOP Concepts", "description": "Objects, classes, and encapsulation."},
        {"id": "data-structures", "title": "Data Structures", "description": "Arrays, linked lists, trees, and graphs."},
        {"id": "algorithms", "title": "Algorithms", "description": "Sorting, searching, and algorithm complexity."},
        {"id": "web-development", "title": "Web Development", "description": "Full-stack development concepts."},
        {"id": "database-design", "title": "Database Design", "description": "SQL, NoSQL, and data modeling."},
        {"id": "software-architecture", "title": "Software Architecture", "description": "Design patterns and system design."}
    ]'::jsonb)
ON CONFLICT (name) DO UPDATE SET curriculum_topics = EXCLUDED.curriculum_topics;

-- =====================================================
-- STORAGE BUCKETS AND POLICIES
-- =====================================================

-- Create storage buckets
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
    ])
ON CONFLICT (id) DO NOTHING;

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