import type {
  AnalysisResult,
  ContextPreset,
  OutputLanguage,
  PossibleInterpretation,
  ReplyOption,
} from "./types";

interface RegionalPattern {
  id: string;
  test: RegExp;
  detectedLanguage: string;
  culturalNuance: string;
  pronunciationGuide: string | null;
  summary: string;
  facts: string[];
  interpretations: PossibleInterpretation[];
  unclear: string[];
  actions: string[];
  replies: ReplyOption[];
  clarification: string;
  audioScript: string;
}

const REGIONAL_PATTERNS: RegionalPattern[] = [
  {
    id: "tamil",
    test: /[\u0B80-\u0BFF]|paakalam|pakkalam|seri\b|konjam|pannu|panna|enna\b|vidu\b|illa\b|romba/i,
    detectedLanguage: "Tamil (or Tanglish — Tamil + English)",
    culturalNuance:
      'In Tamil, "Seri paakalam" literally means "Okay, let\'s see," and "Konjam wait pannu" means "Wait a little." In casual hostel/campus speech, "paakalam" is often a gentle way to keep things open without saying an abrupt "no."',
    pronunciationGuide:
      'சரி பார்க்கலாம் = "seh-ree paa-kah-laam" (Okay, let us see) • கொஞ்சம் வெயிட் பண்ணு = "kon-jum wait pan-nu" (Wait a bit)',
    summary:
      'They acknowledged your question with a tentative Tamil phrase ("seri paakalam" / "wait a bit") rather than a fixed commitment.',
    facts: [
      'The message uses "paakalam" / "wait pannu" (tentative / deferred action).',
      "No firm confirmation or exact time was promised.",
    ],
    interpretations: [
      {
        label: "Genuine delay — needs a little time",
        explanation:
          "They may actually be wrapped up in another task and expect to check back shortly.",
        evidence_basis:
          '"Konjam wait pannu" signals a short wait rather than outright refusal.',
        uncertainty_note:
          "Not confirmed — they did not specify how long 'konjam' (a little) is.",
      },
      {
        label: "Soft, polite non-commitment",
        explanation:
          "In Tamil everyday etiquette, people often prefer 'paakalam' over saying a blunt 'mudiyathu' (cannot do it).",
        evidence_basis:
          'Open-ended "paakalam" without a concrete follow-up plan.',
        uncertainty_note:
          "Cannot confirm intent from this message alone without knowing their usual habits.",
      },
      {
        label: "Waiting on someone or something else",
        explanation:
          "They might be waiting for another teammate or dependency before giving you a clear yes.",
        evidence_basis: "Lack of detail on what needs to happen next.",
        uncertainty_note: "Prior chat context is missing here.",
      },
    ],
    unclear: [
      "Exact time window implied by 'konjam' (15 minutes vs tomorrow).",
      "Whether you should pause your own part or proceed independently.",
    ],
    actions: [
      "Don't read 'paakalam' as rudeness — it is a mild, conversational deferral.",
      "Ask politely for a concrete time window so your deadline isn't blocked.",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message:
          "Got it! Just let me know by tonight so I can prep my slides on time.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "When communicating in English with a campus friend.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Sure, please take your time — could you confirm by 8 PM so our demo submission stays on track?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "For group projects or internship deliverables.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "No worries if you're busy, just give me a clear yes/no by 7 PM so I can handle a backup.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "When deadline pressure is real and you need clarity.",
      },
      {
        tone: "local",
        tone_label: "Reply in Tamil",
        message: "சரி, எப்போ confirm பண்ணுவீங்க? எனக்கு கொஞ்சம் plan பண்ணணும்.",
        pronunciation:
          "Seh-ree, ep-po confirm pan-nu-veen-ga? En-ak-ku kon-jum plan pan-na-num.",
        meaning_in_english:
          "Okay, by when will you confirm? I need to plan a little from my side.",
        tts_lang: "ta-IN",
        when_to_use:
          "Warm, polite Tamil reply — shows respect while asking for a clear time.",
      },
    ],
    clarification:
      "Are they usually quick to deliver after saying 'paakalam', or do they tend to forget?",
    audioScript:
      "They replied in Tamil with 'seri paakalam', which literally means okay let's see. In Tamil conversation, it is a polite way to keep things open without saying no directly. Ask nicely for a specific time so you don't get stuck waiting.",
  },
  {
    id: "marathi",
    test: /[\u0900-\u097F].*(बघू|पुढचं|चालेल|करू|नको|हरकत|काय|तुझं)|baghu|pudhch|chalel|harkat|kahi\s+nahi|nako|aata|karu\s+ya/i,
    detectedLanguage: "Marathi (or Minglish — Marathi + English)",
    culturalNuance:
      'In Marathi, "Baghu ya" literally means "Let\'s see," and "Baaki pudhcha tu kar" means "You handle what comes next." Depending on tone, it can either mean full trust in your ownership or a quick handoff.',
    pronunciationGuide:
      'बघू या = "bah-ghoo yaa" (Let us see) • बाकी पुढचं तू कर = "baa-kee poodh-chuh too kar" (You do the next part)',
    summary:
      'The speaker deferred part of the decision ("baghu ya") and handed over the upcoming steps ("pudhcha tu kar") without a detailed checklist.',
    facts: [
      'They used "baghu ya" (let us see) combined with asking you to handle the remaining steps.',
      "No explicit review checkpoint or exact deliverable list was mentioned.",
    ],
    interpretations: [
      {
        label: "Trusting your ownership",
        explanation:
          "In Pune/Mumbai workplace culture, seniors often say 'pudhcha tu kar' when they trust you to run with the next step.",
        evidence_basis: "Direct handoff without adding restrictions.",
        uncertainty_note:
          "Not confirmed whether they expect to sign off before final submission.",
      },
      {
        label: "Busy and offloading quickly",
        explanation:
          "They may have had to jump to another priority and left the thread open-ended.",
        evidence_basis: "Brief wording before ending the call/chat.",
        uncertainty_note: "Voice tone and urgency weren't captured fully.",
      },
      {
        label: "Leaving review undecided ('baghu ya')",
        explanation:
          "'Baghu ya' leaves whether they'll join/review later open without committing right now.",
        evidence_basis: "Combining 'baghu ya' with delegation.",
        uncertainty_note: "Cannot confirm without checking in directly.",
      },
    ],
    unclear: [
      "Which exact sub-tasks fall under 'pudhcha' (the rest).",
      "Whether they want a draft review before you submit.",
    ],
    actions: [
      "Send a crisp 2-line recap of what you're doing next so expectations are documented.",
      "Reply warmly — adding a short polite Marathi line builds instant rapport.",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message:
          "Done! I'll wrap up the next steps and ping you once the draft is ready.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Casual English alignment.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Got it! Just confirming — I'll finish X and Y by 6 PM and share a quick preview for your sign-off.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Best for internships to prevent miscommunication.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "I can cover the next part, though I'll need your input on section B by 5 PM to wrap up.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "When you need their piece before proceeding.",
      },
      {
        tone: "local",
        tone_label: "Reply in Marathi",
        message: "चालेल, मी पुढचं काम करतो आणि संध्याकाळपर्यंत update देतो.",
        pronunciation:
          "Chaa-lel, mee poodh-chuh kaam kar-to aa-ni san-dhyaa-kaaL-pa-ryan-ta update de-to.",
        meaning_in_english:
          "Sounds good, I will do the next part and give you an update by evening.",
        tts_lang: "mr-IN",
        when_to_use:
          "Polite, confident Marathi reply that sets a clear evening check-in.",
      },
    ],
    clarification:
      "Did they seem rushed when leaving the call, or calm and supportive?",
    audioScript:
      "They used the Marathi phrase 'baghu ya, pudhcha tu kar', which means let's see and you take care of the rest. Usually in teams this means they're trusting you to move ahead, or they were rushed. Send a two-line summary of what you're finishing so you're both aligned.",
  },
  {
    id: "kannada",
    test: /[\u0C80-\u0CFF]|nodona|aamele|adjust\s+maad|maadi|maadona|beda|bidi|aagutte|yenu/i,
    detectedLanguage: "Kannada (or Kanglish — Kannada + English)",
    culturalNuance:
      'In Bengaluru everyday Kannada, "Nodona" ("Let\'s see") and "Adjust maadona" ("We\'ll adjust/work it out") are polite phrases used by landlords, drivers, and teammates — they sound agreeable, though specifics often stay unconfirmed until put in writing.',
    pronunciationGuide:
      'ನೋಡೋಣ = "no-doh-naa" (Let us see) • ಆಮೇಲೆ adjust ಮಾಡೋಣ = "aa-may-lay adjust maa-doh-naa" (We will adjust later)',
    summary:
      'The speaker replied warmly ("nodona / adjust maadona") without giving a concrete written yes or exact terms yet.',
    facts: [
      'They used accommodating Kannada phrasing ("nodona" / "adjust maadona").',
      "No finalized number, date, or written confirmation was provided.",
    ],
    interpretations: [
      {
        label: "Open to accommodating later",
        explanation:
          "They aren't rejecting your request and may genuinely intend to be flexible when the time comes.",
        evidence_basis: '"Adjust maadona" signals willingness to negotiate.',
        uncertainty_note:
          "Not confirmed — verbal flexibility isn't a locked agreement yet.",
      },
      {
        label: "Polite deferral to avoid argument",
        explanation:
          "In Bengaluru, 'nodona' (let's see) is commonly used to keep conversations smooth in the moment without locking terms.",
        evidence_basis: 'Combining "nodona" with "aamele" (later).',
        uncertainty_note:
          "Cannot confirm whether they'll honor the exact figure you asked for.",
      },
    ],
    unclear: [
      "What exact adjustment or amount they consider acceptable.",
      "When 'aamele' (later) actually means — today or at move-out.",
    ],
    actions: [
      "Never assume 'adjust maadona' means a locked agreement on rent/deposit.",
      "Politely follow up over text so both sides remember the exact number.",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message:
          "Thank you! Let me know whenever you get a chance so I can plan accordingly.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Light follow-up if there is no urgency.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Thanks for considering it! Just so we're on the same page, would X work for you? Confirming over text helps me plan.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Essential for PG/flat agreements to have clarity.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "I appreciate your help, though I need a clear confirmation by tomorrow before finalizing my dates.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "When locking travel or moving dates.",
      },
      {
        tone: "local",
        tone_label: "Reply in Kannada",
        message: "ಸರಿ ಸರ್, ಸ್ವಲ್ಪ confirm ಮಾಡ್ತೀರಾ? ನನಗೆ plan ಮಾಡೋಕೆ easy ಆಗುತ್ತೆ.",
        pronunciation:
          "Sa-ree sir, swal-pa confirm maad-tee-raa? Na-na-ge plan maa-do-kay easy aa-gut-te.",
        meaning_in_english:
          "Okay sir, could you please confirm a bit? It will be easy for me to plan.",
        tts_lang: "kn-IN",
        when_to_use:
          "Respectful Bengaluru Kannada — builds immediate goodwill while requesting clarity.",
      },
    ],
    clarification:
      "Did you already agree on a number earlier, or was this the first time you brought it up?",
    audioScript:
      "In Kannada, 'nodona, aamele adjust maadona' means let's see, we'll adjust later. It's friendly, not a refusal, but it's not a final promise either. Drop a polite WhatsApp text asking to confirm the exact number so there's no confusion later.",
  },
  {
    id: "telugu",
    test: /[\u0C00-\u0C7F]|chuddam|parledu|cheddam|nuvvu|undu|tarvata|emi|cheppu/i,
    detectedLanguage: "Telugu (or Tenglish — Telugu + English)",
    culturalNuance:
      'In Telugu, "Chuddam le" literally means "Let\'s see" (casual), and "Nuvvu ready ga undu" means "You stay ready." It signals tentative momentum rather than a locked-in schedule.',
    pronunciationGuide:
      'చూద్దాం లే = "chood-daam lay" (Let us see) • నువ్వు రెడీ గా ఉండు = "noov-voo reh-dee gaa oon-doo" (You be ready)',
    summary:
      'They asked you to stay prepared ("ready ga undu") while keeping the final decision open ("chuddam le").',
    facts: [
      'They used "chuddam le" (casual wait-and-see) plus "ready ga undu" (be prepared).',
      "Exact time or go-ahead is not confirmed yet.",
    ],
    interpretations: [
      {
        label: "Likely happening, timing undecided",
        explanation:
          "Telling you to be ready suggests they expect it to move forward once their schedule clears.",
        evidence_basis: '"Ready ga undu" paired with casual tone.',
        uncertainty_note:
          "Not confirmed — things can still shift if they say 'chuddam le'.",
      },
      {
        label: "Keeping options open politely",
        explanation:
          "In casual Telugu chats, 'chuddam le' avoids overpromising while keeping morale up.",
        evidence_basis: "Informal particle 'le' softening the statement.",
        uncertainty_note: "Prior thread context is missing.",
      },
    ],
    unclear: [
      "What exact time you are expected to be ready by.",
      "What specific prep work you should prioritize first.",
    ],
    actions: [
      "Prepare your core part lightly without stressing over unknowns.",
      "Ask for a quick time check so you aren't waiting idly.",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message: "Cool, I'll keep my part ready! Ping me when we're good to go.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Easy, positive campus reply.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Got it, I'll prep the deck. Roughly what time should I stay ready for?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Helps pin down a concrete slot.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "Sure, I'll keep things ready up to 7 PM — let me know before then if we're pushing to tomorrow.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Protects your evening schedule.",
      },
      {
        tone: "local",
        tone_label: "Reply in Telugu",
        message: "సరే అన్న, రెడీ గా ఉంటాను — ఎప్పటికి confirm అవుతుందో చెప్పు.",
        pronunciation:
          "Sa-ray an-naa, reh-dee gaa oon-taa-nu — ep-pa-ti-ki confirm a-vu-tun-do chep-pu.",
        meaning_in_english:
          "Okay bro, I'll stay ready — tell me by when it will be confirmed.",
        tts_lang: "te-IN",
        when_to_use: "Friendly Telugu reply that keeps warmth while asking for timing.",
      },
    ],
    clarification:
      "Is this for a live event/slot today or flexible across the week?",
    audioScript:
      "They said 'chuddam le, nuvvu ready ga undu' in Telugu, which means let's see, you stay ready. It's positive momentum, though the exact time isn't locked yet. Keep your basics ready and ask what time you should aim for.",
  },
  {
    id: "bengali",
    test: /[\u0980-\u09FF]|dekhi|koro|kore\s+nao|tumi|ki\s+hoy|bujhlam|cholo/i,
    detectedLanguage: "Bengali (or Banglish — Bengali + English)",
    culturalNuance:
      'In Bengali, "Dekhi ki hoy" means "Let\'s see what happens," and "Tumi kore nao" means "You go ahead and do it." It is conversational and non-confrontational.',
    pronunciationGuide:
      'দেখি কী হয় = "de-khee kee hoy" (Let us see what happens) • তুমি করে নাও = "tu-mee ko-ray naao" (You take care of it)',
    summary:
      'They left the outcome tentative ("dekhi ki hoy") while suggesting you proceed with your part.',
    facts: [
      'Phrases indicate waiting on outcome ("dekhi") and passing action to you.',
      "No definite timeline or shared responsibility list was stated.",
    ],
    interpretations: [
      {
        label: "Wait-and-watch approach",
        explanation:
          "They genuinely want to wait for more clarity before committing.",
        evidence_basis: '"Dekhi ki hoy" is literally exploratory.',
        uncertainty_note: "Cannot confirm their internal timeline.",
      },
      {
        label: "Encouraging you to proceed",
        explanation:
          "They may feel comfortable letting you finish your part independently.",
        evidence_basis: '"Tumi kore nao" leaves execution to you.',
        uncertainty_note: "Check whether they still want final review.",
      },
    ],
    unclear: [
      "Whether they expect to collaborate later or step back fully.",
    ],
    actions: [
      "Share a brief update on what you're starting so expectations stay clear.",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message: "Cool, I'll take care of this part and update you soon!",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Friendly peer check-in.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Understood — I'll finish my piece by tonight. Please confirm if you want to review before submission.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Formal project alignment.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "I'm moving ahead with part A; let me know by 8 PM how you'd like to split the rest.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Prevents silent workload dumping.",
      },
      {
        tone: "local",
        tone_label: "Reply in Bengali",
        message: "ঠিক আছে, আমি এটা করে নিচ্ছি — সন্ধের মধ্যে জানিয়ে দিও।",
        pronunciation:
          "Theek aa-chhay, aa-mi e-taa ko-ray nich-chhi — shon-dher mod-dhay jaa-ni-ye di-o.",
        meaning_in_english:
          "Alright, I'm handling this — let me know by evening.",
        tts_lang: "bn-IN",
        when_to_use: "Natural, polite Bengali reply.",
      },
    ],
    clarification:
      "Have they already finished their portion or is work still unassigned?",
    audioScript:
      "In Bengali, 'dekhi ki hoy' means let's see what happens. It keeps things open without conflict. Let them know clearly what you're completing and ask for a quick evening check-in.",
  },
  {
    id: "other-indic",
    test: /[\u0A80-\u0AFF]|[\u0D00-\u0D7F]|[\u0A00-\u0A7F]|chalse|joi\s+laishu|nokkam|kuzhappam|vekhde|chakkar/i,
    detectedLanguage: "Regional Indian Language (Gujarati / Malayalam / Punjabi)",
    culturalNuance:
      'Phrases like "Chalse / Joi laishu" (Gujarati), "Nokkam / Kuzhappamilla" (Malayalam), or "Vekhde haan / Koi chakkar nahi" (Punjabi) generally signal casual openness or reassurance, though exact timing stays unspoken.',
    pronunciationGuide:
      'Ask in Follow-up if you want word-by-word phonetic pronunciation for your exact regional line.',
    summary:
      "The message uses a conversational regional Indian expression that feels casual or accommodating without locking down exact details.",
    facts: [
      "The speaker chose an informal regional phrase rather than formal English.",
      "Specific deadlines or conditions were not explicitly written out.",
    ],
    interpretations: [
      {
        label: "Friendly reassurance / flexibility",
        explanation:
          "Often meant to keep things relaxed and avoid sounding overly strict.",
        evidence_basis: "Casual, reassuring regional phrasing.",
        uncertainty_note:
          "Exact commitment level depends on follow-up confirmation.",
      },
      {
        label: "Deferred decision",
        explanation:
          "They may need time to check before confirming details.",
        evidence_basis: "Absence of exact date or action item.",
        uncertainty_note: "Tone isn't fully visible from text alone.",
      },
    ],
    unclear: ["Exact timeline and what they expect you to do next."],
    actions: [
      "Respond politely and pin down one clear detail (time or next owner).",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message: "Sounds good! Let me know once you confirm the timing.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Casual reply.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Thank you! Could you confirm by evening so I can finalize my end?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Work or landlord chats.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "Appreciate it — please confirm a clear yes/no by 7 PM so I can plan ahead.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Time-sensitive tasks.",
      },
      {
        tone: "local",
        tone_label: "Warm Bilingual",
        message:
          "Great, thank you so much! Bas ek baar confirm kar dena kab tak final hai.",
        pronunciation: "Bas ek baar confirm kar de-naa kab tak final hai.",
        meaning_in_english:
          "Great, thank you! Just confirm once by when it is final.",
        tts_lang: "en-IN",
        when_to_use: "Warm pan-India bilingual tone.",
      },
    ],
    clarification:
      "Which state/city context is this in, and are you speaking with a friend, colleague, or local vendor/owner?",
    audioScript:
      "This regional Indian expression is generally casual and friendly, not hostile — it just leaves the exact timing open. Reply warmly and confirm the one detail you need.",
  },
  {
    id: "hinglish-wait",
    test: /dekh(ta|ti|te)?\s*(hoon|hu|h|lunga|lungi|lenge)|see\s+about\s+it|let\s+you\s+know|baad\s+mein/i,
    detectedLanguage: "Hindi / Hinglish",
    culturalNuance:
      'In Hinglish, "dekhta hoon" literally means "I\'ll look into it," and is often used either when someone genuinely needs to check or as a soft postponement.',
    pronunciationGuide: null,
    summary:
      'The other person gave an open-ended response ("dekhta hoon" / "will see") without committing to a specific action or time.',
    facts: [
      'They acknowledged your message with a tentative phrase ("dekhta hoon").',
      "No firm yes, no, or exact deadline was stated.",
    ],
    interpretations: [
      {
        label: "Genuine check before committing",
        explanation:
          "They may need to check their schedule or pending tasks before giving a firm answer.",
        evidence_basis: 'Literally means "I will check/look into it."',
        uncertainty_note:
          "Not confirmed — they have not shared what they need to check.",
      },
      {
        label: "Polite postponement",
        explanation:
          "Often used when someone wants to delay deciding without saying 'no' bluntly.",
        evidence_basis: "Lack of a follow-up time or concrete plan.",
        uncertainty_note: "Cannot confirm intent without prior context.",
      },
    ],
    unclear: [
      "Whether they plan to reply back by a specific time.",
      "What constraint is stopping a direct yes/no.",
    ],
    actions: [
      "Don't assume rejection yet — ask a low-pressure question with a clear time anchor.",
    ],
    replies: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message: "Cool bro, shaam tak confirm kar dena taaki main plan kar loon!",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Casual friend or classmate.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Sure, take your time — could you let me know by 7 PM today so I can plan the next steps?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Group projects or work deadlines.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "Samajh gaya. Bas mujhe aaj raat tak clear yes/no bata dena, warna mujhe backup plan ready rakhna padega.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "hi-IN",
        when_to_use: "Tight deadline where you cannot wait indefinitely.",
      },
      {
        tone: "local",
        tone_label: "Hinglish Friendly",
        message:
          "Haha 'dekhta hoon' wala suspense mat rakho, bas bata do kab tak pakka hoga!",
        pronunciation: null,
        meaning_in_english: "Don't keep suspense, just let me know when it's final!",
        tts_lang: "hi-IN",
        when_to_use: "Lighthearted nudge with close friends.",
      },
    ],
    clarification:
      "Unka normal texting style kaisa hai — kya woh aksar 'dekhta hoon' bolkar kaam kar dete hain?",
    audioScript:
      "Unhone seedha mana nahi kiya hai, bas ek open-ended 'dekhta hoon' bola hai. Bina overthink kiye ek polite time anchor pooch lena sabse safe step hai.",
  },
];

