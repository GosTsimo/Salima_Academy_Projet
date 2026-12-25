// ─────────────────────────────────────────────────────────────────────────────
// Salima Academy — contenu pédagogique (module séparé de la progression)
//
// Architecture modulaire pensée pour l'intégration future des documents ILES :
//  • chaque leçon / exercice / mot possède un identifiant STABLE (ne jamais le
//    renommer : la progression, les favoris, le carnet d'erreurs, les
//    certificats et l'historique d'examens y font référence) ;
//  • chaque élément porte un champ `source` : "cefr" (aligné CECRL),
//    "complement" (complément pédagogique original) et, plus tard,
//    "iles" (document ILES officiel fourni) ;
//  • ajouter ou remplacer un module ici ne touche jamais aux données de
//    progression stockées localement (localStorage).
// Aucun contenu n'est présenté comme programme officiel ILES : les documents
// ILES de Salima n'ont pas encore été fournis. Contenu 100 % original,
// aligné sur les descripteurs CECRL A1→C1.
// ─────────────────────────────────────────────────────────────────────────────

import audioTextsJson from "./audio-texts.json";

export type Source = "cefr" | "complement" | "iles";
export type Skill = "grammar" | "listening" | "reading" | "speaking" | "writing" | "vocabulary";
export type Accent = "en-GB" | "en-US";

export interface Question {
  id: string;
  prompt: string;
  options: string[];
  answer: number; // index of the correct option
  explain: string;
  skill: Skill;
}

export interface GrammarLesson {
  id: string;
  source: Source;
  title: string;
  titleFr: string;
  minutes: number;
  simple: string;
  deep: string;
  structure: string[];
  examples: { en: string; fr: string }[];
  mistakes: { wrong: string; right: string; why: string }[];
  exercises: Question[];
}

export interface ListeningModule {
  id: string;
  source: Source;
  title: string;
  contextFr: string;
  audioKey: string; // key in audio-texts.json, MP3 per accent
  lang: Accent; // default accent of the recording data
  questions: Question[];
  difficult: { word: string; fr: string }[];
}

export interface ReadingModule {
  id: string;
  source: Source;
  title: string;
  introFr: string;
  audioKey: string;
  questions: Question[];
  glossary: { word: string; fr: string; def: string }[];
}

export interface SpeakingModule {
  id: string;
  source: Source;
  title: string;
  audioKey: string;
  phrases: string[];
  topics: string[];
  sounds: { label: string; tip: string; words: string[] }[];
}

export interface WritingModule {
  id: string;
  source: Source;
  title: string;
  promptFr: string;
  promptEn: string;
  minWords: number;
  model: string;
  checklist: string[];
  reformulations: Question[];
}

export interface Level {
  id: string;
  code: "A1" | "A2" | "B1" | "B2" | "C1";
  name: string;
  tagline: string;
  objectives: string[];
  grammar: GrammarLesson[];
  listening: ListeningModule;
  reading: ReadingModule;
  speaking: SpeakingModule;
  writing: WritingModule;
  exam: Question[];
  examMinutes: number;
}

export interface VocabWord {
  id: string;
  word: string;
  fr: string;
  def: string;
  example: string;
  synonym?: string;
  level: string;
}

export interface VocabTheme {
  id: string;
  source: Source;
  name: string;
  nameEn: string;
  words: VocabWord[];
}

// Audio transcripts: exact text that was synthesised into the MP3 files.
type AudioEntry = string | { speaker: string; text: string }[];
const AUDIO_TEXTS = audioTextsJson as unknown as Record<string, AudioEntry>;

export function audioTranscript(key: string): { speaker?: string; text: string }[] {
  const entry = AUDIO_TEXTS[key];
  if (!entry) return [];
  if (typeof entry === "string") {
    return entry
      .split(/(?<=[.!?])\s+/)
      .filter(Boolean)
      .map((text) => ({ text }));
  }
  return entry.map((l) => ({ speaker: l.speaker, text: l.text }));
}

export function audioPlainText(key: string): string {
  return audioTranscript(key)
    .map((l) => l.text)
    .join(" ");
}

const q = (
  id: string,
  skill: Skill,
  prompt: string,
  options: string[],
  answer: number,
  explain: string,
): Question => ({ id, skill, prompt, options, answer, explain });

