import { getLanguageByCode } from "./languages.ts";
import { SERVICE_DESKS, type ServiceDeskId } from "./civic-domains.ts";

export interface ConversationMessage {
  id: string;
  role: "citizen" | "officer";
  sourceText: string;
  sourceLanguage: string;
  translatedText: string;
  targetLanguage: string;
  englishBridge?: string;
  engine: string;
  model: string;
  latencyMs: number;
  timestamp: string;
  pinnedToStatement?: boolean;
  confirmedByUser?: boolean;
}

export interface GuidedIntakeState {
  category: string;
  incidentLocation: string;
  incidentTime: string;
  itemsOrSymptoms: string;
  urgentNeed: string;
  contactNumber: string;
  additionalNotes: string;
}

export interface BilingualStatementData {
  referenceId: string;
  generatedAt: string;
  deskId: ServiceDeskId;
  citizenLanguage: string;
  officerLanguage: string;
  intake: GuidedIntakeState;
  summaryCitizen: string;
  summaryOfficer: string;
  summaryEnglish: string;
  messages: ConversationMessage[];
}

export function createReferenceId(deskId: ServiceDeskId): string {
  const desk = SERVICE_DESKS[deskId];
  const randomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
  const timeCode = new Date().toISOString().slice(11, 16).replace(":", "");
  return `BS-${desk.shortCode}-${timeCode}-${randomCode}`;
}

function formatFieldSentence(label: string, value: string): string {
  const clean = value.trim().replace(/[.]+$/, "");
  return `${label}: ${clean}.`;
}

export function buildEnglishIntakeSummary(
  deskId: ServiceDeskId,
  intake: GuidedIntakeState
): string {
  const desk = SERVICE_DESKS[deskId];
  const parts: string[] = [];
  parts.push(`Service Desk: ${desk.name}.`);
  if (intake.category) parts.push(formatFieldSentence("Category", intake.category));
  if (intake.incidentLocation) parts.push(formatFieldSentence("Location", intake.incidentLocation));
  if (intake.incidentTime) parts.push(formatFieldSentence("Date/Time", intake.incidentTime));
  if (intake.itemsOrSymptoms) parts.push(formatFieldSentence("Key Details", intake.itemsOrSymptoms));
  if (intake.urgentNeed) parts.push(formatFieldSentence("Immediate Assistance Requested", intake.urgentNeed));
  if (intake.contactNumber) parts.push(formatFieldSentence("Emergency/Family Contact", intake.contactNumber));
  if (intake.additionalNotes) parts.push(formatFieldSentence("Additional Statement", intake.additionalNotes));
  return parts.join(" ");
}

export function formatStatementAsText(statement: BilingualStatementData): string {
  const desk = SERVICE_DESKS[statement.deskId];
  const citizenLang = getLanguageByCode(statement.citizenLanguage);
  const officerLang = getLanguageByCode(statement.officerLanguage);

  const lines: string[] = [
    "============================================================",
    "BHASHA SETU — BILINGUAL DRAFT STATEMENT (ASSISTIVE ONLY)",
    "Your Voice, Understood Everywhere | Ephemeral Session Record",
    "============================================================",
    `Reference ID     : ${statement.referenceId}`,
    `Generated At     : ${statement.generatedAt}`,
    `Public Service   : ${desk.name} (Helpline: ${desk.emergencyNumber})`,
    `Citizen Language : ${citizenLang?.name ?? statement.citizenLanguage} (${citizenLang?.nativeName ?? ""})`,
    `Officer Language : ${officerLang?.name ?? statement.officerLanguage} (${officerLang?.nativeName ?? ""})`,
    "",
    "IMPORTANT NOTICE: This is an assistive bilingual draft prepared to",
    "support communication. Bhasha Setu does NOT file official complaints,",
    "issue government decisions, or provide medical or legal advice.",
    "",
    "--- STRUCTURED INTAKE DETAILS (ENGLISH REFERENCE) ---",
    `Category         : ${statement.intake.category || "Not specified"}`,
    `Location         : ${statement.intake.incidentLocation || "Not specified"}`,
    `Date / Time      : ${statement.intake.incidentTime || "Not specified"}`,
    `Details / Items  : ${statement.intake.itemsOrSymptoms || "Not specified"}`,
    `Urgent Request   : ${statement.intake.urgentNeed || "Not specified"}`,
    `Contact Number   : ${statement.intake.contactNumber || "Not provided"}`,
    `Notes            : ${statement.intake.additionalNotes || "None"}`,
    "",
    `--- STATEMENT IN CITIZEN LANGUAGE (${citizenLang?.name.toUpperCase()}) ---`,
    statement.summaryCitizen || statement.summaryEnglish,
    "",
    `--- STATEMENT IN OFFICER LANGUAGE (${officerLang?.name.toUpperCase()}) ---`,
    statement.summaryOfficer || statement.summaryEnglish,
    "",
    "--- VERIFIED CONVERSATION LOG ---",
  ];

  if (statement.messages.length === 0) {
    lines.push("No dialogue turns recorded.");
  } else {
    statement.messages.forEach((m, index) => {
      const speaker = m.role === "citizen" ? desk.citizenTitle : desk.officerTitle;
      lines.push(
        `[${index + 1}] ${speaker} (${m.sourceLanguage.toUpperCase()} -> ${m.targetLanguage.toUpperCase()})`
      );
      lines.push(`    Original   : ${m.sourceText}`);
      lines.push(`    Translated : ${m.translatedText}`);
      if (m.englishBridge) {
        lines.push(`    English    : ${m.englishBridge}`);
      }
    });
  }

  lines.push(
    "",
    "------------------------------------------------------------",
    "Disclosure: Translation processed externally via Wikimedia MinT",
    "(with MyMemory failover). Generated in-memory without permanent",
    "storage. Verify all names, dates, and details before official filing.",
    "------------------------------------------------------------"
  );

  return lines.join("\n");
}
