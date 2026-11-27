"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  FlipVertical2,
  Loader2,
  Mic,
  MicOff,
  Send,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SERVICE_DESKS } from "@/lib/civic-domains";
import { getLanguageByCode, SUPPORTED_LANGUAGES } from "@/lib/languages";
import { getLocalizedPanelStrings } from "@/lib/ui-localization";
import { useSession } from "@/context/SessionContext";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";

export function DualSpeakerConsole() {
  const {
    deskId,
    citizenLang,
    setCitizenLang,
    officerLang,
    setOfficerLang,
    swapLanguages,
    messages,
    autoSpeak,
    setAutoSpeak,
    speechRate,
    setSpeechRate,
    showEnglishBridge,
    setShowEnglishBridge,
    counterFlipMode,
    setCounterFlipMode,
    isTranslating,
    translatingRole,
    lastError,
    clearError,
    sendMessage,
  } = useSession();

  const {
    recognitionSupported,
    listeningRole,
    speakingId,
    speechError,
    clearSpeechError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useSpeechEngine();

  const [citizenDraft, setCitizenDraft] = useState("");
  const [officerDraft, setOfficerDraft] = useState("");
  const [showOptions, setShowOptions] = useState(false);

  const desk = SERVICE_DESKS[deskId];
  const citizenLangObj = getLanguageByCode(citizenLang)!;
  const officerLangObj = getLanguageByCode(officerLang)!;
  const citizenUi = getLocalizedPanelStrings(citizenLang);
  const officerUi = getLocalizedPanelStrings(officerLang);

  const latestForCitizen = useMemo(
    () => [...messages].reverse().find((m) => m.role === "officer"),
    [messages]
  );
  const latestForOfficer = useMemo(
    () => [...messages].reverse().find((m) => m.role === "citizen"),
    [messages]
  );

  const handleSend = async (role: "citizen" | "officer", overrideText?: string) => {
    const draft = overrideText ?? (role === "citizen" ? citizenDraft : officerDraft);
    if (!draft.trim()) return;

    if (role === "citizen" && !overrideText) setCitizenDraft("");
    if (role === "officer" && !overrideText) setOfficerDraft("");

    const created = await sendMessage(role, draft);
    if (created && autoSpeak) {
      const targetLangObj = getLanguageByCode(created.targetLanguage);
      if (targetLangObj) {
        speak(created.id, created.translatedText, targetLangObj.speechTag, speechRate);
      }
    }
  };

  const handleVoiceToggle = (role: "citizen" | "officer") => {
    if (listeningRole === role) {
      stopListening();
      return;
    }

    const langObj = role === "citizen" ? citizenLangObj : officerLangObj;
    startListening(role, langObj.speechTag, {
      onInterim: (text) => {
        if (role === "citizen") setCitizenDraft(text);
        else setOfficerDraft(text);
      },
      onFinal: async (finalText) => {
        if (role === "citizen") setCitizenDraft("");
        else setOfficerDraft("");
        const created = await sendMessage(role, finalText);
        if (created && autoSpeak) {
          const targetObj = getLanguageByCode(created.targetLanguage);
          if (targetObj) {
            speak(created.id, created.translatedText, targetObj.speechTag, speechRate);
          }
        }
      },
    });
  };

  const handleQuickPhrase = async (
    role: "citizen" | "officer",
    phraseTranslations: Record<string, string>,
    englishText: string
  ) => {
    const langCode = role === "citizen" ? citizenLang : officerLang;
    const directNative = phraseTranslations[langCode];
    if (directNative) {
      await handleSend(role, directNative);
      return;
    }
    try {
      const prepRes = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: englishText,
          sourceLanguage: "en",
          targetLanguage: langCode,
        }),
      });
      const prepData = await prepRes.json();
      await handleSend(role, prepData.translatedText || englishText);
    } catch {
      await handleSend(role, englishText);
    }
  };

  return (
    <section className="space-y-4">
      {/* Simple Language Bridge & Quiet Options Bar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-stone-200/80 bg-white px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#c2410c]" />
            <select
              aria-label="Citizen Language"
              value={citizenLang}
              onChange={(e) => setCitizenLang(e.target.value)}
              className="rounded-xl border border-stone-200 bg-[#faf7f2] px-3 py-1.5 text-sm font-semibold text-stone-900 focus:border-[#c2410c] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swapLanguages}
            title="Swap languages"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0f4c5c]" />
            <select
              aria-label="Officer Language"
              value={officerLang}
              onChange={(e) => setOfficerLang(e.target.value)}
              className="rounded-xl border border-stone-200 bg-[#faf7f2] px-3 py-1.5 text-sm font-semibold text-stone-900 focus:border-[#0f4c5c] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quiet Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoSpeak(!autoSpeak)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              autoSpeak
                ? "bg-emerald-50 text-emerald-800"
                : "bg-stone-100 text-stone-600"
            }`}
          >
            {autoSpeak ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>Voice {autoSpeak ? "On" : "Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              showOptions
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Options</span>
          </button>
        </div>
      </div>

      {/* Collapsible Advanced Controls */}
      {showOptions && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 bg-white/90 px-4 py-3 text-xs">
          <button
            type="button"
            onClick={() => setSpeechRate(speechRate < 0.9 ? 1.0 : 0.82)}
            className="rounded-xl bg-stone-100 px-3 py-1.5 font-medium text-stone-700 hover:bg-stone-200 cursor-pointer"
          >
            Speaking Speed: {speechRate < 0.9 ? "Slow & Clear (0.8x)" : "Normal (1.0x)"}
          </button>

          <button
            type="button"
            onClick={() => setShowEnglishBridge(!showEnglishBridge)}
            className={`rounded-xl px-3 py-1.5 font-medium cursor-pointer ${
              showEnglishBridge
                ? "bg-amber-50 text-amber-900"
                : "bg-stone-100 text-stone-600"
            }`}
          >
            English Helper Text: {showEnglishBridge ? "Shown" : "Hidden"}
          </button>

          <button
            type="button"
            onClick={() => setCounterFlipMode(!counterFlipMode)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-medium cursor-pointer ${
              counterFlipMode
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            <FlipVertical2 className="h-3.5 w-3.5" />
            <span>Flip Officer Screen (Counter Mode)</span>
          </button>

          <span className="ml-auto text-stone-500">
            Emergency Helpline: <strong className="text-rose-700">{desk.emergencyNumber}</strong>
          </span>
        </div>
      )}

      {/* Gentle Error Banner */}
      {(lastError || speechError) && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div className="space-y-0.5">
              {lastError && <p className="font-medium">{lastError}</p>}
              {speechError && <p>{speechError}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              clearError();
              clearSpeechError();
            }}
            className="font-semibold text-amber-800 hover:underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Dual-Speaker Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* CITIZEN CARD (Fully localized into Citizen's language) */}
        <div
          dir={citizenLangObj.dir || "ltr"}
          className="flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#c2410c]">
                  {citizenUi.citizenRole}
                </p>
                <h2 className="text-lg font-bold text-stone-900">
                  {citizenLangObj.nativeName}
                </h2>
              </div>
              <span className="rounded-full bg-[#faf7f2] px-3 py-1 text-xs font-medium text-stone-600 ring-1 ring-stone-200/80">
                {citizenLangObj.name}
              </span>
            </div>

            {/* Incoming Message Display */}
            <div className="mt-5 rounded-2xl bg-[#fdf8f3] p-4 ring-1 ring-amber-200/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-stone-500">
                  {citizenUi.otherPartySaysCitizen}
                </span>
                {latestForCitizen && (
                  <button
                    type="button"
                    onClick={() => {
                      if (speakingId === latestForCitizen.id) {
                        stopSpeaking();
                      } else {
                        speak(
                          latestForCitizen.id,
                          latestForCitizen.translatedText,
                          citizenLangObj.speechTag,
                          speechRate
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#c2410c] shadow-xs ring-1 ring-amber-200 hover:bg-amber-50 cursor-pointer"
                  >
                    {speakingId === latestForCitizen.id ? (
                      <>
                        <Square className="h-3 w-3 fill-current" /> {citizenUi.stop}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" /> {citizenUi.listen}
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="mt-2.5 min-h-[3.5rem] text-lg font-semibold leading-relaxed text-stone-900">
                {latestForCitizen
                  ? latestForCitizen.translatedText
                  : citizenUi.emptyIncomingCitizen}
              </p>

              {latestForCitizen?.englishBridge && showEnglishBridge && (
                <p dir="ltr" className="mt-2 text-xs text-stone-500">
                  English: {latestForCitizen.englishBridge}
                </p>
              )}
            </div>

            {/* Big Human-Friendly Mic Button */}
            <div className="mt-6 flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => handleVoiceToggle("citizen")}
                disabled={isTranslating && translatingRole === "citizen"}
                aria-label={
                  listeningRole === "citizen"
                    ? citizenUi.stop
                    : `${citizenUi.tapMicCitizen} (${citizenLangObj.name})`
                }
                className={`relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95 cursor-pointer ${
                  listeningRole === "citizen"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-[#c2410c] hover:bg-[#9a3412]"
                }`}
              >
                {listeningRole === "citizen" && (
                  <span className="animate-pulse-ring absolute inset-0 rounded-full bg-rose-500" />
                )}
                {listeningRole === "citizen" ? (
                  <MicOff className="relative h-8 w-8" />
                ) : (
                  <Mic className="relative h-8 w-8" />
                )}
              </button>

              {listeningRole === "citizen" ? (
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-rose-700">
                  <div className="flex h-4 items-center gap-0.5">
                    <span className="animate-voice-bar h-3 w-1 rounded bg-rose-600" />
                    <span className="animate-voice-bar h-4 w-1 rounded bg-rose-600 [animation-delay:0.15s]" />
                    <span className="animate-voice-bar h-2.5 w-1 rounded bg-rose-600 [animation-delay:0.3s]" />
                    <span className="animate-voice-bar h-4 w-1 rounded bg-rose-600 [animation-delay:0.45s]" />
                  </div>
                  <span>{citizenUi.listening}</span>
                </div>
              ) : (
                <p className="mt-2.5 text-xs font-medium text-stone-500">
                  {recognitionSupported
                    ? `${citizenUi.tapMicCitizen} (${citizenLangObj.nativeName})`
                    : citizenUi.typePlaceholder}
                </p>
              )}
            </div>

            {/* Clean Type Box */}
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-stone-200 bg-[#faf7f2] p-1.5 focus-within:border-[#c2410c] focus-within:bg-white">
              <input
                type="text"
                value={citizenDraft}
                onChange={(e) => setCitizenDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSend("citizen");
                  }
                }}
                placeholder={citizenUi.typePlaceholder}
                className="w-full bg-transparent px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSend("citizen")}
                disabled={!citizenDraft.trim() || (isTranslating && translatingRole === "citizen")}
                aria-label={citizenUi.sendLabel}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white transition hover:bg-stone-800 disabled:opacity-35 cursor-pointer"
              >
                {isTranslating && translatingRole === "citizen" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Localized Quick Help Chips */}
          <div className="mt-5 border-t border-stone-100 pt-4">
            <p className="mb-2 text-xs font-medium text-stone-500">
              {citizenUi.quickPhrasesCitizen}
            </p>
            <div className="flex flex-col gap-1.5">
              {desk.citizenPhrases.slice(0, 3).map((phrase) => (
                <button
                  key={phrase.id}
                  type="button"
                  onClick={() =>
                    handleQuickPhrase("citizen", phrase.translations, phrase.english)
                  }
                  disabled={isTranslating}
                  className="rounded-xl bg-[#faf7f2] px-3 py-2 text-start text-xs font-medium text-stone-800 transition hover:bg-amber-50 hover:text-[#c2410c] disabled:opacity-50 cursor-pointer"
                >
                  {phrase.translations[citizenLang] || phrase.english}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* OFFICER CARD (Fully localized into Officer's language) */}
        <div
          dir={officerLangObj.dir || "ltr"}
          className={`flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm transition-transform duration-300 ${
            counterFlipMode ? "rotate-180" : ""
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#0f4c5c]">
                  {officerUi.officerRoles[deskId]}
                </p>
                <h2 className="text-lg font-bold text-stone-900">
                  {officerLangObj.nativeName}
                </h2>
              </div>
              <span className="rounded-full bg-[#faf7f2] px-3 py-1 text-xs font-medium text-stone-600 ring-1 ring-stone-200/80">
                {officerLangObj.name}
              </span>
            </div>

            {/* Incoming Message Display */}
            <div className="mt-5 rounded-2xl bg-[#f3f8f9] p-4 ring-1 ring-cyan-900/10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-stone-500">
                  {officerUi.otherPartySaysOfficer}
                </span>
                {latestForOfficer && (
                  <button
                    type="button"
                    onClick={() => {
                      if (speakingId === latestForOfficer.id) {
                        stopSpeaking();
                      } else {
                        speak(
                          latestForOfficer.id,
                          latestForOfficer.translatedText,
                          officerLangObj.speechTag,
                          speechRate
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0f4c5c] shadow-xs ring-1 ring-cyan-900/15 hover:bg-cyan-50 cursor-pointer"
                  >
                    {speakingId === latestForOfficer.id ? (
                      <>
                        <Square className="h-3 w-3 fill-current" /> {officerUi.stop}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" /> {officerUi.listen}
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="mt-2.5 min-h-[3.5rem] text-lg font-semibold leading-relaxed text-stone-900">
                {latestForOfficer
                  ? latestForOfficer.translatedText
                  : officerUi.emptyIncomingOfficer}
              </p>

              {latestForOfficer?.englishBridge && showEnglishBridge && (
                <p dir="ltr" className="mt-2 text-xs text-stone-500">
                  English: {latestForOfficer.englishBridge}
                </p>
              )}
            </div>

            {/* Big Human-Friendly Mic Button */}
            <div className="mt-6 flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => handleVoiceToggle("officer")}
                disabled={isTranslating && translatingRole === "officer"}
                aria-label={
                  listeningRole === "officer"
                    ? officerUi.stop
                    : `${officerUi.tapMicOfficer} (${officerLangObj.name})`
                }
                className={`relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95 cursor-pointer ${
                  listeningRole === "officer"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-[#0f4c5c] hover:bg-[#0b3945]"
                }`}
              >
                {listeningRole === "officer" && (
                  <span className="animate-pulse-ring absolute inset-0 rounded-full bg-rose-500" />
                )}
                {listeningRole === "officer" ? (
                  <MicOff className="relative h-8 w-8" />
                ) : (
                  <Mic className="relative h-8 w-8" />
                )}
              </button>

              {listeningRole === "officer" ? (
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-rose-700">
                  <div className="flex h-4 items-center gap-0.5">
                    <span className="animate-voice-bar h-3 w-1 rounded bg-rose-600" />
                    <span className="animate-voice-bar h-4 w-1 rounded bg-rose-600 [animation-delay:0.15s]" />
                    <span className="animate-voice-bar h-2.5 w-1 rounded bg-rose-600 [animation-delay:0.3s]" />
                    <span className="animate-voice-bar h-4 w-1 rounded bg-rose-600 [animation-delay:0.45s]" />
                  </div>
                  <span>{officerUi.listening}</span>
                </div>
              ) : (
                <p className="mt-2.5 text-xs font-medium text-stone-500">
                  {recognitionSupported
                    ? `${officerUi.tapMicOfficer} (${officerLangObj.nativeName})`
                    : officerUi.typePlaceholder}
                </p>
              )}
            </div>

            {/* Clean Type Box */}
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-stone-200 bg-[#faf7f2] p-1.5 focus-within:border-[#0f4c5c] focus-within:bg-white">
              <input
                type="text"
                value={officerDraft}
                onChange={(e) => setOfficerDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSend("officer");
                  }
                }}
                placeholder={officerUi.typePlaceholder}
                className="w-full bg-transparent px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSend("officer")}
                disabled={!officerDraft.trim() || (isTranslating && translatingRole === "officer")}
                aria-label={officerUi.sendLabel}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f4c5c] text-white transition hover:bg-[#0b3945] disabled:opacity-35 cursor-pointer"
              >
                {isTranslating && translatingRole === "officer" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Localized Quick Responses */}
          <div className="mt-5 border-t border-stone-100 pt-4">
            <p className="mb-2 text-xs font-medium text-stone-500">
              {officerUi.quickPhrasesOfficer}
            </p>
            <div className="flex flex-col gap-1.5">
              {desk.officerPhrases.slice(0, 3).map((phrase) => (
                <button
                  key={phrase.id}
                  type="button"
                  onClick={() =>
                    handleQuickPhrase("officer", phrase.translations, phrase.english)
                  }
                  disabled={isTranslating}
                  className="rounded-xl bg-[#faf7f2] px-3 py-2 text-start text-xs font-medium text-stone-800 transition hover:bg-cyan-50 hover:text-[#0f4c5c] disabled:opacity-50 cursor-pointer"
                >
                  {phrase.translations[officerLang] || phrase.english}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