export const LEVELS: Level[] = [
  {
    id: "level-a1",
    code: "A1",
    name: "Débutante",
    tagline: "Tes premiers pas : te présenter, parler de ta famille et de ton quotidien.",
    objectives: [
      "Je peux me présenter et présenter quelqu'un simplement.",
      "Je peux poser et comprendre des questions personnelles simples.",
      "Je peux parler de ma famille, de ma maison et de mes habitudes.",
      "Je peux comprendre des phrases très simples si l'on parle lentement.",
    ],
    grammar: [
      {
        id: "a1-grammar-be",
        source: "cefr",
        title: "Verb to be",
        titleFr: "Le verbe « être » (am / is / are)",
        minutes: 12,
        simple:
          "En anglais, le verbe « être » a trois formes au présent : am (avec I), is (avec he/she/it) et are (avec you/we/they). On l'utilise pour dire qui on est, d'où l'on vient et comment on se sent.",
        deep:
          "Contrairement au français, l'anglais ne peut jamais omettre le verbe : « I happy » est impossible, il faut « I am happy ». Les formes contractées (I'm, she's, we're) sont la norme à l'oral et dans l'écriture informelle. Pour nier, on ajoute not après le verbe (she is not / she isn't), et pour poser une question, on inverse le verbe et le sujet (Are you a student?). Retiens aussi l'expression there is / there are pour dire « il y a ».",
        structure: [
          "I am + nom / adjectif → I am Salima. I am happy.",
          "He / She / It is + … → She is a teacher.",
          "You / We / They are + … → They are my friends.",
          "Question : Am / Is / Are + sujet + … ? → Are you ready?",
          "Négation : sujet + am/is/are + not → He is not tired.",
        ],
        examples: [
          { en: "I am a student at the university.", fr: "Je suis étudiante à l'université." },
          { en: "She is from Morocco.", fr: "Elle vient du Maroc." },
          { en: "We are ready for the lesson.", fr: "Nous sommes prêtes pour la leçon." },
          { en: "Is your brother at home today?", fr: "Ton frère est-il à la maison aujourd'hui ?" },
        ],
        mistakes: [
          { wrong: "I is a student.", right: "I am a student.", why: "Avec I, la seule forme possible est am." },
          { wrong: "She happy today.", right: "She is happy today.", why: "Le verbe be ne peut jamais être omis en anglais." },
          { wrong: "They is my sisters.", right: "They are my sisters.", why: "They (pluriel) prend toujours are." },
        ],
        exercises: [
          q("a1-be-1", "grammar", "Salima ___ a student.", ["am", "is", "are"], 1, "She/Salima → is."),
          q("a1-be-2", "grammar", "___ you ready for the lesson?", ["Is", "Am", "Are"], 2, "Avec you, on utilise are, placé avant le sujet dans une question."),
          q("a1-be-3", "grammar", "My parents ___ at home today.", ["is", "are", "am"], 1, "Parents = they → are."),
          q("a1-be-4", "grammar", "I ___ not tired, I am happy!", ["is", "are", "am"], 2, "Avec I → am, même à la forme négative."),
        ],
      },
      {
        id: "a1-grammar-have-got",
        source: "cefr",
        title: "Have got",
        titleFr: "Avoir : have got / has got",
        minutes: 10,
        simple:
          "Pour dire ce que l'on possède, l'anglais britannique utilise souvent have got : I have got a book. Avec he/she/it, cela devient has got.",
        deep:
          "Have got sert surtout à parler de possessions, de la famille et des caractéristiques : She has got long hair. La question se forme sans do : Have you got a pen? La négation : I haven't got a car. Attention, have got ne s'utilise pas pour les habitudes (on dit I have breakfast, jamais I have got breakfast). L'anglais américain préfère souvent have seul : I have a book — les deux sont corrects.",
        structure: [
          "I / You / We / They have got + nom → We have got a garden.",
          "He / She / It has got + nom → He has got a bike.",
          "Question : Have / Has + sujet + got + … ? → Has she got a sister?",
          "Négation : haven't got / hasn't got → I haven't got a car.",
        ],
        examples: [
          { en: "I have got two sisters and one brother.", fr: "J'ai deux sœurs et un frère." },
          { en: "She has got beautiful long hair.", fr: "Elle a de beaux cheveux longs." },
          { en: "Have you got a dictionary?", fr: "As-tu un dictionnaire ?" },
          { en: "We haven't got a car, we walk.", fr: "Nous n'avons pas de voiture, nous marchons." },
        ],
        mistakes: [
          { wrong: "She have got a cat.", right: "She has got a cat.", why: "Avec she, have devient has." },
          { wrong: "Do you have got a pen?", right: "Have you got a pen?", why: "Avec have got, on n'ajoute pas do dans la question." },
          { wrong: "I has got a book.", right: "I have got a book.", why: "Has est réservé à he/she/it." },
        ],
        exercises: [
          q("a1-hg-1", "grammar", "My sister ___ got a new phone.", ["have", "has", "is"], 1, "Sister = she → has got."),
          q("a1-hg-2", "grammar", "___ you got a pen, please?", ["Do", "Are", "Have"], 2, "Question avec have got : Have you got…?"),
          q("a1-hg-3", "grammar", "They ___ got a big house.", ["has", "have", "is"], 1, "They → have got."),
          q("a1-hg-4", "grammar", "He hasn't ___ a bike.", ["get", "got", "gets"], 1, "La forme fixe est hasn't got."),
        ],
      },
      {
        id: "a1-grammar-present-simple",
        source: "cefr",
        title: "Present simple",
        titleFr: "Le présent simple : habitudes et vérités",
        minutes: 14,
        simple:
          "Le présent simple décrit les habitudes et les vérités générales : I study every day. Le piège principal : avec he/she/it, on ajoute un -s au verbe : She studies every day.",
        deep:
          "On utilise le présent simple avec des adverbes de fréquence (always, usually, often, sometimes, never) placés avant le verbe : I always drink tea. Les questions et négations utilisent do/does : Do you like music? She doesn't like coffee. Note que does absorbe le -s : She doesn't like (et non likes). Pour les verbes terminés par -y après une consonne : study → studies, mais play → plays.",
        structure: [
          "I / You / We / They + verbe → I read every evening.",
          "He / She / It + verbe-s → He reads every evening.",
          "Question : Do / Does + sujet + verbe ? → Does she speak English?",
          "Négation : don't / doesn't + verbe → I don't watch TV.",
        ],
        examples: [
          { en: "I get up at seven every day.", fr: "Je me lève à sept heures tous les jours." },
          { en: "She speaks Arabic, French and English.", fr: "Elle parle arabe, français et anglais." },
          { en: "Do you like tea or coffee?", fr: "Tu aimes le thé ou le café ?" },
          { en: "He doesn't work on Sunday.", fr: "Il ne travaille pas le dimanche." },
        ],
        mistakes: [
          { wrong: "She study English every day.", right: "She studies English every day.", why: "Avec she, le verbe prend -s (study → studies)." },
          { wrong: "Does he likes music?", right: "Does he like music?", why: "Après does, le verbe revient à sa forme de base." },
          { wrong: "I doesn't know.", right: "I don't know.", why: "Doesn't est pour he/she/it ; avec I, c'est don't." },
        ],
        exercises: [
          q("a1-ps-1", "grammar", "My mother ___ tea every morning.", ["drink", "drinks", "drinking"], 1, "Mother = she → verbe + s."),
          q("a1-ps-2", "grammar", "___ you speak English?", ["Does", "Do", "Is"], 1, "Avec you → Do you…?"),
          q("a1-ps-3", "grammar", "He ___ like coffee.", ["don't", "doesn't", "isn't"], 1, "He → doesn't + verbe de base."),
          q("a1-ps-4", "grammar", "They ___ to university by bus.", ["goes", "go", "going"], 1, "They → verbe sans -s."),
        ],
      },
    ],
    listening: {
      id: "a1-listening-meet",
      source: "complement",
      title: "Nice to meet you!",
      contextFr: "Emma et Liam se rencontrent pour la première fois. Écoute sans lire la transcription, puis réponds.",
      audioKey: "a1-listening",
      lang: "en-GB",
      questions: [
        q("a1-lis-1", "listening", "Where is Liam from?", ["France", "Ireland", "Morocco"], 1, "Liam dit : « I am from Ireland. »"),
        q("a1-lis-2", "listening", "What is Emma's job?", ["She is a student.", "She is a teacher.", "She is a doctor."], 1, "Emma dit : « I am a teacher. »"),
        q("a1-lis-3", "listening", "Where does Emma work?", ["At a school near the park", "At the university", "In a hospital"], 0, "« I work at a small school near the park. »"),
        q("a1-lis-4", "listening", "How does Emma go to school?", ["By bus", "By car", "She walks"], 2, "« I walk every morning. »"),
      ],
      difficult: [
        { word: "student", fr: "étudiant(e)" },
        { word: "near", fr: "près de" },
        { word: "walk", fr: "marcher / aller à pied" },
        { word: "tomorrow", fr: "demain" },
      ],
    },
    reading: {
      id: "a1-reading-salima",
      source: "complement",
      title: "Salima's day",
      introFr: "Un petit texte sur le quotidien de Salima. Lis, écoute si tu veux, puis réponds aux questions.",
      audioKey: "a1-reading",
      questions: [
        q("a1-read-1", "reading", "What does Salima drink every morning?", ["Coffee", "Tea", "Milk"], 1, "« she drinks tea and reads her English book »"),
        q("a1-read-2", "reading", "How many sisters has Salima got?", ["One", "Two", "Three"], 1, "« She has two sisters and one brother. »"),
        q("a1-read-3", "reading", "Why does she love English?", ["Because of music and films", "Because it is easy", "Because of her teacher"], 0, "« she loves music and films in English »"),
        q("a1-read-4", "reading", "What does she do on Saturday?", ["She goes to school.", "She goes to the market with her mother.", "She watches films."], 1, "« On Saturday, she goes to the market with her mother. »"),
      ],
      glossary: [
        { word: "favourite", fr: "préféré(e)", def: "the one you like the most" },
        { word: "subject", fr: "matière (scolaire)", def: "something you study at school" },
        { word: "market", fr: "marché", def: "a place where people buy food and things" },
        { word: "hard", fr: "dur / avec effort", def: "with a lot of effort" },
      ],
    },
    speaking: {
      id: "a1-speaking-introduce",
      source: "complement",
      title: "Introduce yourself",
      audioKey: "a1-speaking",
      phrases: [
        "Hello, my name is Salima.",
        "I am a student and I live in Morocco.",
        "I speak Arabic and French, and now I am learning English.",
        "Nice to meet you!",
      ],
      topics: [
        "Présente ta famille en 4 phrases simples.",
        "Décris ta journée habituelle : I get up at… I study…",
        "Parle de tes loisirs : I like… I love…",
      ],
      sounds: [
        { label: "Le son /θ/ de think, thanks", tip: "Place le bout de la langue entre les dents et souffle doucement.", words: ["think", "thanks", "three"] },
        { label: "Le h aspiré de hello, happy", tip: "Souffle légèrement avant la voyelle : hello, happy, house.", words: ["hello", "happy", "house"] },
      ],
    },
    writing: {
      id: "a1-writing-about-me",
      source: "complement",
      title: "About me",
      promptFr: "Écris un petit paragraphe pour te présenter : ton nom, ta ville, ta famille, tes loisirs et pourquoi tu apprends l'anglais. (40 mots minimum)",
      promptEn: "Write a short paragraph about yourself: your name, your town, your family, your hobbies, and why you learn English.",
      minWords: 40,
      model:
        "Hello! My name is Salima and I am a student. I live in a beautiful town in Morocco with my family. I have got two sisters and one brother. I love reading, music and walking in nature. I learn English because I want to travel and speak with people from other countries. English is important for my future, and I study a little every day.",
      checklist: [
        "J'ai utilisé am / is / are correctement.",
        "J'ai utilisé have got pour ma famille.",
        "Chaque phrase commence par une majuscule et se termine par un point.",
        "J'ai relié mes idées avec and / because.",
      ],
      reformulations: [
        q("a1-wr-1", "writing", "Choisis la phrase correcte :", ["I am student.", "I am a student.", "I is a student."], 1, "Il faut l'article a devant un métier/statut au singulier."),
        q("a1-wr-2", "writing", "« J'ai deux sœurs » se dit :", ["I have got two sisters.", "I has got two sisters.", "I am two sisters."], 0, "I have got + nom pluriel."),
      ],
    },
    examMinutes: 15,
    exam: [
      q("a1-ex-1", "grammar", "She ___ my best friend.", ["am", "is", "are"], 1, "She → is."),
      q("a1-ex-2", "grammar", "We ___ got a small garden.", ["has", "have", "is"], 1, "We → have got."),
      q("a1-ex-3", "grammar", "He ___ to school by bus every day.", ["go", "goes", "going"], 1, "He → verbe + es."),
      q("a1-ex-4", "vocabulary", "« Bibliothèque » en anglais :", ["bookshop", "library", "school"], 1, "Library = bibliothèque ; bookshop = librairie."),
      q("a1-ex-5", "grammar", "___ she speak French?", ["Do", "Does", "Is"], 1, "She → Does she…?"),
      q("a1-ex-6", "reading", "« I walk every morning » signifie :", ["Je cours chaque matin", "Je marche chaque matin", "Je dors chaque matin"], 1, "Walk = marcher."),
      q("a1-ex-7", "grammar", "They ___ not at home.", ["is", "am", "are"], 2, "They → are not."),
      q("a1-ex-8", "vocabulary", "Le contraire de « happy » est :", ["sad", "big", "young"], 0, "Happy ↔ sad."),
      q("a1-ex-9", "grammar", "I ___ like coffee, I prefer tea.", ["doesn't", "don't", "isn't"], 1, "I → don't."),
      q("a1-ex-10", "listening", "« See you tomorrow » signifie :", ["À demain", "Au revoir pour toujours", "Bonne nuit"], 0, "See you tomorrow = à demain."),
    ],
  },
  {
    id: "level-a2",
    code: "A2",
    name: "Élémentaire",
    tagline: "Raconter ton passé, décrire le moment présent et comparer.",
    objectives: [
      "Je peux raconter des événements passés simples.",
      "Je peux décrire ce qui se passe maintenant.",
      "Je peux comparer des personnes, des lieux et des objets.",
      "Je peux comprendre l'essentiel d'annonces et de messages simples.",
    ],
    grammar: [
      {
        id: "a2-grammar-present-continuous",
        source: "cefr",
        title: "Present continuous",
        titleFr: "Le présent continu : en train de…",
        minutes: 12,
        simple:
          "Le présent continu (am/is/are + verbe-ing) décrit ce qui se passe maintenant : I am studying now. Il sert aussi pour des projets proches déjà décidés : We are travelling tomorrow.",
        deep:
          "Ne confonds pas avec le présent simple (habitudes). Compare : She usually walks to school (habitude) / Today she is taking the bus (exception du moment). Attention à l'orthographe : make → making, run → running, lie → lying. Certains verbes d'état (know, like, love, want) ne se mettent presque jamais en -ing : I know, pas I am knowing.",
        structure: [
          "Sujet + am/is/are + verbe-ing → She is reading now.",
          "Négation : am/is/are + not + verbe-ing → They aren't listening.",
          "Question : Am/Is/Are + sujet + verbe-ing ? → Are you coming?",
          "Marqueurs : now, at the moment, today, Look!, Listen!",
        ],
        examples: [
          { en: "I am studying English at the moment.", fr: "Je suis en train d'étudier l'anglais en ce moment." },
          { en: "Look! The baby is smiling.", fr: "Regarde ! Le bébé sourit." },
          { en: "We are visiting our grandmother this weekend.", fr: "Nous rendons visite à notre grand-mère ce week-end." },
          { en: "He isn't working today, he is ill.", fr: "Il ne travaille pas aujourd'hui, il est malade." },
        ],
        mistakes: [
          { wrong: "I studying now.", right: "I am studying now.", why: "Il faut toujours am/is/are avant le verbe en -ing." },
          { wrong: "She is knowing the answer.", right: "She knows the answer.", why: "Know est un verbe d'état : pas de forme en -ing." },
          { wrong: "They is playing football.", right: "They are playing football.", why: "They → are." },
        ],
        exercises: [
          q("a2-pc-1", "grammar", "Listen! Someone ___ at the door.", ["knocks", "is knocking", "knock"], 1, "Action en cours → présent continu."),
          q("a2-pc-2", "grammar", "I ___ TV at the moment, I am reading.", ["am not watching", "not watch", "doesn't watch"], 0, "I am not + verbe-ing."),
          q("a2-pc-3", "grammar", "She usually ___ tea, but today she is drinking coffee.", ["is drinking", "drinks", "drink"], 1, "Usually = habitude → présent simple."),
          q("a2-pc-4", "grammar", "___ you coming to the party tonight?", ["Do", "Are", "Is"], 1, "Question au présent continu avec you → Are."),
        ],
      },
      {
        id: "a2-grammar-past-simple",
        source: "cefr",
        title: "Past simple",
        titleFr: "Le passé simple : raconter hier",
        minutes: 16,
        simple:
          "Le passé simple raconte des actions terminées dans le passé : Yesterday, I visited my friend. Les verbes réguliers prennent -ed ; les irréguliers changent de forme (go → went, see → saw).",
        deep:
          "Les marqueurs typiques : yesterday, last week, in 2020, two days ago. Les questions et négations utilisent did : Did you enjoy the film? I didn't see her. Après did, le verbe revient à la forme de base. Was/were sont le passé de be : She was tired, They were happy. Apprends les irréguliers par familles : buy-bought, think-thought, teach-taught ; sing-sang, begin-began.",
        structure: [
          "Sujet + verbe-ed / irrégulier → We travelled by train.",
          "Question : Did + sujet + verbe ? → Did she call you?",
          "Négation : didn't + verbe → He didn't come.",
          "Be au passé : I/he/she/it was ; you/we/they were.",
        ],
        examples: [
          { en: "Yesterday, we visited a beautiful garden.", fr: "Hier, nous avons visité un beau jardin." },
          { en: "She bought a new dress last week.", fr: "Elle a acheté une nouvelle robe la semaine dernière." },
          { en: "Did you enjoy your trip?", fr: "As-tu aimé ton voyage ?" },
          { en: "They were very happy to see us.", fr: "Ils étaient très heureux de nous voir." },
        ],
        mistakes: [
          { wrong: "I goed to the market.", right: "I went to the market.", why: "Go est irrégulier : go → went." },
          { wrong: "Did you went home?", right: "Did you go home?", why: "Après did, verbe à la forme de base." },
          { wrong: "She didn't came yesterday.", right: "She didn't come yesterday.", why: "Après didn't, forme de base : come." },
        ],
        exercises: [
          q("a2-pa-1", "grammar", "Last night, I ___ a wonderful film.", ["see", "saw", "seen"], 1, "See → saw au passé simple."),
          q("a2-pa-2", "grammar", "___ you finish your homework?", ["Did", "Do", "Was"], 0, "Question au passé → Did."),
          q("a2-pa-3", "grammar", "She ___ at home yesterday, she was ill.", ["were", "was", "is"], 1, "She → was."),
          q("a2-pa-4", "grammar", "We didn't ___ to the beach because it rained.", ["went", "go", "goes"], 1, "Après didn't → forme de base."),
        ],
      },
      {
        id: "a2-grammar-comparatives",
        source: "cefr",
        title: "Comparatives & superlatives",
        titleFr: "Comparatifs et superlatifs",
        minutes: 12,
        simple:
          "Pour comparer deux éléments : adjectif + -er + than (bigger than) ou more + adjectif + than (more beautiful than). Le superlatif désigne le maximum : the biggest, the most beautiful.",
        deep:
          "Adjectifs courts (1 syllabe) : tall → taller → the tallest ; big → bigger (doublement de la consonne) ; happy → happier. Adjectifs longs (2 syllabes et +) : more interesting, the most interesting. Irréguliers essentiels : good → better → the best ; bad → worse → the worst ; far → further → the furthest. N'oublie jamais the devant le superlatif, ni than après le comparatif.",
        structure: [
          "Court : adjectif-er + than → This book is easier than that one.",
          "Long : more + adjectif + than → English is more useful than I thought.",
          "Superlatif : the + adjectif-est / the most + adjectif → the happiest day.",
          "Égalité : as + adjectif + as → She is as tall as her sister.",
        ],
        examples: [
          { en: "The mountains are cooler than the city.", fr: "Les montagnes sont plus fraîches que la ville." },
          { en: "This is the most beautiful garden in town.", fr: "C'est le plus beau jardin de la ville." },
          { en: "Today I feel better than yesterday.", fr: "Aujourd'hui je me sens mieux qu'hier." },
          { en: "She is the best student in her class.", fr: "C'est la meilleure étudiante de sa classe." },
        ],
        mistakes: [
          { wrong: "She is more happier than me.", right: "She is happier than me.", why: "Jamais more + -er ensemble." },
          { wrong: "This is most beautiful flower.", right: "This is the most beautiful flower.", why: "Le superlatif exige the." },
          { wrong: "He is taller then his brother.", right: "He is taller than his brother.", why: "Than (comparaison), pas then (ensuite)." },
        ],
        exercises: [
          q("a2-co-1", "grammar", "This exercise is ___ than the last one.", ["easyer", "easier", "more easy"], 1, "Easy → easier (y → i)."),
          q("a2-co-2", "grammar", "She is ___ student in the class.", ["the best", "the better", "best"], 0, "Superlatif irrégulier : the best."),
          q("a2-co-3", "grammar", "A car is ___ than a bike.", ["expensiver", "more expensive", "most expensive"], 1, "Adjectif long → more expensive."),
          q("a2-co-4", "grammar", "My bag is ___ than yours.", ["bigest", "bigger", "more big"], 1, "Big → bigger (consonne doublée)."),
        ],
      },
    ],
    listening: {
      id: "a2-listening-weekend",
      source: "complement",
      title: "A weekend by the sea",
      contextFr: "Liam raconte son week-end à Emma. Écoute et repère les actions au passé.",
      audioKey: "a2-listening",
      lang: "en-GB",
      questions: [
        q("a2-lis-1", "listening", "Who did Liam travel with?", ["His friends", "His cousins", "His sister"], 1, "« I travelled to the coast with my cousins. »"),
        q("a2-lis-2", "listening", "What was the weather like in the evening?", ["Sunny", "Windy", "It rained"], 2, "« it rained in the evening »"),
        q("a2-lis-3", "listening", "What did they eat?", ["Pizza", "Fish", "Chicken"], 1, "« We ate fish in a small restaurant »"),
        q("a2-lis-4", "listening", "What is Emma doing next weekend?", ["Visiting her grandmother", "Going to the beach", "Finishing a project"], 0, "« I am visiting my grandmother in the mountains. »"),
      ],
      difficult: [
        { word: "coast", fr: "côte (bord de mer)" },
        { word: "swam", fr: "a nagé (passé de swim)" },
        { word: "cooler", fr: "plus frais" },
      ],
    },
    reading: {
      id: "a2-reading-habits",
      source: "complement",
      title: "Small habits, big change",
      introFr: "Nadia a changé sa routine. Lis le texte et réponds.",
      audioKey: "a2-reading",
      questions: [
        q("a2-read-1", "reading", "What did Nadia use to do?", ["Wake up late and skip breakfast", "Walk in the park", "Read every Thursday"], 0, "« She used to wake up late and skip breakfast »"),
        q("a2-read-2", "reading", "When does the reading club meet?", ["Every morning", "Every Thursday", "Every Saturday"], 1, "« she meets new friends every Thursday »"),
        q("a2-read-3", "reading", "How does Nadia feel now?", ["Tired", "Healthier and more confident", "Bored"], 1, "« She feels healthier and more confident than before. »"),
        q("a2-read-4", "reading", "What is her advice?", ["Change everything at once", "Start with one small habit", "Sleep longer"], 1, "« start with one small habit, and be patient »"),
      ],
      glossary: [
        { word: "routine", fr: "routine / habitudes", def: "the things you do every day" },
        { word: "skip", fr: "sauter (un repas)", def: "to not do something you usually do" },
        { word: "confident", fr: "sûr(e) de soi", def: "feeling sure about yourself" },
        { word: "patient", fr: "patient(e)", def: "able to wait calmly" },
      ],
    },
    speaking: {
      id: "a2-speaking-weekend",
      source: "complement",
      title: "Talk about your weekend",
      audioKey: "a2-speaking",
      phrases: [
        "Last weekend, I visited my family and we cooked a delicious dinner together.",
        "Tomorrow, I am going to study in the library with my friends.",
        "I feel happy and motivated.",
      ],
      topics: [
        "Raconte ton dernier week-end au passé (visited, cooked, watched…).",
        "Compare ta ville et une autre ville : bigger, quieter, more beautiful…",
        "Décris ce que tu es en train de faire aujourd'hui.",
      ],
      sounds: [
        { label: "La terminaison -ed du passé", tip: "Visited /ɪd/, watched /t/, played /d/ : écoute la dernière syllabe.", words: ["visited", "watched", "played"] },
        { label: "Le son /w/ de we, weekend", tip: "Arrondis les lèvres comme pour souffler une bougie.", words: ["we", "weekend", "wonderful"] },
      ],
    },
    writing: {
      id: "a2-writing-email",
      source: "complement",
      title: "An email to a friend",
      promptFr: "Écris un email à une amie : raconte ton dernier week-end (passé) et tes projets pour le prochain (going to / présent continu). (60 mots minimum)",
      promptEn: "Write an email to a friend about your last weekend and your plans for next weekend.",
      minWords: 60,
      model:
        "Dear Sara,\n\nHow are you? Last weekend was wonderful. I visited my grandmother in the mountains and we cooked a delicious dinner together. The weather was sunny, so we walked in the forest and took many photos.\n\nNext weekend, I am going to study in the library with my friends because we have an exam soon. I hope you can visit me after that!\n\nWrite soon,\nSalima",
      checklist: [
        "J'ai raconté le passé avec des verbes au passé simple.",
        "J'ai exprimé un projet avec going to ou le présent continu.",
        "Mon email a une formule d'ouverture et de clôture.",
        "J'ai utilisé des connecteurs : because, so, and, but.",
      ],
      reformulations: [
        q("a2-wr-1", "writing", "Choisis la phrase correcte :", ["Yesterday I go to the market.", "Yesterday I went to the market.", "Yesterday I goes to the market."], 1, "Yesterday → passé : went."),
        q("a2-wr-2", "writing", "« Je vais étudier demain » (projet) :", ["I am going to study tomorrow.", "I study yesterday tomorrow.", "I going study tomorrow."], 0, "Be going to + verbe pour un projet."),
      ],
    },
    examMinutes: 18,
    exam: [
      q("a2-ex-1", "grammar", "Look! It ___ .", ["rains", "is raining", "rain"], 1, "Action en cours → is raining."),
      q("a2-ex-2", "grammar", "We ___ to the coast last summer.", ["travel", "travelled", "travels"], 1, "Last summer → passé."),
      q("a2-ex-3", "grammar", "This book is ___ than that one.", ["interesting", "more interesting", "most interesting"], 1, "Comparatif d'un adjectif long → more… than."),
      q("a2-ex-4", "vocabulary", "« Fatigué(e) » en anglais :", ["hungry", "tired", "angry"], 1, "Tired = fatigué."),
      q("a2-ex-5", "grammar", "Did she ___ you yesterday?", ["called", "call", "calls"], 1, "Après did → forme de base."),
      q("a2-ex-6", "reading", "« She skipped breakfast » signifie :", ["Elle a préparé le petit-déjeuner", "Elle a sauté le petit-déjeuner", "Elle a adoré le petit-déjeuner"], 1, "Skip = sauter / ne pas faire."),
      q("a2-ex-7", "grammar", "He is the ___ runner in the school.", ["fast", "faster", "fastest"], 2, "Superlatif : the fastest."),
      q("a2-ex-8", "vocabulary", "Le passé de « buy » est :", ["buyed", "bought", "buys"], 1, "Buy → bought (irrégulier)."),
      q("a2-ex-9", "grammar", "They ___ TV now.", ["watch", "are watching", "watches"], 1, "Now → présent continu."),
      q("a2-ex-10", "listening", "« It rained in the evening » signifie :", ["Il a plu le soir", "Il fera beau le soir", "Il pleut tous les soirs"], 0, "Rained = passé de rain."),
    ],
  },
  {
    id: "level-b1",
    code: "B1",
    name: "Intermédiaire",
    tagline: "Raconter, expliquer tes expériences et parler de l'avenir avec aisance.",
    objectives: [
      "Je peux comprendre l'essentiel d'un discours clair sur des sujets familiers.",
      "Je peux raconter une expérience et décrire mes projets.",
      "Je peux donner brièvement les raisons de mes opinions.",
      "Je peux me débrouiller dans la plupart des situations de voyage.",
    ],
    grammar: [
      {
        id: "b1-grammar-past-continuous",
        source: "cefr",
        title: "Past continuous",
        titleFr: "Le passé continu : l'action en arrière-plan",
        minutes: 12,
        simple:
          "Le passé continu (was/were + verbe-ing) décrit une action en cours à un moment du passé : At 8 pm, I was studying. Souvent, une action courte au passé simple vient l'interrompre : I was cooking when she called.",
        deep:
          "Pense à une scène de film : le passé continu est le décor (It was raining, people were running), le passé simple est l'événement (suddenly, the phone rang). Avec while, on met généralement le passé continu ; avec when + action courte, le passé simple. Deux actions longues simultanées prennent toutes les deux le continu : While I was reading, my sister was listening to music.",
        structure: [
          "Sujet + was/were + verbe-ing → She was sleeping at midnight.",
          "Interruption : passé continu + when + passé simple → I was walking when I saw her.",
          "Simultanéité : While + passé continu, passé continu.",
          "Question : Was/Were + sujet + verbe-ing ? → Were you listening?",
        ],
        examples: [
          { en: "At nine o'clock, we were having dinner.", fr: "À neuf heures, nous étions en train de dîner." },
          { en: "I was reading when the phone rang.", fr: "Je lisais quand le téléphone a sonné." },
          { en: "While she was cooking, he was setting the table.", fr: "Pendant qu'elle cuisinait, il mettait la table." },
          { en: "It was raining, so we stayed at home.", fr: "Il pleuvait, alors nous sommes restés à la maison." },
        ],
        mistakes: [
          { wrong: "I was cook when she called.", right: "I was cooking when she called.", why: "Après was, le verbe prend -ing." },
          { wrong: "They was playing football.", right: "They were playing football.", why: "They → were." },
          { wrong: "When I was seeing her, I smiled.", right: "When I saw her, I smiled.", why: "L'événement ponctuel se met au passé simple." },
        ],
        exercises: [
          q("b1-pc-1", "grammar", "I ___ a shower when you called.", ["was having", "have", "has"], 0, "Action en cours interrompue → passé continu."),
          q("b1-pc-2", "grammar", "While we ___ , it started to snow.", ["walk", "were walking", "walks"], 1, "While + passé continu."),
          q("b1-pc-3", "grammar", "She was reading ___ her brother was playing.", ["while", "when suddenly", "because of"], 0, "Deux actions simultanées → while."),
          q("b1-pc-4", "grammar", "At midnight, they ___ .", ["were sleeping", "sleep", "sleeps"], 0, "Moment précis du passé, action en cours."),
        ],
      },
      {
        id: "b1-grammar-present-perfect",
        source: "cefr",
        title: "Present perfect",
        titleFr: "Le present perfect : le passé lié au présent",
        minutes: 18,
        simple:
          "Le present perfect (have/has + participe passé) relie le passé au présent : I have visited London (expérience, sans date précise). Dès qu'on donne une date passée précise, on repasse au passé simple : I visited London in 2023.",
        deep:
          "Trois usages clés : l'expérience (Have you ever tried sushi?), le résultat présent (I have lost my keys — je ne les ai toujours pas), et la durée jusqu'à maintenant avec for/since (She has lived here since 2020 / for five years). Marqueurs : ever, never, already, just, yet, recently. Attention : since + point de départ (since Monday), for + durée (for two weeks). Le participe passé des irréguliers s'apprend : go-went-gone, see-saw-seen, write-wrote-written.",
        structure: [
          "Sujet + have/has + participe passé → We have finished.",
          "Expérience : Have you ever + participe ? → Have you ever flown?",
          "Durée : for + durée / since + départ → for a year / since 2022.",
          "Négation : haven't/hasn't + participe ; yet en fin de phrase.",
        ],
        examples: [
          { en: "I have just finished my homework.", fr: "Je viens de terminer mes devoirs." },
          { en: "She has lived in this town since 2019.", fr: "Elle habite dans cette ville depuis 2019." },
          { en: "Have you ever travelled by plane?", fr: "As-tu déjà voyagé en avion ?" },
          { en: "They haven't arrived yet.", fr: "Ils ne sont pas encore arrivés." },
        ],
        mistakes: [
          { wrong: "I have seen her yesterday.", right: "I saw her yesterday.", why: "Yesterday = date précise → passé simple." },
          { wrong: "She has lived here since five years.", right: "She has lived here for five years.", why: "For + durée ; since + point de départ." },
          { wrong: "He have finished.", right: "He has finished.", why: "He/she/it → has." },
        ],
        exercises: [
          q("b1-pp-1", "grammar", "I ___ my keys! I can't open the door.", ["have lost", "lose yesterday", "loses"], 0, "Résultat présent → present perfect."),
          q("b1-pp-2", "grammar", "She has studied English ___ 2021.", ["for", "since", "from"], 1, "Since + année de départ."),
          q("b1-pp-3", "grammar", "Have you ___ eaten Moroccan couscous?", ["ever", "yet", "since"], 0, "Ever dans les questions d'expérience."),
          q("b1-pp-4", "grammar", "We visited the museum ___ .", ["already", "last week", "ever"], 1, "Last week impose le passé simple, déjà utilisé ici."),
        ],
      },
      {
        id: "b1-grammar-future",
        source: "cefr",
        title: "Future forms",
        titleFr: "Exprimer le futur : will, going to, présent continu",
        minutes: 14,
        simple:
          "L'anglais a plusieurs futurs : will pour les décisions spontanées et les promesses, going to pour les projets décidés, et le présent continu pour les rendez-vous fixés.",
        deep:
          "Compare : « The phone is ringing! — I'll answer it » (décision immédiate) ; « We are going to travel in July » (projet déjà décidé) ; « I am meeting Sara at six » (rendez-vous organisé). Will sert aussi aux prédictions (It will rain tomorrow) et aux offres (I'll help you). Après when/if dans les subordonnées de temps, on utilise le présent, pas will : When I arrive, I will call you.",
        structure: [
          "Décision/promesse : will + verbe → I'll help you.",
          "Projet décidé : be going to + verbe → She is going to study medicine.",
          "Rendez-vous : présent continu → We are leaving at dawn.",
          "Prédiction : will probably + verbe → It will probably be sunny.",
        ],
        examples: [
          { en: "I will call you when I arrive.", fr: "Je t'appellerai quand j'arriverai." },
          { en: "They are going to build a new library.", fr: "Ils vont construire une nouvelle bibliothèque." },
          { en: "I am meeting my teacher tomorrow morning.", fr: "Je rencontre mon professeur demain matin." },
          { en: "Don't worry, I won't be late.", fr: "Ne t'inquiète pas, je ne serai pas en retard." },
        ],
        mistakes: [
          { wrong: "When I will arrive, I will call you.", right: "When I arrive, I will call you.", why: "Après when, présent simple, pas will." },
          { wrong: "She going to travel soon.", right: "She is going to travel soon.", why: "Going to exige be conjugué." },
          { wrong: "I will to help you.", right: "I will help you.", why: "Après will, verbe sans to." },
        ],
        exercises: [
          q("b1-fu-1", "grammar", "The bag looks heavy. I ___ carry it for you.", ["will", "am going yesterday", "carry"], 0, "Offre spontanée → will."),
          q("b1-fu-2", "grammar", "We have bought the tickets. We ___ travel in August.", ["will to", "are going to", "goes"], 1, "Projet décidé → going to."),
          q("b1-fu-3", "grammar", "I will text you when I ___ home.", ["will get", "get", "gets"], 1, "Après when → présent simple."),
          q("b1-fu-4", "grammar", "She ___ her friend at the station at six. (rendez-vous fixé)", ["is meeting", "meet yesterday", "meets always"], 0, "Rendez-vous organisé → présent continu."),
        ],
      },
    ],
    listening: {
      id: "b1-listening-abroad",
      source: "complement",
      title: "Studying abroad",
      contextFr: "Liam prépare un semestre au Canada. Écoute et réponds.",
      audioKey: "b1-listening",
      lang: "en-GB",
      questions: [
        q("b1-lis-1", "listening", "What has Liam already done?", ["He has travelled to Canada.", "He has applied to a university in Canada.", "He has finished his studies."], 1, "« I have already applied to a university in Canada. »"),
        q("b1-lis-2", "listening", "Since when has he been preparing his application?", ["Since January", "Since last week", "Since yesterday"], 0, "« I have been preparing my application since January. »"),
        q("b1-lis-3", "listening", "Why did he choose Canada?", ["For the weather", "To improve his English in an English-speaking environment", "Because his family lives there"], 1, "« I have always wanted to improve my English in a real English-speaking environment. »"),
        q("b1-lis-4", "listening", "What is Emma going to do?", ["Travel to Canada too", "Take an online course", "Stop studying"], 1, "« I am going to take an online course »"),
      ],
      difficult: [
        { word: "abroad", fr: "à l'étranger" },
        { word: "apply", fr: "poser sa candidature" },
        { word: "environment", fr: "environnement / milieu" },
      ],
    },
    reading: {
      id: "b1-reading-garden",
      source: "complement",
      title: "Learning is a garden",
      introFr: "Une métaphore pour comprendre l'apprentissage des langues.",
      audioKey: "b1-reading",
      questions: [
        q("b1-read-1", "reading", "What are the « seeds » in the text?", ["Real flowers", "A few words and simple sentences", "Books"], 1, "« you plant small seeds: a few words, simple sentences… »"),
        q("b1-read-2", "reading", "Why do many learners give up?", ["Because nothing seems to change at first", "Because it is too expensive", "Because teachers are strict"], 0, "« Nothing seems to change for a while, and many learners give up at this stage. »"),
        q("b1-read-3", "reading", "What is the secret of success, according to the text?", ["Talent", "Patience, regularity and curiosity", "Money"], 1, "« The secret is not talent; it is patience, regularity, and curiosity. »"),
        q("b1-read-4", "reading", "What is the main idea?", ["Gardening is difficult", "Language learning needs regular practice over time", "Conversations are impossible"], 1, "Idée principale : la pratique régulière fait grandir la langue, comme un jardin."),
      ],
      glossary: [
        { word: "seed", fr: "graine", def: "the small thing a plant grows from" },
        { word: "give up", fr: "abandonner", def: "to stop trying" },
        { word: "regularity", fr: "régularité", def: "doing something often, without long breaks" },
        { word: "curiosity", fr: "curiosité", def: "the desire to learn new things" },
      ],
    },
    speaking: {
      id: "b1-speaking-experience",
      source: "complement",
      title: "My experience and my plans",
      audioKey: "b1-speaking",
      phrases: [
        "I have been learning English for several months, and I have already made real progress.",
        "In the future, I would like to travel, meet new people, and use English in my career.",
      ],
      topics: [
        "Raconte une expérience marquante : I have never… / I have already…",
        "Présente tes projets pour l'année prochaine (going to / will).",
        "Donne ton opinion : In my opinion… because…",
      ],
      sounds: [
        { label: "L'accent de phrase", tip: "Accentue les mots importants (noms, verbes) et réduis les petits mots.", words: ["I have LEARNED a LOT", "in the FUTURE"] },
        { label: "Le son /ɜː/ de learn, work, first", tip: "Bouche détendue, son long au centre : learn, work, first.", words: ["learn", "work", "first"] },
      ],
    },
    writing: {
      id: "b1-writing-opinion",
      source: "complement",
      title: "My opinion paragraph",
      promptFr: "Écris un paragraphe d'opinion : « Apprendre l'anglais est important pour mon avenir. » Donne deux raisons avec des exemples. (80 mots minimum)",
      promptEn: "Write an opinion paragraph: 'Learning English is important for my future.' Give two reasons with examples.",
      minWords: 80,
      model:
        "In my opinion, learning English is essential for my future. First of all, English opens the door to many universities and jobs, because it is the language of science and international communication. For example, most research articles are published in English. Secondly, English allows me to travel and meet people from different cultures. I have already made friends online thanks to English. For these reasons, I study a little every day, and I believe my efforts will change my life.",
      checklist: [
        "J'ai annoncé mon opinion dès la première phrase.",
        "J'ai donné deux raisons (First of all… Secondly…).",
        "J'ai ajouté au moins un exemple (For example…).",
        "J'ai conclu avec For these reasons… / In conclusion…",
      ],
      reformulations: [
        q("b1-wr-1", "writing", "Choisis la formulation la plus naturelle :", ["I think English is important because reasons.", "In my opinion, English is important for my future.", "English important future me."], 1, "In my opinion + phrase complète."),
        q("b1-wr-2", "writing", "Pour ajouter une deuxième raison :", ["Secondly, …", "Yesterday, …", "Finally yesterday, …"], 0, "Secondly introduit la deuxième raison."),
      ],
    },
    examMinutes: 20,
    exam: [
      q("b1-ex-1", "grammar", "I was cooking when she ___ .", ["calls", "called", "call"], 1, "Événement court → passé simple."),
      q("b1-ex-2", "grammar", "She has lived here ___ five years.", ["since", "for", "from"], 1, "For + durée."),
      q("b1-ex-3", "grammar", "Have you ever ___ by plane?", ["travel", "travelled", "travelling"], 1, "Have + participe passé."),
      q("b1-ex-4", "vocabulary", "« Abandonner » en anglais :", ["give up", "give back", "give in to"], 0, "Give up = abandonner."),
      q("b1-ex-5", "grammar", "I ___ help you with your bags.", ["will", "am yesterday", "helps"], 0, "Offre spontanée → will."),
      q("b1-ex-6", "reading", "« The secret is not talent » signifie :", ["Le secret n'est pas le talent", "Le talent est un secret", "Il n'y a aucun secret"], 0, "Traduction littérale correcte."),
      q("b1-ex-7", "grammar", "They haven't finished ___ .", ["already", "yet", "ever"], 1, "Yet en fin de phrase négative."),
      q("b1-ex-8", "vocabulary", "Le participe passé de « write » :", ["wrote", "written", "writing"], 1, "Write-wrote-written."),
      q("b1-ex-9", "grammar", "While I ___ , my sister was listening to music.", ["was reading", "read yesterday", "reads"], 0, "While + passé continu."),
      q("b1-ex-10", "listening", "« Studying abroad » signifie :", ["Étudier à la maison", "Étudier à l'étranger", "Étudier en ligne"], 1, "Abroad = à l'étranger."),
    ],
  },
  {
    id: "level-b2",
    code: "B2",
    name: "Intermédiaire avancé",
    tagline: "Argumenter, nuancer et comprendre des textes plus complexes.",
    objectives: [
      "Je peux comprendre les idées principales de textes complexes.",
      "Je peux argumenter et défendre un point de vue avec des raisons.",
      "Je peux interagir avec aisance avec des locuteurs natifs.",
      "Je peux écrire un texte clair et détaillé sur des sujets variés.",
    ],
    grammar: [
      {
        id: "b2-grammar-modals",
        source: "cefr",
        title: "Modal verbs",
        titleFr: "Les verbes modaux : can, must, should, might…",
        minutes: 14,
        simple:
          "Les modaux expriment la capacité (can), l'obligation (must), le conseil (should), la permission (may) et la probabilité (might). Ils sont toujours suivis du verbe sans to : You should rest.",
        deep:
          "Nuances importantes : must = obligation forte venant de celui qui parle ; have to = obligation externe (règles) ; mustn't = interdiction, alors que don't have to = absence d'obligation. Should donne un conseil, ought to est plus formel. Pour le passé : could (capacité générale), was able to (réussite ponctuelle), should have + participe (regret : You should have told me). Might/may/could expriment des degrés de probabilité décroissants.",
        structure: [
          "Modal + verbe de base → She can speak three languages.",
          "Conseil : should / shouldn't → You shouldn't worry.",
          "Interdiction ≠ absence d'obligation : mustn't / don't have to.",
          "Regret : should have + participe passé → I should have studied more.",
        ],
        examples: [
          { en: "You must wear a seat belt in the car.", fr: "Tu dois porter ta ceinture en voiture." },
          { en: "She might come to the meeting tomorrow.", fr: "Elle viendra peut-être à la réunion demain." },
          { en: "You don't have to pay; it is free.", fr: "Tu n'es pas obligée de payer ; c'est gratuit." },
          { en: "I should have revised earlier.", fr: "J'aurais dû réviser plus tôt." },
        ],
        mistakes: [
          { wrong: "You should to rest.", right: "You should rest.", why: "Après un modal, verbe sans to." },
          { wrong: "She cans speak English.", right: "She can speak English.", why: "Les modaux ne prennent jamais de -s." },
          { wrong: "You mustn't pay, it's free.", right: "You don't have to pay, it's free.", why: "Mustn't = interdiction ; ici, c'est une absence d'obligation." },
        ],
        exercises: [
          q("b2-mo-1", "grammar", "You ___ smoke in the hospital. It is forbidden.", ["mustn't", "don't have to", "might not"], 0, "Interdiction → mustn't."),
          q("b2-mo-2", "grammar", "She looks tired. She ___ rest.", ["should", "musts", "cans"], 0, "Conseil → should."),
          q("b2-mo-3", "grammar", "I ___ have called her, but I forgot. (regret)", ["should", "can", "must to"], 0, "Should have + participe = regret."),
          q("b2-mo-4", "grammar", "Take an umbrella; it ___ rain later.", ["might", "mustn't", "should to"], 0, "Probabilité → might."),
        ],
      },
      {
        id: "b2-grammar-conditionals",
        source: "cefr",
        title: "Conditionals",
        titleFr: "Les conditionnelles : if…",
        minutes: 16,
        simple:
          "Les conditionnelles relient une condition à un résultat. Type 1 (réel) : If it rains, we will stay home. Type 2 (imaginaire) : If I had money, I would travel. Type 3 (passé regretté) : If I had studied, I would have passed.",
        deep:
          "Le type 0 exprime les vérités générales : If you heat ice, it melts. Le type 2 sert aussi aux conseils polis : If I were you, I would rest (were pour toutes les personnes). Unless = if not : Unless you hurry, we will be late. Provided that / as long as insistent sur la condition. Attention : jamais de will dans la partie en if (sauf politesse : If you will wait here…).",
        structure: [
          "Type 0 : If + présent, présent → If it rains, the ground gets wet.",
          "Type 1 : If + présent, will + verbe → If you study, you will succeed.",
          "Type 2 : If + passé, would + verbe → If I were rich, I would help others.",
          "Type 3 : If + had + participe, would have + participe.",
        ],
        examples: [
          { en: "If it rains tomorrow, we will stay at home.", fr: "S'il pleut demain, nous resterons à la maison." },
          { en: "If I had more time, I would read every day.", fr: "Si j'avais plus de temps, je lirais tous les jours." },
          { en: "If she had left earlier, she would have caught the train.", fr: "Si elle était partie plus tôt, elle aurait attrapé le train." },
          { en: "Unless you practise, you won't progress.", fr: "Si tu ne pratiques pas, tu ne progresseras pas." },
        ],
        mistakes: [
          { wrong: "If I will have money, I will travel.", right: "If I have money, I will travel.", why: "Pas de will après if (type 1)." },
          { wrong: "If I was you, I would rest.", right: "If I were you, I would rest.", why: "If I were you est la forme figée du conseil." },
          { wrong: "If she had studied, she would pass.", right: "If she had studied, she would have passed.", why: "Type 3 : would have + participe." },
        ],
        exercises: [
          q("b2-cd-1", "grammar", "If you ___ hard, you will pass the exam.", ["study", "will study", "studied yesterday"], 0, "Type 1 : if + présent."),
          q("b2-cd-2", "grammar", "If I ___ a bird, I would fly over the mountains.", ["am", "were", "will be"], 1, "Type 2 imaginaire : If I were…"),
          q("b2-cd-3", "grammar", "If they had left earlier, they ___ the bus.", ["would catch", "would have caught", "will catch"], 1, "Type 3 : would have + participe."),
          q("b2-cd-4", "grammar", "___ you hurry, we will be late.", ["Unless", "If not hurry", "Provided"], 0, "Unless = si… ne pas."),
        ],
      },
      {
        id: "b2-grammar-passive",
        source: "cefr",
        title: "Passive voice",
        titleFr: "La voix passive",
        minutes: 14,
        simple:
          "La voix passive met en avant l'action ou son résultat plutôt que l'auteur : The library was built in 1990. Elle se forme avec be + participe passé, au temps voulu.",
        deep:
          "On utilise le passif quand l'auteur est inconnu, évident ou sans importance (My bike was stolen), et dans les textes formels et scientifiques. L'auteur peut être ajouté avec by : The novel was written by a young author. Tous les temps sont possibles : is made, was made, has been made, will be made, is being made. Attention aux verbes à deux compléments : She was given a prize.",
        structure: [
          "Présent : am/is/are + participe → English is spoken here.",
          "Passé : was/were + participe → The house was built in 1980.",
          "Present perfect : has/have been + participe → It has been repaired.",
          "Auteur : by + nom → written by Shakespeare.",
        ],
        examples: [
          { en: "This bridge was built fifty years ago.", fr: "Ce pont a été construit il y a cinquante ans." },
          { en: "The results will be announced tomorrow.", fr: "Les résultats seront annoncés demain." },
          { en: "My phone has been repaired.", fr: "Mon téléphone a été réparé." },
          { en: "Arabic is spoken in many countries.", fr: "L'arabe est parlé dans de nombreux pays." },
        ],
        mistakes: [
          { wrong: "The house built in 1980.", right: "The house was built in 1980.", why: "Il faut be conjugué + participe passé." },
          { wrong: "English is speak here.", right: "English is spoken here.", why: "Participe passé de speak : spoken." },
          { wrong: "The letter was wrote by her.", right: "The letter was written by her.", why: "Write-wrote-written : participe = written." },
        ],
        exercises: [
          q("b2-pa-1", "grammar", "The museum ___ in 1900.", ["built", "was built", "builds"], 1, "Passif au passé : was built."),
          q("b2-pa-2", "grammar", "These cars ___ in Japan.", ["are made", "makes", "made yesterday only"], 0, "Passif au présent pluriel : are made."),
          q("b2-pa-3", "grammar", "The report has ___ finished.", ["be", "been", "being yesterday"], 1, "Has been + participe."),
          q("b2-pa-4", "grammar", "The song was written ___ a young artist.", ["from", "by", "with"], 1, "L'auteur du passif s'introduit par by."),
        ],
      },
    ],
    listening: {
      id: "b2-listening-technology",
      source: "complement",
      title: "Technology in education",
      contextFr: "Une émission de radio sur la technologie à l'école. Écoute l'argumentation.",
      audioKey: "b2-listening",
      lang: "en-GB",
      questions: [
        q("b2-lis-1", "listening", "What is Liam's main opinion?", ["Technology should replace teachers.", "Technology should support teachers, not replace them.", "Schools should ban technology."], 1, "« technology should support teachers, not replace them »"),
        q("b2-lis-2", "listening", "What happens if schools invest only in devices?", ["Results are often disappointing.", "Students always succeed.", "Teachers become unnecessary."], 0, "« If schools invest only in devices, the results are often disappointing. »"),
        q("b2-lis-3", "listening", "What can a well-designed platform do?", ["Replace all books", "Adapt to each learner", "Give diplomas"], 1, "« A well-designed platform can adapt to each learner »"),
        q("b2-lis-4", "listening", "What is the real question, according to Emma?", ["Whether to use technology", "How to use technology wisely", "How much technology costs"], 1, "« the real question is not whether we should use technology, but how we should use it wisely »"),
      ],
      difficult: [
        { word: "whereas", fr: "alors que / tandis que" },
        { word: "provided that", fr: "à condition que" },
        { word: "purpose", fr: "but / objectif" },
      ],
    },
    reading: {
      id: "b2-reading-cities",
      source: "complement",
      title: "Green cities",
      introFr: "Un article argumentatif sur les espaces verts en ville.",
      audioKey: "b2-reading",
      questions: [
        q("b2-read-1", "reading", "How are green spaces often presented?", ["As essential", "As a luxury", "As dangerous"], 1, "« Green spaces are often presented as a luxury »"),
        q("b2-read-2", "reading", "Which benefit is NOT mentioned?", ["Reducing air pollution", "Lowering summer temperatures", "Increasing car traffic"], 2, "Le texte cite pollution, température et rencontres, pas la circulation."),
        q("b2-read-3", "reading", "What do urban planners argue?", ["Neighbourhoods should be designed around nature", "Parks should be removed", "Cities should grow faster"], 0, "« every new neighbourhood should be designed around nature »"),
        q("b2-read-4", "reading", "Children who play outside regularly…", ["concentrate better at school", "sleep less", "read fewer books"], 0, "« children who play outside regularly tend to concentrate better at school »"),
      ],
      glossary: [
        { word: "liveable", fr: "où il fait bon vivre", def: "pleasant and suitable to live in" },
        { word: "neighbourhood", fr: "quartier", def: "an area of a town where people live" },
        { word: "in spite of", fr: "malgré", def: "despite; without being stopped by" },
        { word: "tend to", fr: "avoir tendance à", def: "to usually do or be something" },
      ],
    },
    speaking: {
      id: "b2-speaking-opinion",
      source: "complement",
      title: "Defend your point of view",
      audioKey: "b2-speaking",
      phrases: [
        "In my opinion, education should prepare students for real life, not only for examinations.",
        "If schools encouraged curiosity and creativity, young people would become more confident and independent.",
      ],
      topics: [
        "La technologie aide-t-elle vraiment à apprendre ? Argumente avec des exemples.",
        "Vaut-il mieux vivre en ville ou à la campagne ? Compare et nuance.",
        "Présente un projet qui améliorerait ton université.",
      ],
      sounds: [
        { label: "Les liaisons (linking)", tip: "Relie la consonne finale à la voyelle suivante : an_apple, first_of_all.", words: ["an apple", "first of all", "in my opinion"] },
        { label: "L'intonation des questions", tip: "Questions fermées : voix qui monte ; questions en wh- : voix qui descend.", words: ["Are you ready?", "Where do you live?"] },
      ],
    },
    writing: {
      id: "b2-writing-essay",
      source: "complement",
      title: "Argumentative essay",
      promptFr: "Essai argumentatif : « La technologie a-t-elle amélioré l'éducation ? » Introduction, deux arguments, un contre-argument nuancé, conclusion. (150 mots minimum)",
      promptEn: "Write an argumentative essay: 'Has technology improved education?'",
      minWords: 150,
      model:
        "Technology has transformed education in ways that would have been unimaginable a generation ago. In my view, its overall impact is positive, provided that it is used with a clear pedagogical purpose.\n\nFirstly, digital platforms give students access to resources that were once reserved for a privileged few. A learner in a small town can now watch lectures from world-class universities and practise a language with native speakers. Moreover, well-designed applications adapt to each student's level, which a printed textbook cannot do.\n\nAdmittedly, technology also creates distractions, and some students spend more time on social media than on their studies. However, this is an argument for teaching digital discipline, not for rejecting the tools themselves.\n\nIn conclusion, technology improves education when it supports teachers rather than replacing them. The question is not whether we should use it, but how wisely we can do so.",
      checklist: [
        "Introduction avec ma position claire.",
        "Deux arguments développés (Firstly… Moreover…).",
        "Un contre-argument nuancé (Admittedly… However…).",
        "Conclusion qui reformule sans répéter mot pour mot.",
        "Connecteurs variés : provided that, whereas, in spite of…",
      ],
      reformulations: [
        q("b2-wr-1", "writing", "Pour introduire un contre-argument nuancé :", ["Admittedly, … However, …", "Yesterday, …", "Because of that yesterday, …"], 0, "Admittedly… However… est la structure de concession."),
        q("b2-wr-2", "writing", "Reformulation correcte de « Les résultats seront annoncés demain » :", ["The results will be announced tomorrow.", "The results will announce tomorrow.", "The results announce tomorrow will."], 0, "Passif au futur : will be + participe."),
      ],
    },
    examMinutes: 25,
    exam: [
      q("b2-ex-1", "grammar", "You ___ enter; it is forbidden.", ["mustn't", "don't have to", "might"], 0, "Interdiction → mustn't."),
      q("b2-ex-2", "grammar", "If I ___ you, I would apologise.", ["was", "were", "am"], 1, "If I were you."),
      q("b2-ex-3", "grammar", "The bridge ___ in 1995.", ["built", "was built", "build"], 1, "Passif passé."),
      q("b2-ex-4", "vocabulary", "« Malgré » en anglais :", ["in spite of", "because of", "instead of"], 0, "In spite of = malgré."),
      q("b2-ex-5", "grammar", "If she had known, she ___ come.", ["would have", "will", "would"], 0, "Type 3 : would have + participe (come)."),
      q("b2-ex-6", "reading", "« Green spaces are presented as a luxury » signifie :", ["Les espaces verts sont présentés comme un luxe", "Les espaces verts sont interdits", "Les espaces verts coûtent cher à visiter"], 0, "Traduction correcte."),
      q("b2-ex-7", "grammar", "She ___ speak four languages.", ["cans", "can", "can to"], 1, "Modal sans -s ni to."),
      q("b2-ex-8", "vocabulary", "« Quartier » en anglais :", ["neighbourhood", "countryside", "harbour"], 0, "Neighbourhood = quartier."),
      q("b2-ex-9", "grammar", "Unless you ___ , you will miss the train.", ["hurry", "will hurry", "hurried yesterday"], 0, "Unless + présent."),
      q("b2-ex-10", "listening", "« Provided that students are guided » signifie :", ["À condition que les élèves soient guidés", "Parce que les élèves sont guidés", "Bien que les élèves soient guidés"], 0, "Provided that = à condition que."),
    ],
  },
  {
    id: "level-c1",
    code: "C1",
    name: "Avancé",
    tagline: "Précision, nuances et aisance académique et professionnelle.",
    objectives: [
      "Je peux comprendre des textes longs et exigeants, y compris l'implicite.",
      "Je peux m'exprimer couramment et spontanément, sans chercher mes mots.",
      "Je peux utiliser la langue avec souplesse dans des contextes sociaux, académiques et professionnels.",
      "Je peux produire un texte clair, bien structuré et détaillé sur des sujets complexes.",
    ],
    grammar: [
      {
        id: "c1-grammar-reported",
        source: "cefr",
        title: "Reported speech",
        titleFr: "Le discours rapporté",
        minutes: 16,
        simple:
          "Le discours rapporté transmet les paroles de quelqu'un : « I am tired » → She said (that) she was tired. Les temps reculent d'un cran (backshift) et les pronoms s'adaptent.",
        deep:
          "Correspondances : présent → passé, passé → past perfect, will → would, can → could. Les marqueurs de temps changent aussi : today → that day, tomorrow → the next day, here → there. Say vs tell : say something (to someone), tell someone something. Les questions rapportées perdent l'inversion : « Where do you live? » → He asked where I lived. Les verbes introducteurs nuancés enrichissent le style : claim, admit, deny, suggest, warn, remind.",
        structure: [
          "She said (that) + proposition au passé → She said she was busy.",
          "Tell + personne : He told me he would come.",
          "Question rapportée : asked + if/wh- + sujet + verbe → He asked if I was ready.",
          "Ordre rapporté : told/asked + personne + to + verbe.",
        ],
        examples: [
          { en: "She said that she had finished the report.", fr: "Elle a dit qu'elle avait terminé le rapport." },
          { en: "He asked me where I had studied.", fr: "Il m'a demandé où j'avais étudié." },
          { en: "They admitted that they had made a mistake.", fr: "Ils ont admis avoir fait une erreur." },
          { en: "The teacher reminded us to revise the vocabulary.", fr: "Le professeur nous a rappelé de réviser le vocabulaire." },
        ],
        mistakes: [
          { wrong: "She said me she was tired.", right: "She told me she was tired.", why: "Say ne prend pas de complément de personne direct ; tell, oui." },
          { wrong: "He asked where did I live.", right: "He asked where I lived.", why: "Pas d'inversion dans la question rapportée." },
          { wrong: "She said she will come tomorrow. (rapporté le lendemain)", right: "She said she would come the next day.", why: "Backshift : will → would, tomorrow → the next day." },
        ],
        exercises: [
          q("c1-rs-1", "grammar", "« I have finished », she said. → She said she ___ .", ["has finished", "had finished", "finish"], 1, "Present perfect → past perfect."),
          q("c1-rs-2", "grammar", "He ___ me that he would be late.", ["said", "told", "spoke"], 1, "Tell + personne."),
          q("c1-rs-3", "grammar", "She asked ___ I was ready.", ["that", "if", "did"], 1, "Question fermée rapportée → if."),
          q("c1-rs-4", "grammar", "They denied ___ the money.", ["to take", "taking", "take"], 1, "Deny + verbe-ing."),
        ],
      },
      {
        id: "c1-grammar-relative",
        source: "cefr",
        title: "Relative clauses",
        titleFr: "Les propositions relatives",
        minutes: 14,
        simple:
          "Les relatives précisent un nom : The book which I bought yesterday is fascinating. Who pour les personnes, which pour les choses, that pour les deux (en relative déterminative), whose pour la possession, where pour les lieux.",
        deep:
          "Distingue les relatives déterminatives (sans virgules, information essentielle : The students who revised passed) des explicatives (entre virgules, information supplémentaire : My sister, who lives in Rabat, is a doctor — jamais that dans ce cas). Le pronom relatif peut être omis quand il est complément : The film (that) we watched was moving. Les prépositions formelles se placent avant which/whom : the topic on which she wrote.",
        structure: [
          "Personnes : who / whom / whose → the woman who called.",
          "Choses : which / that → the house which we visited.",
          "Explicative entre virgules, jamais that → Paris, which I love, …",
          "Lieu/temps : where / when → the town where I was born.",
        ],
        examples: [
          { en: "The researcher whose work we read won a prize.", fr: "La chercheuse dont nous avons lu les travaux a gagné un prix." },
          { en: "This is the library where I study every evening.", fr: "C'est la bibliothèque où j'étudie chaque soir." },
          { en: "Her latest novel, which was published in March, is already a bestseller.", fr: "Son dernier roman, publié en mars, est déjà un best-seller." },
          { en: "The advice that she gave me changed my life.", fr: "Le conseil qu'elle m'a donné a changé ma vie." },
        ],
        mistakes: [
          { wrong: "My brother, that lives abroad, called me.", right: "My brother, who lives abroad, called me.", why: "Jamais that dans une relative explicative entre virgules." },
          { wrong: "The woman which helped me was kind.", right: "The woman who helped me was kind.", why: "Who pour les personnes." },
          { wrong: "The book who I bought is great.", right: "The book which/that I bought is great.", why: "Which/that pour les choses." },
        ],
        exercises: [
          q("c1-rc-1", "grammar", "The student ___ essay won the prize is my friend.", ["who", "whose", "which"], 1, "Possession → whose."),
          q("c1-rc-2", "grammar", "Rabat, ___ is the capital, is a beautiful city.", ["that", "which", "who"], 1, "Relative explicative → which, jamais that."),
          q("c1-rc-3", "grammar", "This is the café ___ we first met.", ["which", "where", "whose"], 1, "Lieu → where."),
          q("c1-rc-4", "grammar", "The film ___ we watched last night was moving. (pronom omissible)", ["who", "that", "whose"], 1, "That complément, omissible."),
        ],
      },
      {
        id: "c1-grammar-articles-prepositions",
        source: "cefr",
        title: "Articles & prepositions",
        titleFr: "Articles et prépositions : la précision",
        minutes: 16,
        simple:
          "A/an pour une première mention ou une catégorie, the pour ce qui est connu ou unique, et aucun article pour les généralités : Life is beautiful, mais The life of a student is busy.",
        deep:
          "Pièges classiques pour les francophones : pas d'article devant les noms abstraits généraux (honesty, education), les langues (I speak English), les repas (have breakfast), ni devant school/university quand on y va pour leur fonction (go to school vs go to the school to meet the director). The devant les superlatifs, les instruments (play the piano), les rivières et océans. Prépositions : depend on, interested in, good at, responsible for, similar to, different from, married to, afraid of. Ces collocations s'apprennent en blocs.",
        structure: [
          "Première mention : a/an → I saw a film. The film was great.",
          "Généralités : Ø → Knowledge is power.",
          "Unique/superlatif : the → the sun, the best.",
          "Collocations : depend on, interested in, good at, afraid of.",
        ],
        examples: [
          { en: "Education is the key to freedom.", fr: "L'éducation est la clé de la liberté. (généralité : pas d'article)" },
          { en: "She is interested in linguistics and good at languages.", fr: "Elle s'intéresse à la linguistique et elle est douée pour les langues." },
          { en: "The report depends on the data we collected.", fr: "Le rapport dépend des données que nous avons recueillies." },
          { en: "He plays the piano beautifully.", fr: "Il joue magnifiquement du piano." },
        ],
        mistakes: [
          { wrong: "The life is beautiful.", right: "Life is beautiful.", why: "Généralité abstraite : aucun article." },
          { wrong: "She is interested by music.", right: "She is interested in music.", why: "Collocation fixe : interested in." },
          { wrong: "It depends of the weather.", right: "It depends on the weather.", why: "Depend on, jamais of." },
        ],
        exercises: [
          q("c1-ap-1", "grammar", "___ honesty is a precious quality.", ["The", "A", "— (aucun article)"], 2, "Nom abstrait en généralité → Ø."),
          q("c1-ap-2", "grammar", "She is responsible ___ the project.", ["of", "for", "to"], 1, "Responsible for."),
          q("c1-ap-3", "grammar", "He is the ___ student in the faculty.", ["better", "best", "good"], 1, "The + superlatif."),
          q("c1-ap-4", "grammar", "I am afraid ___ spiders.", ["from", "of", "by"], 1, "Afraid of."),
        ],
      },
    ],
    listening: {
      id: "c1-listening-multilingual",
      source: "complement",
      title: "The multilingual mind",
      contextFr: "Un entretien avec un linguiste sur le multilinguisme. Repère les nuances et l'implicite.",
      audioKey: "c1-listening",
      lang: "en-GB",
      questions: [
        q("c1-lis-1", "listening", "What happens when people switch languages, according to Liam?", ["They merely translate words.", "They shift cultural frames.", "They forget their first language."], 1, "« they are not merely translating words; they are shifting cultural frames »"),
        q("c1-lis-2", "listening", "What is the strongest evidence he mentions?", ["Short experiments with adults", "Long-term studies following children over a decade", "Interviews with teachers"], 1, "« long-term studies in which children were followed over a decade »"),
        q("c1-lis-3", "listening", "Bilingual children outperformed their peers in…", ["mathematics", "tasks requiring mental flexibility", "sports"], 1, "« tasks requiring mental flexibility »"),
        q("c1-lis-4", "listening", "What should education policy do?", ["Treat languages as a problem", "Treat languages as an asset to cultivate", "Teach only one language"], 1, "« languages should be treated as an asset to be cultivated »"),
      ],
      difficult: [
        { word: "merely", fr: "simplement / seulement" },
        { word: "sceptical", fr: "sceptique" },
        { word: "asset", fr: "atout / richesse" },
        { word: "outperform", fr: "surpasser / faire mieux que" },
      ],
    },
    reading: {
      id: "c1-reading-creativity",
      source: "complement",
      title: "Creativity is a discipline",
      introFr: "Un texte d'opinion nuancé sur la créativité.",
      audioKey: "c1-reading",
      questions: [
        q("c1-read-1", "reading", "What does the author challenge?", ["The idea that creativity is a mysterious gift for a few", "The value of art", "The role of schools"], 0, "« It is tempting to assume that creativity is a mysterious gift, reserved for a fortunate few. »"),
        q("c1-read-2", "reading", "What happens during long periods of effort?", ["Nothing at all", "Ideas are quietly rearranged beneath the surface", "People give up immediately"], 1, "« ideas are quietly rearranged beneath the surface »"),
        q("c1-read-3", "reading", "What distinguishes original creators?", ["Sudden flashes of genius", "Willingness to stay with a problem", "Wealth"], 1, "« the willingness to remain with a problem long after others have abandoned it »"),
        q("c1-read-4", "reading", "The author's conclusion is that creativity is…", ["a talent", "a discipline", "an accident"], 1, "« creativity is less a talent than a discipline »"),
      ],
      glossary: [
        { word: "sustained", fr: "soutenu / prolongé", def: "continuing for a long time" },
        { word: "fruitless", fr: "infructueux", def: "producing no useful result" },
        { word: "beneath the surface", fr: "sous la surface / en profondeur", def: "hidden, not immediately visible" },
        { word: "willingness", fr: "volonté / disposition", def: "being ready and happy to do something" },
      ],
    },
    speaking: {
      id: "c1-speaking-nuance",
      source: "complement",
      title: "Speak with nuance",
      audioKey: "c1-speaking",
      phrases: [
        "What I find most compelling about learning languages is that it gradually transforms the way you perceive other cultures.",
        "The more you understand, the less you rely on stereotypes, and the richer your conversations become.",
      ],
      topics: [
        "Le multilinguisme change-t-il notre façon de penser ? Développe avec des exemples.",
        "Présente un sujet académique de ton choix en deux minutes, de façon structurée.",
        "Défends une position nuancée : It could be argued that… Nevertheless…",
      ],
      sounds: [
        { label: "Formes faibles (weak forms)", tip: "Les mots grammaticaux se réduisent : of → /əv/, to → /tə/, and → /ən/.", words: ["a cup of tea", "back to work", "this and that"] },
        { label: "Rythme et groupes de sens", tip: "Parle par groupes de sens avec de courtes pauses, pas mot à mot.", words: ["What I find most compelling / is that it transforms / the way we think"] },
      ],
    },
    writing: {
      id: "c1-writing-academic",
      source: "complement",
      title: "Academic essay",
      promptFr: "Essai académique : « Le multilinguisme est un atout pour l'éducation. » Discute de façon nuancée, avec concessions et exemples. (200 mots minimum)",
      promptEn: "Write an academic essay discussing whether multilingualism is an asset in education.",
      minWords: 200,
      model:
        "It is often assumed that speaking several languages is simply a practical skill. Yet research increasingly suggests that multilingualism reshapes the mind itself, which has profound implications for education.\n\nTo begin with, bilingual speakers constantly shift between cultural frames. When they describe the same event in two languages, their accounts differ in subtle ways, revealing that language guides attention. Furthermore, long-term studies have shown that children raised with two languages outperform their peers in tasks requiring mental flexibility. Such findings challenge the view that a second language is a burden to be managed.\n\nAdmittedly, multilingual education requires trained teachers and carefully designed materials, and poorly implemented programmes can indeed hinder progress. Nevertheless, these are arguments about implementation, not about the value of multilingualism itself.\n\nIn conclusion, languages should be treated as an asset to be cultivated rather than a problem to be solved. An education system that embraces multilingualism does not merely teach words; it broadens the way its students perceive the world.",
      checklist: [
        "Thèse nuancée dès l'introduction.",
        "Arguments appuyés par des exemples ou des recherches.",
        "Concession + réfutation (Admittedly… Nevertheless…).",
        "Vocabulaire académique précis (implications, whereas, furthermore…).",
        "Conclusion qui élève le propos sans le répéter.",
      ],
      reformulations: [
        q("c1-wr-1", "writing", "Reformulation académique de « Les langues sont utiles » :", ["Languages are an asset to be cultivated.", "Languages are good things.", "Languages useful very."], 0, "Registre académique précis."),
        q("c1-wr-2", "writing", "« Elle a admis avoir fait une erreur » :", ["She admitted making a mistake.", "She admitted to make yesterday mistake.", "She said me mistake."], 0, "Admit + verbe-ing."),
      ],
    },
    examMinutes: 30,
    exam: [
      q("c1-ex-1", "grammar", "She said she ___ the report the day before.", ["finishes", "had finished", "finish"], 1, "Backshift vers le past perfect."),
      q("c1-ex-2", "grammar", "The author ___ novel won the prize is Moroccan.", ["who", "whose", "which"], 1, "Possession → whose."),
      q("c1-ex-3", "grammar", "___ knowledge is power.", ["The", "A", "— (aucun article)"], 2, "Généralité abstraite → Ø."),
      q("c1-ex-4", "vocabulary", "« Un atout » en anglais académique :", ["an asset", "a burden", "a frame"], 0, "Asset = atout."),
      q("c1-ex-5", "grammar", "He asked me where I ___ .", ["did live", "lived", "live yesterday"], 1, "Question rapportée sans inversion, backshift."),
      q("c1-ex-6", "reading", "« Less a talent than a discipline » signifie :", ["Plus une discipline qu'un talent", "Ni talent ni discipline", "Un talent discipliné"], 0, "Less X than Y = moins X que Y."),
      q("c1-ex-7", "grammar", "She is interested ___ linguistics.", ["by", "in", "for"], 1, "Interested in."),
      q("c1-ex-8", "vocabulary", "« Sceptique » en anglais :", ["sceptical", "sustained", "subtle"], 0, "Sceptical = sceptique."),
      q("c1-ex-9", "grammar", "Paris, ___ I visited last year, is beautiful.", ["that", "which", "who"], 1, "Relative explicative → which."),
      q("c1-ex-10", "listening", "« Merely translating words » signifie :", ["Simplement traduire des mots", "Traduire avec difficulté", "Refuser de traduire"], 0, "Merely = simplement."),
    ],
  },
];

