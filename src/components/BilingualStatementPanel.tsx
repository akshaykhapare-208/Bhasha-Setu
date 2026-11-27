"use client";

import React, { useState } from "react";
import { Check, Copy, Download, FileText, Printer, ShieldAlert, Volume2 } from "lucide-react";
import { SERVICE_DESKS } from "@/lib/civic-domains";
import { getLanguageByCode } from "@/lib/languages";
import { formatStatementAsText } from "@/lib/statement";
import { useSession } from "@/context/SessionContext";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";

export function BilingualStatementPanel() {
  const {
    compiledStatement,
    compileStatement,
    isCompilingStatement,
    speechRate,
    setuAssist,
  } = useSession();
  const { speak } = useSpeechEngine();
  const [copied, setCopied] = useState(false);

  if (!compiledStatement) {
    return (
      <section className="no-print rounded-3xl border border-stone-200/80 bg-white p-8 text-center shadow-xs">
        <FileText className="mx-auto h-8 w-8 text-stone-400" />
        <h3 className="mt-3 text-base font-bold text-stone-900">
          Bilingual Draft Statement
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-stone-500">
          Prepare a clear, printable draft summary in both languages so the citizen and officer can review every detail together. This tool does not file official complaints.
        </p>
        <button
          type="button"
          onClick={() => compileStatement()}
          disabled={isCompilingStatement}
          className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
        >
          <FileText className="h-4 w-4" />
          <span>
            {isCompilingStatement
              ? "Preparing Draft..."
              : "Create Bilingual Draft Statement"}
          </span>
        </button>
      </section>
    );
  }

  const desk = SERVICE_DESKS[compiledStatement.deskId];
  const citizenLangObj = getLanguageByCode(compiledStatement.citizenLanguage);
  const officerLangObj = getLanguageByCode(compiledStatement.officerLanguage);

  const handleCopy = async () => {
    const formatted = formatStatementAsText(compiledStatement);
    await navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const text = formatStatementAsText(compiledStatement);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${compiledStatement.referenceId}-bilingual-draft.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(compiledStatement, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${compiledStatement.referenceId}-draft-record.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="bilingual-statement"
      className="print-only-statement rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-stone-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-stone-900">
              Bilingual Draft Statement
            </h3>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-semibold text-stone-600">
              Assistive Draft Only — Not an Official Filing
            </span>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            {desk.name} • {compiledStatement.generatedAt} • Ref: {compiledStatement.referenceId}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#faf7f2] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#faf7f2] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Save Text
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#faf7f2] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Warning if any extracted fields still need confirmation */}
      {setuAssist.needsConfirmationCount > 0 && (
        <div className="no-print mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#c2410c]" />
          <span>
            <strong>{setuAssist.needsConfirmationCount} detail(s)</strong> in this draft were auto-extracted from the conversation and have not yet been explicitly confirmed in Setu Assist / Prepare Complaint.
          </span>
        </div>
      )}

      {/* Dual-Column Statements */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-[#fdf8f3] p-4 ring-1 ring-amber-200/60">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#c2410c]">
              Citizen Draft ({citizenLangObj?.nativeName})
            </span>
            {citizenLangObj && (
              <button
                type="button"
                onClick={() =>
                  speak(
                    "stmt-citizen",
                    compiledStatement.summaryCitizen,
                    citizenLangObj.speechTag,
                    speechRate
                  )
                }
                className="no-print inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#c2410c] ring-1 ring-amber-200 hover:bg-amber-50 cursor-pointer"
              >
                <Volume2 className="h-3 w-3" /> Listen
              </button>
            )}
          </div>
          <p
            dir={citizenLangObj?.dir || "ltr"}
            className="mt-2.5 text-sm leading-relaxed text-stone-900"
          >
            {compiledStatement.summaryCitizen}
          </p>
        </div>

        <div className="rounded-2xl bg-[#f3f8f9] p-4 ring-1 ring-cyan-900/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0f4c5c]">
              Desk Draft ({officerLangObj?.nativeName})
            </span>
            {officerLangObj && (
              <button
                type="button"
                onClick={() =>
                  speak(
                    "stmt-officer",
                    compiledStatement.summaryOfficer,
                    officerLangObj.speechTag,
                    speechRate
                  )
                }
                className="no-print inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0f4c5c] ring-1 ring-cyan-900/15 hover:bg-cyan-50 cursor-pointer"
              >
                <Volume2 className="h-3 w-3" /> Listen
              </button>
            )}
          </div>
          <p
            dir={officerLangObj?.dir || "ltr"}
            className="mt-2.5 text-sm leading-relaxed text-stone-900"
          >
            {compiledStatement.summaryOfficer}
          </p>
        </div>
      </div>

      {/* Key Facts Summary with Explicit Verification State */}
      <div className="mt-4 rounded-2xl bg-[#faf7f2] p-4">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {setuAssist.fields.map((field) => (
            <div key={field.key}>
              <dt className="flex items-center gap-1.5 font-medium text-stone-500">
                <span>{field.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[9px] font-semibold ${
                    field.status === "confirmed"
                      ? "bg-emerald-100 text-emerald-800"
                      : field.status === "needs_confirmation"
                      ? "bg-amber-100 text-[#c2410c]"
                      : "bg-stone-200 text-stone-500"
                  }`}
                >
                  {field.status === "confirmed"
                    ? "Confirmed"
                    : field.status === "needs_confirmation"
                    ? "Unconfirmed"
                    : "Missing"}
                </span>
              </dt>
              <dd className="mt-0.5 font-semibold text-stone-900">
                {field.value || "Not specified"}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Dialogue Record */}
      {compiledStatement.messages.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-stone-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#faf7f2] text-[11px] font-semibold text-stone-600">
              <tr>
                <th className="px-3.5 py-2.5">#</th>
                <th className="px-3.5 py-2.5">Speaker</th>
                <th className="px-3.5 py-2.5">Spoken</th>
                <th className="px-3.5 py-2.5">Translated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {compiledStatement.messages.map((m, idx) => (
                <tr key={m.id} className="bg-white">
                  <td className="px-3.5 py-2.5 text-stone-400">{idx + 1}</td>
                  <td className="px-3.5 py-2.5 font-semibold text-stone-800">
                    {m.role === "citizen" ? desk.citizenTitle : desk.officerTitle}
                  </td>
                  <td className="px-3.5 py-2.5 text-stone-700">{m.sourceText}</td>
                  <td className="px-3.5 py-2.5 font-medium text-stone-900">
                    {m.translatedText}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-stone-500">
        <strong>Responsible Use & Privacy Disclosure:</strong> Bhasha Setu prepares assistive bilingual drafts only and does not file official police complaints, provide medical diagnoses, or issue government decisions. Text is translated externally via Wikimedia MinT (with MyMemory failover) and voice features use your browser&apos;s Web Speech API. No personal information is stored permanently.
      </p>
    </section>
  );
}
