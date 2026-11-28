"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SERVICE_DESKS, type ServiceDeskId } from "@/lib/civic-domains";
import {
  analyzeConversationForSetuAssist,
  type AssistFieldKey,
  type SetuAssistAnalysis,
} from "@/lib/setu-assist";
import {
  buildEnglishIntakeSummary,
  createReferenceId,
  type BilingualStatementData,
  type ConversationMessage,
  type GuidedIntakeState,
} from "@/lib/statement";
import type { TranslationResult } from "@/lib/translator";

const INITIAL_INTAKE: GuidedIntakeState = {
  category: "",
  incidentLocation: "",
  incidentTime: "",
  itemsOrSymptoms: "",
  urgentNeed: "",
  contactNumber: "",
  additionalNotes: "",
};

const ASSIST_TO_INTAKE_KEY: Record<AssistFieldKey, keyof GuidedIntakeState> = {
  category: "category",
  incidentLocation: "incidentLocation",
  incidentTime: "incidentTime",
  itemsOrSymptoms: "itemsOrSymptoms",
  circumstances: "additionalNotes",
  urgentNeed: "urgentNeed",
  contactNumber: "contactNumber",
};

interface SessionContextValue {
  deskId: ServiceDeskId;
  setDeskId: (id: ServiceDeskId) => void;
  citizenLang: string;
  setCitizenLang: (code: string) => void;
  officerLang: string;
  setOfficerLang: (code: string) => void;
  swapLanguages: () => void;
  messages: ConversationMessage[];
  intake: GuidedIntakeState;
  updateIntake: (patch: Partial<GuidedIntakeState>, markConfirmed?: boolean) => void;
  confirmedFields: Partial<Record<AssistFieldKey, boolean>>;
  confirmAssistField: (key: AssistFieldKey) => void;
  unconfirmAssistField: (key: AssistFieldKey) => void;
  confirmAllExtractedFields: () => void;
  setuAssist: SetuAssistAnalysis;
  translatePhraseForSpeech: (text: string, sourceLang: string, targetLang: string) => Promise<string>;
  referenceId: string;
  autoSpeak: boolean;
  setAutoSpeak: (v: boolean) => void;
  speechRate: number;
  setSpeechRate: (r: number) => void;
  showEnglishBridge: boolean;
  setShowEnglishBridge: (v: boolean) => void;
  counterFlipMode: boolean;
  setCounterFlipMode: (v: boolean) => void;
  isTranslating: boolean;
  translatingRole: "citizen" | "officer" | null;
  lastError: string | null;
  clearError: () => void;
  sendMessage: (role: "citizen" | "officer", text: string) => Promise<ConversationMessage | null>;
  togglePinMessage: (id: string) => void;
  toggleMessageConfirmed: (id: string) => void;
  compileStatement: () => Promise<BilingualStatementData>;
  compiledStatement: BilingualStatementData | null;
  isCompilingStatement: boolean;
  resetSession: () => void;
  runDemoScenario: (onSpeakTurn?: (msg: ConversationMessage) => void) => Promise<void>;
  isDemoRunning: boolean;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [deskId, setDeskIdState] = useState<ServiceDeskId>("police");
  const [citizenLang, setCitizenLang] = useState("ml");
  const [officerLang, setOfficerLang] = useState("mr");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [intake, setIntake] = useState<GuidedIntakeState>(INITIAL_INTAKE);
  const [manualEditedFields, setManualEditedFields] = useState<
    Partial<Record<keyof GuidedIntakeState, boolean>>
  >({});
  const [confirmedFields, setConfirmedFields] = useState<
    Partial<Record<AssistFieldKey, boolean>>
  >({});
  const [confirmedValues, setConfirmedValues] = useState<
    Partial<Record<AssistFieldKey, string>>
  >({});
  const [referenceId, setReferenceId] = useState("BS-POL-0000");

