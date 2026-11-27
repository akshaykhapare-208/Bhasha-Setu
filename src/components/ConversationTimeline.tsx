"use client";

import React from "react";
import { CheckCircle2, RotateCcw, Square, Volume2, XCircle } from "lucide-react";
import { SERVICE_DESKS } from "@/lib/civic-domains";
import { getLanguageByCode } from "@/lib/languages";
import { useSession } from "@/context/SessionContext";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";

export function ConversationTimeline() {
  const {
    deskId,
    messages,
    resetSession,
    toggleMessageConfirmed,
    showEnglishBridge,
    speechRate,
  } = useSession();
  const { speakingId, speak, stopSpeaking } = useSpeechEngine();
  const desk = SERVICE_DESKS[deskId];

  return (
    <section className="no-print rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-2 pb-4">
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            Conversation ({messages.length})
          </h3>
          <p className="text-[11px] text-stone-500">
            Verified turns feed Setu Assist extraction automatically. Mark any misheard turn as excluded.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={resetSession}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Start Fresh</span>
          </button>
        )}
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl bg-[#faf7f2] py-10 text-center">
          <p className="text-sm font-medium text-stone-700">
            Your conversation will appear here.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Tap a microphone above or click <span className="font-semibold text-[#c2410c]">Try Sample Demo</span> to see Setu Assist extract details live.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => {
            const isCitizen = msg.role === "citizen";
            const srcLang = getLanguageByCode(msg.sourceLanguage);
            const tgtLang = getLanguageByCode(msg.targetLanguage);
            const isSpeaking = speakingId === msg.id;
            const isConfirmed = msg.confirmedByUser !== false;

            return (
              <article
                key={msg.id}
                className={`rounded-2xl p-4 transition ${
                  !isConfirmed
                    ? "bg-stone-100/70 opacity-70 ring-1 ring-stone-200"
                    : isCitizen
                    ? "bg-[#fdf8f3] ring-1 ring-amber-200/60"
                    : "bg-[#f3f8f9] ring-1 ring-cyan-900/10"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold ${
                        isCitizen ? "text-[#c2410c]" : "text-[#0f4c5c]"
                      }`}
                    >
                      {isCitizen ? desk.citizenTitle : desk.officerTitle}
                    </span>
                    <span className="text-xs text-stone-400">• {msg.timestamp}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMessageConfirmed(msg.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        isConfirmed
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                          : "bg-stone-200 text-stone-600"
                      }`}
                      title="Toggle whether this message is verified for Setu Assist"
                    >
                      {isConfirmed ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Verified</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          <span>Excluded</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isSpeaking) {
                          stopSpeaking();
                        } else if (tgtLang) {
                          speak(msg.id, msg.translatedText, tgtLang.speechTag, speechRate);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-stone-700 shadow-xs ring-1 ring-stone-200/80 hover:bg-stone-50 cursor-pointer"
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="h-3 w-3 fill-current text-rose-600" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-medium text-stone-400">
                      {srcLang?.nativeName}
                    </span>
                    <p
                      dir={srcLang?.dir || "ltr"}
                      className="mt-0.5 text-sm text-stone-700"
                    >
                      {msg.sourceText}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] font-medium text-stone-400">
                      {tgtLang?.nativeName}
                    </span>
                    <p
                      dir={tgtLang?.dir || "ltr"}
                      className="mt-0.5 text-sm font-semibold text-stone-900"
                    >
                      {msg.translatedText}
                    </p>
                  </div>
                </div>

                {msg.englishBridge && showEnglishBridge && (
                  <p className="mt-2 text-xs text-stone-500">
                    English: {msg.englishBridge}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