export function runLocalHinglishAnalysis(params: {
  transcript: string;
  screenshotText: string;
  contextNote: string;
  preset: ContextPreset;
  outputLanguage: OutputLanguage;
}): AnalysisResult {
  const combined = [
    params.transcript.trim(),
    params.screenshotText.trim(),
    params.contextNote.trim(),
  ]
    .filter(Boolean)
    .join(" | ");

  const matched = REGIONAL_PATTERNS.find((p) => p.test.test(combined));

  if (matched) {
    return {
      detected_language: matched.detectedLanguage,
      cultural_nuance: matched.culturalNuance,
      pronunciation_guide: matched.pronunciationGuide,
      summary: matched.summary,
      facts: [
        ...matched.facts,
        params.transcript.trim()
          ? `Recorded input: "${params.transcript.trim().slice(0, 140)}${params.transcript.length > 140 ? "..." : ""}"`
          : "Based on the uploaded conversation snippet.",
      ],
      possible_interpretations: matched.interpretations,
      unclear_points: [
        ...matched.unclear,
        ...(params.contextNote.trim()
          ? []
          : ["Background context before this message was not fully provided."]),
      ],
      suggested_actions: matched.actions,
      reply_options: matched.replies,
      needs_clarification: !params.contextNote.trim(),
      clarification_question: matched.clarification,
      audio_summary_script: matched.audioScript,
      engine: "pan-india-context-engine",
    };
  }

  const snippet =
    params.transcript.trim() ||
    params.screenshotText.trim() ||
    "No clear message text was provided.";

  return {
    detected_language: "Multilingual / Indian English",
    cultural_nuance:
      "In everyday Indian conversations across campuses and cities, brief phrases often carry unspoken context — tone depends heavily on your prior relationship.",
    pronunciation_guide: null,
    summary: `Based on what you shared (${params.preset} context), the core message is: "${snippet.slice(0, 160)}${snippet.length > 160 ? "..." : ""}".`,
    facts: [
      `Recorded statement/context: "${snippet.slice(0, 180)}${snippet.length > 180 ? "..." : ""}"`,
      params.contextNote.trim()
        ? `Added background note: "${params.contextNote.trim()}"`
        : "No extra prior-history note was attached yet.",
    ],
    possible_interpretations: [
      {
        label: "Literal / straightforward meaning",
        explanation:
          "They may mean exactly what the words say on the surface without hidden subtext.",
        evidence_basis: "Direct wording provided in your narration/chat.",
        uncertainty_note:
          "Tone and prior history can shift how direct words feel.",
      },
      {
        label: "Incomplete or rushed message",
        explanation:
          "In fast chats or mixed-language voice notes, speakers often skip specifics they assume you already know.",
        evidence_basis: "Missing timelines or exact next ownership.",
        uncertainty_note:
          "Not confirmed — asking one short clarifying question will resolve this.",
      },
    ],
    unclear_points: [
      "Exact emotional tone cannot be verified from text alone.",
      "What happened right before this exchange.",
    ],
    suggested_actions: [
      "Separate what they literally said from what you worry it might mean.",
      "Ask one short, neutral clarifying question instead of guessing.",
    ],
    reply_options: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message: "Hey, just making sure I got this right — did you mean X or Y?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Friendly sanity check.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Just to clarify before I proceed, could you confirm the exact timeline and expectations?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "College faculty, teammates, or work.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "I want to make sure there's zero confusion — please confirm by evening so I can plan.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "When ambiguity blocks your work.",
      },
      {
        tone: "local",
        tone_label: "Warm Bilingual",
        message:
          "Thanks! Ek baar confirm kar dena kab tak final karna hai, main ready hoon.",
        pronunciation: "Ek baar confirm kar de-naa kab tak final karna hai.",
        meaning_in_english: "Just confirm once by when to finalize, I'm ready.",
        tts_lang: "en-IN",
        when_to_use: "Warm bilingual clarification.",
      },
    ],
    needs_clarification: true,
    clarification_question:
      "Which language or city context was this spoken in, and how well do you know the speaker?",
    audio_summary_script:
      "From what you shared, the exact tone isn't clear enough to jump to conclusions. Asking one calm, polite clarifying question is the safest step.",
    engine: "pan-india-context-engine",
  };
}

