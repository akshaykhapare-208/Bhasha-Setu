"use client";

import React from "react";
import { Building2, HeartPulse, Shield, Sparkles, TrainFront, Loader2 } from "lucide-react";
import { SERVICE_DESK_LIST, SERVICE_DESKS, type ServiceDeskId } from "@/lib/civic-domains";
import { useSession } from "@/context/SessionContext";
import { useSpeechEngine } from "@/hooks/useSpeechEngine";
import { getLanguageByCode } from "@/lib/languages";

const DESK_ICONS: Record<ServiceDeskId, React.ReactNode> = {
  police: <Shield className="h-4 w-4" />,
  hospital: <HeartPulse className="h-4 w-4" />,
  railway: <TrainFront className="h-4 w-4" />,
  government: <Building2 className="h-4 w-4" />,
};

const SHORT_DESK_LABELS: Record<ServiceDeskId, string> = {
  police: "Police",
  hospital: "Hospital",
  railway: "Railway",
  government: "Govt Office",
};

export function HeaderBar() {
  const { deskId, setDeskId, runDemoScenario, isDemoRunning, autoSpeak, speechRate } =
    useSession();
  const { speak } = useSpeechEngine();
  const desk = SERVICE_DESKS[deskId];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf7f2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:px-6 md:flex-row md:items-center md:justify-between">
        {/* Clean Logo + Tagline */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1c1917] text-white shadow-sm">
              <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                <path
                  d="M4 21C7 13 12 9 16 9C20 9 25 13 28 21"
                  stroke="#F59E0B"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M9 21V16M13 21V13M16 21V11M19 21V13M23 21V16"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-stone-900">
                Bhasha Setu
              </h1>
              <p className="text-xs text-stone-500">
                Your Voice, Understood Everywhere
              </p>
            </div>
          </div>

          {/* Mobile Helpline */}
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 md:hidden">
            Help {desk.emergencyNumber}
          </span>
        </div>

        {/* Simple Place Selector + Demo Button */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 md:justify-end">
          <nav
            aria-label="Service Location"
            className="flex items-center gap-1 rounded-2xl bg-stone-200/70 p-1"
          >
            {SERVICE_DESK_LIST.map((item) => {
              const active = item.id === deskId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDeskId(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-white text-stone-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {DESK_ICONS[item.id]}
                  <span>{SHORT_DESK_LABELS[item.id]}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() =>
              runDemoScenario((msg) => {
                if (autoSpeak) {
                  const targetObj = getLanguageByCode(msg.targetLanguage);
                  if (targetObj) {
                    speak(msg.id, msg.translatedText, targetObj.speechTag, speechRate);
                  }
                }
              })
            }
            disabled={isDemoRunning}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#c2410c] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#9a3412] disabled:opacity-60 cursor-pointer"
          >
            {isDemoRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{isDemoRunning ? "Playing Demo..." : "Try Sample Demo"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