  useEffect(() => {
    setReferenceId(createReferenceId("police"));
  }, []);

  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [showEnglishBridge, setShowEnglishBridge] = useState(true);
  const [counterFlipMode, setCounterFlipMode] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatingRole, setTranslatingRole] = useState<"citizen" | "officer" | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [compiledStatement, setCompiledStatement] = useState<BilingualStatementData | null>(null);
  const [isCompilingStatement, setIsCompilingStatement] = useState(false);
  const [isDemoRunning, setIsDemoRunning] = useState(false);

  const setDeskId = useCallback((id: ServiceDeskId) => {
    setDeskIdState(id);
    setReferenceId(createReferenceId(id));
    setCompiledStatement(null);
    setConfirmedFields({});
    setConfirmedValues({});
  }, []);

  const swapLanguages = useCallback(() => {
    setCitizenLang((prevCit) => {
      const prevOff = officerLang;
      setOfficerLang(prevCit);
      return prevOff;
    });
  }, [officerLang]);

  const updateIntake = useCallback(
    (patch: Partial<GuidedIntakeState>, markConfirmed = true) => {
      setIntake((prev) => ({ ...prev, ...patch }));
      const editedPatch: Partial<Record<keyof GuidedIntakeState, boolean>> = {};
      const confirmPatch: Partial<Record<AssistFieldKey, boolean>> = {};
      const valuePatch: Partial<Record<AssistFieldKey, string>> = {};

      (Object.keys(patch) as Array<keyof GuidedIntakeState>).forEach((intakeKey) => {
        editedPatch[intakeKey] = true;
        if (markConfirmed) {
          const val = patch[intakeKey]?.trim() ?? "";
          const assistEntry = (
            Object.entries(ASSIST_TO_INTAKE_KEY) as Array<
              [AssistFieldKey, keyof GuidedIntakeState]
            >
          ).find(([, mapped]) => mapped === intakeKey);
          if (assistEntry) {
            confirmPatch[assistEntry[0]] = Boolean(val);
            valuePatch[assistEntry[0]] = val;
          }
        }
      });

      setManualEditedFields((prev) => ({ ...prev, ...editedPatch }));
      if (markConfirmed) {
        setConfirmedFields((prev) => ({ ...prev, ...confirmPatch }));
        setConfirmedValues((prev) => ({ ...prev, ...valuePatch }));
      }
      setCompiledStatement(null);
    },
    []
  );

  // Run deterministic Setu Assist analysis over verified messages & current intake
  const setuAssist = useMemo(
    () =>
      analyzeConversationForSetuAssist({
        deskId,
        messages,
        intake,
        confirmedFields,
        confirmedValues,
        manualEditedFields,
      }),
    [confirmedFields, confirmedValues, deskId, intake, manualEditedFields, messages]
  );

  const confirmAssistField = useCallback(
    (key: AssistFieldKey) => {
      const val = setuAssist.fields.find((f) => f.key === key)?.value?.trim() ?? "";
      setConfirmedFields((prev) => ({ ...prev, [key]: Boolean(val) }));
      setConfirmedValues((prev) => ({ ...prev, [key]: val }));
    },
    [setuAssist.fields]
  );

  const unconfirmAssistField = useCallback((key: AssistFieldKey) => {
    setConfirmedFields((prev) => ({ ...prev, [key]: false }));
    setConfirmedValues((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  // Auto-populate unedited Prepare Complaint fields whenever Setu Assist extracts or updates details
  useEffect(() => {
    const patch: Partial<GuidedIntakeState> = {};
    for (const field of setuAssist.fields) {
      const intakeKey = ASSIST_TO_INTAKE_KEY[field.key];
      if (!intakeKey) continue;
      if (manualEditedFields[intakeKey]) continue;
      if (field.value !== intake[intakeKey]) {
        patch[intakeKey] = field.value;
      }
    }

    if (Object.keys(patch).length > 0) {
      setIntake((prev) => ({ ...prev, ...patch }));
    }
  }, [intake, manualEditedFields, setuAssist.fields]);

  const confirmAllExtractedFields = useCallback(() => {
    const nextConfirmed: Partial<Record<AssistFieldKey, boolean>> = {};
    const nextValues: Partial<Record<AssistFieldKey, string>> = {};
    for (const field of setuAssist.fields) {
      const clean = field.value.trim();
      if (clean) {
        nextConfirmed[field.key] = true;
        nextValues[field.key] = clean;
      }
    }
    setConfirmedFields((prev) => ({ ...prev, ...nextConfirmed }));
    setConfirmedValues((prev) => ({ ...prev, ...nextValues }));
  }, [setuAssist.fields]);

  const callTranslateApi = useCallback(
    async (
      text: string,
      sourceLanguage: string,
      targetLanguage: string,
      includeBridge: boolean
    ): Promise<TranslationResult> => {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLanguage,
          targetLanguage,
          includeEnglishBridge: includeBridge,
        }),
      });

      const payload = (await response.json()) as TranslationResult & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Translation service returned an error.");
      }
      return payload;
    },
    []
  );

  const translatePhraseForSpeech = useCallback(
    async (text: string, sourceLang: string, targetLang: string): Promise<string> => {
      if (sourceLang === targetLang) return text;
      const result = await callTranslateApi(text, sourceLang, targetLang, false);
      return result.translatedText;
    },
    [callTranslateApi]
  );

  const sendMessage = useCallback(
    async (role: "citizen" | "officer", rawText: string): Promise<ConversationMessage | null> => {
      const trimmed = rawText.trim();
      if (!trimmed) return null;

      const sourceLanguage = role === "citizen" ? citizenLang : officerLang;
      const targetLanguage = role === "citizen" ? officerLang : citizenLang;

      setLastError(null);
      setIsTranslating(true);
      setTranslatingRole(role);

      try {
        const needBridge = sourceLanguage !== "en" && targetLanguage !== "en";
        const result = await callTranslateApi(
          trimmed,
          sourceLanguage,
          targetLanguage,
          needBridge
        );

        const message: ConversationMessage = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          sourceText: trimmed,
          sourceLanguage: result.sourceLanguage,
          translatedText: result.translatedText,
          targetLanguage: result.targetLanguage,
          englishBridge: result.englishBridge,
          engine: result.engine,
          model: result.model,
          latencyMs: result.latencyMs,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          pinnedToStatement: true,
          confirmedByUser: true,
        };

        setMessages((prev) => [...prev, message]);
        setCompiledStatement(null);
        return message;
      } catch (err) {
        setLastError(err instanceof Error ? err.message : "Translation failed.");
        return null;
      } finally {
        setIsTranslating(false);
        setTranslatingRole(null);
      }
    },
    [callTranslateApi, citizenLang, officerLang]
  );

  const togglePinMessage = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, pinnedToStatement: !m.pinnedToStatement } : m
      )
    );
    setCompiledStatement(null);
  }, []);

  const toggleMessageConfirmed = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, confirmedByUser: m.confirmedByUser === false ? true : false }
          : m
      )
    );
    setCompiledStatement(null);
  }, []);

  const compileStatement = useCallback(async (): Promise<BilingualStatementData> => {
    setIsCompilingStatement(true);
    setLastError(null);
    try {
      const summaryEnglish = buildEnglishIntakeSummary(deskId, intake);

      const [citizenRes, officerRes] = await Promise.all([
        citizenLang === "en"
          ? Promise.resolve({ translatedText: summaryEnglish })
          : callTranslateApi(summaryEnglish, "en", citizenLang, false).catch(() => ({
              translatedText: summaryEnglish,
            })),
        officerLang === "en"
          ? Promise.resolve({ translatedText: summaryEnglish })
          : callTranslateApi(summaryEnglish, "en", officerLang, false).catch(() => ({
              translatedText: summaryEnglish,
            })),
      ]);

      const statement: BilingualStatementData = {
        referenceId,
        generatedAt: new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        deskId,
        citizenLanguage: citizenLang,
        officerLanguage: officerLang,
        intake,
        summaryCitizen: citizenRes.translatedText,
        summaryOfficer: officerRes.translatedText,
        summaryEnglish,
        messages: messages.filter(
          (m) => m.pinnedToStatement !== false && m.confirmedByUser !== false
        ),
      };

      setCompiledStatement(statement);
      return statement;
    } finally {
      setIsCompilingStatement(false);
    }
  }, [callTranslateApi, citizenLang, deskId, intake, messages, officerLang, referenceId]);

  const resetSession = useCallback(() => {
    setMessages([]);
    setIntake(INITIAL_INTAKE);
    setManualEditedFields({});
    setConfirmedFields({});
    setConfirmedValues({});
    setCompiledStatement(null);
    setLastError(null);
    setReferenceId(createReferenceId(deskId));
  }, [deskId]);

  const runDemoScenario = useCallback(
    async (onSpeakTurn?: (msg: ConversationMessage) => void) => {
      if (isDemoRunning) return;
      setIsDemoRunning(true);
      setLastError(null);
      setMessages([]);
      setIntake(INITIAL_INTAKE);
      setManualEditedFields({});
      setConfirmedFields({});
      setConfirmedValues({});
      setCompiledStatement(null);

      const desk = SERVICE_DESKS[deskId];

      try {
        for (const turn of desk.demoScenario.turns) {
          const lang = turn.role === "citizen" ? citizenLang : officerLang;
          let sourceText = turn.sourceTextByLang[lang];

          if (!sourceText) {
            if (lang === "en") {
              sourceText = turn.english;
            } else {
              const prep = await callTranslateApi(turn.english, "en", lang, false);
              sourceText = prep.translatedText;
            }
          }

          const created = await sendMessage(turn.role, sourceText);
          if (created && onSpeakTurn) {
            onSpeakTurn(created);
          }
          await new Promise((resolve) => setTimeout(resolve, 550));
        }
      } catch (err) {
        setLastError(err instanceof Error ? err.message : "Demo playback failed.");
      } finally {
        setIsDemoRunning(false);
      }
    },
    [callTranslateApi, citizenLang, deskId, isDemoRunning, officerLang, sendMessage]
  );

  return (
    <SessionContext.Provider
      value={{
        deskId,
        setDeskId,
        citizenLang,
        setCitizenLang,
        officerLang,
        setOfficerLang,
        swapLanguages,
        messages,
        intake,
        updateIntake,
        confirmedFields,
        confirmAssistField,
        unconfirmAssistField,
        confirmAllExtractedFields,
        setuAssist,
        translatePhraseForSpeech,
        referenceId,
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
        clearError: () => setLastError(null),
        sendMessage,
        togglePinMessage,
        toggleMessageConfirmed,
        compileStatement,
        compiledStatement,
        isCompilingStatement,
        resetSession,
        runDemoScenario,
        isDemoRunning,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return ctx;
}
