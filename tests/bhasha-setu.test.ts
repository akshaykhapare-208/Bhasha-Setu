import test from "node:test";
import assert from "node:assert/strict";
import { getLanguageByCode, isSupportedLanguage, SUPPORTED_LANGUAGES } from "../src/lib/languages.ts";
import { SERVICE_DESKS } from "../src/lib/civic-domains.ts";
import { lookupOfflinePhrase } from "../src/lib/offline-phrasebook.ts";
import { analyzeConversationForSetuAssist } from "../src/lib/setu-assist.ts";
import { buildEnglishIntakeSummary, createReferenceId, formatStatementAsText, type ConversationMessage } from "../src/lib/statement.ts";
import { translateText } from "../src/lib/translator.ts";
import { getLocalizedPanelStrings } from "../src/lib/ui-localization.ts";

const EMPTY_INTAKE = {
  category: "",
  incidentLocation: "",
  incidentTime: "",
  itemsOrSymptoms: "",
  urgentNeed: "",
  contactNumber: "",
  additionalNotes: "",
};

test("language registry includes Malayalam, Marathi, and major Indian languages", () => {
  assert.ok(SUPPORTED_LANGUAGES.length >= 13);
  assert.equal(isSupportedLanguage("ml"), true);
  assert.equal(isSupportedLanguage("mr"), true);
  assert.equal(isSupportedLanguage("hi"), true);
  assert.equal(isSupportedLanguage("xx"), false);

  const ml = getLanguageByCode("ml");
  assert.equal(ml?.speechTag, "ml-IN");
  assert.equal(ml?.nativeName, "മലയാളം");
});

test("ui localization provides native-script strings for citizen and officer panels", () => {
  const mlUi = getLocalizedPanelStrings("ml");
  const mrUi = getLocalizedPanelStrings("mr");
  assert.notEqual(mlUi.citizenRole, "Citizen / Visitor");
  assert.notEqual(mrUi.officerRoles.police, "Police Help Desk");
  assert.ok(mlUi.tapMicCitizen.length > 0);
  assert.ok(mrUi.tapMicOfficer.length > 0);
});

test("responsible design removes promises of official stamped reports", () => {
  const officerTexts = SERVICE_DESKS.police.officerPhrases.map((p) => p.english.toLowerCase());
  for (const text of officerTexts) {
    assert.equal(text.includes("stamped copy"), false);
  }
});

test("offline phrasebook resolves emergency Malayalam-to-Marathi phrase", () => {
  const translated = lookupOfflinePhrase(
    "എനിക്ക് സുരക്ഷിതത്വം തോന്നുന്നില്ല, ഉടനടി പോലീസ് സഹായം ആവശ്യമാണ്.",
    "ml",
    "mr"
  );
  assert.ok(translated);
  assert.ok(translated.includes("पोलिस"));
});

test("statement builder creates assistive bilingual draft text export", () => {
  const refId = createReferenceId("police");
  assert.match(refId, /^BS-POL-\d{4}-[A-Z0-9]{4}$/);

  const summaryEn = buildEnglishIntakeSummary("police", {
    ...EMPTY_INTAKE,
    category: "Lost Property / Documents",
    incidentLocation: "Dadar Station Platform 4",
    incidentTime: "5:30 PM",
    itemsOrSymptoms: "Blue handbag and Aadhaar card",
    urgentNeed: "Prepare Lost Property Draft Summary",
    contactNumber: "9847000000",
  });
  assert.match(summaryEn, /Dadar Station Platform 4/);

  const txt = formatStatementAsText({
    referenceId: refId,
    generatedAt: "27 Nov 2026",
    deskId: "police",
    citizenLanguage: "ml",
    officerLanguage: "mr",
    intake: {
      ...EMPTY_INTAKE,
      category: "Lost Property / Documents",
      incidentLocation: "Dadar Station Platform 4",
      incidentTime: "5:30 PM",
      itemsOrSymptoms: "Blue handbag and Aadhaar card",
      urgentNeed: "Prepare Lost Property Draft Summary",
      contactNumber: "9847000000",
    },
    summaryCitizen: "മലയാളം സംഗ്രഹം",
    summaryOfficer: "मराठी सारांश",
    summaryEnglish: summaryEn,
    messages: [],
  });

  assert.match(txt, /BILINGUAL DRAFT STATEMENT \(ASSISTIVE ONLY\)/);
  assert.match(txt, /does NOT file official complaints/);
  assert.match(txt, /മലയാളം സംഗ്രഹം/);
  assert.match(txt, /मराठी सारांश/);
});

