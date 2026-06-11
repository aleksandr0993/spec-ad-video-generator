-- Spec Ad Video Generator — Initial Schema
-- Run via Supabase SQL editor or CLI

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  credits INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Legal / rights mode enum
CREATE TYPE legal_mode AS ENUM ('own_brand', 'fictional_brand', 'brand_study');

-- Project status enum
CREATE TYPE project_status AS ENUM (
  'draft',
  'concept_generating',
  'concept_ready',
  'video_generating',
  'video_ready',
  'published',
  'failed'
);

-- Generation status enum
CREATE TYPE generation_status AS ENUM (
  'pending',
  'generating',
  'completed',
  'failed'
);

-- Asset type enum
CREATE TYPE asset_type AS ENUM (
  'scene_video',
  'voiceover',
  'subtitle',
  'final_video',
  'thumbnail'
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  brand_description TEXT NOT NULL,
  audience TEXT NOT NULL,
  goal TEXT NOT NULL,
  tone TEXT NOT NULL,
  visual_style TEXT NOT NULL,
  legal_mode legal_mode NOT NULL DEFAULT 'fictional_brand',
  output_format TEXT NOT NULL DEFAULT '9:16',
  status project_status NOT NULL DEFAULT 'draft',
  safety_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Generations (creative output per project)
CREATE TABLE IF NOT EXISTS generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  creative_brief TEXT,
  script TEXT,
  storyboard_json JSONB,
  video_prompts_json JSONB,
  voiceover_text TEXT,
  subtitle_srt TEXT,
  status generation_status NOT NULL DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Assets (generated files metadata)
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type asset_type NOT NULL,
  provider TEXT,
  url TEXT NOT NULL,
  metadata_json JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Share pages
CREATE TABLE IF NOT EXISTS share_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN NOT NULL DEFAULT true,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Credit transactions
CREATE TYPE credit_transaction_type AS ENUM (
  'signup_bonus',
  'purchase',
  'generation_debit',
  'refund',
  'admin_adjustment'
);

CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  amount INTEGER NOT NULL,
  type credit_transaction_type NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_generations_project_id ON generations(project_id);
CREATE INDEX idx_assets_project_id ON assets(project_id);
CREATE INDEX idx_share_pages_slug ON share_pages(slug);
CREATE INDEX idx_credit_transactions_user_id ON credit_transactions(user_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  INSERT INTO credit_transactions (user_id, amount, type, description)
  VALUES (NEW.id, 10, 'signup_bonus', 'Welcome bonus credits');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own projects"
  ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE USING (auth.uid() = user_id);

-- Generations policies
CREATE POLICY "Users can view own generations"
  ON generations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = generations.project_id AND projects.user_id = auth.uid()
  ));
CREATE POLICY "Users can create own generations"
  ON generations FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = generations.project_id AND projects.user_id = auth.uid()
  ));
CREATE POLICY "Users can update own generations"
  ON generations FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = generations.project_id AND projects.user_id = auth.uid()
  ));

-- Assets policies
CREATE POLICY "Users can view own assets"
  ON assets FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = assets.project_id AND projects.user_id = auth.uid()
  ));
CREATE POLICY "Users can create own assets"
  ON assets FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = assets.project_id AND projects.user_id = auth.uid()
  ));

-- Share pages: public read, owner write
CREATE POLICY "Anyone can view public share pages"
  ON share_pages FOR SELECT USING (is_public = true);
CREATE POLICY "Owners can manage share pages"
  ON share_pages FOR ALL
  USING (EXISTS (
    SELECT 1 FROM projects WHERE projects.id = share_pages.project_id AND projects.user_id = auth.uid()
  ));

-- Credit transactions policies
CREATE POLICY "Users can view own credit transactions"
  ON credit_transactions FOR SELECT USING (auth.uid() = user_id);
