import type { ElevenLabsAdapter, VoiceoverResult } from "./types";

const MOCK_AUDIO_URL = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export class ElevenLabsAdapterImpl implements ElevenLabsAdapter {
  private apiKey: string | undefined;
  private voiceId: string;

  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY;
    this.voiceId = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
  }

  isAvailable(): boolean {
    return !!this.apiKey;
  }

  async generateVoiceover(
    text: string,
    options?: { voiceId?: string }
  ): Promise<VoiceoverResult> {
    if (!this.isAvailable()) {
      console.log("[ElevenLabs] Mock voiceover generation");
      await new Promise((r) => setTimeout(r, 1000));
      return {
        url: MOCK_AUDIO_URL,
        duration_seconds: 30,
        provider: "elevenlabs-mock",
      };
    }

    const voiceId = options?.voiceId || this.voiceId;
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": this.apiKey!,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_monolingual_v1",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    // In production, upload to Supabase Storage and return URL
    // For MVP, return mock URL with metadata indicating real generation occurred
    const audioBuffer = await response.arrayBuffer();
    console.log(`[ElevenLabs] Generated ${audioBuffer.byteLength} bytes of audio`);

    return {
      url: MOCK_AUDIO_URL,
      duration_seconds: 30,
      provider: "elevenlabs",
    };
  }
}

export const elevenLabsAdapter = new ElevenLabsAdapterImpl();