// ── Placement test (approximatif, non officiel) ──────────────────────────────
export interface PlacementQuestion extends Question {
  level: string;
}
const pq = (id: string, level: string, prompt: string, options: string[], answer: number, explain: string): PlacementQuestion => ({
  ...q(id, "grammar", prompt, options, answer, explain),
  level,
});

export const PLACEMENT: PlacementQuestion[] = [
  pq("pl-1", "A1", "I ___ Salima.", ["am", "is", "are"], 0, "I am."),
  pq("pl-2", "A1", "She ___ got a sister.", ["have", "has", "is"], 1, "She has got."),
  pq("pl-3", "A1", "They ___ English every day.", ["studies", "study", "studying"], 1, "They study."),
  pq("pl-4", "A2", "Look! The baby ___ .", ["smiles now always", "is smiling", "smile"], 1, "Présent continu."),
  pq("pl-5", "A2", "Yesterday we ___ to the market.", ["go", "went", "goes"], 1, "Passé simple de go."),
  pq("pl-6", "A2", "This bag is ___ than mine.", ["biggest", "bigger", "more big"], 1, "Comparatif : bigger than."),
  pq("pl-7", "B1", "I ___ my keys, I can't find them.", ["have lost", "lose yesterday", "losing"], 0, "Present perfect, résultat présent."),
  pq("pl-8", "B1", "She has lived here ___ 2020.", ["for", "since", "from"], 1, "Since + point de départ."),
  pq("pl-9", "B1", "I was reading when he ___ .", ["calls", "called", "call"], 1, "Interruption au passé simple."),
  pq("pl-10", "B2", "If I ___ rich, I would travel the world.", ["am", "were", "will be"], 1, "Conditionnel type 2."),
  pq("pl-11", "B2", "The bridge ___ in 1990.", ["built", "was built", "builds"], 1, "Voix passive."),
  pq("pl-12", "B2", "You ___ smoke here, it's forbidden.", ["mustn't", "don't have to", "might"], 0, "Interdiction."),
  pq("pl-13", "C1", "She said she ___ finished.", ["has", "had", "have"], 1, "Discours rapporté."),
  pq("pl-14", "C1", "The writer ___ book I read is famous.", ["who", "whose", "which"], 1, "Whose = dont."),
  pq("pl-15", "C1", "It depends ___ the weather.", ["of", "on", "from"], 1, "Depend on."),
];

