"use server";

import { createClient } from "@/lib/supabase/server";
import { runBrandSafetyCheck } from "@/lib/safety/brand-safety";
import { runConceptPipeline, runVideoPipeline } from "@/lib/generation/pipeline";
import { generateSlug } from "@/lib/utils";
import {
  isDemoMode,
  demoCreateProject,
  demoUpdateProject,
  demoGetProject,
  demoSaveGeneration,
  demoAddAsset,
  demoPublishSharePage,
  demoGetSharePage,
} from "@/lib/demo-store";
import type { BrandBriefInput } from "@/types";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from "uuid";

export async function createProject(input: BrandBriefInput) {
  const safety = runBrandSafetyCheck(input);
  const safeInput = safety.sanitized_input;

  if (isDemoMode()) {
    const project = demoCreateProject(safeInput, safety.safety_notes);
    return { project, safety };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("projects")
    .insert({
      user_id: user.id,
      brand_name: safeInput.brand_name,
      brand_description: safeInput.brand_description,
      audience: safeInput.audience,
      goal: safeInput.goal,
      tone: safeInput.tone,
      visual_style: safeInput.visual_style,
      legal_mode: safeInput.legal_mode,
      output_format: safeInput.output_format || "9:16",
      status: "draft",
      safety_notes: safety.safety_notes,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/create");
  return { project: data, safety };
}

export async function generateCreativeBrief(projectId: string) {
  if (isDemoMode()) {
    const data = demoGetProject(projectId);
    if (!data?.project) throw new Error("Project not found");

    demoUpdateProject(projectId, { status: "concept_generating" });
    const result = await runConceptPipeline(data.project);

    const generation = demoSaveGeneration({
      id: uuidv4(),
      project_id: projectId,
      creative_brief: result.creative_brief,
      script: result.script,
      storyboard_json: result.storyboard_json,
      video_prompts_json: result.video_prompts_json,
      voiceover_text: result.voiceover_text,
      subtitle_srt: null,
      status: "completed",
      error_message: null,
      created_at: new Date().toISOString(),
    });

    demoUpdateProject(projectId, {
      status: "concept_ready",
      brand_name: result.safety.sanitized_input.brand_name,
      brand_description: result.safety.sanitized_input.brand_description,
      legal_mode: result.safety.sanitized_input.legal_mode,
      safety_notes: result.safety.safety_notes,
    });

    revalidatePath(`/project/${projectId}`);
    return { generation, safety: result.safety };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (!project) throw new Error("Project not found");

  await supabase
    .from("projects")
    .update({ status: "concept_generating" })
    .eq("id", projectId);

  const result = await runConceptPipeline(project);

  const { data: generation, error } = await supabase
    .from("generations")
    .insert({
      project_id: projectId,
      creative_brief: result.creative_brief,
      script: result.script,
      storyboard_json: result.storyboard_json,
      video_prompts_json: result.video_prompts_json,
      voiceover_text: result.voiceover_text,
      status: "completed",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  await supabase
    .from("projects")
    .update({
      status: "concept_ready",
      brand_name: result.safety.sanitized_input.brand_name,
      brand_description: result.safety.sanitized_input.brand_description,
      legal_mode: result.safety.sanitized_input.legal_mode,
      safety_notes: result.safety.safety_notes,
    })
    .eq("id", projectId);

  revalidatePath(`/project/${projectId}`);
  return { generation, safety: result.safety };
}

export async function generateStoryboard(projectId: string) {
  return generateCreativeBrief(projectId);
}

export async function generateVideoPrompts(projectId: string) {
  return generateCreativeBrief(projectId);
}

export async function generateVoiceover(projectId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: generation } = await supabase
    .from("generations")
    .select("*, projects!inner(user_id)")
    .eq("project_id", projectId)
    .eq("projects.user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (!generation?.voiceover_text) throw new Error("No voiceover text found");

  const { elevenLabsAdapter } = await import("@/lib/providers");
  const result = await elevenLabsAdapter.generateVoiceover(generation.voiceover_text);

  await supabase.from("assets").insert({
    project_id: projectId,
    type: "voiceover",
    provider: result.provider,
    url: result.url,
    metadata_json: { duration_seconds: result.duration_seconds },
  });

  revalidatePath(`/project/${projectId}`);
  return result;
}

export async function generateVideoScenes(projectId: string) {
  if (isDemoMode()) {
    const data = demoGetProject(projectId);
    if (!data?.project || !data.generation) throw new Error("Project not found");

    demoUpdateProject(projectId, { status: "video_generating" });
    const result = await runVideoPipeline(data.project, data.generation);

    for (const scene of result.scenes) {
      demoAddAsset({
        id: uuidv4(),
        project_id: projectId,
        type: "scene_video",
        provider: scene.provider,
        url: scene.url,
        metadata_json: { scene_number: scene.scene_number, ...scene.metadata },
        created_at: new Date().toISOString(),
      });
    }

    if (result.voiceover) {
      demoAddAsset({
        id: uuidv4(),
        project_id: projectId,
        type: "voiceover",
        provider: result.voiceover.provider,
        url: result.voiceover.url,
        metadata_json: { duration_seconds: result.voiceover.duration_seconds },
        created_at: new Date().toISOString(),
      });
    }

    revalidatePath(`/project/${projectId}`);
    return result;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (!project) throw new Error("Project not found");

  const { data: generation } = await supabase
    .from("generations")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (!generation) throw new Error("No generation found");

  await supabase
    .from("projects")
    .update({ status: "video_generating" })
    .eq("id", projectId);

  const result = await runVideoPipeline(project, generation);

  for (const scene of result.scenes) {
    await supabase.from("assets").insert({
      project_id: projectId,
      type: "scene_video",
      provider: scene.provider,
      url: scene.url,
      metadata_json: { scene_number: scene.scene_number, ...scene.metadata },
    });
  }

  if (result.voiceover) {
    await supabase.from("assets").insert({
      project_id: projectId,
      type: "voiceover",
      provider: result.voiceover.provider,
      url: result.voiceover.url,
      metadata_json: { duration_seconds: result.voiceover.duration_seconds },
    });
  }

  await supabase
    .from("generations")
    .update({ subtitle_srt: result.subtitle_srt })
    .eq("id", generation.id);

  if (result.subtitle_srt) {
    await supabase.from("assets").insert({
      project_id: projectId,
      type: "subtitle",
      provider: "claude",
      url: `data:text/plain;base64,${Buffer.from(result.subtitle_srt).toString("base64")}`,
      metadata_json: { format: "srt" },
    });
  }

  revalidatePath(`/project/${projectId}`);
  return result;
}

export async function renderFinalVideo(projectId: string) {
  const result = await generateVideoScenes(projectId);

  if (isDemoMode()) {
    demoAddAsset({
      id: uuidv4(),
      project_id: projectId,
      type: "final_video",
      provider: "ffmpeg",
      url: result.final_video.url,
      metadata_json: {
        duration_seconds: result.final_video.duration_seconds,
        format: result.final_video.format,
      },
      created_at: new Date().toISOString(),
    });
    demoUpdateProject(projectId, { status: "video_ready" });
    revalidatePath(`/project/${projectId}`);
    return result.final_video;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  await supabase.from("assets").insert({
    project_id: projectId,
    type: "final_video",
    provider: "ffmpeg",
    url: result.final_video.url,
    metadata_json: {
      duration_seconds: result.final_video.duration_seconds,
      format: result.final_video.format,
    },
  });

  await supabase
    .from("projects")
    .update({ status: "video_ready" })
    .eq("id", projectId);

  revalidatePath(`/project/${projectId}`);
  return result.final_video;
}

export async function publishSharePage(projectId: string) {
  if (isDemoMode()) {
    const data = demoGetProject(projectId);
    if (!data?.project) throw new Error("Project not found");

    const page = demoPublishSharePage(
      projectId,
      `${data.project.brand_name} — Spec Ad`,
      data.project.brand_description.slice(0, 200)
    );
    demoUpdateProject(projectId, { status: "published" });
    revalidatePath(`/share/${page.slug}`);
    return page;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (!project) throw new Error("Project not found");

  const slug = generateSlug(project.brand_name);

  const { data: sharePage, error } = await supabase
    .from("share_pages")
    .upsert(
      {
        project_id: projectId,
        slug,
        title: `${project.brand_name} — Spec Ad`,
        description: project.brand_description.slice(0, 200),
        is_public: true,
      },
      { onConflict: "project_id" }
    )
    .select()
    .single();

  if (error) {
    const { data: created, error: createError } = await supabase
      .from("share_pages")
      .insert({
        project_id: projectId,
        slug,
        title: `${project.brand_name} — Spec Ad`,
        description: project.brand_description.slice(0, 200),
        is_public: true,
      })
      .select()
      .single();

    if (createError) throw new Error(createError.message);

    await supabase
      .from("projects")
      .update({ status: "published" })
      .eq("id", projectId);

    revalidatePath(`/share/${slug}`);
    return created;
  }

  await supabase
    .from("projects")
    .update({ status: "published" })
    .eq("id", projectId);

  revalidatePath(`/share/${sharePage.slug}`);
  return sharePage;
}

export async function getProject(projectId: string) {
  if (isDemoMode()) {
    return demoGetProject(projectId);
  }

  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (!project) return null;

  const { data: generation } = await supabase
    .from("generations")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const { data: assets } = await supabase
    .from("assets")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  const { data: sharePage } = await supabase
    .from("share_pages")
    .select("*")
    .eq("project_id", projectId)
    .single();

  return { project, generation, assets: assets || [], sharePage };
}

export async function getSharePage(slug: string) {
  if (isDemoMode()) {
    return demoGetSharePage(slug);
  }

  const supabase = await createClient();

  const { data: sharePage } = await supabase
    .from("share_pages")
    .select("*")
    .eq("slug", slug)
    .eq("is_public", true)
    .single();

  if (!sharePage) return null;

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", sharePage.project_id)
    .single();

  const { data: generation } = await supabase
    .from("generations")
    .select("*")
    .eq("project_id", sharePage.project_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const { data: assets } = await supabase
    .from("assets")
    .select("*")
    .eq("project_id", sharePage.project_id)
    .eq("type", "final_video")
    .limit(1);

  return {
    sharePage,
    project,
    generation,
    finalVideo: assets?.[0] || null,
  };
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

export async function signUpWithEmail(email: string, password: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