test("Setu Assist extracts unseen fictional Police lost-property incident, links sources, and updates follow-ups on confirmation", () => {
  const messages: ConversationMessage[] = [
    {
      id: "m1",
      role: "citizen",
      sourceText: "എന്റെ കറുത്ത ബാഗ് പൂനെ ബസ് സ്റ്റേഷനിൽ 45 മിനിറ്റ് മുൻപ് നഷ്ടപ്പെട്ടു.",
      sourceLanguage: "ml",
      translatedText: "माझी काळी बॅग पुणे बस स्थानकावर ४५ मिनिटांपूर्वी हरवली.",
      targetLanguage: "mr",
      englishBridge: "I lost my black backpack near Pune bus station about 45 minutes ago.",
      engine: "wikimedia-mint",
      model: "indictrans2-indic-indic",
      latencyMs: 250,
      timestamp: "10:15 AM",
      confirmedByUser: true,
    },
    {
      id: "m2",
      role: "citizen",
      sourceText: "അതിൽ പാസ്‌പോർട്ടും മൊബൈൽ ഫോണും 3500 രൂപയും ഉണ്ടായിരുന്നു.",
      sourceLanguage: "ml",
      translatedText: "त्यात पासपोर्ट, मोबाईल फोन आणि ३५०० रुपये होते.",
      targetLanguage: "mr",
      englishBridge: "My passport, mobile phone, and Rs. 3,500 were inside and I need to block my SIM card.",
      engine: "wikimedia-mint",
      model: "indictrans2-indic-indic",
      latencyMs: 220,
      timestamp: "10:16 AM",
      confirmedByUser: true,
    },
    {
      id: "m3-unverified",
      role: "citizen",
      sourceText: "അത് മോഷ്ടിക്കപ്പെട്ടതാണ് എന്ന് തോന്നുന്നു",
      sourceLanguage: "ml",
      translatedText: "ते चोरीला गेले असावे",
      targetLanguage: "mr",
      englishBridge: "Someone stole my wallet at Central Market.",
      engine: "wikimedia-mint",
      model: "indictrans2-indic-indic",
      latencyMs: 210,
      timestamp: "10:17 AM",
      confirmedByUser: false,
    },
  ];

  const initialAnalysis = analyzeConversationForSetuAssist({
    deskId: "police",
    messages,
    intake: EMPTY_INTAKE,
    confirmedFields: {},
  });

  // Excluded unverified turn m3 must NOT override category to Theft or location to Central Market
  assert.equal(initialAnalysis.confirmedMessageCount, 2);
  assert.equal(initialAnalysis.unconfirmedMessageCount, 1);
  assert.equal(initialAnalysis.detectedCategory, "Lost Property / Documents");

  const locField = initialAnalysis.fields.find((f) => f.key === "incidentLocation");
  assert.ok(locField?.value.includes("Pune bus station"));
  assert.equal(locField?.status, "needs_confirmation");
  assert.equal(locField?.sourceMessageId, "m1");

  const timeField = initialAnalysis.fields.find((f) => f.key === "incidentTime");
  assert.ok(timeField?.value.includes("45 minutes ago"));
  assert.equal(timeField?.status, "needs_confirmation");

  const itemsField = initialAnalysis.fields.find((f) => f.key === "itemsOrSymptoms");
  assert.ok(itemsField?.value.toLowerCase().includes("black backpack"));
  assert.ok(itemsField?.value.toLowerCase().includes("passport"));
  assert.ok(itemsField?.value.toLowerCase().includes("mobile phone"));
  assert.equal(itemsField?.status, "needs_confirmation");

  // Confirm location, time, and items -> completeness increases and follow-ups update dynamically
  const confirmedAnalysis = analyzeConversationForSetuAssist({
    deskId: "police",
    messages,
    intake: EMPTY_INTAKE,
    confirmedFields: {
      incidentLocation: true,
      incidentTime: true,
      itemsOrSymptoms: true,
    },
  });

  assert.ok(confirmedAnalysis.completenessPercent > initialAnalysis.completenessPercent);
  assert.equal(
    confirmedAnalysis.followUpQuestions.some((q) => q.targetField === "incidentLocation"),
    false
  );
  assert.equal(
    confirmedAnalysis.followUpQuestions.some((q) => q.targetField === "contactNumber"),
    true
  );
});

