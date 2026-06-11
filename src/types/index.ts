export type LegalMode = "own_brand" | "fictional_brand" | "brand_study";

export type ProjectStatus =
  | "draft"
  | "concept_generating"
  | "concept_ready"
  | "video_generating"
  | "video_ready"
  | "published"
  | "failed";

export type GenerationStatus = "pending" | "generating" | "completed" | "failed";

export type AssetType =
  | "scene_video"
  | "voiceover"
  | "subtitle"
  | "final_video"
  | "thumbnail";

export interface Project {
  id: string;
  user_id: string;
  brand_name: string;
  brand_description: string;
  audience: string;
  goal: string;
  tone: string;
  visual_style: string;
  legal_mode: LegalMode;
  output_format: string;
  status: ProjectStatus;
  safety_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StoryboardScene {
  scene_number: number;
  duration_seconds: number;
  visual_description: string;
  on_screen_text: string;
  voiceover_line: string;
  camera_notes: string;
}

export interface VideoPrompt {
  scene_number: number;
  prompt: string;
  negative_prompt?: string;
  duration_seconds: number;
}

export interface Generation {
  id: string;
  project_id: string;
  creative_brief: string | null;
  script: string | null;
  storyboard_json: StoryboardScene[] | null;
  video_prompts_json: VideoPrompt[] | null;
  voiceover_text: string | null;
  subtitle_srt: string | null;
  status: GenerationStatus;
  error_message: string | null;
  created_at: string;
}

export interface Asset {
  id: string;
  project_id: string;
  type: AssetType;
  provider: string | null;
  url: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface SharePage {
  id: string;
  project_id: string;
  slug: string;
  title: string;
  description: string | null;
  is_public: boolean;
  view_count: number;
  created_at: string;
}

export interface BrandBriefInput {
  brand_name: string;
  brand_description: string;
  audience: string;
  goal: string;
  tone: string;
  visual_style: string;
  output_format: string;
  legal_mode: LegalMode;
}

export interface SafetyCheckResult {
  is_risky: boolean;
  risks: string[];
  sanitized_input: BrandBriefInput;
  disclaimer_required: boolean;
  safety_notes: string;
}

export type GenerationStep =
  | "safety_check"
  | "creative_brief"
  | "script"
  | "storyboard"
  | "video_prompts"
  | "scene_videos"
  | "voiceover"
  | "subtitles"
  | "final_render"
  | "complete";

export interface GenerationProgressState {
  current_step: GenerationStep;
  completed_steps: GenerationStep[];
  progress_percent: number;
  message: string;
}
