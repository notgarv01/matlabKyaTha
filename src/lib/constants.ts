import type {
  ContextPreset,
  InputSpeechLanguage,
  OutputLanguage,
  SampleScenario,
} from "./types";

export const CONTEXT_PRESETS: Array<{ id: ContextPreset; label: string }> = [
  { id: "general", label: "Everyday" },
  { id: "college", label: "College" },
  { id: "corporate", label: "Work" },
  { id: "dating", label: "DMs" },
  { id: "roommate", label: "Flatmate" },
];

export const OUTPUT_LANGUAGES: Array<{ id: OutputLanguage; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "english", label: "English" },
  { id: "hinglish", label: "Hinglish" },
  { id: "hindi", label: "Hindi" },
  { id: "marathi", label: "Marathi" },
  { id: "tamil", label: "Tamil" },
  { id: "telugu", label: "Telugu" },
  { id: "kannada", label: "Kannada" },
  { id: "bengali", label: "Bengali" },
];

export const SPEECH_INPUT_LANGUAGES: Array<{
  id: InputSpeechLanguage;
  label: string;
}> = [
  { id: "en-IN", label: "Indian English / Mix" },
  { id: "ta-IN", label: "Tamil (தமிழ்)" },
  { id: "mr-IN", label: "Marathi (मराठी)" },
  { id: "kn-IN", label: "Kannada (ಕನ್ನಡ)" },
  { id: "te-IN", label: "Telugu (తెలుగు)" },
  { id: "bn-IN", label: "Bengali (বাংলা)" },
  { id: "gu-IN", label: "Gujarati (ગુજરાતી)" },
  { id: "ml-IN", label: "Malayalam (മലയാളം)" },
  { id: "pa-IN", label: "Punjabi (ਪੰਜਾਬੀ)" },
  { id: "hi-IN", label: "Hindi (हिन्दी)" },
];

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: "tamil-paakalam",
    languageTag: "Tamil • Tanglish",
    title: 'Senior texts "சரி பார்க்கலாம் / Seri paakalam"',
    preset: "college",
    inputSpeechLanguage: "ta-IN",
    transcript:
      'My Chennai project teammate replied "சரி பார்க்கலாம், கொஞ்சம் வெயிட் பண்ணு" (Seri paakalam, konjam wait pannu) when I asked about the final demo. Is that a polite no or just wait?',
    contextNote: "College lab teammate in Chennai; deadline tomorrow.",
    sampleChatText: "Teammate: சரி பார்க்கலாம் (Seri paakalam, konjam wait pannu)",
    pronunciationHint: "seh-ree paa-kah-laam, kon-jum wait pan-nu",
  },
  {
    id: "marathi-baghu",
    languageTag: "Marathi",
    title: 'Colleague says "बघू या, पुढचं तू कर" (Baghu ya)',
    preset: "corporate",
    inputSpeechLanguage: "mr-IN",
    transcript:
      'In my Pune internship, a senior said "बघू या, बाकी पुढचं तू कर" (Baghu ya, baaki pudhcha tu kar) and walked out of the call. I am not sure if I should wait for their feedback or submit.',
    contextNote: "Pune startup internship; I am not fluent in Marathi.",
    sampleChatText:
      "Lead: बघू या, बाकी पुढचं तू कर (Baghu ya, baaki pudhcha tu kar)",
    pronunciationHint: "bah-ghoo yaa, baa-kee poodh-chuh too kar",
  },
  {
    id: "kannada-nodona",
    languageTag: "Kannada • Kanglish",
    title: 'Landlord replies "ನೋಡೋಣ, ಆಮೇಲೆ adjust ಮಾಡೋಣ"',
    preset: "roommate",
    inputSpeechLanguage: "kn-IN",
    transcript:
      'I asked my Bengaluru PG owner about reducing the notice period and he said "ನೋಡೋಣ, ಆಮೇಲೆ adjust ಮಾಡೋಣ" (Nodona, aamele adjust maadona). Does that mean he agreed?',
    contextNote: "Bengaluru flat/PG owner conversation over WhatsApp.",
    sampleChatText:
      "Owner: ನೋಡೋಣ, ಆಮೇಲೆ adjust ಮಾಡೋಣ (Nodona, aamele adjust maadona)",
    pronunciationHint: "no-doh-naa, aa-may-lay adjust maa-doh-naa",
  },
  {
    id: "telugu-chuddam",
    languageTag: "Telugu • Tenglish",
    title: 'Lead says "చూద్దాం లే, నువ్వు రెడీ గా ఉండు" (Chuddam)',
    preset: "college",
    inputSpeechLanguage: "te-IN",
    transcript:
      'My Hyderabad hackathon lead sent "చూద్దాం లే, నువ్వు రెడీ గా ఉండు" (Chuddam le, nuvvu ready ga undu). Should I prepare my presentation or is the plan still uncertain?',
    contextNote: "Hyderabad campus team chat; I speak Hindi/English.",
    sampleChatText: "Lead: చూద్దాం లే, నువ్వు రెడీ గా ఉండు (Chuddam le)",
    pronunciationHint: "chood-daam lay, noov-voo reh-dee gaa oon-doo",
  },
];
