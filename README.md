# Spec Ad Video Generator

Turn brand or product descriptions into 30-second AI-generated spec advertisements for social media. A mini creative agency in your browser.

## Features

- **Creative pipeline**: Brief → Script → Storyboard → Video prompts → Scenes → Voiceover → Subtitles → Final MP4
- **Rights modes**: Own Brand, Fictional Brand, Brand Study (with legal disclaimers)
- **Brand safety**: Detects risky requests (impersonation, logos, misleading claims) and rewrites them
- **Provider adapters**: Claude, ElevenLabs, Runway, Pika, FFmpeg (with mock fallbacks)
- **Public share pages**: Publish spec ads with appropriate disclaimers

## Tech Stack

- **Next.js 15** (App Router, TypeScript)
- **Supabase** (auth, database, asset metadata)
- **Claude API** (creative brief, script, storyboard, subtitles, video prompts)
- **ElevenLabs** (voiceover)
- **Runway / Pika** (video scene generation — adapter interfaces with mocks)
- **FFmpeg** (final MP4 assembly)
- **Tailwind CSS 4**

## Quick Start (Demo Mode)

Run locally without Supabase or API keys:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With `DEMO_MODE=true` (default in `.env.example`), the app uses an in-memory store and mock AI providers.

### Try the flow

1. Go to `/create`
2. Fill in brand details and select a rights mode
3. Click **Generate Spec Ad Concept**
4. Review the brief, script, and storyboard on the project page
5. Click **Generate Video** to run the full pipeline
6. Download MP4 or publish a share page

## Full Setup (Production)

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in `supabase/migrations/001_initial_schema.sql` via the SQL editor
3. Copy your project URL and keys to `.env.local`

### 2. Environment Variables

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes* | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes* | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes* | Service role key (server only) |
| `ANTHROPIC_API_KEY` | No | Claude API — mocks used if missing |
| `ELEVENLABS_API_KEY` | No | ElevenLabs — mocks used if missing |
| `RUNWAY_API_KEY` | No | Runway video generation |
| `PIKA_API_KEY` | No | Pika video generation |
| `VIDEO_PROVIDER` | No | `mock`, `runway`, or `pika` (default: `mock`) |
| `DEMO_MODE` | No | Set `true` to skip Supabase auth |

\*Not required when `DEMO_MODE=true`

### 3. FFmpeg (Optional)

For real MP4 assembly:

```bash
# macOS
brew install ffmpeg

# Ubuntu
sudo apt install ffmpeg
```

Without FFmpeg, the render service returns a mock video URL.

### 4. Run

```bash
npm install
npm run dev
```

## Project Structure

```
src/
├── app/
│   ├── actions/projects.ts    # Server actions (CRUD + generation)
│   ├── create/              # Brand brief form
│   ├── project/[id]/        # Project workspace
│   ├── share/[slug]/        # Public share page
│   ├── pricing/
│   └── terms/
├── components/
│   ├── BrandBriefForm.tsx
│   ├── LegalModeSelector.tsx
│   ├── CreativeBriefPreview.tsx
│   ├── StoryboardView.tsx
│   ├── GenerationProgress.tsx
│   ├── VideoPreview.tsx
│   ├── ExportActions.tsx
│   ├── SharePage.tsx
│   └── PricingCards.tsx
├── lib/
│   ├── providers/
│   │   ├── claude-adapter.ts
│   │   ├── elevenlabs-adapter.ts
│   │   ├── video-provider.ts   # Runway, Pika, Mock
│   │   └── ffmpeg-render.ts
│   ├── safety/brand-safety.ts
│   ├── generation/pipeline.ts
│   └── supabase/
└── types/
supabase/migrations/           # Database schema
```

## Database Schema

- **profiles** — User profiles with credits
- **projects** — Brand brief inputs and status
- **generations** — Creative brief, script, storyboard, prompts
- **assets** — Scene videos, voiceover, subtitles, final MP4
- **share_pages** — Public share URLs with view counts
- **credit_transactions** — Credit usage tracking

## Rights Modes

| Mode | Use Case | Disclaimer |
|------|----------|------------|
| **Own Brand** | User owns brand rights | None (user confirms ownership) |
| **Fictional Brand** | Made-up brands | "AI-generated speculative concept for a fictional brand." |
| **Brand Study** | Category-inspired concepts | "AI-generated speculative concept. Not affiliated with any referenced brand." |

## Brand Safety

The safety module (`src/lib/safety/brand-safety.ts`) checks for:

- Fake official ads
- Real brand impersonation
- Logo / trademark usage
- Celebrity voice or image requests
- Misleading claims

Risky requests are rewritten into safer fictional or brand-study concepts.

## Provider Adapters

All providers implement clean interfaces with mock fallbacks:

- **ClaudeAdapter** — Creative content generation
- **ElevenLabsAdapter** — Text-to-speech voiceover
- **RunwayAdapter** / **PikaAdapter** — Video scene generation (placeholders)
- **MockVideoAdapter** — Sample video URLs for local dev
- **FFmpegRenderService** — Scene concatenation + audio + subtitles

## API / Server Actions

| Action | Description |
|--------|-------------|
| `createProject` | Create project with safety check |
| `generateCreativeBrief` | Full concept pipeline (brief + script + storyboard + prompts) |
| `generateVideoScenes` | Scene videos + voiceover + subtitles |
| `renderFinalVideo` | FFmpeg assembly of final MP4 |
| `publishSharePage` | Create public share URL |
| `getProject` / `getSharePage` | Data fetching |

## MVP Constraints

- 30-second ads only
- 9:16 vertical format only
- 5–7 scenes per video
- No video editor
- No team workspaces
- No brand website scraping

## License

MIT
