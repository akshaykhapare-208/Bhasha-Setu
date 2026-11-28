"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleDashed,
  HelpCircle,
  Loader2,
  MessageCircleQuestion,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import { getLanguageByCode } from "@/lib/languages";
import { useSession } from "@/context/SessionContext";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";

export function SetuAssistPanel({
  onOpenIntake,
}: {
  onOpenIntake?: () => void;
}) {
  const {
    citizenLang,
    speechRate,
    setuAssist,
    confirmAssistField,
    unconfirmAssistField,
    confirmAllExtractedFields,
    translatePhraseForSpeech,
    sendMessage,
  } = useSession();

  const { speak } = useSpeechEngine();
  const citizenLangObj = getLanguageByCode(citizenLang)!;

  const [translatedQuestions, setTranslatedQuestions] = useState<
    Record<string, { lang: string; text: string }>
  >({});
  const [translatingQId, setTranslatingQId] = useState<string | null>(null);

  const handleTranslateAndSpeakQuestion = async (id: string, questionEn: string) => {
    setTranslatingQId(id);
    try {
      const translated = await translatePhraseForSpeech(questionEn, "en", citizenLang);
      setTranslatedQuestions((prev) => ({
        ...prev,
        [id]: { lang: citizenLang, text: translated },
      }));
      speak(`assist-q-${id}`, translated, citizenLangObj.speechTag, speechRate);
    } finally {
      setTranslatingQId(null);
    }
  };

  const handleAskInConversation = async (id: string, questionEn: string) => {
    setTranslatingQId(id);
    try {
      const existing = translatedQuestions[id];
      const citizenQuestion =
        existing && existing.lang === citizenLang
          ? existing.text
          : await translatePhraseForSpeech(questionEn, "en", citizenLang);

      setTranslatedQuestions((prev) => ({
        ...prev,
        [id]: { lang: citizenLang, text: citizenQuestion },
      }));

      // Send from officer side in English (or officer language via translation)
      await sendMessage("officer", questionEn);
    } finally {
      setTranslatingQId(null);
    }
  };

  return (
    <section className="no-print space-y-5">
      {/* Top Overview Card: Category, Completeness vs Translation Distinction, Responsible Disclaimer */}
      <div className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-[#c2410c]">
                Setu Assist
              </span>
              <span className="text-xs font-medium text-stone-500">
                Rule-Based Context Tracker
              </span>
            </div>
            <h3 className="text-base font-bold text-stone-900">
              {setuAssist.detectedCategory
                ? `Detected Situation: ${setuAssist.detectedCategory}`
                : "Listening for Incident Details"}
            </h3>
            <p className="text-xs text-stone-500">
              Extracts structured facts only from confirmed conversation turns and links each detail to its source message.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {setuAssist.needsConfirmationCount > 0 && (
              <button
                type="button"
                onClick={confirmAllExtractedFields}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#166534] cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Confirm All Extracted ({setuAssist.needsConfirmationCount})</span>
              </button>
            )}

            {onOpenIntake && (
              <button
                type="button"
                onClick={onOpenIntake}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 cursor-pointer"
              >
                <span>Review in Prepare Complaint</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Two Separate Meters: Information Completeness vs Message Verification */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-[#faf7f2] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-800">
                Information Completeness (Confirmed Facts)
              </span>
              <span className="font-bold text-[#15803d]">
                {setuAssist.completenessPercent}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-[#15803d] transition-all duration-300"
                style={{ width: `${setuAssist.completenessPercent}%` }}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-stone-600">
              <span className="font-medium text-emerald-700">
                {setuAssist.confirmedFieldsCount} Confirmed
              </span>
              <span className="font-medium text-amber-700">
                {setuAssist.needsConfirmationCount} Needs Confirmation
              </span>
              <span className="text-stone-500">
                {setuAssist.missingFieldsCount} Missing
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#faf7f2] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-800">
                Conversation Verification (Separate from Completeness)
              </span>
              <span className="font-semibold text-[#0f4c5c]">
                {setuAssist.confirmedMessageCount} Verified Turns
              </span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-stone-600">
              Completeness tracks whether critical fields are confirmed—it does not measure translation accuracy.
              {setuAssist.unconfirmedMessageCount > 0 && (
                <span className="ml-1 font-semibold text-amber-800">
                  ({setuAssist.unconfirmedMessageCount} unverified turn excluded.)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Responsible Non-Official Notice */}
        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-stone-100/80 px-3.5 py-2.5 text-[11px] text-stone-600">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-500" />
          <span>{setuAssist.disclaimer}</span>
        </div>
      </div>

      {/* Two-Column Tracker: Collected/Missing Details + Contextual Follow-up Questions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Extracted & Missing Details Tracker */}
        <div className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <h4 className="text-sm font-bold text-stone-900">
            Extracted Details & Verification
          </h4>
          <p className="mt-0.5 text-xs text-stone-500">
            Critical details (locations, dates, belongings, phone numbers) require explicit confirmation.
          </p>

          <div className="mt-4 space-y-2.5">
            {setuAssist.fields.map((field) => {
              const isConfirmed = field.status === "confirmed";
              const needsConfirm = field.status === "needs_confirmation";

              return (
                <div
                  key={field.key}
                  className={`rounded-2xl border p-3.5 transition ${
                    isConfirmed
                      ? "border-emerald-200 bg-emerald-50/40"
                      : needsConfirm
                      ? "border-amber-200 bg-[#fdf8f3]"
                      : "border-stone-200 bg-[#faf7f2]/70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isConfirmed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803d]" />
                      ) : needsConfirm ? (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[#c2410c]" />
                      ) : (
                        <CircleDashed className="h-4 w-4 shrink-0 text-stone-400" />
                      )}
                      <span className="text-xs font-bold text-stone-900">
                        {field.label}
                      </span>
                      {field.critical && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-500 ring-1 ring-stone-200">
                          Critical
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isConfirmed
                            ? "bg-emerald-100 text-emerald-800"
                            : needsConfirm
                            ? "bg-amber-100 text-[#c2410c]"
                            : "bg-stone-200 text-stone-600"
                        }`}
                      >
                        {isConfirmed
                          ? "Confirmed"
                          : needsConfirm
                          ? "Needs Confirmation"
                          : "Missing"}
                      </span>

                      {needsConfirm && (
                        <button
                          type="button"
                          onClick={() => confirmAssistField(field.key)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#15803d] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#166534] cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Confirm</span>
                        </button>
                      )}

                      {isConfirmed && (
                        <button
                          type="button"
                          onClick={() => unconfirmAssistField(field.key)}
                          className="text-[11px] font-medium text-stone-500 hover:text-stone-800 cursor-pointer"
                        >
                          Edit/Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {field.value ? (
                    <p className="mt-1.5 text-sm font-medium text-stone-900">
                      {field.value}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs italic text-stone-400">
                      Not yet mentioned in confirmed messages.
                    </p>
                  )}

                  {field.sources && field.sources.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {field.sources.map((src) => (
                        <p
                          key={src.messageId}
                          className="truncate text-[11px] text-stone-500"
                          title={src.quote}
                        >
                          Source ({src.role === "citizen" ? "Citizen" : "Officer"}{" "}
                          {src.timestamp}): &ldquo;{src.quote}&rdquo;
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Contextual Follow-Up Questions */}
        <div className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <MessageCircleQuestion className="h-4 w-4 text-[#0f4c5c]" />
            <h4 className="text-sm font-bold text-stone-900">
              Suggested Follow-Up Questions
            </h4>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            Updates automatically as details are collected and confirmed.
          </p>

          {setuAssist.followUpQuestions.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-emerald-50/70 p-5 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-[#15803d]" />
              <p className="mt-2 text-xs font-semibold text-emerald-900">
                All key schema details are collected and confirmed.
              </p>
              <p className="mt-1 text-[11px] text-emerald-700">
                You can now generate the Bilingual Draft Statement.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {setuAssist.followUpQuestions.map((q) => {
                const translated = translatedQuestions[q.id];
                const showTranslated = translated && translated.lang === citizenLang;
                const busy = translatingQId === q.id;

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-stone-200 bg-[#faf7f2] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          q.priority === "high"
                            ? "bg-amber-100 text-[#c2410c]"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {q.priority === "high" ? "Key Detail" : "Helpful"}
                      </span>
                      <HelpCircle className="h-3.5 w-3.5 text-stone-400" />
                    </div>

                    <p className="mt-2 text-xs font-semibold leading-relaxed text-stone-900">
                      {q.questionEn}
                    </p>
                    <p className="mt-1 text-[11px] text-stone-500">{q.reasonEn}</p>

                    {showTranslated && (
                      <div
                        dir={citizenLangObj.dir || "ltr"}
                        className="mt-2 rounded-xl bg-white p-2.5 text-xs font-semibold text-[#c2410c] ring-1 ring-amber-200/70"
                      >
                        {translated.text}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleTranslateAndSpeakQuestion(q.id, q.questionEn)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-800 ring-1 ring-stone-200 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
                      >
                        {busy ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Volume2 className="h-3 w-3 text-[#c2410c]" />
                        )}
                        <span>Speak in {citizenLangObj.nativeName}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAskInConversation(q.id, q.questionEn)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0f4c5c] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0b3945] disabled:opacity-50 cursor-pointer"
                      >
                        <span>Ask in Chat</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
