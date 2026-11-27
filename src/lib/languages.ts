export interface SupportedLanguage {
  code: string;
  mintCode: string;
  myMemoryCode: string;
  speechTag: string;
  name: string;
  nativeName: string;
  regionHint: string;
  dir?: "ltr" | "rtl";
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  {
    code: "ml",
    mintCode: "ml",
    myMemoryCode: "ml",
    speechTag: "ml-IN",
    name: "Malayalam",
    nativeName: "മലയാളം",
    regionHint: "Kerala, Lakshadweep",
  },
  {
    code: "mr",
    mintCode: "mr",
    myMemoryCode: "mr",
    speechTag: "mr-IN",
    name: "Marathi",
    nativeName: "मराठी",
    regionHint: "Maharashtra, Goa",
  },
  {
    code: "hi",
    mintCode: "hi",
    myMemoryCode: "hi",
    speechTag: "hi-IN",
    name: "Hindi",
    nativeName: "हिन्दी",
    regionHint: "North & Central India",
  },
  {
    code: "ta",
    mintCode: "ta",
    myMemoryCode: "ta",
    speechTag: "ta-IN",
    name: "Tamil",
    nativeName: "தமிழ்",
    regionHint: "Tamil Nadu, Puducherry",
  },
  {
    code: "te",
    mintCode: "te",
    myMemoryCode: "te",
    speechTag: "te-IN",
    name: "Telugu",
    nativeName: "తెలుగు",
    regionHint: "Andhra Pradesh, Telangana",
  },
  {
    code: "kn",
    mintCode: "kn",
    myMemoryCode: "kn",
    speechTag: "kn-IN",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    regionHint: "Karnataka",
  },
  {
    code: "bn",
    mintCode: "bn",
    myMemoryCode: "bn",
    speechTag: "bn-IN",
    name: "Bengali",
    nativeName: "বাংলা",
    regionHint: "West Bengal, Tripura",
  },
  {
    code: "gu",
    mintCode: "gu",
    myMemoryCode: "gu",
    speechTag: "gu-IN",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    regionHint: "Gujarat, Daman & Diu",
  },
  {
    code: "pa",
    mintCode: "pa",
    myMemoryCode: "pa",
    speechTag: "pa-IN",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    regionHint: "Punjab, Chandigarh",
  },
  {
    code: "or",
    mintCode: "or",
    myMemoryCode: "or",
    speechTag: "or-IN",
    name: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    regionHint: "Odisha",
  },
  {
    code: "as",
    mintCode: "as",
    myMemoryCode: "as",
    speechTag: "as-IN",
    name: "Assamese",
    nativeName: "অসমীয়া",
    regionHint: "Assam",
  },
  {
    code: "ur",
    mintCode: "ur",
    myMemoryCode: "ur",
    speechTag: "ur-IN",
    name: "Urdu",
    nativeName: "اردو",
    regionHint: "Pan-India Civic Access",
    dir: "rtl",
  },
  {
    code: "en",
    mintCode: "en",
    myMemoryCode: "en",
    speechTag: "en-IN",
    name: "English (India)",
    nativeName: "English",
    regionHint: "Official Link Language",
  },
];

const LANGUAGE_MAP = new Map(SUPPORTED_LANGUAGES.map((lang) => [lang.code, lang]));

export function getLanguageByCode(code: string): SupportedLanguage | undefined {
  return LANGUAGE_MAP.get(code.toLowerCase());
}

export function isSupportedLanguage(code: string): boolean {
  return LANGUAGE_MAP.has(code.toLowerCase());
}
