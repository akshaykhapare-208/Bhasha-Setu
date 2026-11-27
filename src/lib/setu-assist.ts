import type { ServiceDeskId } from "./civic-domains.ts";
import type { ConversationMessage, GuidedIntakeState } from "./statement.ts";

export type AssistFieldKey =
  | "category"
  | "incidentLocation"
  | "incidentTime"
  | "itemsOrSymptoms"
  | "circumstances"
  | "urgentNeed"
  | "contactNumber";

export type FieldVerificationStatus = "confirmed" | "needs_confirmation" | "missing";

export interface ExtractedFieldEvidence {
  key: AssistFieldKey;
  label: string;
  critical: boolean;
  value: string;
  status: FieldVerificationStatus;
  sourceMessageId?: string;
  sourceRole?: "citizen" | "officer";
  sourceQuote?: string;
  sourceTimestamp?: string;
}

export interface ContextualFollowUp {
  id: string;
  targetField: AssistFieldKey;
  priority: "high" | "medium";
  questionEn: string;
  reasonEn: string;
}

export interface SetuAssistAnalysis {
  deskId: ServiceDeskId;
  detectedCategory: string | null;
  confirmedMessageCount: number;
  unconfirmedMessageCount: number;
  fields: ExtractedFieldEvidence[];
  confirmedFieldsCount: number;
  needsConfirmationCount: number;
  missingFieldsCount: number;
  completenessPercent: number;
  followUpQuestions: ContextualFollowUp[];
  disclaimer: string;
}

export interface ServiceSchemaField {
  key: AssistFieldKey;
  label: string;
  critical: boolean;
}

export const SERVICE_SCHEMAS: Record<ServiceDeskId, ServiceSchemaField[]> = {
  police: [
    { key: "category", label: "Incident Category", critical: false },
    { key: "incidentLocation", label: "Location / Station / Landmark", critical: true },
    { key: "incidentTime", label: "Date & Time", critical: true },
    { key: "itemsOrSymptoms", label: "Missing Belongings / Key Items", critical: true },
    { key: "circumstances", label: "Relevant Circumstances", critical: false },
    { key: "urgentNeed", label: "Requested Assistance", critical: false },
    { key: "contactNumber", label: "Contact / Family Phone", critical: true },
  ],
  hospital: [
    { key: "category", label: "Triage / Symptom Category", critical: false },
    { key: "itemsOrSymptoms", label: "Reported Symptoms & Conditions", critical: true },
    { key: "incidentTime", label: "Onset Date & Time", critical: true },
    { key: "incidentLocation", label: "Current / Origin Location", critical: false },
    { key: "circumstances", label: "Medical Context / Allergies", critical: true },
    { key: "urgentNeed", label: "Requested Assistance", critical: false },
    { key: "contactNumber", label: "Attendant / Family Phone", critical: true },
  ],
  railway: [
    { key: "category", label: "Assistance Category", critical: false },
    { key: "incidentLocation", label: "Station / Platform / Coach", critical: true },
    { key: "incidentTime", label: "Train Date & Time", critical: true },
    { key: "itemsOrSymptoms", label: "Luggage / Ticket / Train Details", critical: true },
    { key: "circumstances", label: "Journey Circumstances", critical: false },
    { key: "urgentNeed", label: "Requested Assistance", critical: false },
    { key: "contactNumber", label: "Passenger Contact Phone", critical: true },
  ],
  government: [
    { key: "category", label: "Service Category", critical: false },
    { key: "incidentLocation", label: "Office / Locality / Address", critical: true },
    { key: "incidentTime", label: "Visit / Application Date", critical: false },
    { key: "itemsOrSymptoms", label: "Documents Mentioned", critical: true },
    { key: "circumstances", label: "Applicant Circumstances", critical: false },
    { key: "urgentNeed", label: "Requested Assistance", critical: false },
    { key: "contactNumber", label: "Applicant Phone", critical: true },
  ],
};

export const SERVICE_DISCLAIMERS: Record<ServiceDeskId, string> = {
  police:
    "Assistive draft preparation only. Bhasha Setu does not file official FIR/NCR complaints or provide legal conclusions.",
  hospital:
    "Assistive triage communication only. Bhasha Setu does not provide medical diagnoses or clinical advice.",
  railway:
    "Assistive passenger communication only. Verify platform numbers, PNR, and RPF alerts directly with railway staff.",
  government:
    "Assistive counter communication only. Bhasha Setu does not issue official approvals or government decisions.",
};

