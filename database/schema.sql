-- YouthConnect Database Schema
-- Complete schema for the talent discovery platform

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================
-- AUTHENTICATION & USER MANAGEMENT
-- ==============================

-- Extends Supabase auth.users table
CREATE TABLE public.users (
    id UUID REFERENCES auth.users PRIMARY KEY,
    email VARCHAR NOT NULL UNIQUE,
    role VARCHAR CHECK (role IN ('youth', 'business', 'university', 'guardian')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_verified BOOLEAN DEFAULT FALSE,
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles with role-specific data
CREATE TABLE public.profiles (
    id UUID REFERENCES public.users PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    location VARCHAR(100), -- Canadian cities + "Remote"
    phone VARCHAR(20),
    date_of_birth DATE,
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    website_url TEXT,
    skills TEXT[], -- Array: ["Python", "React", "Social Media", "Robotics"]
    experience_level VARCHAR CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
    availability VARCHAR CHECK (availability IN ('internship', 'part_time', 'project_based', 'full_time')),
    is_remote_ready BOOLEAN DEFAULT FALSE,
    hourly_rate_min INTEGER, -- CAD per hour
    hourly_rate_max INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- YOUTH TALENT PROJECTS
-- ==============================

-- Youth talent projects and portfolios
CREATE TABLE public.projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    project_type VARCHAR CHECK (project_type IN ('personal', 'academic', 'professional', 'competition')),
    technologies TEXT[], -- ["React", "Node.js", "Python"]
    start_date DATE,
    end_date DATE,
    project_url TEXT,
    github_url TEXT,
    demo_url TEXT,
    images TEXT[], -- Array of image URLs
    video_url TEXT, -- Optional demo video
    challenges_faced TEXT,
    solutions_implemented TEXT,
    outcomes_achieved TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Professional and academic references
CREATE TABLE public.references (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users NOT NULL,
    reference_name VARCHAR(100) NOT NULL,
    reference_title VARCHAR(100),
    company_organization VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(20),
    relationship VARCHAR(50) CHECK (relationship IN ('teacher', 'supervisor', 'employer', 'mentor', 'coach')),
    reference_text TEXT,
    skills_endorsed TEXT[], -- Skills this reference can vouch for
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- BUSINESS & UNIVERSITY PROFILES
-- ==============================

-- Business profiles for companies/organizations
CREATE TABLE public.business_profiles (
    id UUID REFERENCES public.users PRIMARY KEY,
    company_name VARCHAR(200) NOT NULL,
    industry VARCHAR(100),
    company_size VARCHAR(50) CHECK (company_size IN ('1-10', '11-50', '51-200', '201-1000', '1000+')),
    website_url TEXT,
    description TEXT,
    headquarters_location VARCHAR(100),
    hiring_budget_range VARCHAR(50),
    typical_project_size VARCHAR(50),
    preferred_skills TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- University/college profiles
CREATE TABLE public.university_profiles (
    id UUID REFERENCES public.users PRIMARY KEY,
    institution_name VARCHAR(200) NOT NULL,
    department VARCHAR(100),
    verification_status VARCHAR CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    official_email VARCHAR(255),
    institution_type VARCHAR(50) CHECK (institution_type IN ('university', 'college', 'technical_institute')),
    location VARCHAR(100),
    programs_offered TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- GUARDIAN OVERSIGHT & MINOR PROTECTION
-- ==============================

-- Guardian oversight for minors (under 18)
CREATE TABLE public.guardian_relationships (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    guardian_id UUID REFERENCES public.users NOT NULL,
    youth_id UUID REFERENCES public.users NOT NULL,
    relationship_type VARCHAR(50) CHECK (relationship_type IN ('parent', 'legal_guardian', 'teacher')),
    is_approved BOOLEAN DEFAULT FALSE,
    oversight_level VARCHAR CHECK (oversight_level IN ('full', 'limited', 'notification_only')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(guardian_id, youth_id)
);

-- ==============================
-- TALENT DISCOVERY & BOOKMARKING
-- ==============================

-- Bookmarking system for businesses/universities
CREATE TABLE public.bookmarks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users NOT NULL,
    bookmarked_user_id UUID REFERENCES public.users NOT NULL,
    notes TEXT, -- Private notes about the bookmarked talent
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, bookmarked_user_id)
);

-- ==============================
-- AI CHATBOT & SUPPORT SYSTEM
-- ==============================

-- AI chatbot interactions for improvement
CREATE TABLE public.chat_interactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users,
    session_id VARCHAR(100), -- For anonymous users
    question TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    response_time_ms INTEGER,
    was_helpful BOOLEAN,
    escalated_to_human BOOLEAN DEFAULT FALSE,
    escalation_reason TEXT,
    language VARCHAR(10) DEFAULT 'en', -- 'en' or 'fr'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Support tickets for complex issues
CREATE TABLE public.support_tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users,
    ticket_type VARCHAR CHECK (ticket_type IN ('technical', 'safety', 'account', 'billing', 'general')),
    priority VARCHAR CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')) DEFAULT 'open',
    assigned_to VARCHAR(100),
    resolution TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- ==============================
-- ANALYTICS & TRACKING
-- ==============================

-- Platform analytics and usage tracking
CREATE TABLE public.platform_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users,
    event_type VARCHAR(50) NOT NULL, -- 'profile_view', 'search', 'contact', 'signup'
    event_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- INDEXES FOR PERFORMANCE
-- ==============================

-- User and profile indexes
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_users_created_at ON public.users(created_at);
CREATE INDEX idx_profiles_skills ON public.profiles USING GIN(skills);
CREATE INDEX idx_profiles_location ON public.profiles(location);
CREATE INDEX idx_profiles_experience_level ON public.profiles(experience_level);
CREATE INDEX idx_profiles_availability ON public.profiles(availability);

-- Project indexes
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_technologies ON public.projects USING GIN(technologies);
CREATE INDEX idx_projects_is_featured ON public.projects(is_featured);
CREATE INDEX idx_projects_created_at ON public.projects(created_at);

-- Search indexes for full-text search
CREATE INDEX idx_profiles_search ON public.profiles USING GIN(
    to_tsvector('english', 
        COALESCE(first_name, '') || ' ' || 
        COALESCE(last_name, '') || ' ' || 
        COALESCE(bio, '') || ' ' ||
        COALESCE(location, '')
    )
);

CREATE INDEX idx_projects_search ON public.projects USING GIN(
    to_tsvector('english', 
        COALESCE(title, '') || ' ' || 
        COALESCE(description, '')
    )
);

-- Analytics indexes
CREATE INDEX idx_analytics_user_id ON public.platform_analytics(user_id);
CREATE INDEX idx_analytics_event_type ON public.platform_analytics(event_type);
CREATE INDEX idx_analytics_created_at ON public.platform_analytics(created_at);

-- ==============================
-- ROW LEVEL SECURITY (RLS)
-- ==============================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.university_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_analytics ENABLE ROW LEVEL SECURITY;

-- ==============================
-- RLS POLICIES
-- ==============================

-- Users table policies
CREATE POLICY "Public users viewable by authenticated users" ON public.users
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own record" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Profiles table policies
CREATE POLICY "Public profiles viewable by authenticated users" ON public.profiles
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Minor protection policy
CREATE POLICY "Minor protection: limited visibility for under 18" ON public.profiles
    FOR SELECT USING (
        auth.role() = 'authenticated' AND
        (date_part('year', age(date_of_birth)) >= 18 OR 
         auth.uid() = id OR
         EXISTS (SELECT 1 FROM guardian_relationships 
                WHERE youth_id = profiles.id AND guardian_id = auth.uid() AND is_approved = true))
    );

-- Projects table policies
CREATE POLICY "Youth can manage own projects" ON public.projects
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public projects viewable by authenticated users" ON public.projects
    FOR SELECT USING (auth.role() = 'authenticated');

-- References table policies
CREATE POLICY "Users can manage own references" ON public.references
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "References viewable by authenticated users" ON public.references
    FOR SELECT USING (auth.role() = 'authenticated');

-- Business profiles policies
CREATE POLICY "Business can manage own profile" ON public.business_profiles
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "Business profiles viewable by authenticated users" ON public.business_profiles
    FOR SELECT USING (auth.role() = 'authenticated');

-- University profiles policies
CREATE POLICY "University can manage own profile" ON public.university_profiles
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "University profiles viewable by authenticated users" ON public.university_profiles
    FOR SELECT USING (auth.role() = 'authenticated');

-- Guardian relationships policies
CREATE POLICY "Guardians can manage their relationships" ON public.guardian_relationships
    FOR ALL USING (auth.uid() = guardian_id OR auth.uid() = youth_id);

-- Bookmarks policies
CREATE POLICY "Users can manage own bookmarks" ON public.bookmarks
    FOR ALL USING (auth.uid() = user_id);

-- Chat interactions policies
CREATE POLICY "Users can view own chat interactions" ON public.chat_interactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat interactions" ON public.chat_interactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Support tickets policies
CREATE POLICY "Users can manage own support tickets" ON public.support_tickets
    FOR ALL USING (auth.uid() = user_id);

-- Analytics policies (admin only for viewing, users can insert their own)
CREATE POLICY "Users can insert own analytics" ON public.platform_analytics
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==============================
-- FUNCTIONS
-- ==============================

-- Function to calculate age
CREATE OR REPLACE FUNCTION calculate_age(birth_date DATE)
RETURNS INTEGER AS $$
BEGIN
    RETURN DATE_PART('year', AGE(birth_date));
END;
$$ LANGUAGE plpgsql;

-- Function to check if user is minor
CREATE OR REPLACE FUNCTION is_minor(birth_date DATE)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN calculate_age(birth_date) < 18;
END;
$$ LANGUAGE plpgsql;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==============================
-- TRIGGERS
-- ==============================

-- Auto-update updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_tickets_updated_at BEFORE UPDATE ON public.support_tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================
-- STORAGE BUCKETS
-- ==============================

-- Storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public) VALUES 
    ('avatars', 'avatars', true),
    ('project-images', 'project-images', true),
    ('documents', 'documents', false);

-- Storage policies
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Project images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'project-images');

CREATE POLICY "Users can upload project images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'project-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can access their own documents" ON storage.objects
    FOR SELECT USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own documents" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ==============================
-- INITIAL DATA
-- ==============================

-- Insert some sample Canadian cities for location options
CREATE TABLE IF NOT EXISTS public.canadian_cities (
    id SERIAL PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    province VARCHAR(2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO public.canadian_cities (city, province) VALUES
    ('Toronto', 'ON'),
    ('Vancouver', 'BC'),
    ('Montreal', 'QC'),
    ('Calgary', 'AB'),
    ('Ottawa', 'ON'),
    ('Edmonton', 'AB'),
    ('Mississauga', 'ON'),
    ('Winnipeg', 'MB'),
    ('Quebec City', 'QC'),
    ('Hamilton', 'ON'),
    ('Brampton', 'ON'),
    ('Surrey', 'BC'),
    ('Laval', 'QC'),
    ('Halifax', 'NS'),
    ('London', 'ON'),
    ('Markham', 'ON'),
    ('Vaughan', 'ON'),
    ('Gatineau', 'QC'),
    ('Saskatoon', 'SK'),
    ('Longueuil', 'QC'),
    ('Burnaby', 'BC'),
    ('Regina', 'SK'),
    ('Richmond', 'BC'),
    ('Richmond Hill', 'ON'),
    ('Oakville', 'ON');

-- Insert common skills for suggestions
CREATE TABLE IF NOT EXISTS public.skill_suggestions (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL,
    popularity_score INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO public.skill_suggestions (skill_name, category, popularity_score) VALUES
    -- Programming
    ('Python', 'Programming', 95),
    ('JavaScript', 'Programming', 90),
    ('React', 'Programming', 85),
    ('Node.js', 'Programming', 80),
    ('Java', 'Programming', 75),
    ('C++', 'Programming', 70),
    ('HTML/CSS', 'Programming', 88),
    ('TypeScript', 'Programming', 82),
    ('Go', 'Programming', 65),
    ('Rust', 'Programming', 60),
    
    -- Design
    ('Figma', 'Design', 85),
    ('Adobe Photoshop', 'Design', 80),
    ('Adobe Illustrator', 'Design', 75),
    ('Sketch', 'Design', 70),
    ('UI/UX Design', 'Design', 90),
    ('Graphic Design', 'Design', 85),
    ('Web Design', 'Design', 88),
    ('Branding', 'Design', 70),
    
    -- Digital Marketing
    ('Social Media Marketing', 'Marketing', 90),
    ('Content Creation', 'Marketing', 85),
    ('Google Analytics', 'Marketing', 75),
    ('SEO', 'Marketing', 80),
    ('Video Editing', 'Marketing', 82),
    ('Photography', 'Marketing', 78),
    ('Instagram Marketing', 'Marketing', 88),
    ('TikTok Marketing', 'Marketing', 85),
    
    -- Other Skills
    ('3D Modeling', 'Technical', 65),
    ('Arduino', 'Technical', 70),
    ('Robotics', 'Technical', 75),
    ('Game Development', 'Technical', 78),
    ('Mobile App Development', 'Technical', 80),
    ('Data Analysis', 'Technical', 82),
    ('Machine Learning', 'Technical', 75),
    ('Public Speaking', 'Soft Skills', 85),
    ('Leadership', 'Soft Skills', 88),
    ('Project Management', 'Soft Skills', 80);

COMMENT ON DATABASE postgres IS 'YouthConnect - Talent Discovery Platform Database';