// ── Vocabulary themes ────────────────────────────────────────────────────────
const w = (id: string, word: string, fr: string, def: string, example: string, level: string, synonym?: string): VocabWord => ({
  id, word, fr, def, example, level, synonym,
});

export const VOCAB_THEMES: VocabTheme[] = [
  { id: "voc-daily", source: "complement", name: "Vie quotidienne", nameEn: "Daily life", words: [
    w("v-daily-1", "breakfast", "petit-déjeuner", "the first meal of the day", "I have breakfast at seven.", "A1"),
    w("v-daily-2", "neighbour", "voisin(e)", "a person who lives near you", "Our neighbour is very kind.", "A2"),
    w("v-daily-3", "routine", "routine", "the things you do every day", "My morning routine helps me feel calm.", "A2", "habit"),
    w("v-daily-4", "errand", "course / commission", "a short trip to buy or do something", "I ran an errand at the market.", "B1"),
    w("v-daily-5", "household", "ménage / foyer", "the people living in one house", "Our household shares the chores.", "B2"),
    w("v-daily-6", "leisure", "loisirs", "free time for enjoyment", "Reading is my favourite leisure activity.", "B2", "free time"),
  ]},
  { id: "voc-family", source: "complement", name: "Famille", nameEn: "Family", words: [
    w("v-fam-1", "sister", "sœur", "a female sibling", "My sister studies medicine.", "A1"),
    w("v-fam-2", "grandmother", "grand-mère", "the mother of your parent", "We visit our grandmother every month.", "A1", "grandma"),
    w("v-fam-3", "relative", "parent / membre de la famille", "a member of your family", "All our relatives came to the wedding.", "A2"),
    w("v-fam-4", "childhood", "enfance", "the time when you are a child", "She had a happy childhood.", "B1"),
    w("v-fam-5", "upbringing", "éducation (familiale)", "the way a child is raised", "Her upbringing taught her generosity.", "C1"),
    w("v-fam-6", "generation", "génération", "people born around the same time", "Each generation faces new challenges.", "B2"),
  ]},
  { id: "voc-studies", source: "complement", name: "Études", nameEn: "Studies", words: [
    w("v-stu-1", "homework", "devoirs", "school work done at home", "I finish my homework before dinner.", "A1"),
    w("v-stu-2", "subject", "matière", "something you study", "English is my favourite subject.", "A1"),
    w("v-stu-3", "revise", "réviser", "to study again before an exam", "She revises a little every day.", "A2", "review"),
    w("v-stu-4", "assignment", "travail à rendre", "a piece of work given by a teacher", "The assignment is due on Friday.", "B1"),
    w("v-stu-5", "scholarship", "bourse d'études", "money given to support a student", "He won a scholarship to study abroad.", "B2"),
    w("v-stu-6", "curriculum", "programme scolaire", "the subjects taught in a course", "Languages are central to the curriculum.", "C1"),
  ]},
  { id: "voc-university", source: "complement", name: "Université", nameEn: "University", words: [
    w("v-uni-1", "library", "bibliothèque", "a place where you borrow books", "I study in the library every evening.", "A1"),
    w("v-uni-2", "lecture", "cours magistral", "a talk given by a teacher to many students", "The lecture starts at nine.", "B1"),
    w("v-uni-3", "degree", "diplôme universitaire", "a qualification from a university", "She is studying for a degree in biology.", "B1"),
    w("v-uni-4", "research", "recherche", "careful study to discover new facts", "Her research focuses on languages.", "B2"),
    w("v-uni-5", "faculty", "faculté / corps enseignant", "a department of a university, or its teachers", "The faculty organised a conference.", "B2"),
    w("v-uni-6", "thesis", "thèse / mémoire", "a long piece of writing for a degree", "He defended his thesis in June.", "C1"),
  ]},
  { id: "voc-work", source: "complement", name: "Travail", nameEn: "Work", words: [
    w("v-work-1", "job", "emploi / travail", "work you do to earn money", "She is looking for a job.", "A1"),
    w("v-work-2", "meeting", "réunion", "when people come together to discuss", "The meeting starts at ten.", "A2"),
    w("v-work-3", "career", "carrière", "the series of jobs in your life", "English will help my career.", "B1", "profession"),
    w("v-work-4", "deadline", "date limite", "the time by which something must be done", "The deadline is next Monday.", "B2"),
    w("v-work-5", "colleague", "collègue", "a person you work with", "My colleague helped me with the report.", "B2"),
    w("v-work-6", "entrepreneur", "entrepreneur(e)", "a person who starts a business", "The young entrepreneur opened a bakery.", "C1"),
  ]},
  { id: "voc-travel", source: "complement", name: "Voyage", nameEn: "Travel", words: [
    w("v-trav-1", "ticket", "billet", "a piece of paper that lets you travel", "I bought a train ticket.", "A1"),
    w("v-trav-2", "journey", "voyage / trajet", "travelling from one place to another", "The journey took three hours.", "A2", "trip"),
    w("v-trav-3", "abroad", "à l'étranger", "in or to a foreign country", "She dreams of studying abroad.", "B1"),
    w("v-trav-4", "luggage", "bagages", "bags you take when you travel", "Our luggage arrived late.", "B1", "baggage"),
    w("v-trav-5", "destination", "destination", "the place you are going to", "Marrakech is a popular destination.", "B2"),
    w("v-trav-6", "itinerary", "itinéraire", "a plan of a journey", "We planned our itinerary carefully.", "C1"),
  ]},
  { id: "voc-health", source: "complement", name: "Santé", nameEn: "Health", words: [
    w("v-health-1", "tired", "fatigué(e)", "feeling you need rest", "I am tired after the long day.", "A1"),
    w("v-health-2", "healthy", "en bonne santé / sain", "good for your body", "Fruit is a healthy snack.", "A2"),
    w("v-health-3", "exercise", "exercice physique", "activity to keep your body fit", "Regular exercise improves memory.", "A2", "workout"),
    w("v-health-4", "recover", "se rétablir", "to become well again", "She recovered quickly from the flu.", "B1"),
    w("v-health-5", "nutrition", "nutrition", "the food your body needs", "Good nutrition supports learning.", "B2"),
    w("v-health-6", "well-being", "bien-être", "feeling healthy and happy", "Sleep is essential for well-being.", "C1"),
  ]},
  { id: "voc-tech", source: "complement", name: "Technologie", nameEn: "Technology", words: [
    w("v-tech-1", "phone", "téléphone", "a device used to call and message", "Her phone is always with her.", "A1"),
    w("v-tech-2", "website", "site web", "pages of information on the internet", "The university website is useful.", "A2"),
    w("v-tech-3", "download", "télécharger", "to copy from the internet to your device", "You can download the audio file.", "A2"),
    w("v-tech-4", "device", "appareil", "a machine or tool, often electronic", "Each student has a device.", "B1"),
    w("v-tech-5", "platform", "plateforme", "a digital service or system", "This platform adapts to each learner.", "B2"),
    w("v-tech-6", "artificial intelligence", "intelligence artificielle", "computer systems that learn and reason", "Artificial intelligence is changing education.", "C1", "AI"),
  ]},
  { id: "voc-env", source: "complement", name: "Environnement", nameEn: "Environment", words: [
    w("v-env-1", "garden", "jardin", "an area where plants grow", "Their garden is full of roses.", "A1"),
    w("v-env-2", "weather", "temps (météo)", "rain, sun, wind and temperature", "The weather is sunny today.", "A1"),
    w("v-env-3", "pollution", "pollution", "dirty air, water or land", "Air pollution harms our health.", "B1"),
    w("v-env-4", "recycle", "recycler", "to use materials again", "We recycle paper and plastic.", "B1"),
    w("v-env-5", "sustainable", "durable / soutenable", "able to continue without harming the future", "Cities need sustainable transport.", "B2"),
    w("v-env-6", "biodiversity", "biodiversité", "the variety of living things", "Protecting biodiversity protects us all.", "C1"),
  ]},
  { id: "voc-emotions", source: "complement", name: "Émotions", nameEn: "Emotions", words: [
    w("v-emo-1", "happy", "heureux / heureuse", "feeling pleasure and contentment", "She is happy with her progress.", "A1", "glad"),
    w("v-emo-2", "proud", "fier / fière", "pleased about something you achieved", "I am proud of my sister.", "A2"),
    w("v-emo-3", "confident", "sûr(e) de soi", "feeling sure about yourself", "Practice makes you confident.", "B1"),
    w("v-emo-4", "grateful", "reconnaissant(e)", "thankful for something", "I am grateful for your help.", "B2", "thankful"),
    w("v-emo-5", "overwhelmed", "débordé(e) / submergé(e)", "feeling unable to cope with too much", "She felt overwhelmed before the exam.", "C1"),
    w("v-emo-6", "serene", "serein(e)", "calm and peaceful", "The garden feels serene in the morning.", "C1", "calm"),
  ]},
  { id: "voc-comm", source: "complement", name: "Communication", nameEn: "Communication", words: [
    w("v-comm-1", "message", "message", "words sent to someone", "I sent her a message.", "A1"),
    w("v-comm-2", "conversation", "conversation", "a talk between people", "We had a long conversation.", "A2"),
    w("v-comm-3", "opinion", "opinion / avis", "what you think about something", "In my opinion, reading is essential.", "B1", "view"),
    w("v-comm-4", "persuade", "persuader / convaincre", "to make someone agree with you", "She persuaded us with clear arguments.", "B2", "convince"),
    w("v-comm-5", "nuance", "nuance", "a small difference in meaning or feeling", "Advanced speakers express nuance.", "C1"),
    w("v-comm-6", "articulate", "s'exprimer clairement", "able to express ideas clearly", "She is an articulate speaker.", "C1"),
  ]},
  { id: "voc-society", source: "complement", name: "Société", nameEn: "Society", words: [
    w("v-soc-1", "town", "ville (petite)", "a place where people live, smaller than a city", "I live in a small town.", "A1"),
    w("v-soc-2", "community", "communauté", "people living or working together", "Our community helps each other.", "B1"),
    w("v-soc-3", "culture", "culture", "the ideas, art and customs of a group", "Language opens the door to culture.", "B1"),
    w("v-soc-4", "inequality", "inégalité", "an unfair difference between people", "Education reduces inequality.", "B2"),
    w("v-soc-5", "citizen", "citoyen(ne)", "a member of a country", "Every citizen deserves education.", "B2"),
    w("v-soc-6", "stereotype", "stéréotype", "a fixed, oversimplified idea about a group", "Travel helps us question stereotypes.", "C1"),
  ]},
];