function getAnalysisText(msg: ConversationMessage): string {
  if (msg.sourceLanguage === "en") return msg.sourceText;
  if (msg.targetLanguage === "en") return msg.translatedText;
  if (msg.englishBridge && msg.englishBridge.trim()) return msg.englishBridge;
  return `${msg.sourceText} ${msg.translatedText}`;
}

function detectCategory(
  deskId: ServiceDeskId,
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  const rules: Record<ServiceDeskId, Array<{ category: string; pattern: RegExp }>> = {
    police: [
      {
        category: "Theft / Snatching",
        pattern: /\b(stole|stolen|theft|snatched|snatching|robbed|pickpocket)\b|മോഷണം|ചोरी/i,
      },
      {
        category: "Personal Safety / Harassment",
        pattern: /\b(unsafe|harass|harassment|threat|follow(ing)? me|assault|danger)\b|സുരക്ഷിതത്വം|असुरक्षित/i,
      },
      {
        category: "Missing Person / Separated",
        pattern: /\b(separated from|missing person|lost my child|cannot find my (mother|father|son|daughter|husband|wife))\b/i,
      },
      {
        category: "Lost Property / Documents",
        pattern: /\b(lost|missing|misplaced|left behind|dropped|forgot)\b.*?\b(bag|handbag|backpack|rucksack|purse|wallet|phone|mobile|aadhaar|passport|id|card|ticket|luggage|suitcase|pouch|documents|belongings|items?)\b|\b(bag|handbag|backpack|wallet|phone|aadhaar|passport|suitcase)\b.*?\b(lost|missing|misplaced)\b|നഷ്ടപ്പെട്ടു|हरवली|खो गया/i,
      },
    ],
    hospital: [
      {
        category: "Emergency Triage",
        pattern: /\b(chest pain|breathing|breathless|unconscious|bleeding|heart|stroke|emergency)\b|നെഞ്ചുവേദന|छातीत/i,
      },
      {
        category: "Fever / Infection",
        pattern: /\b(fever|dizziness|vomit|cough|infection|chills)\b|പനി|ताप/i,
      },
      {
        category: "Injury / Accident",
        pattern: /\b(accident|fall|fell|fracture|burn|wound|injured|injury)\b/i,
      },
      {
        category: "Maternity / Pediatric",
        pattern: /\b(pregnant|labor|delivery|baby|infant|child)\b/i,
      },
    ],
    railway: [
      {
        category: "Left Luggage on Train",
        pattern: /\b(left|forgot|missing|lost)\b.*?\b(suitcase|bag|luggage|backpack|purse|phone)\b|\b(coach|berth)\b/i,
      },
      {
        category: "Missed Connection / Refund",
        pattern: /\b(missed|delayed|late|refund|tdr|connecting train)\b/i,
      },
      {
        category: "Platform / Schedule Inquiry",
        pattern: /\b(which platform|platform number|train timing|arrive|departure|ernakulam|express)\b/i,
      },
    ],
    government: [
      {
        category: "Address / ID Update",
        pattern: /\b(address|aadhaar|update|verification|rental agreement|id proof|ration)\b/i,
      },
      {
        category: "Certificate / Permit",
        pattern: /\b(certificate|domicile|birth|income|permit|license)\b/i,
      },
      {
        category: "Grievance Redressal",
        pattern: /\b(grievance|complaint|pension|pending|rejected|counter)\b/i,
      },
    ],
  };

  for (const msg of messages) {
    const text = getAnalysisText(msg);
    for (const rule of rules[deskId]) {
      if (rule.pattern.test(text)) {
        return { value: rule.category, msg };
      }
    }
  }
  return null;
}

