import { NextResponse } from "next/server";
import { checkMinTHealth } from "@/lib/translator";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const mintHealth = await checkMinTHealth();

  return NextResponse.json(
    {
      status: "ok",
      app: "Bhasha Setu",
      tagline: "Your Voice, Understood Everywhere.",
      mission: "One India. Many Languages. Equal Access.",
      timestamp: new Date().toISOString(),
      supportedLanguagesCount: SUPPORTED_LANGUAGES.length,
      requiresApiKeys: false,
      translationEngine: {
        primary: "wikimedia-mint (AI4Bharat IndicTrans2 / NLLB-200)",
        secondaryFallback: "mymemory",
        offlineFallback: "verified-civic-phrasebook",
        mintLive: mintHealth.available,
        mintLatencyMs: mintHealth.latencyMs,
        mlToMrModels: mintHealth.modelsDetected ?? [],
      },
    },
    { status: 200 }
  );
}