test("Setu Assist supports unseen fictional Hospital, Railway, and Govt Office incidents responsibly", () => {
  // Hospital triage scenario
  const hospitalAnalysis = analyzeConversationForSetuAssist({
    deskId: "hospital",
    messages: [
      {
        id: "h1",
        role: "citizen",
        sourceText: "My mother has high fever and dizziness since last night.",
        sourceLanguage: "en",
        translatedText: "माझ्या आईला काल रात्रीपासून खूप ताप आणि चक्कर येत आहे.",
        targetLanguage: "mr",
        engine: "wikimedia-mint",
        model: "indictrans2",
        latencyMs: 200,
        timestamp: "09:00 AM",
        confirmedByUser: true,
      },
    ],
    intake: EMPTY_INTAKE,
    confirmedFields: {},
  });
  assert.equal(hospitalAnalysis.detectedCategory, "Fever / Infection");
  assert.match(hospitalAnalysis.disclaimer, /does not provide medical diagnoses/i);
  assert.ok(
    hospitalAnalysis.fields
      .find((f) => f.key === "itemsOrSymptoms")
      ?.value.includes("high fever")
  );

  // Railway luggage scenario
  const railwayAnalysis = analyzeConversationForSetuAssist({
    deskId: "railway",
    messages: [
      {
        id: "r1",
        role: "citizen",
        sourceText: "I forgot my brown suitcase inside coach B2 at Vadodara station.",
        sourceLanguage: "en",
        translatedText: "मी वडोदरा स्थानकावर कोच B2 मध्ये माझी तपकिरी सूटकेस विसरलो.",
        targetLanguage: "mr",
        engine: "wikimedia-mint",
        model: "indictrans2",
        latencyMs: 200,
        timestamp: "11:20 AM",
        confirmedByUser: true,
      },
    ],
    intake: EMPTY_INTAKE,
    confirmedFields: {},
  });
  assert.equal(railwayAnalysis.detectedCategory, "Left Luggage on Train");
  assert.ok(
    railwayAnalysis.fields
      .find((f) => f.key === "incidentLocation")
      ?.value.includes("coach B2")
  );

  // Government office scenario
  const govAnalysis = analyzeConversationForSetuAssist({
    deskId: "government",
    messages: [
      {
        id: "g1",
        role: "citizen",
        sourceText: "I moved here for work and brought my rental agreement for Aadhaar address verification.",
        sourceLanguage: "en",
        translatedText: "मी कामासाठी येथे आलो आहे आणि आधार पत्ता पडताळणीसाठी भाडे करार आणला आहे.",
        targetLanguage: "mr",
        engine: "wikimedia-mint",
        model: "indictrans2",
        latencyMs: 200,
        timestamp: "02:10 PM",
        confirmedByUser: true,
      },
    ],
    intake: EMPTY_INTAKE,
    confirmedFields: {},
  });
  assert.equal(govAnalysis.detectedCategory, "Address / ID Update");
  assert.match(govAnalysis.disclaimer, /does not issue official approvals/i);
});

