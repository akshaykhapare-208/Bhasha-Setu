import { getLanguageByCode } from "./languages.ts";
import { lookupOfflinePhrase } from "./offline-phrasebook.ts";

export type TranslationEngineId =
  | "identity"
  | "wikimedia-mint"
  | "mymemory"
  | "offline-phrasebook";

export interface TranslationResult {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  engine: TranslationEngineId;
  model: string;
  latencyMs: number;
  englishBridge?: string;
  notice?: string;
}

export interface TranslateRequest {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
  includeEnglishBridge?: boolean;
}

const MAX_TEXT_LENGTH = 2000;
const MINT_ENDPOINT = "https://translate.wmcloud.org/api/translate";
const MYMEMORY_ENDPOINT = "https://api.mymemory.translated.net/get";
const USER_AGENT = "BhashaSetu/1.0 (https://bhasha-setu.civic; civic-accessibility-assistant)";

interface EngineOutput {
  translatedText: string;
  engine: TranslationEngineId;
  model: string;
  latencyMs: number;
}

async function translateViaMinT(
  text: string,
  sourceMint: string,
  targetMint: string
): Promise<EngineOutput> {
  const started = Date.now();
  const response = await fetch(MINT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({
      source_language: sourceMint,
      target_language: targetMint,
      content: text,
      format: "text",
    }),
    signal: AbortSignal.timeout(8500),
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`MinT HTTP ${response.status}: ${body.slice(0, 140)}`);
  }

  const data = (await response.json()) as {
    translation?: string;
    model?: string;
  };

  if (!data.translation || typeof data.translation !== "string") {
    throw new Error("MinT returned an empty translation payload.");
  }

  return {
    translatedText: data.translation.trim(),
    engine: "wikimedia-mint",
    model: data.model || "indictrans2",
    latencyMs: Date.now() - started,
  };
}

function chunkTextByBytes(input: string, maxBytes = 420): string[] {
  const encoder = new TextEncoder();
  if (encoder.encode(input).length <= maxBytes) {
    return [input];
  }

  const sentences = input.split(/(?<=[.!?।॥])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (encoder.encode(candidate).length <= maxBytes) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      if (encoder.encode(sentence).length <= maxBytes) {
        current = sentence;
      } else {
        // Hard split long single sentences by characters safely
        let slice = "";
        for (const char of sentence) {
          if (encoder.encode(slice + char).length > maxBytes) {
            chunks.push(slice);
            slice = char;
          } else {
            slice += char;
          }
        }
        current = slice;
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

async function translateViaMyMemory(
  text: string,
  sourceCode: string,
  targetCode: string
): Promise<EngineOutput> {
  const started = Date.now();
  const chunks = chunkTextByBytes(text, 420);
  const translatedChunks: string[] = [];

  for (const chunk of chunks) {
    const url = new URL(MYMEMORY_ENDPOINT);
    url.searchParams.set("q", chunk);
    url.searchParams.set("langpair", `${sourceCode}|${targetCode}`);

    const response = await fetch(url.toString(), {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`MyMemory HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
      responseDetails?: string;
    };

    if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
      throw new Error(data.responseDetails || "MyMemory returned invalid status");
    }

    translatedChunks.push(data.responseData.translatedText.trim());
  }

  return {
    translatedText: translatedChunks.join(" "),
    engine: "mymemory",
    model: "translation-memory-fallback",
    latencyMs: Date.now() - started,
  };
}

export async function translateText(req: TranslateRequest): Promise<TranslationResult> {
  const cleanText = req.text.trim();
  if (!cleanText) {
    throw new Error("Text to translate cannot be empty.");
  }
  if (cleanText.length > MAX_TEXT_LENGTH) {
    throw new Error(`Text exceeds ${MAX_TEXT_LENGTH} character limit per utterance.`);
  }

  const source = getLanguageByCode(req.sourceLanguage);
  const target = getLanguageByCode(req.targetLanguage);
  if (!source || !target) {
    throw new Error("Unsupported source or target language code.");
  }

  if (source.code === target.code) {
    return {
      translatedText: cleanText,
      sourceLanguage: source.code,
      targetLanguage: target.code,
      engine: "identity",
      model: "direct-pass",
      latencyMs: 0,
    };
  }

  let primaryResult: EngineOutput | null = null;
  let fallbackNotice: string | undefined;

  try {
    primaryResult = await translateViaMinT(cleanText, source.mintCode, target.mintCode);
  } catch (mintError) {
    try {
      primaryResult = await translateViaMyMemory(
        cleanText,
        source.myMemoryCode,
        target.myMemoryCode
      );
      fallbackNotice =
        "Primary Wikimedia MinT engine unavailable; served via MyMemory fallback.";
    } catch (memoryError) {
      const offlineHit = lookupOfflinePhrase(cleanText, source.code, target.code);
      if (offlineHit) {
        primaryResult = {
          translatedText: offlineHit,
          engine: "offline-phrasebook",
          model: "verified-civic-glossary",
          latencyMs: 1,
        };
        fallbackNotice =
          "Network translation unavailable; served from offline verified civic phrasebook.";
      } else {
        const mintMsg = mintError instanceof Error ? mintError.message : "unknown error";
        const memMsg = memoryError instanceof Error ? memoryError.message : "unknown error";
        throw new Error(`All translation engines failed (${mintMsg}; ${memMsg}).`);
      }
    }
  }

  let englishBridge: string | undefined;
  if (req.includeEnglishBridge && source.code !== "en" && target.code !== "en") {
    try {
      const bridgeRes = await translateViaMinT(cleanText, source.mintCode, "en");
      englishBridge = bridgeRes.translatedText;
    } catch {
      // Optional verification bridge should never fail the primary translation
      englishBridge = undefined;
    }
  }

  return {
    translatedText: primaryResult.translatedText,
    sourceLanguage: source.code,
    targetLanguage: target.code,
    engine: primaryResult.engine,
    model: primaryResult.model,
    latencyMs: primaryResult.latencyMs,
    englishBridge,
    notice: fallbackNotice,
  };
}

export async function checkMinTHealth(): Promise<{
  available: boolean;
  latencyMs: number;
  modelsDetected?: string[];
}> {
  const started = Date.now();
  try {
    const res = await fetch("https://translate.wmcloud.org/api/languages", {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });
    if (!res.ok) {
      return { available: false, latencyMs: Date.now() - started };
    }
    const data = (await res.json()) as Record<string, Record<string, string[]>>;
    const mlToMr = data.ml?.mr ?? [];
    return {
      available: mlToMr.length > 0,
      latencyMs: Date.now() - started,
      modelsDetected: mlToMr,
    };
  } catch {
    return { available: false, latencyMs: Date.now() - started };
  }
}
