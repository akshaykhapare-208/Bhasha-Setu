"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, FileCheck2, Loader2, Mic, MicOff, ShieldAlert } from "lucide-react";
import { SERVICE_DESKS } from "@/lib/civic-domains";
import { getLanguageByCode } from "@/lib/languages";
import type { AssistFieldKey } from "@/lib/setu-assist";
import { useSession } from "@/context/SessionContext";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";

export function GuidedIntakeWizard({
  onStatementCompiled,
}: {
  onStatementCompiled?: () => void;
}) {
  const {
    deskId,
    citizenLang,
    intake,
    updateIntake,
    setuAssist,
    confirmAssistField,
    confirmAllExtractedFields,
    compileStatement,
    isCompilingStatement,
  } = useSession();

  const { startListening, stopListening, listeningRole } = useSpeechEngine();
  const [dictatingField, setDictatingField] = useState<string | null>(null);

  const desk = SERVICE_DESKS[deskId];
  const citizenLangObj = getLanguageByCode(citizenLang)!;

  const getFieldBadge = (assistKey: AssistFieldKey) => {
    const field = setuAssist.fields.find((f) => f.key === assistKey);
    if (!field || field.status === "missing") {
      return (
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
          Missing
        </span>
      );
    }
    if (field.status === "confirmed") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
          <CheckCircle2 className="h-3 w-3" />
          Confirmed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-[#c2410c]">
          Auto-filled • Confirm
        </span>
        <button
          type="button"
          onClick={() => confirmAssistField(assistKey)}
          className="inline-flex items-center gap-0.5 rounded-full bg-[#15803d] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          <Check className="h-2.5 w-2.5" />
          Confirm
        </button>
      </span>
    );
  };

  const dictateIntoField = (
    fieldKey: "incidentLocation" | "itemsOrSymptoms" | "additionalNotes"
  ) => {
    if (dictatingField === fieldKey && listeningRole === "citizen") {
      stopListening();
      setDictatingField(null);
      return;
    }

    setDictatingField(fieldKey);
    startListening("citizen", citizenLangObj.speechTag, {
      onInterim: (text) => updateIntake({ [fieldKey]: text }),
      onFinal: (finalText) => {
        updateIntake({ [fieldKey]: finalText });
        setDictatingField(null);
      },
    });
  };

  const handleCompile = async () => {
    await compileStatement();
    if (onStatementCompiled) {
      onStatementCompiled();
    }
  };

  return (
    <section className="no-print rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-stone-900">
            Prepare Draft Details
          </h3>
          <p className="mt-0.5 text-xs text-stone-500">
            Auto-filled from confirmed conversation turns by Setu Assist. Review, edit, and confirm critical details in {citizenLangObj.nativeName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {setuAssist.needsConfirmationCount > 0 && (
            <button
              type="button"
              onClick={confirmAllExtractedFields}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-100 px-3.5 py-2 text-xs font-semibold text-[#c2410c] hover:bg-amber-200/70 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Confirm All ({setuAssist.needsConfirmationCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCompile}
            disabled={isCompilingStatement}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#15803d] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
          >
            {isCompilingStatement ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileCheck2 className="h-4 w-4" />
            )}
            <span>
              {isCompilingStatement ? "Preparing..." : "Create Bilingual Draft Statement"}
            </span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#faf7f2] px-3.5 py-2.5 text-[11px] text-stone-600">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-500" />
        <span>{setuAssist.disclaimer}</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* 1. What happened */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-stone-700">
              1. What do you need help with?
            </label>
            {getFieldBadge("category")}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {desk.categories.map((cat) => {
              const selected = intake.category === cat.value;
              const localized = cat.labels?.[citizenLang];
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => updateIntake({ category: cat.value })}
                  className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs transition cursor-pointer ${
                    selected
                      ? "border-[#c2410c] bg-[#fdf8f3] font-semibold text-[#c2410c] ring-1 ring-[#c2410c]"
                      : "border-stone-200 bg-[#faf7f2] text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <div>{localized || cat.labelEn}</div>
                  {localized && (
                    <div className="mt-0.5 text-[11px] font-normal text-stone-500">
                      {cat.labelEn}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Immediate Help */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-stone-700">
              2. What help do you need right now?
            </label>
            {getFieldBadge("urgentNeed")}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {desk.urgentNeeds.map((need) => {
              const selected = intake.urgentNeed === need.value;
              const localized = need.labels?.[citizenLang];
              return (
                <button
                  key={need.value}
                  type="button"
                  onClick={() => updateIntake({ urgentNeed: need.value })}
                  className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs transition cursor-pointer ${
                    selected
                      ? "border-[#0f4c5c] bg-[#f3f8f9] font-semibold text-[#0f4c5c] ring-1 ring-[#0f4c5c]"
                      : "border-stone-200 bg-[#faf7f2] text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <div>{localized || need.labelEn}</div>
                  {localized && (
                    <div className="mt-0.5 text-[11px] font-normal text-stone-500">
                      {need.labelEn}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Where & When */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="intake-location"
                className="text-xs font-semibold text-stone-700"
              >
                3. Where did this happen?
              </label>
              {getFieldBadge("incidentLocation")}
            </div>
            <div className="mt-1.5 flex gap-2">
              <input
                id="intake-location"
                type="text"
                value={intake.incidentLocation}
                onChange={(e) => updateIntake({ incidentLocation: e.target.value })}
                placeholder="e.g., Dadar Railway Station, Platform 4"
                className="w-full rounded-2xl border border-stone-200 bg-[#faf7f2] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#c2410c] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => dictateIntoField("incidentLocation")}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white transition cursor-pointer ${
                  dictatingField === "incidentLocation"
                    ? "bg-rose-600"
                    : "bg-stone-800 hover:bg-stone-900"
                }`}
                title="Speak location"
              >
                {dictatingField === "incidentLocation" ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-1">
                <label
                  htmlFor="intake-time"
                  className="text-xs font-semibold text-stone-700"
                >
                  When?
                </label>
                {getFieldBadge("incidentTime")}
              </div>
              <input
                id="intake-time"
                type="text"
                value={intake.incidentTime}
                onChange={(e) => updateIntake({ incidentTime: e.target.value })}
                placeholder="e.g., Today, 30 mins ago"
                className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-[#faf7f2] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#c2410c] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-1">
                <label
                  htmlFor="intake-contact"
                  className="text-xs font-semibold text-stone-700"
                >
                  Contact Phone
                </label>
                {getFieldBadge("contactNumber")}
              </div>
              <input
                id="intake-contact"
                type="text"
                value={intake.contactNumber}
                onChange={(e) => updateIntake({ contactNumber: e.target.value })}
                placeholder="Optional contact number"
                className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-[#faf7f2] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#c2410c] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. Details */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="intake-details"
                className="text-xs font-semibold text-stone-700"
              >
                4. Important Details (Items, IDs, or symptoms)
              </label>
              {getFieldBadge("itemsOrSymptoms")}
            </div>
            <div className="mt-1.5 flex gap-2">
              <textarea
                id="intake-details"
                rows={2}
                value={intake.itemsOrSymptoms}
                onChange={(e) => updateIntake({ itemsOrSymptoms: e.target.value })}
                placeholder="e.g., Dark blue handbag with Aadhaar card, phone, and ticket"
                className="w-full resize-none rounded-2xl border border-stone-200 bg-[#faf7f2] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#c2410c] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => dictateIntoField("itemsOrSymptoms")}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white transition cursor-pointer ${
                  dictatingField === "itemsOrSymptoms"
                    ? "bg-rose-600"
                    : "bg-stone-800 hover:bg-stone-900"
                }`}
                title="Speak details"
              >
                {dictatingField === "itemsOrSymptoms" ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="intake-notes"
                className="text-xs font-semibold text-stone-700"
              >
                Circumstances / Extra Note
              </label>
              {getFieldBadge("circumstances")}
            </div>
            <input
              id="intake-notes"
              type="text"
              value={intake.additionalNotes}
              onChange={(e) => updateIntake({ additionalNotes: e.target.value })}
              placeholder="Any travel context or special assistance needed"
              className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-[#faf7f2] px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#c2410c] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