export function runLocalFollowUp(params: {
  question: string;
  transcript: string;
  analysis: AnalysisResult | null;
  outputLanguage: OutputLanguage;
}): string {
  const q = params.question.toLowerCase();

  if (q.includes("pronounce") || q.includes("say") || q.includes("read")) {
    return [
      `**How to read & pronounce (${params.analysis?.detected_language ?? "Regional phrase"}):**`,
      params.analysis?.pronunciation_guide
        ? `- **Guide:** ${params.analysis.pronunciation_guide}`
        : "- Speak slowly and clearly on the key words; click the **Listen** button on the 'Reply in Their Language' tab to hear native audio pronunciation.",
      "- Tip: Matching even 2 polite words in someone's native language usually softens tension immediately.",
    ].join("\n");
  }

  if (q.includes("their language") || q.includes("local") || q.includes("polite reply")) {
    const localReply = params.analysis?.reply_options.find(
      (r) => r.tone === "local"
    );
    if (localReply) {
      return [
        `**Respectful reply in ${params.analysis?.detected_language}:**`,
        `- **Say / Send:** "${localReply.message}"`,
        localReply.pronunciation
          ? `- **Pronounce:** ${localReply.pronunciation}`
          : "",
        localReply.meaning_in_english
          ? `- **Exact Meaning:** ${localReply.meaning_in_english}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");
    }
  }

  if (q.includes("sarcast") || q.includes("taunt") || q.includes("mazak")) {
    return [
      "**If this was said sarcastically:**",
      "- **What changes:** Surface words sound polite, while underlying emotion may reflect mild frustration or fatigue.",
      "- **What is still uncertain:** Text or single phrases never prove sarcasm without vocal tone or prior friction.",
      '- **Safe next step:** Stay calm and clarify directly without matching sarcasm: *"Just checking — is everything okay or should we adjust the plan?"*',
    ].join("\n");
  }

  if (q.includes("hindi") || q.includes("simple")) {
    return [
      "**Aasan shabdon mein:**",
      `- **Kya kaha gaya:** ${params.analysis?.summary ?? params.transcript}`,
      `- **Regional nuance:** ${params.analysis?.cultural_nuance ?? "Abhi poori tarah confirm nahi hai ki unka mood kya tha."}`,
      '- **Aage kya karein:** Bina overthink kiye ek polite clarifying message bhejkar exact time ya confirmation pooch lo.',
    ].join("\n");
  }

  return [
    "Based on the current conversation context:",
    `- **Detected language:** ${params.analysis?.detected_language ?? "Multilingual"}`,
    `- **Known fact:** ${params.analysis?.facts?.[0] ?? params.transcript}`,
    "- **Still uncertain:** Exact speaker intent cannot be confirmed without their reply.",
    "- **Safe step:** Use one of the polite reply options (or the local-language draft) to ask for a specific time/confirmation.",
  ].join("\n");
}
