"use client";

import React, { useState } from "react";
import { ClipboardList, FileText, MessageSquare, Sparkles } from "lucide-react";
import { SessionProvider, useSession } from "@/context/SessionContext";
import { HeaderBar } from "@/components/HeaderBar";
import { DualSpeakerConsole } from "@/components/DualSpeakerConsole";
import { ConversationTimeline } from "@/components/ConversationTimeline";
import { SetuAssistPanel } from "@/components/SetuAssistPanel";
import { GuidedIntakeWizard } from "@/components/GuidedIntakeWizard";
import { BilingualStatementPanel } from "@/components/BilingualStatementPanel";

type ActiveTab = "conversation" | "assist" | "intake" | "statement";

function BhashaSetuWorkspace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("conversation");
  const { setuAssist } = useSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2]">
      <HeaderBar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        <DualSpeakerConsole />

        {/* Clean 4-Tab Workspace Switcher */}
        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("conversation")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "conversation"
                ? "bg-stone-900 text-white shadow-xs"
                : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Conversation</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("assist")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "assist"
                ? "bg-[#0f4c5c] text-white shadow-xs"
                : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Setu Assist</span>
            {setuAssist.confirmedMessageCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === "assist"
                    ? "bg-white/20 text-white"
                    : "bg-amber-100 text-[#c2410c]"
                }`}
              >
                {setuAssist.completenessPercent}%
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("intake")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "intake"
                ? "bg-[#c2410c] text-white shadow-xs"
                : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Prepare Complaint</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("statement")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "statement"
                ? "bg-[#15803d] text-white shadow-xs"
                : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Bilingual Draft Statement</span>
          </button>
        </div>

        {activeTab === "conversation" && <ConversationTimeline />}
        {activeTab === "assist" && (
          <SetuAssistPanel onOpenIntake={() => setActiveTab("intake")} />
        )}
        {activeTab === "intake" && (
          <GuidedIntakeWizard
            onStatementCompiled={() => setActiveTab("statement")}
          />
        )}
        {activeTab === "statement" && <BilingualStatementPanel />}
      </main>

      <footer className="no-print mt-8 border-t border-stone-200/80 bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            <strong className="text-stone-700">Bhasha Setu</strong> • Assistive draft communication only (does not file official complaints).
          </span>
          <span>
            External translation via Wikimedia MinT (IndicTrans2) &amp; MyMemory failover • No permanent storage
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <SessionProvider>
      <BhashaSetuWorkspace />
    </SessionProvider>
  );
}