function extractLocation(
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  const patterns = [
    /\b(?:near|at|inside|outside|on|from)\s+([A-Z0-9][a-zA-Z0-9\s,'-]{2,55}?(?:station|platform\s*\d*|coach\s*[A-Za-z0-9]+|bus\s*stop|hospital|junction|market|road|gate|counter\s*\d*|airport|terminal)(?:\s*(?:platform|gate|coach|ward|counter)\s*[A-Za-z0-9]+)?)/i,
    /\b([A-Za-z]+\s+(?:railway\s+)?station(?:\s*,?\s*platform\s*(?:number\s*)?\d+)?)/i,
    /\b(platform\s*(?:number\s*)?\d+|coach\s*[A-Za-z]\d+|counter\s*(?:number\s*)?\d+)\b/i,
  ];

  for (const msg of messages) {
    if (msg.role !== "citizen") continue;
    const text = getAnalysisText(msg);
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match?.[1]) {
        return { value: match[1].trim().replace(/[.,]+$/, ""), msg };
      }
    }
  }

  for (const msg of messages) {
    const text = getAnalysisText(msg);
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match?.[1]) {
        return { value: match[1].trim().replace(/[.,]+$/, ""), msg };
      }
    }
  }

  return null;
}

function extractDateTime(
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  const patterns = [
    /\b((?:about|around|approx\.?)\s+(?:\d+|ten|fifteen|twenty|thirty|forty|forty-five)\s+(?:minutes?|mins?|hours?|hrs?)\s+ago)\b/i,
    /\b(\d+\s+(?:minutes?|mins?|hours?|hrs?)\s+ago)\b/i,
    /\b(since\s+(?:this\s+)?(?:morning|afternoon|evening|last\s+night|yesterday))\b/i,
    /\b((?:today|yesterday|this\s+morning|this\s+evening|last\s+night)(?:\s+(?:around|at)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)?)\b/i,
    /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/i,
  ];

  for (const msg of messages) {
    const text = getAnalysisText(msg);
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match?.[1]) {
        return { value: match[1].trim(), msg };
      }
    }
  }
  return null;
}

function extractBelongingsOrDetails(
  deskId: ServiceDeskId,
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  if (deskId === "hospital") {
    const symptomTerms = [
      "chest pain",
      "difficulty breathing",
      "shortness of breath",
      "high fever",
      "fever",
      "dizziness",
      "diabetes",
      "high blood pressure",
      "blood pressure",
      "vomiting",
      "fracture",
      "bleeding",
      "allergy",
      "allergic",
    ];
    const found: string[] = [];
    let sourceMsg: ConversationMessage | undefined;
    for (const msg of messages) {
      if (msg.role !== "citizen") continue;
      const lower = getAnalysisText(msg).toLowerCase();
      for (const term of symptomTerms) {
        if (lower.includes(term) && !found.includes(term)) {
          found.push(term);
          sourceMsg = sourceMsg ?? msg;
        }
      }
    }
    if (found.length > 0 && sourceMsg) {
      return { value: found.join(", "), msg: sourceMsg };
    }
    return null;
  }

  if (deskId === "government") {
    const docTerms = [
      "aadhaar card",
      "aadhaar",
      "rental agreement",
      "passport photo",
      "passport",
      "ration card",
      "pan card",
      "voter id",
      "identity proof",
      "address proof",
    ];
    const found: string[] = [];
    let sourceMsg: ConversationMessage | undefined;
    for (const msg of messages) {
      const lower = getAnalysisText(msg).toLowerCase();
      for (const term of docTerms) {
        if (lower.includes(term) && !found.includes(term)) {
          found.push(term);
          sourceMsg = sourceMsg ?? msg;
        }
      }
    }
    if (found.length > 0 && sourceMsg) {
      return { value: found.join(", "), msg: sourceMsg };
    }
    return null;
  }

  // Police & Railway: extract missing items, bag colors, cash amounts, IDs
  const itemMatches: string[] = [];
  let sourceMsg: ConversationMessage | undefined;

  const itemPatterns = [
    /\b((?:dark\s+)?(?:blue|black|red|brown|green|grey|white)\s+(?:handbag|bag|suitcase|backpack|purse|wallet))\b/i,
    /\b(aadhaar\s*card|pan\s*card|passport|voter\s*id|driving\s*licen[cs]e|mobile\s*phone|phone|sim\s*card|train\s*ticket|ticket|handbag|suitcase|backpack|bag|wallet|purse|laptop|keys)\b/i,
    /\b((?:rs\.?|rupees?)\s*[\d,]+|(?:one|two|three|four|five|ten)\s+thousand\s+rupees)\b/i,
  ];

  for (const msg of messages) {
    if (msg.role !== "citizen") continue;
    const text = getAnalysisText(msg);
    for (const pattern of itemPatterns) {
      const matches = text.match(new RegExp(pattern.source, "gi"));
      if (matches) {
        for (const m of matches) {
          const clean = m.trim();
          const duplicate = itemMatches.some(
            (existing) =>
              existing.toLowerCase() === clean.toLowerCase() ||
              existing.toLowerCase().includes(clean.toLowerCase())
          );
          if (!duplicate) {
            itemMatches.push(clean);
            sourceMsg = msg;
          }
        }
      }
    }
  }

  if (itemMatches.length > 0 && sourceMsg) {
    return { value: itemMatches.join(", "), msg: sourceMsg };
  }

  return null;
}

