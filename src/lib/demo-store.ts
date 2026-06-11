/**
 * In-memory demo store for local development without Supabase.
 * Enable with DEMO_MODE=true in .env.local
 */

import type { Project, Generation, Asset, SharePage, BrandBriefInput } from "@/types";
import { v4 as uuidv4 } from "uuid";
import { generateSlug } from "./utils";

const projects = new Map<string, Project>();
const generations = new Map<string, Generation>();
const assets = new Map<string, Asset[]>();
const sharePages = new Map<string, SharePage>();

const demoUserId = "demo-user-0000-0000-0000-000000000001";

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}

export function getDemoUserId(): string {
  return demoUserId;
}

export function demoCreateProject(input: BrandBriefInput, safetyNotes: string): Project {
  const project: Project = {
    id: uuidv4(),
    user_id: demoUserId,
    brand_name: input.brand_name,
    brand_description: input.brand_description,
    audience: input.audience,
    goal: input.goal,
    tone: input.tone,
    visual_style: input.visual_style,
    legal_mode: input.legal_mode,
    output_format: input.output_format,
    status: "draft",
    safety_notes: safetyNotes,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  projects.set(project.id, project);
  assets.set(project.id, []);
  return project;
}

export function demoUpdateProject(id: string, updates: Partial<Project>): Project | null {
  const project = projects.get(id);
  if (!project) return null;
  const updated = { ...project, ...updates, updated_at: new Date().toISOString() };
  projects.set(id, updated);
  return updated;
}

export function demoGetProject(id: string) {
  const project = projects.get(id);
  if (!project) return null;
  const gens = [...generations.values()].filter((g) => g.project_id === id);
  const latestGen = gens.sort((a, b) => b.created_at.localeCompare(a.created_at))[0] || null;
  const projectAssets = assets.get(id) || [];
  const page = [...sharePages.values()].find((s) => s.project_id === id) || null;
  return { project, generation: latestGen, assets: projectAssets, sharePage: page };
}

export function demoSaveGeneration(generation: Generation): Generation {
  generations.set(generation.id, generation);
  return generation;
}

export function demoAddAsset(asset: Asset): Asset {
  const list = assets.get(asset.project_id) || [];
  list.push(asset);
  assets.set(asset.project_id, list);
  return asset;
}

export function demoPublishSharePage(projectId: string, title: string, description: string): SharePage {
  const existing = [...sharePages.values()].find((s) => s.project_id === projectId);
  if (existing) return existing;

  const page: SharePage = {
    id: uuidv4(),
    project_id: projectId,
    slug: generateSlug(title),
    title,
    description,
    is_public: true,
    view_count: 0,
    created_at: new Date().toISOString(),
  };
  sharePages.set(page.slug, page);
  return page;
}

export function demoGetSharePage(slug: string) {
  const sharePage = sharePages.get(slug);
  if (!sharePage) return null;
  const data = demoGetProject(sharePage.project_id);
  if (!data) return null;
  const finalVideo = data.assets.find((a) => a.type === "final_video") || null;
  return { sharePage, project: data.project, generation: data.generation, finalVideo };
}