test("Regression: 4-turn Police demo extracts handbag and all 4 contents with multi-source links, confirmation invalidation, exclusion, and manual edit preservation", () => {
  const demoTurns = SERVICE_DESKS.police.demoScenario.turns;

  const turn1: ConversationMessage = {
    id: "demo-1",
    role: "citizen",
    sourceText: demoTurns[0].sourceTextByLang.ml,
    sourceLanguage: "ml",
    translatedText: "नमस्ते सर, मी केरळहून आले आहे.",
    targetLanguage: "mr",
    englishBridge: demoTurns[0].english,
    engine: "wikimedia-mint",
    model: "indictrans2-indic-indic",
    latencyMs: 240,
    timestamp: "07:10 PM",
    confirmedByUser: true,
  };

  const turn2OfficerWithUnreportedItem: ConversationMessage = {
    id: "demo-2",
    role: "officer",
    sourceText: demoTurns[1].sourceTextByLang.mr,
    sourceLanguage: "mr",
    translatedText: "ദയവായി വിഷമിക്കേണ്ട.",
    targetLanguage: "ml",
    englishBridge:
      "Please don't worry, you are safe. Tell me what items were inside your bag, or if your watch or keys were lost.",
    engine: "wikimedia-mint",
    model: "indictrans2-indic-indic",
    latencyMs: 210,
    timestamp: "07:11 PM",
    confirmedByUser: true,
  };

  const turn3Contents: ConversationMessage = {
    id: "demo-3",
    role: "citizen",
    sourceText: demoTurns[2].sourceTextByLang.ml,
    sourceLanguage: "ml",
    translatedText: "काळ्या निळ्या पिशवीत माझे आधार कार्ड, मोबाईल फोन, रेल्वे तिकीट आणि रु.",
    targetLanguage: "mr",
    englishBridge: demoTurns[2].english,
    engine: "wikimedia-mint",
    model: "indictrans2-indic-indic",
    latencyMs: 230,
    timestamp: "07:12 PM",
    confirmedByUser: true,
  };

  const turn4Officer: ConversationMessage = {
    id: "demo-4",
    role: "officer",
    sourceText: demoTurns[3].sourceTextByLang.mr,
    sourceLanguage: "mr",
    translatedText: "നന്ദി, ഞാൻ ഈ വിവരങ്ങൾ രേഖപ്പെടുത്തിയിട്ടുണ്ട്.",
    targetLanguage: "ml",
    englishBridge: demoTurns[3].english,
    engine: "wikimedia-mint",
    model: "indictrans2-indic-indic",
    latencyMs: 220,
    timestamp: "07:13 PM",
    confirmedByUser: true,
  };

  // Simulate state after Turn 1 auto-populated intake.itemsOrSymptoms = "handbag"
  // and the user confirmed "handbag" before Turn 3 arrived.
  const analysisAll4 = analyzeConversationForSetuAssist({
    deskId: "police",
    messages: [turn1, turn2OfficerWithUnreportedItem, turn3Contents, turn4Officer],
    intake: {
      ...EMPTY_INTAKE,
      itemsOrSymptoms: "handbag",
    },
    confirmedFields: {
      itemsOrSymptoms: true,
    },
    confirmedValues: {
      itemsOrSymptoms: "handbag",
    },
    manualEditedFields: {},
  });

  const belongings = analysisAll4.fields.find((f) => f.key === "itemsOrSymptoms")!;
  assert.equal(
    belongings.value,
    "handbag, Aadhaar card, mobile phone, train ticket, ₹2,000 cash"
  );
  // Officer-only items ("watch", "keys") must NOT be extracted
  assert.equal(belongings.value.toLowerCase().includes("watch"), false);
  assert.equal(belongings.value.toLowerCase().includes("keys"), false);
  // Expanding a previously confirmed field ("handbag") requires re-confirmation
  assert.equal(belongings.status, "needs_confirmation");
  // Multi-source linkage includes both citizen turns (demo-1 and demo-3)
  assert.deepEqual(
    belongings.sources.map((s) => s.messageId),
    ["demo-1", "demo-3"]
  );

  // Excluding the contents turn (demo-3) removes its items and source link
  const excludedTurn3Analysis = analyzeConversationForSetuAssist({
    deskId: "police",
    messages: [
      turn1,
      turn2OfficerWithUnreportedItem,
      { ...turn3Contents, confirmedByUser: false },
      turn4Officer,
    ],
    intake: {
      ...EMPTY_INTAKE,
      itemsOrSymptoms: belongings.value,
    },
    confirmedFields: {},
    manualEditedFields: {},
  });

  const belongingsAfterExclude = excludedTurn3Analysis.fields.find(
    (f) => f.key === "itemsOrSymptoms"
  )!;
  assert.equal(belongingsAfterExclude.value, "handbag");
  assert.deepEqual(
    belongingsAfterExclude.sources.map((s) => s.messageId),
    ["demo-1"]
  );

  // Preserving a manual edit in Prepare Complaint even when later turns arrive
  const manualEditAnalysis = analyzeConversationForSetuAssist({
    deskId: "police",
    messages: [turn1, turn2OfficerWithUnreportedItem, turn3Contents, turn4Officer],
    intake: {
      ...EMPTY_INTAKE,
      itemsOrSymptoms: "Blue handbag with Aadhaar card and phone (verified at desk)",
    },
    confirmedFields: { itemsOrSymptoms: true },
    confirmedValues: {
      itemsOrSymptoms: "Blue handbag with Aadhaar card and phone (verified at desk)",
    },
    manualEditedFields: { itemsOrSymptoms: true },
  });

  const manualBelongings = manualEditAnalysis.fields.find(
    (f) => f.key === "itemsOrSymptoms"
  )!;
  assert.equal(
    manualBelongings.value,
    "Blue handbag with Aadhaar card and phone (verified at desk)"
  );
  assert.equal(manualBelongings.status, "confirmed");

  // Full reviewed belongings carry into Prepare Complaint summary and Draft Statement text
  const fullSummaryEn = buildEnglishIntakeSummary("police", {
    ...EMPTY_INTAKE,
    category: "Lost Property / Documents",
    incidentLocation: "Dadar station platform 4",
    incidentTime: "about thirty minutes ago",
    itemsOrSymptoms: belongings.value,
  });
  assert.match(
    fullSummaryEn,
    /handbag, Aadhaar card, mobile phone, train ticket, ₹2,000 cash/
  );
});

