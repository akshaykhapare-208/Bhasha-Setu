import { NextResponse } from "next/server";
import { translateText } from "@/lib/translator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      text?: unknown;
      sourceLanguage?: unknown;
      targetLanguage?: unknown;
      includeEnglishBridge?: unknown;
    } | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (
      typeof body.text !== "string" ||
      typeof body.sourceLanguage !== "string" ||
      typeof body.targetLanguage !== "string"
    ) {
      return NextResponse.json(
        { error: "Fields 'text', 'sourceLanguage', and 'targetLanguage' are required strings." },
        { status: 400 }
      );
    }

    const result = await translateText({
      text: body.text,
      sourceLanguage: body.sourceLanguage,
      targetLanguage: body.targetLanguage,
      includeEnglishBridge: Boolean(body.includeEnglishBridge),
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Translation failed.";
    const isValidation =
      message.includes("empty") ||
      message.includes("exceeds") ||
      message.includes("Unsupported");

    return NextResponse.json(
      { error: message },
      { status: isValidation ? 400 : 502 }
    );
  }
}
