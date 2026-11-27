export type ServiceDeskId = "police" | "hospital" | "railway" | "government";

export interface QuickPhrase {
  id: string;
  english: string;
  translations: Record<string, string>;
}

export interface DemoTurn {
  role: "citizen" | "officer";
  english: string;
  sourceTextByLang: Record<string, string>;
}

export interface IntakeFieldOption {
  value: string;
  labelEn: string;
  labels?: Record<string, string>;
}

export interface ServiceDeskConfig {
  id: ServiceDeskId;
  shortCode: string;
  name: string;
  subtitle: string;
  officerTitle: string;
  citizenTitle: string;
  emergencyNumber: string;
  citizenPhrases: QuickPhrase[];
  officerPhrases: QuickPhrase[];
  categories: IntakeFieldOption[];
  urgentNeeds: IntakeFieldOption[];
  demoScenario: {
    title: string;
    description: string;
    turns: DemoTurn[];
  };
}

export const SERVICE_DESKS: Record<ServiceDeskId, ServiceDeskConfig> = {
  police: {
    id: "police",
    shortCode: "POL",
    name: "Police Help Desk",
    subtitle: "Lost property, safety assistance, NCR / FIR intake",
    officerTitle: "Police Officer (Duty Desk)",
    citizenTitle: "Citizen / Visitor",
    emergencyNumber: "112",
    citizenPhrases: [
      {
        id: "pol-c-1",
        english: "My bag with my Aadhaar card and phone was lost at the railway station.",
        translations: {
          ml: "റെയിൽവേ സ്റ്റേഷനിൽ വെച്ച് എന്റെ ആധാർ കാർഡും ഫോണും ഉള്ള ബാഗ് നഷ്ടപ്പെട്ടു.",
          mr: "रेल्वे स्टेशनवर माझे आधार कार्ड आणि फोन असलेली बॅग हरवली आहे.",
          hi: "रेलवे स्टेशन पर मेरा आधार कार्ड और फोन वाला बैग खो गया है।",
          ta: "ரயில் நிலையத்தில் எனது ஆதார் அட்டை மற்றும் போன் இருந்த பை தொலைந்துவிட்டது.",
          en: "My bag with my Aadhaar card and phone was lost at the railway station.",
        },
      },
      {
        id: "pol-c-2",
        english: "I am visiting from Kerala and I do not speak the local language.",
        translations: {
          ml: "ഞാൻ കേരളത്തിൽ നിന്ന് വന്നതാണ്, എനിക്ക് ഇവിടുത്തെ ഭാഷ അറിയില്ല.",
          mr: "मी केरळहून आले आहे आणि मला येथील स्थानिक भाषा येत नाही.",
          hi: "मैं केरल से आई हूँ और मुझे यहाँ की स्थानीय भाषा नहीं आती।",
          ta: "நான் கேரளாவிலிருந்து வந்திருக்கிறேன், எனக்கு உள்ளூர் மொழி தெரியாது.",
          en: "I am visiting from Kerala and I do not speak the local language.",
        },
      },
      {
        id: "pol-c-3",
        english: "I need help preparing lost-item details so I can report it and block my SIM card.",
        translations: {
          ml: "നഷ്ടപ്പെട്ട സാധനങ്ങളുടെ വിവരങ്ങൾ തയ്യാറാക്കാനും സിം കാർഡ് ബ്ലോക്ക് ചെയ്യാനും എനിക്ക് സഹായം വേണം.",
          mr: "हरवलेल्या वस्तूंची माहिती तयार करण्यासाठी आणि माझे सिम कार्ड ब्लॉक करण्यासाठी मला मदत हवी आहे.",
          hi: "खोए हुए सामान का विवरण तैयार करने और अपना सिम कार्ड ब्लॉक करने के लिए मुझे मदद चाहिए।",
          en: "I need help preparing lost-item details so I can report it and block my SIM card.",
        },
      },
      {
        id: "pol-c-4",
        english: "I feel unsafe and need immediate police assistance.",
        translations: {
          ml: "എനിക്ക് സുരക്ഷിതത്വം തോന്നുന്നില്ല, ഉടനടി പോലീസ് സഹായം ആവശ്യമാണ്.",
          mr: "मला असुरक्षित वाटत आहे आणि मला तात्काळ पोलिस मदतीची गरज आहे.",
          hi: "मैं असुरक्षित महसूस कर रही हूँ और मुझे तुरंत पुलिस सहायता चाहिए।",
          en: "I feel unsafe and need immediate police assistance.",
        },
      },
    ],
    officerPhrases: [
      {
        id: "pol-o-1",
        english: "Please stay calm. You are safe here. Tell me what happened and where.",
        translations: {
          mr: "कृपया शांत राहा. तुम्ही येथे सुरक्षित आहात. काय झाले आणि कुठे झाले ते सांगा.",
          ml: "ദയവായി ശാന്തയായിരിക്കൂ. നിങ്ങൾ ഇവിടെ സുരക്ഷിതയാണ്. എന്താണ് സംഭവിച്ചതെന്നും എവിടെയാണെന്നും പറയൂ.",
          hi: "कृपया शांत रहें। आप यहाँ सुरक्षित हैं। बताइए क्या हुआ और कहाँ हुआ।",
          en: "Please stay calm. You are safe here. Tell me what happened and where.",
        },
      },
      {
        id: "pol-o-2",
        english: "At what time did this happen and what is the exact location?",
        translations: {
          mr: "ही घटना किती वाजता घडली आणि नेमके ठिकाण कोणते होते?",
          ml: "ഇത് എത്ര മണിക്കാണ് സംഭവിച്ചത്, കൃത്യമായ സ്ഥലം എവിടെയാണ്?",
          hi: "यह घटना कितने बजे हुई और सटीक स्थान क्या था?",
          en: "At what time did this happen and what is the exact location?",
        },
      },
      {
        id: "pol-o-3",
        english: "We have noted your details in this draft summary. Please review and confirm everything before desk submission.",
        translations: {
          mr: "आम्ही तुमची माहिती या मसुदा सारांशात नोंदवली आहे. कृपया डेस्कवर सादर करण्यापूर्वी सर्व तपशील तपासून निश्चित करा.",
          ml: "ഞങ്ങൾ നിങ്ങളുടെ വിവരങ്ങൾ ഈ ഡ്രാഫ്റ്റ് സംഗ്രഹത്തിൽ രേഖപ്പെടുത്തിയിട്ടുണ്ട്. ഡെസ്കിൽ നൽകുന്നതിന് മുൻപ് ദയവായി എല്ലാം പരിശോധിച്ച് ഉറപ്പാക്കുക.",
          hi: "हमने आपका विवरण इस ड्राफ्ट सारांश में नोट कर लिया है। कृपया डेस्क पर जमा करने से पहले सभी जानकारी की जांच कर पुष्टि करें।",
          en: "We have noted your details in this draft summary. Please review and confirm everything before desk submission.",
        },
      },
      {
        id: "pol-o-4",
        english: "Do you have a family member's phone number we can call for you?",
        translations: {
          mr: "आम्ही तुमच्या कुटुंबातील सदस्याला फोन करावा असा नंबर तुमच्याकडे आहे का?",
          ml: "ഞങ്ങൾക്ക് വിളിക്കാൻ നിങ്ങളുടെ കുടുംബാംഗത്തിന്റെ ഫോൺ നമ്പർ ഉണ്ടോ?",
          hi: "क्या आपके पास परिवार के किसी सदस्य का फोन नंबर है जिस पर हम कॉल कर सकें?",
          en: "Do you have a family member's phone number we can call for you?",
        },
      },
    ],
    categories: [
      {
        value: "Lost Property / Documents",
        labelEn: "Lost Bag / ID / Phone",
        labels: {
          ml: "നഷ്ടപ്പെട്ട ബാഗ് / തിരിച്ചറിയൽ കാർഡ് / ഫോൺ",
          mr: "हरवलेली बॅग / ओळखपत्र / फोन",
          hi: "खोया हुआ बैग / पहचान पत्र / फोन",
        },
      },
      {
        value: "Theft / Snatching",
        labelEn: "Theft or Pickpocketing",
        labels: {
          ml: "മോഷണം / പിടിച്ചുപറി",
          mr: "चोरी किंवा पाकीटमारी",
          hi: "चोरी या झपटमारी",
        },
      },
      {
        value: "Personal Safety / Harassment",
        labelEn: "Safety / Harassment Help",
        labels: {
          ml: "സുരക്ഷാ സഹായം / ഉപദ്രവം",
          mr: "सुरक्षा मदत / छळवणूक",
          hi: "सुरक्षा सहायता / उत्पीड़न",
        },
      },
      {
        value: "Missing Person / Separated",
        labelEn: "Separated from Family",
        labels: {
          ml: "കുടുംബാംഗത്തെ കാണാതായി",
          mr: "कुटुंबापासून वेगळे होणे",
          hi: "परिवार से बिछड़ जाना",
        },
      },
    ],
    urgentNeeds: [
      {
        value: "Prepare Lost Property Draft Summary",
        labelEn: "Lost Property Draft Summary",
        labels: {
          ml: "നഷ്ടപ്പെട്ട സാധനങ്ങളുടെ ഡ്രാഫ്റ്റ് സംഗ്രഹം",
          mr: "हरवलेल्या वस्तूंचा मसुदा सारांश",
          hi: "खोए सामान का ड्राफ्ट सारांश",
        },
      },
      {
        value: "Call Family / Emergency Contact",
        labelEn: "Contact Family Member",
        labels: {
          ml: "കുടുംബത്തെ വിളിക്കുക",
          mr: "कुटुंबाशी संपर्क साधा",
          hi: "परिवार से संपर्क करें",
        },
      },
      {
        value: "Block Mobile SIM / Bank Card",
        labelEn: "Block SIM / Bank Card",
        labels: {
          ml: "സിം / ബാങ്ക് കാർഡ് ബ്ലോക്ക് ചെയ്യുക",
          mr: "सिम / बँक कार्ड ब्लॉक करा",
          hi: "सिम / बैंक कार्ड ब्लॉक करें",
        },
      },
      {
        value: "Safe Escort / Shelter Assistance",
        labelEn: "Safe Travel / Shelter Help",
        labels: {
          ml: "സുരക്ഷിത യാത്രാ / താമസ സഹായം",
          mr: "सुरक्षित प्रवास / निवारा मदत",
          hi: "सुरक्षित यात्रा / आश्रय सहायता",
        },
      },
    ],
    demoScenario: {
      title: "Kerala Visitor at Mumbai Police Desk (Malayalam ↔ Marathi)",
      description:
        "Demonstrates a Malayalam-speaking woman from Kochi reporting a lost handbag at Dadar Railway Station to a Marathi-speaking duty officer.",
      turns: [
        {
          role: "citizen",
          english: "Namaste sir, I am from Kerala. My handbag was lost near Dadar station platform 4 about thirty minutes ago.",
          sourceTextByLang: {
            ml: "നമസ്തേ സാർ, ഞാൻ കേരളത്തിൽ നിന്നാണ് വരുന്നത്. ഏകദേശം മുപ്പത് മിനിറ്റ് മുൻപ് ദാദർ സ്റ്റേഷൻ പ്ലാറ്റ്‌ഫോം 4-ന് സമീപം എന്റെ ഹാൻഡ്‌ബാഗ് നഷ്ടപ്പെട്ടു.",
          },
        },
        {
          role: "officer",
          english: "Please don't worry, you are safe. Tell me what items were inside your bag and what color the bag is.",
          sourceTextByLang: {
            mr: "कृपया काळजी करू नका, तुम्ही सुरक्षित आहात. तुमच्या बॅगेत कोणकोणत्या वस्तू होत्या आणि बॅगेचा रंग कोणता होता ते सांगा.",
          },
        },
        {
          role: "citizen",
          english: "It is a dark blue bag containing my Aadhaar card, mobile phone, train ticket, and two thousand rupees.",
          sourceTextByLang: {
            ml: "കടും നീല നിറത്തിലുള്ള ബാഗിലാണ് എന്റെ ആധാർ കാർഡും മൊബൈൽ ഫോണും ട്രെയിൻ ടിക്കറ്റും രണ്ടായിരം രൂപയും ഉണ്ടായിരുന്നത്.",
          },
        },
        {
          role: "officer",
          english: "Thank you, I have noted these details. Let us verify the location and items before checking platform 4 CCTV.",
          sourceTextByLang: {
            mr: "धन्यवाद, मी ही माहिती नोंदवली आहे. प्लॅटफॉर्म ४ चे सीसीटीव्ही तपासण्यापूर्वी आपण ठिकाण आणि वस्तूंची खात्री करूया.",
          },
        },
      ],
    },
  },
  hospital: {
    id: "hospital",
    shortCode: "MED",
    name: "Hospital & Triage Desk",
    subtitle: "Symptoms, allergies, emergency registration, pharmacy",
    officerTitle: "Triage Nurse / Medical Officer",
    citizenTitle: "Patient / Attendant",
    emergencyNumber: "108",
    citizenPhrases: [
      {
        id: "hos-c-1",
        english: "My mother has severe chest pain and difficulty breathing since morning.",
        translations: {
          ml: "ഇന്ന് രാവിലെ മുതൽ എന്റെ അമ്മയ്ക്ക് കടുത്ത നെഞ്ചുവേദനയും ശ്വാസതടസ്സവുമുണ്ട്.",
          mr: "सकाळपासून माझ्या आईला छातीत तीव्र दुखत आहे आणि श्वास घेण्यास त्रास होत आहे.",
          hi: "सुबह से मेरी माँ को सीने में तेज दर्द और सांस लेने में तकलीफ हो रही है।",
          en: "My mother has severe chest pain and difficulty breathing since morning.",
        },
      },
      {
        id: "hos-c-2",
        english: "She takes regular medicine for diabetes and high blood pressure.",
        translations: {
          ml: "അവർ പ്രമേഹത്തിനും രക്തസമ്മർദ്ദത്തിനും സ്ഥിരമായി മരുന്ന് കഴിക്കുന്നുണ്ട്.",
          mr: "त्या मधुमेह आणि उच्च रक्तदाबासाठी नियमित औषधे घेतात.",
          hi: "वह मधुमेह और उच्च रक्तचाप की नियमित दवा लेती हैं।",
          en: "She takes regular medicine for diabetes and high blood pressure.",
        },
      },
      {
        id: "hos-c-3",
        english: "Is she allergic to any antibiotic or painkiller?",
        translations: {
          ml: "ഏതെങ്കിലും ആന്റിബയോട്ടിക്കിനോ വേദനസംഹാരിക്കോ അലർജിയുണ്ടോ എന്ന് എനിക്ക് അറിയില്ല.",
          mr: "कोणत्याही प्रतिजैविक किंवा वेदनाशामक औषधाची त्यांना अ‍ॅलर्जी आहे का?",
          en: "Is she allergic to any antibiotic or painkiller?",
        },
      },
    ],
    officerPhrases: [
      {
        id: "hos-o-1",
        english: "We are taking the patient to emergency triage immediately.",
        translations: {
          mr: "आम्ही रुग्णाला तातडीने इमर्जन्सी विभागात नेत आहोत.",
          ml: "ഞങ്ങൾ രോഗിയെ ഉടനടി എമർജൻസി വിഭാഗത്തിലേക്ക് മാറ്റുകയാണ്.",
          hi: "हम मरीज को तुरंत इमरजेंसी वार्ड में ले जा रहे हैं।",
          en: "We are taking the patient to emergency triage immediately.",
        },
      },
      {
        id: "hos-o-2",
        english: "Has the patient eaten anything in the last four hours?",
        translations: {
          mr: "गेल्या चार तासांत रुग्णाने काही खाल्ले किंवा प्यायले आहे का?",
          ml: "കഴിഞ്ഞ നാല് മണിക്കൂറിനുള്ളിൽ രോഗി എന്തെങ്കിലും കഴിച്ചിട്ടുണ്ടോ?",
          hi: "क्या मरीज ने पिछले चार घंटों में कुछ खाया है?",
          en: "Has the patient eaten anything in the last four hours?",
        },
      },
    ],
    categories: [
      { value: "Emergency Triage", labelEn: "Emergency / Chest Pain / Breathing" },
      { value: "Fever / Infection", labelEn: "High Fever / Infection" },
      { value: "Injury / Accident", labelEn: "Injury / Fall / Trauma" },
      { value: "Maternity / Pediatric", labelEn: "Maternity / Child Care" },
    ],
    urgentNeeds: [
      { value: "Immediate Doctor Evaluation", labelEn: "Immediate Doctor Triage" },
      { value: "Wheelchair / Stretcher", labelEn: "Wheelchair / Stretcher" },
      { value: "Prescription Explanation", labelEn: "Explain Prescription" },
    ],
    demoScenario: {
      title: "Out-of-State Patient at Mumbai Public Hospital",
      description: "Demonstrates urgent medical triage translation between a visitor and a triage nurse.",
      turns: [
        {
          role: "citizen",
          english: "Doctor, my father has sudden dizziness and high fever since last night.",
          sourceTextByLang: {
            ml: "ഡോക്ടർ, ഇന്നലെ രാത്രി മുതൽ എന്റെ അച്ഛന് പെട്ടെന്ന് തലകറക്കവും കടുത്ത പനിയുമുണ്ട്.",
          },
        },
        {
          role: "officer",
          english: "We will check his blood pressure and temperature immediately. Does he have diabetes?",
          sourceTextByLang: {
            mr: "आम्ही लगेच त्यांचा रक्तदाब आणि तापमान तपासतो. त्यांना मधुमेह आहे का?",
          },
        },
      ],
    },
  },
  railway: {
    id: "railway",
    shortCode: "RLY",
    name: "Railway Station Desk",
    subtitle: "Platform inquiries, missed trains, ticket & luggage help",
    officerTitle: "Station Master / RPF Help Desk",
    citizenTitle: "Passenger",
    emergencyNumber: "139",
    citizenPhrases: [
      {
        id: "rly-c-1",
        english: "Which platform will the train to Ernakulam arrive on?",
        translations: {
          ml: "എറണാകുളത്തേക്കുള്ള ട്രെയിൻ ഏത് പ്ലാറ്റ്‌ഫോമിലാണ് വരുന്നത്?",
          mr: "एर्नाकुलमला जाणारी गाडी कोणत्या प्लॅटफॉर्मवर येणार आहे?",
          hi: "एर्नाकुलम जाने वाली ट्रेन किस प्लेटफॉर्म पर आएगी?",
          en: "Which platform will the train to Ernakulam arrive on?",
        },
      },
      {
        id: "rly-c-2",
        english: "I missed my connecting train because the previous train was delayed.",
        translations: {
          ml: "മുൻപത്തെ ട്രെയിൻ വൈകിയതുകൊണ്ട് എന്റെ കണക്റ്റിംഗ് ട്രെയിൻ നഷ്ടപ്പെട്ടു.",
          mr: "मागील गाडी उशिरा आल्यामुळे माझी पुढची गाडी सुटली आहे.",
          hi: "पिछली ट्रेन लेट होने की वजह से मेरी अगली ट्रेन छूट गई है।",
          en: "I missed my connecting train because the previous train was delayed.",
        },
      },
    ],
    officerPhrases: [
      {
        id: "rly-o-1",
        english: "Your train is arriving on platform number 5 in fifteen minutes.",
        translations: {
          mr: "तुमची गाडी पंधरा मिनिटांत प्लॅटफॉर्म क्रमांक ५ वर येत आहे.",
          ml: "നിങ്ങളുടെ ട്രെയിൻ പതിനഞ്ച് മിനിറ്റിനുള്ളിൽ അഞ്ചാം നമ്പർ പ്ലാറ്റ്‌ഫോമിൽ എത്തും.",
          hi: "आपकी ट्रेन पंद्रह मिनट में प्लेटफॉर्म नंबर 5 पर आ रही है।",
          en: "Your train is arriving on platform number 5 in fifteen minutes.",
        },
      },
    ],
    categories: [
      { value: "Platform / Schedule Inquiry", labelEn: "Platform & Train Timing" },
      { value: "Missed Connection / Refund", labelEn: "Missed Train / TDR" },
      { value: "Left Luggage on Train", labelEn: "Luggage Left on Train" },
    ],
    urgentNeeds: [
      { value: "Platform Guidance", labelEn: "Platform & Coach Position" },
      { value: "RPF / Lost Luggage Alert", labelEn: "Alert Next Station RPF" },
      { value: "Senior Citizen / Wheelchair", labelEn: "Battery Cart / Wheelchair" },
    ],
    demoScenario: {
      title: "Passenger Seeking Platform & Luggage Assistance",
      description: "Demonstrates quick platform and luggage communication at a busy railway junction.",
      turns: [
        {
          role: "citizen",
          english: "Excuse me, I left my blue suitcase inside coach S4 on the Konkan Kanya Express.",
          sourceTextByLang: {
            ml: "ക്ഷമിക്കണം, കൊങ്കൺ കന്യ എക്സ്പ്രസിലെ S4 കോച്ചിൽ എന്റെ നീല സ്യൂട്ട്കേസ് മറന്നുവെച്ചു.",
          },
        },
        {
          role: "officer",
          english: "Please share your PNR number. We are alerting the RPF team at the next halt.",
          sourceTextByLang: {
            mr: "कृपया तुमचा पीएनआर क्रमांक द्या. आम्ही पुढच्या स्थानकावरील आरपीएफ पथकाला कळवत आहोत.",
          },
        },
      ],
    },
  },
  government: {
    id: "government",
    shortCode: "GOV",
    name: "Civic & Govt Counter",
    subtitle: "Ration, Aadhaar, municipal certificates & welfare desks",
    officerTitle: "Civic Counter Official",
    citizenTitle: "Applicant / Citizen",
    emergencyNumber: "1967",
    citizenPhrases: [
      {
        id: "gov-c-1",
        english: "Which documents are required to update my address here?",
        translations: {
          ml: "ഇവിടെ എന്റെ വിലാസം പുതുക്കാൻ ഏതൊക്കെ രേഖകളാണ് ആവശ്യം?",
          mr: "येथे माझा पत्ता अद्ययावत करण्यासाठी कोणती कागदपत्रे लागतील?",
          hi: "यहाँ अपना पता अपडेट करने के लिए कौन-कौन से दस्तावेज़ चाहिए?",
          en: "Which documents are required to update my address here?",
        },
      },
      {
        id: "gov-c-2",
        english: "Please tell me which counter number I should go to next.",
        translations: {
          ml: "അടുത്തതായി ഞാൻ ഏത് കൗണ്ടർ നമ്പറിലാണ് പോകേണ്ടതെന്ന് ദയവായി പറയൂ.",
          mr: "कृपया मला पुढे कोणत्या काउंटर क्रमांकावर जायचे आहे ते सांगा.",
          hi: "कृपया बताएं कि मुझे आगे किस काउंटर नंबर पर जाना है।",
          en: "Please tell me which counter number I should go to next.",
        },
      },
    ],
    officerPhrases: [
      {
        id: "gov-o-1",
        english: "Please submit your identity proof and fill out form number two at counter 3.",
        translations: {
          mr: "कृपया तुमचा ओळखपत्र पुरावा द्या आणि काउंटर ३ वर फॉर्म क्रमांक दोन भरा.",
          ml: "ദയവായി നിങ്ങളുടെ തിരിച്ചറിയൽ രേഖ സമർപ്പിച്ച് കൗണ്ടർ മൂന്നിൽ രണ്ടാം നമ്പർ ഫോം പൂരിപ്പിക്കുക.",
          hi: "कृपया अपना पहचान प्रमाण जमा करें और काउंटर 3 पर फॉर्म नंबर दो भरें।",
          en: "Please submit your identity proof and fill out form number two at counter 3.",
        },
      },
    ],
    categories: [
      { value: "Address / ID Update", labelEn: "Aadhaar / ID Verification" },
      { value: "Certificate / Permit", labelEn: "Residence / Civic Certificate" },
      { value: "Grievance Redressal", labelEn: "Public Service Grievance" },
    ],
    urgentNeeds: [
      { value: "Document Checklist", labelEn: "Required Document List" },
      { value: "Counter Direction", labelEn: "Correct Counter Number" },
      { value: "Written Receipt", labelEn: "Acknowledgment Slip" },
    ],
    demoScenario: {
      title: "Migrant Resident at Municipal Facilitation Center",
      description: "Demonstrates clear document verification at a municipal office.",
      turns: [
        {
          role: "citizen",
          english: "I moved here for work and need to know if my rental agreement is valid for verification.",
          sourceTextByLang: {
            ml: "ഞാൻ ജോലിക്കായി ഇവിടെ എത്തിയതാണ്, വെരിഫിക്കേഷന് എന്റെ വാടകക്കരാർ മതിയാകുമോ?",
          },
        },
        {
          role: "officer",
          english: "Yes, bring the registered rental agreement and one passport photo to counter number 2.",
          sourceTextByLang: {
            mr: "होय, नोंदणीकृत भाडेकरार आणि एक पासपोर्ट फोटो घेऊन काउंटर क्रमांक २ वर या.",
          },
        },
      ],
    },
  },
};

export const SERVICE_DESK_LIST: ServiceDeskConfig[] = Object.values(SERVICE_DESKS);