test("translator validates bad inputs and handles identity language cleanly", async () => {
  await assert.rejects(
    () =>
      translateText({
        text: "   ",
        sourceLanguage: "ml",
        targetLanguage: "mr",
      }),
    /cannot be empty/
  );

  await assert.rejects(
    () =>
      translateText({
        text: "Hello",
        sourceLanguage: "ml",
        targetLanguage: "invalid",
      }),
    /Unsupported/
  );

  const same = await translateText({
    text: "നമസ്തേ",
    sourceLanguage: "ml",
    targetLanguage: "ml",
  });
  assert.equal(same.engine, "identity");
  assert.equal(same.translatedText, "നമസ്തേ");
});

test("translator translates Malayalam to Marathi via live Wikimedia MinT / fallback", async () => {
  const result = await translateText({
    text: "എന്റെ ബാഗ് റെയിൽവേ സ്റ്റേഷനിൽ നഷ്ടപ്പെട്ടു.",
    sourceLanguage: "ml",
    targetLanguage: "mr",
    includeEnglishBridge: true,
  });

  assert.ok(result.translatedText.length > 0);
  assert.ok(["wikimedia-mint", "mymemory", "offline-phrasebook"].includes(result.engine));
  assert.equal(result.sourceLanguage, "ml");
  assert.equal(result.targetLanguage, "mr");
});