function extractCircumstances(
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  const clauses: string[] = [];
  let firstMsg: ConversationMessage | undefined;

  const circumstancePatterns = [
    /\b(visiting from [a-zA-Z\s]+?)(?:[.,]| and |$)/i,
    /\b(do not speak [a-zA-Z\s]+?)(?:[.,]|$)/i,
    /\b(left [^.,]+ inside [^.,]+)/i,
    /\b(previous train was delayed|missed my connecting train)/i,
    /\b(moved here for work)/i,
    /\b(traveling (?:to|from) [a-zA-Z\s]+)/i,
  ];

  for (const msg of messages) {
    if (msg.role !== "citizen") continue;
    const text = getAnalysisText(msg);
    for (const pattern of circumstancePatterns) {
      const match = text.match(pattern);
      if (match?.[1]) {
        const clean = match[1].trim();
        if (!clauses.includes(clean)) {
          clauses.push(clean);
          firstMsg = firstMsg ?? msg;
        }
      }
    }
  }

  if (clauses.length > 0 && firstMsg) {
    return { value: clauses.join("; "), msg: firstMsg };
  }
  return null;
}

function extractRequestedAssistance(
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  const patterns: Array<{ label: string; regex: RegExp }> = [
    {
      label: "Prepare lost-item details / block SIM card",
      regex: /\b(block\s+(?:my\s+)?sim|missing\s+report|lost\s+report|draft\s+summary)\b/i,
    },
    {
      label: "Immediate police safety assistance",
      regex: /\b(immediate\s+police\s+assistance|feel\s+unsafe|need\s+help)\b/i,
    },
    {
      label: "Contact family member",
      regex: /\b(call\s+(?:my\s+)?family|family\s+member(?:'s)?\s+phone)\b/i,
    },
    {
      label: "Alert RPF / trace left luggage",
      regex: /\b(alert(?:ing)?\s+the\s+rpf|pnr\s+number|next\s+halt)\b/i,
    },
    {
      label: "Emergency medical triage",
      regex: /\b(emergency\s+triage|check\s+his\s+blood\s+pressure|doctor)\b/i,
    },
    {
      label: "Document checklist & counter guidance",
      regex: /\b(which\s+documents|which\s+counter|verification)\b/i,
    },
  ];

  for (const msg of messages) {
    const text = getAnalysisText(msg);
    for (const p of patterns) {
      if (p.regex.test(text)) {
        return { value: p.label, msg };
      }
    }
  }
  return null;
}

function extractContactPhone(
  messages: ConversationMessage[]
): { value: string; msg: ConversationMessage } | null {
  const phoneRegex = /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\+?91[\s-]?\d{5}[\s-]?X{3,5}/i;
  for (const msg of messages) {
    const text = getAnalysisText(msg);
    const match = text.match(phoneRegex);
    if (match?.[0]) {
      return { value: match[0].trim(), msg };
    }
  }
  return null;
}

function buildFollowUpQuestions(
  deskId: ServiceDeskId,
  detectedCategory: string | null,
  fields: ExtractedFieldEvidence[]
): ContextualFollowUp[] {
  const fieldMap = new Map(fields.map((f) => [f.key, f]));
  const questions: ContextualFollowUp[] = [];

  const isMissingOrUnconfirmed = (key: AssistFieldKey) => {
    const f = fieldMap.get(key);
    return !f || f.status !== "confirmed";
  };

  if (deskId === "police") {
    if (isMissingOrUnconfirmed("incidentLocation")) {
      questions.push({
        id: "fu-pol-loc",
        targetField: "incidentLocation",
        priority: "high",
        questionEn:
          "Which exact railway station, platform, bus stop, or landmark did this happen near?",
        reasonEn: "Location is missing or needs explicit confirmation.",
      });
    }
    if (isMissingOrUnconfirmed("incidentTime")) {
      questions.push({
        id: "fu-pol-time",
        targetField: "incidentTime",
        priority: "high",
        questionEn:
          "Approximately what date and time did you last see your belongings or notice the incident?",
        reasonEn: "Date and time help verify CCTV or duty logs.",
      });
    }
    if (isMissingOrUnconfirmed("itemsOrSymptoms")) {
      questions.push({
        id: "fu-pol-items",
        targetField: "itemsOrSymptoms",
        priority: "high",
        questionEn:
          "What color and type is the bag, and which ID cards, phone, or tickets were inside?",
        reasonEn: "Specific item descriptions help identify lost property.",
      });
    } else if (
      detectedCategory === "Lost Property / Documents" &&
      !/(blue|black|red|brown|green|grey|white|color|colour)/i.test(
        fieldMap.get("itemsOrSymptoms")?.value || ""
      )
    ) {
      questions.push({
        id: "fu-pol-color",
        targetField: "itemsOrSymptoms",
        priority: "medium",
        questionEn:
          "Can you describe the color, brand, or identifying marks on your bag?",
        reasonEn: "Adding visual identifiers improves lost-property matching.",
      });
    }
    if (isMissingOrUnconfirmed("circumstances")) {
      questions.push({
        id: "fu-pol-circ",
        targetField: "circumstances",
        priority: "medium",
        questionEn:
          "Which train, bus route, or entrance were you using when you last had the item?",
        reasonEn: "Travel context helps narrow down the search area.",
      });
    }
    if (isMissingOrUnconfirmed("contactNumber")) {
      questions.push({
        id: "fu-pol-contact",
        targetField: "contactNumber",
        priority: "medium",
        questionEn:
          "Do you have an alternate phone number or a family member's number we can note down?",
        reasonEn: "Needed so the desk can reach you if the item is found.",
      });
    }
  } else if (deskId === "hospital") {
    if (isMissingOrUnconfirmed("itemsOrSymptoms")) {
      questions.push({
        id: "fu-hos-sym",
        targetField: "itemsOrSymptoms",
        priority: "high",
        questionEn:
          "What main symptoms is the patient experiencing right now, and do they have diabetes or blood pressure?",
        reasonEn: "Helps triage staff prioritize care.",
      });
    }
    if (isMissingOrUnconfirmed("incidentTime")) {
      questions.push({
        id: "fu-hos-time",
        targetField: "incidentTime",
        priority: "high",
        questionEn: "When did these symptoms start?",
        reasonEn: "Duration helps clinical intake.",
      });
    }
    if (isMissingOrUnconfirmed("circumstances")) {
      questions.push({
        id: "fu-hos-allergy",
        targetField: "circumstances",
        priority: "high",
        questionEn:
          "Does the patient have any medicine allergies, and have they eaten or taken medicine recently?",
        reasonEn: "Important safety check before triage medication.",
      });
    }
    if (isMissingOrUnconfirmed("contactNumber")) {
      questions.push({
        id: "fu-hos-contact",
        targetField: "contactNumber",
        priority: "medium",
        questionEn: "Please share an attendant or family member's mobile number.",
        reasonEn: "For hospital registration updates.",
      });
    }
  } else if (deskId === "railway") {
    if (isMissingOrUnconfirmed("incidentLocation")) {
      questions.push({
        id: "fu-rly-loc",
        targetField: "incidentLocation",
        priority: "high",
        questionEn: "Which station, platform number, or train coach number are you referring to?",
        reasonEn: "Essential for railway inquiry or RPF alert.",
      });
    }
    if (isMissingOrUnconfirmed("itemsOrSymptoms")) {
      questions.push({
        id: "fu-rly-items",
        targetField: "itemsOrSymptoms",
        priority: "high",
        questionEn:
          "What is the train name or PNR, and what does the luggage or ticket look like?",
        reasonEn: "Helps railway staff coordinate with the next halt.",
      });
    }
    if (isMissingOrUnconfirmed("incidentTime")) {
      questions.push({
        id: "fu-rly-time",
        targetField: "incidentTime",
        priority: "medium",
        questionEn: "What time was the train scheduled to arrive or depart?",
        reasonEn: "Confirms which train service is affected.",
      });
    }
  } else {
    if (isMissingOrUnconfirmed("itemsOrSymptoms")) {
      questions.push({
        id: "fu-gov-docs",
        targetField: "itemsOrSymptoms",
        priority: "high",
        questionEn: "Which identity or address documents do you currently have with you?",
        reasonEn: "Helps the counter official check eligibility.",
      });
    }
    if (isMissingOrUnconfirmed("urgentNeed")) {
      questions.push({
        id: "fu-gov-need",
        targetField: "urgentNeed",
        priority: "medium",
        questionEn: "Do you need a document checklist, counter number, or application receipt?",
        reasonEn: "Clarifies the exact counter service requested.",
      });
    }
  }

  return questions.slice(0, 4);
}

export function analyzeConversationForSetuAssist(params: {
  deskId: ServiceDeskId;
  messages: ConversationMessage[];
  intake: GuidedIntakeState;
  confirmedFields: Partial<Record<AssistFieldKey, boolean>>;
}): SetuAssistAnalysis {
  const { deskId, messages, intake, confirmedFields } = params;

  const confirmedMessages = messages.filter((m) => m.confirmedByUser !== false);
  const unconfirmedMessageCount = messages.length - confirmedMessages.length;

  const extractedCategory = detectCategory(deskId, confirmedMessages);
  const extractedLocation = extractLocation(confirmedMessages);
  const extractedTime = extractDateTime(confirmedMessages);
  const extractedItems = extractBelongingsOrDetails(deskId, confirmedMessages);
  const extractedCircumstances = extractCircumstances(confirmedMessages);
  const extractedAssistance = extractRequestedAssistance(confirmedMessages);
  const extractedContact = extractContactPhone(confirmedMessages);

  const schema = SERVICE_SCHEMAS[deskId];

  const extractedLookup: Record<
    AssistFieldKey,
    { value: string; msg?: ConversationMessage } | null
  > = {
    category: extractedCategory,
    incidentLocation: extractedLocation,
    incidentTime: extractedTime,
    itemsOrSymptoms: extractedItems,
    circumstances: extractedCircumstances,
    urgentNeed: extractedAssistance,
    contactNumber: extractedContact,
  };

  const manualIntakeLookup: Record<AssistFieldKey, string> = {
    category: intake.category,
    incidentLocation: intake.incidentLocation,
    incidentTime: intake.incidentTime,
    itemsOrSymptoms: intake.itemsOrSymptoms,
    circumstances: intake.additionalNotes,
    urgentNeed: intake.urgentNeed,
    contactNumber: intake.contactNumber,
  };

  const fields: ExtractedFieldEvidence[] = schema.map((schemaField) => {
    const manualValue = manualIntakeLookup[schemaField.key]?.trim();
    const extracted = extractedLookup[schemaField.key];

    const resolvedValue = manualValue || extracted?.value || "";
    let status: FieldVerificationStatus = "missing";

    if (resolvedValue) {
      if (confirmedFields[schemaField.key]) {
        status = "confirmed";
      } else if (manualValue && !schemaField.critical) {
        status = "confirmed";
      } else {
        status = "needs_confirmation";
      }
    }

    return {
      key: schemaField.key,
      label: schemaField.label,
      critical: schemaField.critical,
      value: resolvedValue,
      status,
      sourceMessageId: extracted?.msg?.id,
      sourceRole: extracted?.msg?.role,
      sourceQuote: extracted?.msg?.sourceText,
      sourceTimestamp: extracted?.msg?.timestamp,
    };
  });

  const confirmedFieldsCount = fields.filter((f) => f.status === "confirmed").length;
  const needsConfirmationCount = fields.filter(
    (f) => f.status === "needs_confirmation"
  ).length;
  const missingFieldsCount = fields.filter((f) => f.status === "missing").length;
  const completenessPercent = Math.round((confirmedFieldsCount / fields.length) * 100);

  const detectedCategory =
    intake.category.trim() || extractedCategory?.value || null;

  const followUpQuestions = buildFollowUpQuestions(
    deskId,
    detectedCategory,
    fields
  );

  return {
    deskId,
    detectedCategory,
    confirmedMessageCount: confirmedMessages.length,
    unconfirmedMessageCount,
    fields,
    confirmedFieldsCount,
    needsConfirmationCount,
    missingFieldsCount,
    completenessPercent,
    followUpQuestions,
    disclaimer: SERVICE_DISCLAIMERS[deskId],
  };
}