export const ALL_WORDS: VocabWord[] = VOCAB_THEMES.flatMap((t) => t.words);

// ── External resources (verified links, nothing copied) ─────────────────────
export const RESOURCES = [
  {
    id: "res-british-council",
    name: "British Council — Understand your English level",
    desc: "Les niveaux CECRL A1 à C2 expliqués par le British Council, avec ce que l'on sait faire à chaque niveau.",
    url: "https://learnenglish.britishcouncil.org/level/understand-your-english-level",
    tag: "CECRL · Niveaux",
  },
  {
    id: "res-cecrl",
    name: "CECRL — Cadre européen commun de référence (éduscol)",
    desc: "Présentation du cadre du Conseil de l'Europe qui structure ton parcours A1 → C1.",
    url: "https://eduscol.education.gouv.fr/6762/cadre-europeen-commun-de-reference-pour-les-langues-cecrl?rub=102",
    tag: "Conseil de l'Europe · CECRL",
  },
  {
    id: "res-bbc",
    name: "BBC Learning English",
    desc: "Cours gratuits de la BBC : grammaire, vocabulaire, prononciation et 6 Minute English, en anglais britannique.",
    url: "https://www.bbc.co.uk/learningenglish/",
    tag: "Écoute · Grammaire · Prononciation",
  },
  {
    id: "res-tv5",
    name: "TV5MONDE — Apprendre le français",
    desc: "Complément francophone : exercices d'écoute et de compréhension en français, niveaux A1 à B2.",
    url: "https://apprendre.tv5monde.com/fr",
    tag: "Français · Complément",
  },
  {
    id: "res-rfi",
    name: "RFI Savoirs — Apprendre et enseigner",
    desc: "Complément francophone : apprendre le français avec l'actualité, exercices par niveau.",
    url: "https://savoirs.rfi.fr/fr/apprendre-enseigner",
    tag: "Français · Complément",
  },
];

export const SKILL_LABELS: Record<Skill, string> = {
  grammar: "Grammaire",
  listening: "Compréhension orale",
  reading: "Compréhension écrite",
  speaking: "Expression orale",
  writing: "Expression écrite",
  vocabulary: "Vocabulaire",
};

export function levelByCode(code: string): Level {
  return LEVELS.find((l) => l.code === code) ?? LEVELS[0]!;
}

export function allQuestions(): Question[] {
  const qs: Question[] = [];
  for (const lv of LEVELS) {
    for (const g of lv.grammar) qs.push(...g.exercises);
    qs.push(...lv.listening.questions, ...lv.reading.questions, ...lv.writing.reformulations, ...lv.exam);
  }
  return qs;
}
