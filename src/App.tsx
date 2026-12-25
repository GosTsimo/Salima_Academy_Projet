import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Award,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Brain,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Flame,
  Flower2,
  GraduationCap,
  Headphones,
  Heart,
  Home,
  Layers,
  Library,
  Lock,
  Mic,
  Moon,
  NotebookPen,
  PenLine,
  Play,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Square,
  Star,
  Sun,
  Target,
  Timer,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import {
  ALL_WORDS,
  LEVELS,
  PLACEMENT,
  RESOURCES,
  SKILL_LABELS,
  VOCAB_THEMES,
  audioPlainText,
  levelByCode,
  type Accent,
  type Level,
  type Question,
  type Skill,
} from "./content";
import { AudioPlayer, SpeakButton } from "./audio";
import {
  computeStreak,
  defaultState,
  parseState,
  todayKey,
  type ProgressState,
} from "./state";
import heroImg from "./assets/hero.webp";

type Route =
  | { name: "home" }
  | { name: "path" }
  | { name: "skills" }
  | { name: "exams" }
  | { name: "revision" }
  | { name: "level"; code: string }
  | { name: "grammar"; code: string; id: string }
  | { name: "listening"; code: string }
  | { name: "reading"; code: string }
  | { name: "speaking"; code: string }
  | { name: "writing"; code: string }
  | { name: "vocab" }
  | { name: "flashcards" }
  | { name: "exam-run"; code: string; kind: "level" | "mini"; skill?: Skill }
  | { name: "placement" }
  | { name: "search" }
  | { name: "notes" }
  | { name: "resources" }
  | { name: "settings" }
  | { name: "certificates" };

const LS_KEY = "salima-academy-progress-v1";

function levelModules(lv: Level): { id: string; label: string; skill: Skill }[] {
  return [
    ...lv.grammar.map((g) => ({ id: g.id, label: g.titleFr, skill: "grammar" as Skill })),
    { id: lv.listening.id, label: `Écoute · ${lv.listening.title}`, skill: "listening" as Skill },
    { id: lv.reading.id, label: `Lecture · ${lv.reading.title}`, skill: "reading" as Skill },
    { id: lv.speaking.id, label: `Speaking · ${lv.speaking.title}`, skill: "speaking" as Skill },
    { id: lv.writing.id, label: `Writing · ${lv.writing.title}`, skill: "writing" as Skill },
  ];
}

function levelProgress(state: ProgressState, lv: Level): number {
  const mods = levelModules(lv);
  const done = mods.filter((m) => state.completed[m.id]).length;
  return mods.length ? Math.round((done / mods.length) * 100) : 0;
}

function globalProgress(state: ProgressState): number {
  const all = LEVELS.flatMap(levelModules);
  const done = all.filter((m) => state.completed[m.id]).length;
  return Math.round((done / all.length) * 100);
}

const AVATARS: Record<string, { label: string; bg: string }> = {
  rose: { label: "Rose poudré", bg: "linear-gradient(135deg,#e8a7b8,#c05f7c)" },
  lavender: { label: "Lavande", bg: "linear-gradient(135deg,#c3aef0,#8f76c4)" },
  gold: { label: "Doré", bg: "linear-gradient(135deg,#ecd3a0,#b98a2f)" },
  peach: { label: "Pêche", bg: "linear-gradient(135deg,#f6c6a5,#d98a63)" },
  lilac: { label: "Lilas", bg: "linear-gradient(135deg,#e3b7e8,#a86fc0)" },
};

function Avatar({ kind, size = 56 }: { kind: string; size?: number }) {
  const a = AVATARS[kind] ?? AVATARS.rose!;
  return (
    <div
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full text-white shadow-md"
      style={{ width: size, height: size, background: a.bg }}
    >
      <span className="font-display font-bold" style={{ fontSize: size * 0.42 }}>
        S
      </span>
    </div>
  );
}

export function App() {
  // Version autonome (ZIP déployable) : la progression est sauvegardée
  // localement dans le navigateur (localStorage). Il n'y a aucun backend,
  // aucune clé API : exporte régulièrement ta progression depuis les
  // Réglages pour la transférer sur un autre appareil.
  const [state, setState] = useState<ProgressState>(() => {
    try {
      return parseState(localStorage.getItem(LS_KEY));
    } catch {
      return defaultState();
    }
  });
  const [route, setRoute] = useState<Route>({ name: "home" });
  const [saveError, setSaveError] = useState<string | null>(null);

  const update = useCallback((fn: (s: ProgressState) => ProgressState) => {
    setState((prev) => {
      const next = fn(prev);
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(next));
        setSaveError(null);
      } catch {
        setSaveError(
          "La sauvegarde locale a échoué (stockage du navigateur plein ou bloqué). Exporte ta progression depuis les Réglages pour ne rien perdre.",
        );
      }
      return next;
    });
  }, []);

  // Theme
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  const go = useCallback((r: Route) => {
    setRoute(r);
    window.scrollTo({ top: 0 });
  }, []);

  const award = useCallback(
    (moduleId: string, label: string, xp: number, score?: number, total?: number) => {
      update((s) => {
        const already = Boolean(s.completed[moduleId]);
        const gained = already ? Math.min(5, xp) : xp;
        const today = todayKey();
        return {
          ...s,
          xp: s.xp + gained,
          completed: {
            ...s.completed,
            [moduleId]: { score, total, at: new Date().toISOString() },
          },
          activity: { ...s.activity, [today]: (s.activity[today] ?? 0) + gained },
          recent: [{ label, at: new Date().toISOString() }, ...s.recent].slice(0, 12),
        };
      });
    },
    [update],
  );

  const recordAnswers = useCallback(
    (questions: Question[], answers: Record<string, number>) => {
      update((s) => {
        let errors = [...s.errors];
        for (const qq of questions) {
          const chosen = answers[qq.id];
          if (chosen === undefined) continue;
          if (chosen !== qq.answer) {
            errors = errors.filter((e) => e.qid !== qq.id);
            errors.unshift({
              qid: qq.id,
              prompt: qq.prompt,
              chosen: qq.options[chosen] ?? "",
              correct: qq.options[qq.answer] ?? "",
              explain: qq.explain,
              skill: SKILL_LABELS[qq.skill],
              at: new Date().toISOString(),
            });
          } else {
            errors = errors.filter((e) => e.qid !== qq.id);
          }
        }
        return { ...s, errors: errors.slice(0, 120) };
      });
    },
    [update],
  );

  const ctx: Ctx = { state, update, go, award, recordAnswers };
  const streak = computeStreak(state.activity);
  const tabs: { name: Route["name"]; label: string; icon: ReactNode }[] = [
    { name: "home", label: "Accueil", icon: <Home size={21} /> },
    { name: "path", label: "Parcours", icon: <GraduationCap size={21} /> },
    { name: "skills", label: "Compétences", icon: <Layers size={21} /> },
    { name: "exams", label: "Examens", icon: <Timer size={21} /> },
    { name: "revision", label: "Révision", icon: <Brain size={21} /> },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {!state.focusMode && (
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 pt-safe backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => go({ name: "home" })}
              className="flex items-center gap-2.5 text-left"
              aria-label="Salima Academy, retour à l'accueil"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--lavender)] text-white">
                <Flower2 size={20} aria-hidden />
              </span>
              <span className="leading-tight">
                <span className="font-display block whitespace-nowrap text-base font-bold sm:text-lg">Salima Academy</span>
                <span className="block whitespace-nowrap text-[10px] font-bold tracking-wide text-[var(--dim)] sm:text-[11px]">
                  Your ILES Learning Journey
                </span>
              </span>
            </button>
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <span className="chip hide-sm bg-[var(--gold-soft)] text-[var(--gold)] sm:inline-flex" aria-label={`${state.xp} points d'expérience`}>
                <Star size={14} aria-hidden /> {state.xp} XP
              </span>
              <span className="chip hide-sm bg-[var(--accent-soft)] text-[var(--accent-strong)] sm:inline-flex" aria-label={`Série de ${streak} jours`}>
                <Flame size={14} aria-hidden /> {streak} j
              </span>
              <button type="button" className="btn-soft !min-h-10 !px-3" aria-label="Recherche globale et dictionnaire" onClick={() => go({ name: "search" })}>
                <Search size={18} />
              </button>
              <button
                type="button"
                className="btn-soft !min-h-10 !px-3"
                aria-label={state.theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
                onClick={() =>
                  update((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }))
                }
              >
                {state.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button type="button" className="btn-soft !min-h-10 !px-3" aria-label="Réglages" onClick={() => go({ name: "settings" })}>
                <Settings size={18} />
              </button>
            </div>
          </div>
          <nav className="mx-auto hidden max-w-6xl gap-1 px-4 pb-2 md:flex" aria-label="Navigation principale">
            {tabs.map((t) => (
              <button
                key={t.name}
                type="button"
                aria-current={route.name === t.name ? "page" : undefined}
                onClick={() => go({ name: t.name } as Route)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 font-extrabold ${
                  route.name === t.name
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--dim)] hover:bg-[var(--surface-2)]"
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </header>
      )}

      <main className={`mx-auto max-w-6xl px-4 ${state.focusMode ? "pt-safe" : ""} pb-28 md:pb-12`}>
        {saveError && (
          <p className="mt-3 rounded-2xl bg-[var(--gold-soft)] px-4 py-3 text-sm font-semibold" role="status">
            {saveError}
          </p>
        )}
        {state.focusMode && (
          <div className="flex justify-end py-3">
            <button
              type="button"
              className="btn-soft text-sm"
              onClick={() => update((s) => ({ ...s, focusMode: false }))}
            >
              <X size={16} /> Quitter le mode concentration
            </button>
          </div>
        )}
        <Screen route={route} ctx={ctx} />
      </main>

      {!state.focusMode && (
        <nav
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-safe backdrop-blur md:hidden"
          aria-label="Navigation principale"
        >
          <div className="grid grid-cols-5">
            {tabs.map((t) => (
              <button
                key={t.name}
                type="button"
                aria-current={route.name === t.name ? "page" : undefined}
                onClick={() => go({ name: t.name } as Route)}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${
                  route.name === t.name ? "text-[var(--accent-strong)]" : "text-[var(--dim)]"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}

interface Ctx {
  state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  go: (r: Route) => void;
  award: (moduleId: string, label: string, xp: number, score?: number, total?: number) => void;
  recordAnswers: (questions: Question[], answers: Record<string, number>) => void;
}

function Screen({ route, ctx }: { route: Route; ctx: Ctx }) {
  switch (route.name) {
    case "home":
      return <HomeScreen ctx={ctx} />;
    case "path":
      return <PathScreen ctx={ctx} />;
    case "skills":
      return <SkillsScreen ctx={ctx} />;
    case "exams":
      return <ExamsScreen ctx={ctx} />;
    case "revision":
      return <RevisionScreen ctx={ctx} />;
    case "level":
      return <LevelScreen ctx={ctx} code={route.code} />;
    case "grammar":
      return <GrammarScreen ctx={ctx} code={route.code} id={route.id} />;
    case "listening":
      return <ListeningScreen ctx={ctx} code={route.code} />;
    case "reading":
      return <ReadingScreen ctx={ctx} code={route.code} />;
    case "speaking":
      return <SpeakingScreen ctx={ctx} code={route.code} />;
    case "writing":
      return <WritingScreen ctx={ctx} code={route.code} />;
    case "vocab":
      return <VocabScreen ctx={ctx} />;
    case "flashcards":
      return <FlashcardsScreen ctx={ctx} />;
    case "exam-run":
      return <ExamRunScreen ctx={ctx} code={route.code} kind={route.kind} skill={route.skill} />;
    case "placement":
      return <PlacementScreen ctx={ctx} />;
    case "search":
      return <SearchScreen ctx={ctx} />;
    case "notes":
      return <NotesScreen ctx={ctx} />;
    case "resources":
      return <ResourcesScreen ctx={ctx} />;
    case "settings":
      return <SettingsScreen ctx={ctx} />;
    case "certificates":
      return <CertificatesScreen ctx={ctx} />;
  }
}

function BackButton({ ctx, to, label }: { ctx: Ctx; to: Route; label: string }) {
  return (
    <button type="button" onClick={() => ctx.go(to)} className="btn-soft mt-4 text-sm" aria-label={`Retour : ${label}`}>
      <ChevronLeft size={17} /> {label}
    </button>
  );
}

function FavoriteButton({ ctx, id, label }: { ctx: Ctx; id: string; label: string }) {
  const fav = ctx.state.favorites.includes(id);
  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={fav ? `Retirer ${label} des favoris` : `Ajouter ${label} aux favoris`}
      className="btn-soft !min-h-10 !px-3 text-sm"
      onClick={() =>
        ctx.update((s) => ({
          ...s,
          favorites: fav ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
        }))
      }
    >
      {fav ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
      {fav ? "Favori" : "Favori"}
    </button>
  );
}

// ── Quiz with immediate correction ───────────────────────────────────────────
function Quiz({
  questions,
  onFinish,
  finishLabel = "Valider mes réponses",
}: {
  questions: Question[];
  onFinish: (score: number, answers: Record<string, number>) => void;
  finishLabel?: string;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const score = questions.filter((qq) => answers[qq.id] === qq.answer).length;
  const allAnswered = questions.every((qq) => answers[qq.id] !== undefined);

  return (
    <div className="space-y-4">
      {questions.map((qq, qi) => (
        <fieldset key={qq.id} className="card p-4 sm:p-5">
          <legend className="sr-only">Question {qi + 1}</legend>
          <p className="font-bold">
            <span className="mr-2 text-[var(--accent-strong)]">{qi + 1}.</span>
            <span lang="en">{qq.prompt}</span>
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {qq.options.map((opt, oi) => {
              const chosen = answers[qq.id] === oi;
              const isRight = qq.answer === oi;
              let cls = "border-[var(--border)] bg-[var(--surface)]";
              if (!checked && chosen) cls = "border-[var(--accent)] bg-[var(--accent-soft)]";
              if (checked && isRight) cls = "border-[var(--good)] bg-[var(--good-soft)]";
              if (checked && chosen && !isRight) cls = "border-[var(--bad)] bg-[var(--bad-soft)]";
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={checked}
                  aria-pressed={chosen}
                  aria-label={`Question ${qi + 1}, réponse : ${opt}`}
                  onClick={() => setAnswers({ ...answers, [qq.id]: oi })}
                  className={`flex min-h-12 items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-left font-semibold transition ${cls}`}
                >
                  {checked && isRight && <Check size={18} aria-hidden />}
                  {checked && chosen && !isRight && <X size={18} aria-hidden />}
                  <span lang="en">{opt}</span>
                </button>
              );
            })}
          </div>
          {checked && (
            <p className="mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-sm">
              <strong>{answers[qq.id] === qq.answer ? "Bravo ! " : "Correction : "}</strong>
              {qq.explain}
            </p>
          )}
        </fieldset>
      ))}
      {!checked ? (
        <button
          type="button"
          className="btn-primary w-full sm:w-auto"
          disabled={!allAnswered}
          onClick={() => setChecked(true)}
        >
          {allAnswered ? finishLabel : `Réponds aux ${questions.length} questions pour valider`}
        </button>
      ) : (
        <div className="card flex flex-wrap items-center gap-3 p-4" role="status">
          <Trophy className="text-[var(--gold)]" aria-hidden />
          <p className="font-extrabold">
            Score : {score} / {questions.length}
            {score === questions.length ? " — parfait, Salima !" : score >= questions.length / 2 ? " — beau travail !" : " — chaque erreur te fait progresser."}
          </p>
          <button type="button" className="btn-primary ml-auto" onClick={() => onFinish(score, answers)}>
            Continuer <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

// ── Home dashboard ───────────────────────────────────────────────────────────
function HomeScreen({ ctx }: { ctx: Ctx }) {
  const { state, go } = ctx;
  const lv = levelByCode(state.currentLevel);
  const streak = computeStreak(state.activity);
  const global = globalProgress(state);
  const todayXp = state.activity[todayKey()] ?? 0;
  const nextModule = levelModules(lv).find((m) => !state.completed[m.id]);
  const dueCards = ALL_WORDS.filter((wd) => {
    const s = state.srs[wd.id];
    return s && s.due <= Date.now() && !s.mastered;
  }).length;

  const week = useMemo(() => {
    const days: { key: string; label: string; xp: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        key: todayKey(d),
        label: d.toLocaleDateString("fr-FR", { weekday: "narrow" }),
        xp: state.activity[todayKey(d)] ?? 0,
      });
    }
    return days;
  }, [state.activity]);
  const weekXp = week.reduce((n, d) => n + d.xp, 0);

  const badges = [
    { label: "Première leçon", got: Object.keys(state.completed).length >= 1, icon: <Sparkles size={18} /> },
    { label: "100 XP", got: state.xp >= 100, icon: <Star size={18} /> },
    { label: "Série de 3 jours", got: streak >= 3, icon: <Flame size={18} /> },
    { label: "Premier examen", got: state.examHistory.length >= 1, icon: <Timer size={18} /> },
    { label: "20 mots révisés", got: Object.keys(state.srs).length >= 20, icon: <Layers size={18} /> },
    { label: "Certificat obtenu", got: state.certificates.length >= 1, icon: <Award size={18} /> },
  ];

  const continueRoute = (): Route => {
    if (!nextModule) return { name: "exams" };
    if (nextModule.skill === "grammar") return { name: "grammar", code: lv.code, id: nextModule.id };
    if (nextModule.skill === "listening") return { name: "listening", code: lv.code };
    if (nextModule.skill === "reading") return { name: "reading", code: lv.code };
    if (nextModule.skill === "speaking") return { name: "speaking", code: lv.code };
    return { name: "writing", code: lv.code };
  };

  const ring = 2 * Math.PI * 34;

  return (
    <div className="fade-up">
      <section className="card mt-4 overflow-hidden">
        <div className="grid sm:grid-cols-[1.25fr_1fr]">
          <div className="p-5 sm:p-7">
            <div className="flex items-center gap-4">
              <Avatar kind={state.avatar} size={62} />
              <div>
                <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                  Bonjour Salima !
                </h1>
                <p className="font-semibold text-[var(--dim)]">
                  Prête pour une nouvelle séance ?
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">
                <GraduationCap size={14} /> Niveau actuel : {lv.code} · {lv.name}
              </span>
              <span className="chip bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                <Flame size={14} /> Série : {streak} jour{streak > 1 ? "s" : ""}
              </span>
              <span className="chip bg-[var(--gold-soft)] text-[var(--gold)]">
                <Star size={14} /> {state.xp} XP
              </span>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0" role="img" aria-label={`Progression globale : ${global} pour cent`}>
                <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
                  <circle cx="42" cy="42" r="34" fill="none" stroke="var(--accent-soft)" strokeWidth="9" />
                  <circle
                    cx="42" cy="42" r="34" fill="none"
                    stroke="var(--accent)" strokeWidth="9" strokeLinecap="round"
                    strokeDasharray={ring}
                    strokeDashoffset={ring - (ring * global) / 100}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-extrabold tabular-nums">
                  {global}%
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--dim)]">Objectif du jour</p>
                <p className="font-extrabold tabular-nums">
                  {todayXp} / {state.dailyGoalXp} XP
                </p>
                <div className="progress-track mt-1.5" aria-hidden>
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, (todayXp / state.dailyGoalXp) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  {todayXp >= state.dailyGoalXp
                    ? "Objectif atteint, bravo Salima !"
                    : "Chaque petite séance compte."}
                </p>
              </div>
            </div>
            <button type="button" className="btn-primary mt-6 w-full sm:w-auto" onClick={() => go(continueRoute())}>
              <Play size={19} /> Continuer mon apprentissage
            </button>
            {!state.placementDone && (
              <button type="button" className="btn-soft mt-3 w-full sm:ml-3 sm:w-auto" onClick={() => go({ name: "placement" })}>
                <Target size={18} /> Passer le test de positionnement
              </button>
            )}
          </div>
          <img
            src={heroImg}
            alt="Illustration d'une étudiante lisant près d'une fenêtre fleurie, dans des tons rose poudré et lavande"
            className="h-56 w-full object-cover object-top sm:h-full"
          />
        </div>
      </section>

      <section className="card mt-4 border-2 !border-[var(--gold)] p-5" aria-label="Mission du jour">
        <p className="chip bg-[var(--gold-soft)] text-[var(--gold)]">
          <Target size={14} /> Mission du jour
        </p>
        <h2 className="font-display mt-2 text-xl font-bold">
          {nextModule
            ? `${lv.code} · ${nextModule.label}`
            : `Niveau ${lv.code} terminé : place à l'examen !`}
        </h2>
        <p className="mt-1 text-[var(--dim)]">
          {nextModule
            ? "Une séance courte et complète, adaptée à ta progression. Écoute, réponds, et gagne tes XP du jour."
            : "Tu as terminé tous les modules de ce niveau. Valide-le avec l'examen de fin de niveau pour débloquer la suite et ton certificat."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={() => go(continueRoute())}>
            Commencer la mission
          </button>
          {dueCards > 0 && (
            <button type="button" className="btn-soft" onClick={() => go({ name: "flashcards" })}>
              <Layers size={17} /> {dueCards} mot{dueCards > 1 ? "s" : ""} à réviser
            </button>
          )}
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-5" aria-label="Calendrier de révision de la semaine">
          <h2 className="flex items-center gap-2 font-extrabold">
            <CalendarDays size={19} className="text-[var(--accent)]" /> Ta semaine
          </h2>
          <div className="mt-4 flex items-end justify-between gap-2">
            {week.map((d) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs font-extrabold tabular-nums text-[var(--dim)]">
                  {d.xp > 0 ? d.xp : ""}
                </span>
                <div
                  className="w-full max-w-9 rounded-t-xl bg-gradient-to-t from-[var(--accent)] to-[var(--lavender)]"
                  style={{ height: `${14 + Math.min(64, d.xp)}px`, opacity: d.xp ? 1 : 0.18 }}
                  aria-hidden
                />
                <span className="text-xs font-bold uppercase text-[var(--dim)]">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]">
            Objectif hebdomadaire : <strong className="text-[var(--text)]">{weekXp} XP</strong> cette
            semaine (visée : {state.dailyGoalXp * 5} XP).
          </p>
        </section>

        <section className="card p-5" aria-label="Dernières activités">
          <h2 className="flex items-center gap-2 font-extrabold">
            <Heart size={19} className="text-[var(--accent)]" /> Dernières activités
          </h2>
          {state.recent.length === 0 ? (
            <p className="mt-3 text-[var(--dim)]">
              Ton parcours commence ici, Salima. Termine ta première leçon et elle
              apparaîtra dans cet espace.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {state.recent.slice(0, 5).map((r, i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
                  <Check size={17} className="shrink-0 text-[var(--good)]" aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-semibold">{r.label}</span>
                  <span className="text-xs font-bold text-[var(--dim)]">
                    {new Date(r.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn-soft text-sm" onClick={() => go({ name: "certificates" })}>
              <Award size={16} /> Mes certificats ({state.certificates.length})
            </button>
            <button type="button" className="btn-soft text-sm" onClick={() => go({ name: "notes" })}>
              <NotebookPen size={16} /> Mes notes
            </button>
            <button type="button" className="btn-soft text-sm" onClick={() => go({ name: "resources" })}>
              <Library size={16} /> Ressources
            </button>
          </div>
        </section>
      </div>

      <section className="card mt-4 p-5" aria-label="Badges">
        <h2 className="flex items-center gap-2 font-extrabold">
          <Trophy size={19} className="text-[var(--gold)]" /> Tes badges
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {badges.map((b) => (
            <div
              key={b.label}
              className={`flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-center ${
                b.got ? "bg-[var(--gold-soft)]" : "bg-[var(--surface-2)] opacity-55"
              }`}
              aria-label={`Badge ${b.label} : ${b.got ? "obtenu" : "à obtenir"}`}
            >
              <span className={b.got ? "text-[var(--gold)]" : "text-[var(--dim)]"}>{b.icon}</span>
              <span className="text-xs font-extrabold leading-tight">{b.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4" aria-label="Exercices recommandés">
        <h2 className="font-display text-xl font-bold">Recommandé pour toi</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <button type="button" className="card p-4 text-left transition active:scale-[0.99]" onClick={() => go({ name: "listening", code: lv.code })}>
            <Headphones className="text-[var(--accent)]" aria-hidden />
            <p className="mt-2 font-extrabold">Laboratoire d'écoute {lv.code}</p>
            <p className="text-sm text-[var(--dim)]">{lv.listening.title} — dialogue, questions et dictée.</p>
          </button>
          <button type="button" className="card p-4 text-left transition active:scale-[0.99]" onClick={() => go({ name: "flashcards" })}>
            <Layers className="text-[var(--lavender)]" aria-hidden />
            <p className="mt-2 font-extrabold">Flashcards du jour</p>
            <p className="text-sm text-[var(--dim)]">
              {dueCards > 0 ? `${dueCards} mot(s) t'attendent.` : "Répétition espacée pour ancrer ton vocabulaire."}
            </p>
          </button>
          <button type="button" className="card p-4 text-left transition active:scale-[0.99]" onClick={() => go({ name: "speaking", code: lv.code })}>
            <Mic className="text-[var(--gold)]" aria-hidden />
            <p className="mt-2 font-extrabold">Speaking Studio {lv.code}</p>
            <p className="text-sm text-[var(--dim)]">Écoute le modèle, enregistre ta voix, compare.</p>
          </button>
        </div>
      </section>
    </div>
  );
}

// ── Learning path ────────────────────────────────────────────────────────────
function PathScreen({ ctx }: { ctx: Ctx }) {
  const { state, go } = ctx;
  return (
    <div className="fade-up">
      <h1 className="font-display mt-5 text-3xl font-bold">Ton parcours A1 → C1</h1>
      <p className="mt-1 max-w-2xl text-[var(--dim)]">
        Un parcours aligné sur les descripteurs du CECRL (Conseil de l'Europe).
        Chaque niveau se valide par son examen (70 % minimum) ; le test de
        positionnement peut aussi débloquer ton niveau de départ.
      </p>
      {!state.placementDone && (
        <button type="button" className="btn-primary mt-4" onClick={() => go({ name: "placement" })}>
          <Target size={18} /> Test de positionnement (15 questions)
        </button>
      )}
      {state.placementLevel && (
        <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
          Positionnement approximatif : niveau {state.placementLevel} (indicatif, non officiel).
        </p>
      )}

      <div className="relative mt-8 space-y-5 before:absolute before:bottom-6 before:left-8 before:top-6 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-[var(--accent-soft)] before:via-[var(--lavender-soft)] before:to-[var(--gold-soft)] sm:before:left-1/2">
        {LEVELS.map((lv, i) => {
          const unlocked = i <= state.unlockedIndex;
          const pct = levelProgress(state, lv);
          const cert = state.certificates.find((c) => c.level === lv.code);
          return (
            <div key={lv.id} className={`relative flex sm:w-1/2 ${i % 2 ? "sm:ml-auto sm:pl-10" : "sm:pr-10"}`}>
              <div
                className={`absolute left-8 top-6 z-10 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[var(--bg)] font-display text-lg font-bold text-white shadow-md sm:left-auto ${
                  i % 2 ? "sm:-left-0 sm:-translate-x-1/2" : "sm:-right-0 sm:translate-x-1/2"
                }`}
                style={{
                  background: unlocked
                    ? "linear-gradient(135deg,var(--accent),var(--lavender))"
                    : "var(--dim)",
                }}
                aria-hidden
              >
                {unlocked ? lv.code : <Lock size={20} />}
              </div>
              <article className={`card ml-20 flex-1 p-5 sm:ml-0 ${unlocked ? "" : "opacity-70"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold">
                    {lv.code} — {lv.name}
                  </h2>
                  {cert && (
                    <span className="chip bg-[var(--gold-soft)] text-[var(--gold)]">
                      <Award size={13} /> Certifié
                    </span>
                  )}
                  {state.currentLevel === lv.code && unlocked && (
                    <span className="chip bg-[var(--accent-soft)] text-[var(--accent-strong)]">Niveau actuel</span>
                  )}
                </div>
                <p className="mt-1 text-[var(--dim)]">{lv.tagline}</p>
                <div className="progress-track mt-3" aria-hidden>
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1.5 text-sm font-bold text-[var(--dim)] tabular-nums">
                  {pct} % des modules terminés
                </p>
                {unlocked ? (
                  <button
                    type="button"
                    className="btn-primary mt-3"
                    onClick={() => {
                      ctx.update((s) => ({ ...s, currentLevel: lv.code }));
                      go({ name: "level", code: lv.code });
                    }}
                  >
                    Ouvrir le niveau {lv.code} <ChevronRight size={18} />
                  </button>
                ) : (
                  <p className="mt-3 flex items-center gap-2 font-semibold text-[var(--dim)]">
                    <Lock size={16} /> Valide le niveau {LEVELS[i - 1]?.code} pour débloquer celui-ci.
                  </p>
                )}
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Skills hub ───────────────────────────────────────────────────────────────
function SkillsScreen({ ctx }: { ctx: Ctx }) {
  const { state, go } = ctx;
  const lv = levelByCode(state.currentLevel);
  const skills: { skill: Skill; title: string; desc: string; icon: ReactNode; route: Route }[] = [
    {
      skill: "listening",
      title: "Compréhension orale",
      desc: "Dialogues en accent britannique et américain, questions, dictées interactives, mots difficiles.",
      icon: <Headphones size={26} />,
      route: { name: "listening", code: lv.code },
    },
    {
      skill: "reading",
      title: "Compréhension écrite",
      desc: "Textes adaptés à ton niveau, idées principales, vocabulaire expliqué et lecture audio.",
      icon: <BookOpen size={26} />,
      route: { name: "reading", code: lv.code },
    },
    {
      skill: "speaking",
      title: "Expression orale",
      desc: "Speaking Studio : phrases modèles, enregistrement de ta voix, comparaison, sons difficiles.",
      icon: <Mic size={26} />,
      route: { name: "speaking", code: lv.code },
    },
    {
      skill: "writing",
      title: "Expression écrite",
      desc: "Emails, paragraphes argumentatifs, reformulations corrigées et modèles commentés.",
      icon: <PenLine size={26} />,
      route: { name: "writing", code: lv.code },
    },
    {
      skill: "grammar",
      title: "Grammaire interactive",
      desc: "Cours détaillés du verbe to be au discours rapporté, avec exemples audio et exercices corrigés.",
      icon: <GraduationCap size={26} />,
      route: { name: "level", code: lv.code },
    },
    {
      skill: "vocabulary",
      title: "Vocabulaire & flashcards",
      desc: "12 thèmes, définitions, traductions, exemples, et répétition espacée intelligente.",
      icon: <Layers size={26} />,
      route: { name: "vocab" },
    },
  ];
  return (
    <div className="fade-up">
      <h1 className="font-display mt-5 text-3xl font-bold">Les quatre compétences</h1>
      <p className="mt-1 text-[var(--dim)]">
        Tu travailles actuellement au niveau <strong>{lv.code} · {lv.name}</strong>. Change de
        niveau depuis le parcours.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {skills.map((s) => (
          <button
            key={s.skill}
            type="button"
            onClick={() => go(s.route)}
            className="card p-5 text-left transition active:scale-[0.99]"
            aria-label={`Ouvrir : ${s.title}`}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-soft)] to-[var(--lavender-soft)] text-[var(--accent-strong)]">
              {s.icon}
            </span>
            <h2 className="font-display mt-3 text-xl font-bold">{s.title}</h2>
            <p className="mt-1 text-[var(--dim)]">{s.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 font-extrabold text-[var(--accent-strong)]">
              Commencer <ChevronRight size={17} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Level detail ─────────────────────────────────────────────────────────────
function LevelScreen({ ctx, code }: { ctx: Ctx; code: string }) {
  const { state, go } = ctx;
  const lv = levelByCode(code);
  const idx = LEVELS.findIndex((l) => l.code === code);
  const unlocked = idx <= state.unlockedIndex;
  if (!unlocked) {
    return (
      <div className="fade-up">
        <BackButton ctx={ctx} to={{ name: "path" }} label="Parcours" />
        <div className="card mt-4 p-6 text-center">
          <Lock className="mx-auto text-[var(--dim)]" size={36} aria-hidden />
          <h1 className="font-display mt-2 text-2xl font-bold">Niveau {lv.code} verrouillé</h1>
          <p className="mt-1 text-[var(--dim)]">
            Valide le niveau précédent par son examen, ou passe le test de positionnement.
          </p>
          <button type="button" className="btn-primary mt-4" onClick={() => go({ name: "placement" })}>
            Test de positionnement
          </button>
        </div>
      </div>
    );
  }
  const pct = levelProgress(state, lv);
  const item = (
    id: string,
    title: string,
    desc: string,
    icon: ReactNode,
    route: Route,
  ) => {
    const done = state.completed[id];
    return (
      <div key={id} className="card flex items-center gap-3 p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent-strong)]">
          {done ? <Check size={20} className="text-[var(--good)]" /> : icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold leading-snug">{title}</p>
          <p className="truncate text-sm text-[var(--dim)]">{desc}</p>
          {done?.score !== undefined && done.total && (
            <p className="text-xs font-bold text-[var(--good)]">
              Terminé · {done.score}/{done.total}
            </p>
          )}
        </div>
        <FavoriteButton ctx={ctx} id={id} label={title} />
        <button type="button" className="btn-soft shrink-0" onClick={() => go(route)} aria-label={`Ouvrir : ${title}`}>
          {done ? "Revoir" : "Ouvrir"}
        </button>
      </div>
    );
  };

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "path" }} label="Parcours" />
      <h1 className="font-display mt-3 text-3xl font-bold">
        {lv.code} — {lv.name}
      </h1>
      <p className="mt-1 text-[var(--dim)]">{lv.tagline}</p>
      <div className="card mt-4 p-5">
        <h2 className="font-extrabold">Objectifs CECRL du niveau</h2>
        <ul className="mt-2 space-y-1.5">
          {lv.objectives.map((o) => (
            <li key={o} className="flex gap-2">
              <Check size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
              <span>{o}</span>
            </li>
          ))}
        </ul>
        <div className="progress-track mt-4" aria-hidden>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-sm font-bold text-[var(--dim)] tabular-nums">{pct} % terminé</p>
      </div>

      <h2 className="font-display mt-6 text-xl font-bold">Grammaire</h2>
      <div className="mt-3 space-y-3">
        {lv.grammar.map((g) =>
          item(g.id, g.titleFr, `${g.title} · environ ${g.minutes} min`, <GraduationCap size={20} />, {
            name: "grammar",
            code: lv.code,
            id: g.id,
          }),
        )}
      </div>

      <h2 className="font-display mt-6 text-xl font-bold">Compétences</h2>
      <div className="mt-3 space-y-3">
        {item(lv.listening.id, `Écoute · ${lv.listening.title}`, "Dialogue MP3, questions, dictée", <Headphones size={20} />, { name: "listening", code: lv.code })}
        {item(lv.reading.id, `Lecture · ${lv.reading.title}`, "Texte, questions, vocabulaire expliqué", <BookOpen size={20} />, { name: "reading", code: lv.code })}
        {item(lv.speaking.id, `Speaking · ${lv.speaking.title}`, "Modèle audio, enregistrement, comparaison", <Mic size={20} />, { name: "speaking", code: lv.code })}
        {item(lv.writing.id, `Writing · ${lv.writing.title}`, "Rédaction guidée, modèle, reformulations", <PenLine size={20} />, { name: "writing", code: lv.code })}
        {item("vocab-hub", "Vocabulaire & flashcards", "12 thèmes, répétition espacée", <Layers size={20} />, { name: "vocab" })}
      </div>

      <div className="card mt-6 border-2 !border-[var(--gold)] p-5">
        <h2 className="font-display text-xl font-bold">Examen de fin de niveau {lv.code}</h2>
        <p className="mt-1 text-[var(--dim)]">
          {lv.exam.length} questions · {lv.examMinutes} minutes · 70 % pour valider, débloquer le
          niveau suivant et obtenir ton certificat interne. Examen d'entraînement, non officiel.
        </p>
        <button
          type="button"
          className="btn-primary mt-3"
          onClick={() => go({ name: "exam-run", code: lv.code, kind: "level" })}
        >
          <Timer size={18} /> Commencer l'examen {lv.code}
        </button>
      </div>
    </div>
  );
}

// ── Grammar lesson ───────────────────────────────────────────────────────────
function GrammarScreen({ ctx, code, id }: { ctx: Ctx; code: string; id: string }) {
  const lv = levelByCode(code);
  const lesson = lv.grammar.find((g) => g.id === id) ?? lv.grammar[0]!;
  const [done, setDone] = useState(false);
  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "level", code }} label={`Niveau ${code}`} />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">
            Grammaire {code} · {lesson.minutes} min
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold">{lesson.titleFr}</h1>
          <p className="font-semibold text-[var(--dim)]" lang="en">{lesson.title}</p>
        </div>
        <FavoriteButton ctx={ctx} id={lesson.id} label={lesson.titleFr} />
      </div>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold text-[var(--accent-strong)]">L'idée simple</h2>
        <p className="mt-1.5 leading-relaxed">{lesson.simple}</p>
        <h2 className="mt-5 font-extrabold text-[var(--accent-strong)]">En profondeur</h2>
        <p className="mt-1.5 leading-relaxed">{lesson.deep}</p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">La structure</h2>
        <ul className="mt-2 space-y-2">
          {lesson.structure.map((s) => (
            <li key={s} className="rounded-xl bg-[var(--surface-2)] px-3.5 py-2.5 font-semibold" lang="en">
              {s}
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Exemples à écouter</h2>
        <ul className="mt-3 space-y-3">
          {lesson.examples.map((ex) => (
            <li key={ex.en} className="flex items-start gap-3">
              <SpeakButton text={ex.en} lang={ctx.state.accent} label={`Écouter l'exemple : ${ex.en}`} small />
              <div>
                <p className="font-bold" lang="en">{ex.en}</p>
                <p className="text-sm text-[var(--dim)]">{ex.fr}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Erreurs fréquentes à éviter</h2>
        <ul className="mt-3 space-y-3">
          {lesson.mistakes.map((m) => (
            <li key={m.wrong} className="rounded-2xl bg-[var(--surface-2)] p-3.5">
              <p lang="en">
                <span className="font-bold text-[var(--bad)] line-through decoration-2">{m.wrong}</span>
                {"  →  "}
                <span className="font-bold text-[var(--good)]">{m.right}</span>
              </p>
              <p className="mt-1 text-sm text-[var(--dim)]">{m.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <h2 className="font-display mt-6 text-xl font-bold">À toi de jouer</h2>
      <div className="mt-3">
        <Quiz
          questions={lesson.exercises}
          finishLabel="Valider et voir la correction"
          onFinish={(score, answers) => {
            ctx.recordAnswers(lesson.exercises, answers);
            ctx.award(lesson.id, `${code} · ${lesson.titleFr}`, 30, score, lesson.exercises.length);
            setDone(true);
          }}
        />
      </div>
      {done && (
        <div className="card mt-4 flex flex-wrap items-center gap-3 p-4" role="status">
          <Sparkles className="text-[var(--gold)]" aria-hidden />
          <p className="font-extrabold">Leçon terminée, +30 XP. Tes erreurs éventuelles sont dans Smart Revision.</p>
          <button type="button" className="btn-primary ml-auto" onClick={() => ctx.go({ name: "level", code })}>
            Retour au niveau {code}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Listening lab ────────────────────────────────────────────────────────────
function ListeningScreen({ ctx, code }: { ctx: Ctx; code: string }) {
  const lv = levelByCode(code);
  const mod = lv.listening;
  const [step, setStep] = useState(0); // 0 listen+questions, 1 dictation, 2 done
  const [dictation, setDictation] = useState("");
  const [dictationChecked, setDictationChecked] = useState<null | { pct: number; missing: string[] }>(null);
  const dictationText = audioPlainText(`${code.toLowerCase()}-dictation`);

  const checkDictation = () => {
    const norm = (s: string) =>
      s.toLowerCase().replace(/[^a-z0-9\s']/g, " ").split(/\s+/).filter(Boolean);
    const target = norm(dictationText);
    const got = norm(dictation);
    const gotSet = new Map<string, number>();
    got.forEach((wd) => gotSet.set(wd, (gotSet.get(wd) ?? 0) + 1));
    const missing: string[] = [];
    let hit = 0;
    for (const wd of target) {
      const n = gotSet.get(wd) ?? 0;
      if (n > 0) {
        hit += 1;
        gotSet.set(wd, n - 1);
      } else missing.push(wd);
    }
    setDictationChecked({ pct: Math.round((hit / target.length) * 100), missing: [...new Set(missing)] });
  };

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "level", code }} label={`Niveau ${code}`} />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="chip bg-[var(--accent-soft)] text-[var(--accent-strong)]">
            <Headphones size={13} /> Laboratoire d'écoute {code}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold" lang="en">{mod.title}</h1>
          <p className="mt-1 max-w-2xl text-[var(--dim)]">{mod.contextFr}</p>
        </div>
        <FavoriteButton ctx={ctx} id={mod.id} label={mod.title} />
      </div>

      <ol className="mt-4 flex flex-wrap gap-2 text-sm font-extrabold" aria-label="Étapes de l'exercice d'écoute">
        {["1 · Écouter et répondre", "2 · Dictée", "3 · Mots difficiles"].map((label, i) => (
          <li
            key={label}
            aria-current={step === i ? "step" : undefined}
            className={`rounded-full px-3.5 py-1.5 ${
              step === i ? "bg-[var(--accent)] text-white" : "bg-[var(--surface-2)] text-[var(--dim)]"
            }`}
          >
            {label}
          </li>
        ))}
      </ol>

      <div className="mt-4">
        <AudioPlayer
          audioKey={mod.audioKey}
          accent={ctx.state.accent}
          onAccentChange={(a) => ctx.update((s) => ({ ...s, accent: a }))}
          title={`${mod.title} (${code})`}
        />
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Conseil : écoute une première fois sans transcription, réponds, puis réécoute
        phrase par phrase avec la transcription pour vérifier.
      </p>

      {step === 0 && (
        <div className="mt-5">
          <h2 className="font-display text-xl font-bold">Questions de compréhension</h2>
          <div className="mt-3">
            <Quiz
              questions={mod.questions}
              finishLabel="Valider et découvrir la correction"
              onFinish={(score, answers) => {
                ctx.recordAnswers(mod.questions, answers);
                ctx.award(mod.id, `${code} · Écoute ${mod.title}`, 20, score, mod.questions.length);
                setStep(1);
                window.scrollTo({ top: 0 });
              }}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <section className="card mt-5 p-5">
          <h2 className="font-display text-xl font-bold">Dictée interactive</h2>
          <p className="mt-1 text-[var(--dim)]">
            Écoute la dictée (autant de fois que tu veux, ralentis avec 0,75×), puis écris
            exactement ce que tu entends.
          </p>
          <div className="mt-3">
            <AudioPlayer
              audioKey={`${code.toLowerCase()}-dictation`}
              accent={ctx.state.accent}
              onAccentChange={(a) => ctx.update((s) => ({ ...s, accent: a }))}
              title={`Dictée ${code}`}
            />
          </div>
          <label htmlFor="dictation-input" className="mt-4 block font-extrabold">
            Ta dictée
          </label>
          <textarea
            id="dictation-input"
            lang="en"
            value={dictation}
            onChange={(e) => setDictation(e.target.value)}
            rows={3}
            className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 leading-relaxed"
            placeholder="Write what you hear…"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={dictation.trim().length < 3} onClick={checkDictation}>
              Corriger ma dictée
            </button>
            <button type="button" className="btn-soft" onClick={() => setStep(2)}>
              Passer aux mots difficiles
            </button>
          </div>
          {dictationChecked && (
            <div className="mt-4 rounded-2xl bg-[var(--surface-2)] p-4" role="status">
              <p className="font-extrabold">
                {dictationChecked.pct} % des mots exacts
                {dictationChecked.pct === 100 ? " — dictée parfaite, Salima !" : ""}
              </p>
              {dictationChecked.missing.length > 0 && (
                <p className="mt-1 text-sm">
                  Mots à retravailler :{" "}
                  <span lang="en" className="font-bold">{dictationChecked.missing.join(", ")}</span>
                </p>
              )}
              <p className="mt-2 text-sm text-[var(--dim)]">
                Texte exact : <span lang="en" className="font-semibold text-[var(--text)]">{dictationText}</span>
              </p>
              <button
                type="button"
                className="btn-primary mt-3"
                onClick={() => {
                  ctx.award(`${mod.id}-dictation`, `${code} · Dictée`, 15);
                  setStep(2);
                  window.scrollTo({ top: 0 });
                }}
              >
                Continuer (+15 XP)
              </button>
            </div>
          )}
        </section>
      )}

      {step === 2 && (
        <section className="card mt-5 p-5">
          <h2 className="font-display text-xl font-bold">Mots difficiles de l'écoute</h2>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {mod.difficult.map((d) => (
              <li key={d.word} className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] p-3.5">
                <SpeakButton text={d.word} lang={ctx.state.accent} label={`Écouter le mot ${d.word}`} small />
                <div>
                  <p className="font-extrabold" lang="en">{d.word}</p>
                  <p className="text-sm text-[var(--dim)]">{d.fr}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[var(--dim)]">
            Dernier pas : réécoute le dialogue phrase par phrase (transcription du lecteur)
            et répète chaque phrase à voix haute, comme les personnages.
          </p>
          <button type="button" className="btn-primary mt-3" onClick={() => ctx.go({ name: "level", code })}>
            Terminer et revenir au niveau {code}
          </button>
        </section>
      )}
    </div>
  );
}

// ── Reading ──────────────────────────────────────────────────────────────────
function ReadingScreen({ ctx, code }: { ctx: Ctx; code: string }) {
  const lv = levelByCode(code);
  const mod = lv.reading;
  const [done, setDone] = useState(false);
  const paragraphs = audioPlainText(mod.audioKey)
    .split(/(?<=[.!?])\s+/)
    .reduce<string[][]>((acc, sentence, i) => {
      const bucket = Math.floor(i / 3);
      (acc[bucket] ??= []).push(sentence);
      return acc;
    }, [])
    .map((g) => g.join(" "));

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "level", code }} label={`Niveau ${code}`} />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">
            <BookOpen size={13} /> Compréhension écrite {code}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold" lang="en">{mod.title}</h1>
          <p className="mt-1 max-w-2xl text-[var(--dim)]">{mod.introFr}</p>
        </div>
        <FavoriteButton ctx={ctx} id={mod.id} label={mod.title} />
      </div>

      <article className="card mt-4 p-5 sm:p-7" lang="en">
        {paragraphs.map((p, i) => (
          <p key={i} className="mb-3 text-lg leading-relaxed last:mb-0">
            {p}
          </p>
        ))}
      </article>

      <div className="mt-4">
        <AudioPlayer
          audioKey={mod.audioKey}
          accent={ctx.state.accent}
          onAccentChange={(a) => ctx.update((s) => ({ ...s, accent: a }))}
          title={`Lecture audio · ${mod.title}`}
        />
      </div>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Vocabulaire difficile expliqué</h2>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {mod.glossary.map((g) => (
            <li key={g.word} className="flex items-start gap-3 rounded-2xl bg-[var(--surface-2)] p-3.5">
              <SpeakButton text={g.word} lang={ctx.state.accent} label={`Écouter le mot ${g.word}`} small />
              <div>
                <p className="font-extrabold" lang="en">
                  {g.word} <span className="font-semibold text-[var(--dim)]">· {g.fr}</span>
                </p>
                <p className="text-sm text-[var(--dim)]" lang="en">{g.def}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <h2 className="font-display mt-6 text-xl font-bold">Questions de compréhension</h2>
      <div className="mt-3">
        <Quiz
          questions={mod.questions}
          onFinish={(score, answers) => {
            ctx.recordAnswers(mod.questions, answers);
            ctx.award(mod.id, `${code} · Lecture ${mod.title}`, 25, score, mod.questions.length);
            setDone(true);
          }}
        />
      </div>
      {done && (
        <button type="button" className="btn-primary mt-4" onClick={() => ctx.go({ name: "level", code })}>
          Retour au niveau {code}
        </button>
      )}
    </div>
  );
}

// ── Speaking studio ──────────────────────────────────────────────────────────
function SpeakingScreen({ ctx, code }: { ctx: Ctx; code: string }) {
  const lv = levelByCode(code);
  const mod = lv.speaking;
  const [recording, setRecording] = useState(false);
  const [recUrl, setRecUrl] = useState<string | null>(null);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recError, setRecError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(0);

  const startRecording = async () => {
    setRecError(null);
    setTranscript(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        setRecUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        setRecSeconds(Math.round((Date.now() - startedRef.current) / 1000));
      };
      recorderRef.current = rec;
      startedRef.current = Date.now();
      rec.start();
      setRecording(true);
      setRecSeconds(0);
      timerRef.current = window.setInterval(
        () => setRecSeconds(Math.round((Date.now() - startedRef.current) / 1000)),
        500,
      );
      // Optional speech recognition transcript (browser-dependent).
      const SR =
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .SpeechRecognition ??
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
      if (SR) {
        try {
          const recog = new (SR as new () => {
            lang: string;
            interimResults: boolean;
            onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            start: () => void;
            stop: () => void;
          })();
          recog.lang = ctx.state.accent;
          recog.interimResults = false;
          recog.onresult = (e) => {
            const text = Array.from(e.results)
              .map((r) => r[0]?.transcript ?? "")
              .join(" ");
            if (text) setTranscript(text);
          };
          recog.start();
          (recorderRef as { current: unknown }).current = rec;
          rec.addEventListener("stop", () => {
            try {
              recog.stop();
            } catch {
              /* already stopped */
            }
          });
        } catch {
          /* recognition unavailable: recording still works */
        }
      }
    } catch {
      setRecError(
        "Le microphone n'est pas accessible. Autorise le micro dans ton navigateur, puis réessaie. Tu peux aussi t'entraîner à voix haute sans enregistrer.",
      );
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
  };

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "level", code }} label={`Niveau ${code}`} />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="chip bg-[var(--gold-soft)] text-[var(--gold)]">
            <Mic size={13} /> Speaking Studio {code}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold" lang="en">{mod.title}</h1>
          <p className="mt-1 max-w-2xl text-[var(--dim)]">
            Écoute le modèle, enregistre ta voix, réécoute et compare. Aucun score inventé :
            ton oreille est le meilleur juge, et la transcription automatique, quand elle est
            disponible, n'est qu'une indication.
          </p>
        </div>
        <FavoriteButton ctx={ctx} id={mod.id} label={mod.title} />
      </div>

      <div className="mt-4">
        <AudioPlayer
          audioKey={mod.audioKey}
          accent={ctx.state.accent}
          onAccentChange={(a) => ctx.update((s) => ({ ...s, accent: a }))}
          title={`Phrases modèles ${code}`}
          defaultShowTranscript
        />
      </div>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Répète phrase par phrase</h2>
        <ul className="mt-3 space-y-2.5">
          {mod.phrases.map((p) => (
            <li key={p} className="flex items-start gap-3 rounded-2xl bg-[var(--surface-2)] p-3.5">
              <SpeakButton text={p} lang={ctx.state.accent} label={`Écouter la phrase modèle : ${p}`} small />
              <p className="font-semibold leading-relaxed" lang="en">{p}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Enregistre ta voix</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Ton enregistrement reste sur ton appareil, il n'est envoyé nulle part.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {!recording ? (
            <button type="button" className="btn-primary" onClick={startRecording}>
              <Mic size={18} /> Commencer l'enregistrement
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={stopRecording}>
              <Square size={18} /> Arrêter ({recSeconds} s)
            </button>
          )}
          {recording && (
            <span className="flex items-center gap-2 font-extrabold text-[var(--bad)]" role="status">
              <span className="h-3 w-3 animate-pulse rounded-full bg-[var(--bad)]" aria-hidden />
              Enregistrement en cours… {recSeconds} s
            </span>
          )}
        </div>
        {recError && (
          <p className="mt-3 rounded-2xl bg-[var(--gold-soft)] px-4 py-3 text-sm font-semibold" role="alert">
            {recError}
          </p>
        )}
        {recUrl && !recording && (
          <div className="mt-4 rounded-2xl bg-[var(--surface-2)] p-4">
            <p className="font-extrabold">Ton enregistrement ({recSeconds} s) — compare avec le modèle ci-dessus :</p>
            <audio controls src={recUrl} className="mt-2 w-full" aria-label="Réécouter ton enregistrement" />
            {transcript && (
              <p className="mt-3 text-sm">
                <strong>Transcription automatique (indicative) :</strong>{" "}
                <span lang="en">{transcript}</span>
                <span className="block text-[var(--dim)]">
                  Si la transcription ressemble aux phrases modèles, ta prononciation est
                  compréhensible. Elle peut se tromper : ce n'est pas une note.
                </span>
              </p>
            )}
            <button
              type="button"
              className="btn-primary mt-3"
              onClick={() => ctx.award(mod.id, `${code} · Speaking ${mod.title}`, 25)}
            >
              J'ai pratiqué (+25 XP)
            </button>
          </div>
        )}
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Sujets de prise de parole</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {mod.topics.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              className="btn-soft text-left text-sm"
              onClick={() => setTopic(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {topic && (
          <p className="mt-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 font-semibold" role="status">
            Parle pendant 1 à 2 minutes sur ce sujet, puis enregistre-toi ci-dessus pour
            t'écouter : {topic}
          </p>
        )}
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Sons difficiles et intonation</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {mod.sounds.map((s) => (
            <div key={s.label} className="rounded-2xl bg-[var(--surface-2)] p-4">
              <p className="font-extrabold">{s.label}</p>
              <p className="mt-1 text-sm text-[var(--dim)]">{s.tip}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {s.words.map((wd) => (
                  <span key={wd} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-2.5 py-1 font-bold" lang="en">
                    {wd}
                    <SpeakButton text={wd} lang={ctx.state.accent} label={`Écouter : ${wd}`} small />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ── Writing ──────────────────────────────────────────────────────────────────
function WritingScreen({ ctx, code }: { ctx: Ctx; code: string }) {
  const lv = levelByCode(code);
  const mod = lv.writing;
  const draft = ctx.state.writingDrafts[mod.id] ?? "";
  const [showModel, setShowModel] = useState(false);
  const [checks, setChecks] = useState<boolean[]>(mod.checklist.map(() => false));
  const [done, setDone] = useState(false);
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "level", code }} label={`Niveau ${code}`} />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="chip bg-[var(--accent-soft)] text-[var(--accent-strong)]">
            <PenLine size={13} /> Expression écrite {code}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold" lang="en">{mod.title}</h1>
        </div>
        <FavoriteButton ctx={ctx} id={mod.id} label={mod.title} />
      </div>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Consigne</h2>
        <p className="mt-1 leading-relaxed">{mod.promptFr}</p>
        <p className="mt-1 font-semibold text-[var(--dim)]" lang="en">{mod.promptEn}</p>
        <label htmlFor="writing-draft" className="mt-4 block font-extrabold">
          Ton texte <span className="font-bold text-[var(--dim)]">(sauvegardé automatiquement)</span>
        </label>
        <textarea
          id="writing-draft"
          lang="en"
          value={draft}
          rows={9}
          onChange={(e) =>
            ctx.update((s) => ({
              ...s,
              writingDrafts: { ...s.writingDrafts, [mod.id]: e.target.value },
            }))
          }
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 leading-relaxed"
          placeholder="Write your text here…"
        />
        <p className="mt-1.5 text-sm font-bold text-[var(--dim)] tabular-nums" role="status">
          {words} mot{words > 1 ? "s" : ""} · objectif : {mod.minWords} mots minimum
          {words >= mod.minWords ? " · objectif atteint !" : ""}
        </p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Auto-évaluation guidée</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Aucune « correction intelligente » automatique n'est prétendue ici : relis ton texte
          avec cette grille, puis compare avec le modèle.
        </p>
        <ul className="mt-3 space-y-2">
          {mod.checklist.map((c, i) => (
            <li key={c}>
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 font-semibold">
                <input
                  type="checkbox"
                  checked={checks[i] ?? false}
                  onChange={(e) =>
                    setChecks(checks.map((v, j) => (j === i ? e.target.checked : v)))
                  }
                  className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
                />
                {c}
              </label>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn-soft mt-4"
          aria-expanded={showModel}
          onClick={() => setShowModel(!showModel)}
        >
          {showModel ? "Masquer le modèle" : "Voir un modèle commenté"}
        </button>
        {showModel && (
          <div className="mt-3 whitespace-pre-line rounded-2xl bg-[var(--lavender-soft)] p-4 leading-relaxed" lang="en">
            {mod.model}
          </div>
        )}
      </section>

      <h2 className="font-display mt-6 text-xl font-bold">Reformulations corrigées</h2>
      <div className="mt-3">
        <Quiz
          questions={mod.reformulations}
          onFinish={(score, answers) => {
            ctx.recordAnswers(mod.reformulations, answers);
            ctx.award(
              mod.id,
              `${code} · Writing ${mod.title}`,
              words >= mod.minWords ? 30 : 15,
              score,
              mod.reformulations.length,
            );
            setDone(true);
          }}
        />
      </div>
      {done && (
        <button type="button" className="btn-primary mt-4" onClick={() => ctx.go({ name: "level", code })}>
          Retour au niveau {code}
        </button>
      )}
    </div>
  );
}

// ── Vocabulary library ───────────────────────────────────────────────────────
function VocabScreen({ ctx }: { ctx: Ctx }) {
  const [themeId, setThemeId] = useState(VOCAB_THEMES[0]!.id);
  const theme = VOCAB_THEMES.find((t) => t.id === themeId) ?? VOCAB_THEMES[0]!;
  const mastered = ALL_WORDS.filter((wd) => ctx.state.srs[wd.id]?.mastered).length;
  return (
    <div className="fade-up">
      <h1 className="font-display mt-5 text-3xl font-bold">Vocabulaire</h1>
      <p className="mt-1 text-[var(--dim)]">
        {ALL_WORDS.length} mots en 12 thèmes · {mastered} maîtrisé{mastered > 1 ? "s" : ""}.
        Écoute chaque mot, lis son exemple, puis ancre-le avec les flashcards.
      </p>
      <button type="button" className="btn-primary mt-4" onClick={() => ctx.go({ name: "flashcards" })}>
        <Layers size={18} /> Session de flashcards (répétition espacée)
      </button>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choisir un thème de vocabulaire">
        {VOCAB_THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={themeId === t.id}
            onClick={() => setThemeId(t.id)}
            className={`rounded-full px-4 py-2 font-extrabold ${
              themeId === t.id
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--surface)] border border-[var(--border)] text-[var(--dim)]"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
      <h2 className="font-display mt-6 text-xl font-bold">
        {theme.name} <span className="text-base text-[var(--dim)]" lang="en">· {theme.nameEn}</span>
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {theme.words.map((wd) => {
          const srs = ctx.state.srs[wd.id];
          return (
            <article key={wd.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold" lang="en">{wd.word}</h3>
                  <p className="font-semibold text-[var(--accent-strong)]">{wd.fr}</p>
                </div>
                <span className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">{wd.level}</span>
              </div>
              <p className="mt-1.5 text-sm text-[var(--dim)]" lang="en">{wd.def}</p>
              <p className="mt-2 rounded-xl bg-[var(--surface-2)] px-3 py-2 font-semibold" lang="en">
                « {wd.example} »
              </p>
              {wd.synonym && (
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  Synonyme : <span lang="en" className="font-bold">{wd.synonym}</span>
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <SpeakButton text={wd.word} lang={ctx.state.accent} label={`Écouter le mot ${wd.word}`} />
                <SpeakButton text={wd.example} lang={ctx.state.accent} label={`Écouter l'exemple de ${wd.word}`} />
                <FavoriteButton ctx={ctx} id={wd.id} label={wd.word} />
                {srs?.mastered && (
                  <span className="chip bg-[var(--good-soft)] text-[var(--good)]">
                    <Check size={13} /> Maîtrisé
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ── Flashcards with spaced repetition ────────────────────────────────────────
function FlashcardsScreen({ ctx }: { ctx: Ctx }) {
  const [queue, setQueue] = useState<string[]>(() => {
    const now = Date.now();
    const due = ALL_WORDS.filter((wd) => {
      const s = ctx.state.srs[wd.id];
      return s && s.due <= now && !s.mastered;
    }).map((wd) => wd.id);
    const fresh = ALL_WORDS.filter((wd) => !ctx.state.srs[wd.id]).map((wd) => wd.id);
    const rest = ALL_WORDS.filter((wd) => {
      const s = ctx.state.srs[wd.id];
      return s && s.due > now && !s.mastered;
    }).map((wd) => wd.id);
    return [...due, ...fresh, ...rest].slice(0, 20);
  });
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const currentId = queue[0];
  const word = ALL_WORDS.find((wd) => wd.id === currentId);
  const theme = VOCAB_THEMES.find((t) => t.words.some((wd) => wd.id === currentId));

  const grade = (kind: "unknown" | "hard" | "almost" | "mastered") => {
    if (!word) return;
    const prev = ctx.state.srs[word.id];
    const base = prev?.intervalDays ?? 0;
    const interval =
      kind === "unknown" ? 0 : kind === "hard" ? 1 : kind === "almost" ? Math.max(3, base * 2) : Math.max(7, base * 3);
    ctx.update((s) => {
      const today = todayKey();
      return {
        ...s,
        xp: s.xp + 2,
        activity: { ...s.activity, [today]: (s.activity[today] ?? 0) + 2 },
        srs: {
          ...s.srs,
          [word.id]: {
            due: Date.now() + interval * 24 * 3600 * 1000,
            intervalDays: interval,
            reps: (prev?.reps ?? 0) + 1,
            mastered: kind === "mastered" && (prev?.reps ?? 0) >= 1 ? true : kind === "mastered" ? true : false,
          },
        },
      };
    });
    setReviewed((n) => n + 1);
    setFlipped(false);
    setQueue((q) => {
      const [, ...rest] = q;
      return kind === "unknown" ? [...rest, word.id] : rest;
    });
  };

  if (!word) {
    return (
      <div className="fade-up">
        <BackButton ctx={ctx} to={{ name: "vocab" }} label="Vocabulaire" />
        <div className="card mt-4 p-6 text-center">
          <Trophy className="mx-auto text-[var(--gold)]" size={40} aria-hidden />
          <h1 className="font-display mt-2 text-2xl font-bold">Session terminée, Salima !</h1>
          <p className="mt-1 text-[var(--dim)]">
            {reviewed} carte{reviewed > 1 ? "s" : ""} révisée{reviewed > 1 ? "s" : ""}. Les mots
            difficiles reviendront bientôt, les mots maîtrisés dans plusieurs jours : c'est la
            répétition espacée.
          </p>
          <button type="button" className="btn-primary mt-4" onClick={() => ctx.go({ name: "home" })}>
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "vocab" }} label="Vocabulaire" />
      <h1 className="font-display mt-3 text-3xl font-bold">Flashcards</h1>
      <p className="mt-1 text-[var(--dim)] tabular-nums">
        Carte {reviewed + 1} · encore {queue.length} dans la session · thème : {theme?.name}
      </p>
      <div className="progress-track mt-3" aria-hidden>
        <div
          className="progress-fill"
          style={{ width: `${(reviewed / Math.max(1, reviewed + queue.length)) * 100}%` }}
        />
      </div>

      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        aria-label={
          flipped
            ? `Carte ${word.word} : ${word.fr}. Toucher pour revenir au mot.`
            : `Mot à deviner : ${word.word}. Toucher pour révéler la traduction.`
        }
        className="card mt-5 flex min-h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-[var(--surface)] to-[var(--surface-2)] p-6 text-center"
      >
        {!flipped ? (
          <span key="front" className="flip-in">
            <span className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">{word.level}</span>
            <span className="font-display mt-3 block text-4xl font-bold" lang="en">{word.word}</span>
            <span className="mt-2 block font-semibold text-[var(--dim)]" lang="en">{word.def}</span>
            <span className="mt-4 block text-sm font-bold text-[var(--accent-strong)]">
              Touche la carte pour révéler
            </span>
          </span>
        ) : (
          <span key="back" className="flip-in">
            <span className="font-display block text-3xl font-bold text-[var(--accent-strong)]">{word.fr}</span>
            <span className="mt-3 block rounded-2xl bg-[var(--surface)] px-4 py-2.5 font-semibold" lang="en">
              « {word.example} »
            </span>
            {word.synonym && (
              <span className="mt-2 block text-sm text-[var(--dim)]">
                Synonyme : <span lang="en" className="font-bold">{word.synonym}</span>
              </span>
            )}
          </span>
        )}
      </button>

      <div className="mt-3 flex justify-center gap-2">
        <SpeakButton text={word.word} lang={ctx.state.accent} label={`Écouter la prononciation de ${word.word}`} />
        <SpeakButton text={word.example} lang={ctx.state.accent} label={`Écouter l'exemple de ${word.word}`} />
      </div>

      {flipped && (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="group" aria-label="Évaluer ta connaissance de ce mot">
          <button type="button" className="btn-soft !bg-[var(--bad-soft)] font-extrabold" onClick={() => grade("unknown")}>
            Je ne sais pas
          </button>
          <button type="button" className="btn-soft !bg-[var(--gold-soft)] font-extrabold" onClick={() => grade("hard")}>
            Difficile
          </button>
          <button type="button" className="btn-soft !bg-[var(--lavender-soft)] font-extrabold" onClick={() => grade("almost")}>
            Presque acquis
          </button>
          <button type="button" className="btn-soft !bg-[var(--good-soft)] font-extrabold" onClick={() => grade("mastered")}>
            Maîtrisé
          </button>
        </div>
      )}
      <p className="mt-3 text-center text-sm text-[var(--dim)]">
        Ta réponse programme la prochaine révision : bientôt si c'est difficile, dans
        plusieurs jours si c'est maîtrisé.
      </p>
    </div>
  );
}

// ── Exam center ──────────────────────────────────────────────────────────────
function ExamsScreen({ ctx }: { ctx: Ctx }) {
  const { state, go } = ctx;
  return (
    <div className="fade-up">
      <h1 className="font-display mt-5 text-3xl font-bold">Exam Center</h1>
      <p className="mt-1 max-w-2xl text-[var(--dim)]">
        Examens blancs d'entraînement inspirés des formats CECRL — ce ne sont pas des sujets
        officiels ILES. Chronomètre, navigation libre entre les questions, sauvegarde
        automatique, correction détaillée après validation.
      </p>

      <h2 className="font-display mt-6 text-xl font-bold">Examens de fin de niveau</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((lv, i) => {
          const unlocked = i <= state.unlockedIndex;
          const best = state.examHistory
            .filter((e) => e.level === lv.code && e.kind === "level")
            .reduce((m, e) => Math.max(m, e.score / e.total), 0);
          return (
            <article key={lv.id} className={`card p-5 ${unlocked ? "" : "opacity-65"}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">Examen {lv.code}</h3>
                {unlocked ? (
                  <Timer className="text-[var(--accent)]" aria-hidden />
                ) : (
                  <Lock className="text-[var(--dim)]" aria-hidden />
                )}
              </div>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {lv.exam.length} questions · {lv.examMinutes} min · validation à 70 %
              </p>
              {best > 0 && (
                <p className="mt-1 text-sm font-bold text-[var(--good)]">
                  Meilleur score : {Math.round(best * 100)} %
                </p>
              )}
              <button
                type="button"
                disabled={!unlocked}
                className="btn-primary mt-3 w-full"
                onClick={() => go({ name: "exam-run", code: lv.code, kind: "level" })}
                aria-label={unlocked ? `Commencer l'examen ${lv.code}` : `Examen ${lv.code} verrouillé`}
              >
                {unlocked ? `Commencer l'examen ${lv.code}` : "Niveau verrouillé"}
              </button>
            </article>
          );
        })}
      </div>

      <h2 className="font-display mt-7 text-xl font-bold">Mini-tests par compétence</h2>
      <p className="mt-1 text-[var(--dim)]">
        8 questions ciblées au niveau {state.currentLevel}, sans enjeu de déblocage.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(["grammar", "listening", "reading", "vocabulary"] as Skill[]).map((skill) => (
          <button
            key={skill}
            type="button"
            className="btn-soft"
            onClick={() => go({ name: "exam-run", code: state.currentLevel, kind: "mini", skill })}
          >
            Mini-test · {SKILL_LABELS[skill]}
          </button>
        ))}
      </div>

      <h2 className="font-display mt-7 text-xl font-bold">Historique des résultats</h2>
      {state.examHistory.length === 0 ? (
        <p className="mt-2 text-[var(--dim)]">
          Aucun examen passé pour le moment. Ton premier résultat apparaîtra ici.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {[...state.examHistory].reverse().slice(0, 12).map((e) => (
            <li key={e.id} className="card flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">{e.level}</span>
              <span className="font-bold">{e.kind === "level" ? "Examen de niveau" : "Mini-test"}</span>
              <span className={`font-extrabold tabular-nums ${e.score / e.total >= 0.7 ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                {e.score}/{e.total} · {Math.round((e.score / e.total) * 100)} %
              </span>
              <span className="ml-auto text-sm font-semibold text-[var(--dim)]">
                {new Date(e.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} ·{" "}
                {Math.floor(e.durationSec / 60)} min {e.durationSec % 60} s
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function miniTestQuestions(code: string, skill: Skill): Question[] {
  const lv = levelByCode(code);
  const pool: Question[] = [];
  if (skill === "grammar") pool.push(...lv.grammar.flatMap((g) => g.exercises));
  if (skill === "listening") pool.push(...lv.listening.questions, ...lv.exam.filter((qq) => qq.skill === "listening"));
  if (skill === "reading") pool.push(...lv.reading.questions, ...lv.exam.filter((qq) => qq.skill === "reading"));
  if (skill === "vocabulary") {
    const words = ALL_WORDS.filter((wd) => wd.level === code);
    const base = words.length >= 4 ? words : ALL_WORDS.slice(0, 24);
    base.slice(0, 8).forEach((wd, i) => {
      const others = base.filter((o) => o.id !== wd.id).slice(i, i + 2);
      const options = [wd.fr, ...others.map((o) => o.fr)];
      const rotated = [...options.slice(i % 3), ...options.slice(0, i % 3)];
      pool.push({
        id: `mini-voc-${wd.id}`,
        skill: "vocabulary",
        prompt: `Que signifie « ${wd.word} » ?`,
        options: rotated,
        answer: rotated.indexOf(wd.fr),
        explain: `${wd.word} = ${wd.fr}. Exemple : ${wd.example}`,
      });
    });
    return pool;
  }
  // Deterministic rotation so retakes feel fresh but stable within a day.
  const day = new Date().getDate();
  const rotated = [...pool.slice(day % Math.max(1, pool.length)), ...pool.slice(0, day % Math.max(1, pool.length))];
  return rotated.slice(0, 8);
}

function ExamRunScreen({
  ctx,
  code,
  kind,
  skill,
}: {
  ctx: Ctx;
  code: string;
  kind: "level" | "mini";
  skill?: Skill;
}) {
  const lv = levelByCode(code);
  const questions = useMemo(
    () => (kind === "level" ? lv.exam : miniTestQuestions(code, skill ?? "grammar")),
    [kind, lv, code, skill],
  );
  const totalSeconds = kind === "level" ? lv.examMinutes * 60 : 8 * 60;
  const draft =
    kind === "level" && ctx.state.examDraft?.level === code ? ctx.state.examDraft : null;
  const [answers, setAnswers] = useState<Record<string, number>>(draft?.answers ?? {});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [submitted, setSubmitted] = useState<null | { score: number }>(null);
  const startedRef = useRef(Date.now());
  const submittedRef = useRef(false);

  const submit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const score = questions.filter((qq) => answers[qq.id] === qq.answer).length;
    const durationSec = Math.round((Date.now() - startedRef.current) / 1000);
    ctx.recordAnswers(questions, answers);
    ctx.update((s) => {
      const pct = score / questions.length;
      const idx = LEVELS.findIndex((l) => l.code === code);
      const passed = kind === "level" && pct >= 0.7;
      const today = todayKey();
      const gained = kind === "level" ? 50 : 20;
      let certificates = s.certificates;
      if (passed && !certificates.some((c) => c.level === code)) {
        certificates = [
          ...certificates,
          {
            level: code,
            score,
            total: questions.length,
            date: new Date().toISOString(),
            certId: `SA-${code}-${Date.now().toString(36).toUpperCase()}`,
          },
        ];
      }
      return {
        ...s,
        xp: s.xp + gained,
        activity: { ...s.activity, [today]: (s.activity[today] ?? 0) + gained },
        examDraft: null,
        unlockedIndex: passed ? Math.max(s.unlockedIndex, Math.min(LEVELS.length - 1, idx + 1)) : s.unlockedIndex,
        currentLevel: passed && idx + 1 < LEVELS.length ? LEVELS[idx + 1]!.code : s.currentLevel,
        certificates,
        examHistory: [
          ...s.examHistory,
          {
            id: `exam-${Date.now()}`,
            level: code,
            kind,
            score,
            total: questions.length,
            at: new Date().toISOString(),
            durationSec,
          },
        ].slice(-60),
        recent: [
          { label: `${kind === "level" ? "Examen" : "Mini-test"} ${code} · ${score}/${questions.length}`, at: new Date().toISOString() },
          ...s.recent,
        ].slice(0, 12),
      };
    });
    setSubmitted({ score });
    window.scrollTo({ top: 0 });
  }, [answers, questions, ctx, kind, code]);

  useEffect(() => {
    if (submitted) return;
    const t = window.setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          window.clearInterval(t);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [submitted]);

  useEffect(() => {
    if (secondsLeft === 0 && !submitted) submit();
  }, [secondsLeft, submitted, submit]);

  const choose = (qid: string, oi: number) => {
    const next = { ...answers, [qid]: oi };
    setAnswers(next);
    if (kind === "level") {
      ctx.update((s) => ({
        ...s,
        examDraft: { level: code, answers: next, startedAt: startedRef.current },
      }));
    }
  };

  if (submitted) {
    const pct = Math.round((submitted.score / questions.length) * 100);
    const passed = kind === "level" && pct >= 70;
    const bySkill = new Map<string, { ok: number; total: number }>();
    for (const qq of questions) {
      const entry = bySkill.get(SKILL_LABELS[qq.skill]) ?? { ok: 0, total: 0 };
      entry.total += 1;
      if (answers[qq.id] === qq.answer) entry.ok += 1;
      bySkill.set(SKILL_LABELS[qq.skill], entry);
    }
    return (
      <div className="fade-up">
        <div className="card mt-5 p-6 text-center">
          <Trophy className="mx-auto text-[var(--gold)]" size={42} aria-hidden />
          <h1 className="font-display mt-2 text-3xl font-bold">
            {submitted.score} / {questions.length} · {pct} %
          </h1>
          <p className="mx-auto mt-1 max-w-xl text-[var(--dim)]">
            {passed
              ? `Niveau ${code} validé, Salima ! Le niveau suivant est débloqué et ton certificat interne t'attend.`
              : kind === "level"
                ? "Pas encore 70 % : regarde la correction détaillée, révise tes erreurs dans Smart Revision, puis retente l'examen quand tu te sens prête."
                : "Mini-test terminé. La correction ci-dessous t'aide à cibler tes révisions."}
          </p>
          <div className="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2">
            {[...bySkill.entries()].map(([label, v]) => (
              <span key={label} className="chip bg-[var(--surface-2)]">
                {label} : {v.ok}/{v.total}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {passed && (
              <button type="button" className="btn-primary" onClick={() => ctx.go({ name: "certificates" })}>
                <Award size={18} /> Voir mon certificat
              </button>
            )}
            <button type="button" className="btn-soft" onClick={() => ctx.go({ name: "revision" })}>
              <Brain size={17} /> Réviser mes erreurs
            </button>
            <button type="button" className="btn-soft" onClick={() => ctx.go({ name: "exams" })}>
              Retour à l'Exam Center
            </button>
          </div>
        </div>
        <h2 className="font-display mt-6 text-xl font-bold">Correction détaillée</h2>
        <div className="mt-3 space-y-3">
          {questions.map((qq, i) => {
            const ok = answers[qq.id] === qq.answer;
            return (
              <article key={qq.id} className="card p-4">
                <p className="font-bold">
                  <span className="mr-2 text-[var(--accent-strong)]">{i + 1}.</span>
                  <span lang="en">{qq.prompt}</span>
                </p>
                <p className="mt-1.5 text-sm">
                  Ta réponse :{" "}
                  <strong lang="en" className={ok ? "text-[var(--good)]" : "text-[var(--bad)]"}>
                    {answers[qq.id] !== undefined ? qq.options[answers[qq.id]!] : "— sans réponse —"}
                  </strong>
                  {!ok && (
                    <>
                      {" "}· Bonne réponse : <strong lang="en" className="text-[var(--good)]">{qq.options[qq.answer]}</strong>
                    </>
                  )}
                </p>
                <p className="mt-1 text-sm text-[var(--dim)]">{qq.explain}</p>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  const qq = questions[current]!;
  const answeredCount = Object.keys(answers).length;
  return (
    <div className="fade-up">
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold">
          {kind === "level" ? `Examen ${code}` : `Mini-test ${SKILL_LABELS[skill ?? "grammar"]} · ${code}`}
        </h1>
        <span
          className={`chip tabular-nums ${secondsLeft < 120 ? "bg-[var(--bad-soft)] text-[var(--bad)]" : "bg-[var(--gold-soft)] text-[var(--gold)]"}`}
          role="timer"
          aria-label={`Temps restant : ${Math.floor(secondsLeft / 60)} minutes ${secondsLeft % 60} secondes`}
        >
          <Timer size={14} /> {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
        </span>
        <span className="text-sm font-bold text-[var(--dim)] tabular-nums">
          {answeredCount}/{questions.length} réponses · sauvegarde automatique
        </span>
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Mode examen : aucun indice pendant l'épreuve. La correction arrive après validation.
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5" role="navigation" aria-label="Navigation entre les questions">
        {questions.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Aller à la question ${i + 1}${answers[item.id] !== undefined ? " (répondue)" : ""}`}
            aria-current={i === current ? "true" : undefined}
            onClick={() => setCurrent(i)}
            className={`flex h-10 w-10 items-center justify-center rounded-full font-extrabold tabular-nums ${
              i === current
                ? "bg-[var(--accent)] text-white"
                : answers[item.id] !== undefined
                  ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  : "bg-[var(--surface)] border border-[var(--border)] text-[var(--dim)]"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <fieldset className="card mt-4 p-5 sm:p-6">
        <legend className="sr-only">Question {current + 1} sur {questions.length}</legend>
        <p className="text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
          Question {current + 1} / {questions.length} · {SKILL_LABELS[qq.skill]}
        </p>
        <p className="mt-2 text-xl font-bold leading-relaxed" lang="en">{qq.prompt}</p>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {qq.options.map((opt, oi) => (
            <button
              key={oi}
              type="button"
              aria-pressed={answers[qq.id] === oi}
              aria-label={`Réponse : ${opt}`}
              onClick={() => choose(qq.id, oi)}
              className={`min-h-13 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${
                answers[qq.id] === oi
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
              lang="en"
            >
              {opt}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn-soft"
          disabled={current === 0}
          onClick={() => setCurrent(current - 1)}
        >
          <ChevronLeft size={17} /> Précédente
        </button>
        <button
          type="button"
          className="btn-soft"
          disabled={current >= questions.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          Suivante <ChevronRight size={17} />
        </button>
        <button type="button" className="btn-primary ml-auto" onClick={submit}>
          Valider l'examen ({answeredCount}/{questions.length})
        </button>
      </div>
    </div>
  );
}

// ── Placement test ───────────────────────────────────────────────────────────
function PlacementScreen({ ctx }: { ctx: Ctx }) {
  const [result, setResult] = useState<null | { level: string; score: number }>(null);
  if (result) {
    return (
      <div className="fade-up">
        <div className="card mt-6 p-6 text-center">
          <Target className="mx-auto text-[var(--accent)]" size={42} aria-hidden />
          <h1 className="font-display mt-2 text-3xl font-bold">
            Ton niveau de départ : {result.level}
          </h1>
          <p className="mx-auto mt-1 max-w-xl text-[var(--dim)]">
            Score {result.score}/{PLACEMENT.length}. Ce positionnement est approximatif et non
            officiel : il sert uniquement à éviter les répétitions inutiles. Les niveaux
            jusqu'à {result.level} sont débloqués, et tu peux toujours revenir travailler les
            niveaux précédents.
          </p>
          <button
            type="button"
            className="btn-primary mt-5"
            onClick={() => ctx.go({ name: "level", code: result.level })}
          >
            Commencer au niveau {result.level}
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "path" }} label="Parcours" />
      <h1 className="font-display mt-3 text-3xl font-bold">Test de positionnement</h1>
      <p className="mt-1 max-w-2xl text-[var(--dim)]">
        15 questions de difficulté croissante, de A1 à C1. Réponds sans aide : si tu ne sais
        pas, choisis au hasard, c'est normal. Résultat approximatif, non officiel.
      </p>
      <div className="mt-5">
        <Quiz
          questions={PLACEMENT}
          finishLabel="Valider mon positionnement"
          onFinish={(score, answers) => {
            ctx.recordAnswers(PLACEMENT, answers);
            const bands = ["A1", "A2", "B1", "B2", "C1"];
            let level = "A1";
            for (const band of bands) {
              const qs = PLACEMENT.filter((p) => p.level === band);
              const ok = qs.filter((p) => answers[p.id] === p.answer).length;
              if (ok >= 2) level = band;
            }
            const idx = LEVELS.findIndex((l) => l.code === level);
            ctx.update((s) => ({
              ...s,
              placementDone: true,
              placementLevel: level,
              unlockedIndex: Math.max(s.unlockedIndex, idx),
              currentLevel: level,
            }));
            setResult({ level, score });
          }}
        />
      </div>
    </div>
  );
}

// ── Smart revision ───────────────────────────────────────────────────────────
function RevisionScreen({ ctx }: { ctx: Ctx }) {
  const { state, go } = ctx;
  const now = Date.now();
  const dueWords = ALL_WORDS.filter((wd) => {
    const s = state.srs[wd.id];
    return s && s.due <= now && !s.mastered;
  });
  const weakSkills = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of state.errors) counts.set(e.skill, (counts.get(e.skill) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [state.errors]);
  const favorites = state.favorites;

  const downloadSheet = () => {
    const lv = levelByCode(state.currentLevel);
    const lines: string[] = [
      `Salima Academy — Fiche de révision ${lv.code}`,
      `Générée le ${new Date().toLocaleDateString("fr-FR")}`,
      "",
      "=== Règles de grammaire du niveau ===",
      ...lv.grammar.flatMap((g) => [`\n${g.titleFr} (${g.title})`, g.simple, ...g.structure.map((s) => `  • ${s}`)]),
      "",
      "=== Mes erreurs à retravailler ===",
      ...(state.errors.length
        ? state.errors.map((e) => `• ${e.prompt} → ${e.correct} (${e.explain})`)
        : ["Aucune erreur enregistrée. Bravo !"]),
      "",
      "=== Mots à réviser ===",
      ...(dueWords.length
        ? dueWords.map((wd) => `• ${wd.word} = ${wd.fr} — ${wd.example}`)
        : ["Aucun mot en attente de révision."]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fiche-revision-salima-${lv.code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fade-up">
      <h1 className="font-display mt-5 text-3xl font-bold">Smart Revision</h1>
      <p className="mt-1 max-w-2xl text-[var(--dim)]">
        Ta révision intelligente : erreurs fréquentes, mots oubliés et compétences à
        renforcer, calculés à partir de tes vraies réponses.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="card p-4 text-center">
          <p className="font-display text-3xl font-bold tabular-nums">{state.errors.length}</p>
          <p className="font-semibold text-[var(--dim)]">erreurs dans ton carnet</p>
        </div>
        <div className="card p-4 text-center">
          <p className="font-display text-3xl font-bold tabular-nums">{dueWords.length}</p>
          <p className="font-semibold text-[var(--dim)]">mots à réviser maintenant</p>
        </div>
        <div className="card p-4 text-center">
          <p className="font-display text-3xl font-bold tabular-nums">
            {ALL_WORDS.filter((wd) => state.srs[wd.id]?.mastered).length}
          </p>
          <p className="font-semibold text-[var(--dim)]">mots maîtrisés</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => go({ name: "flashcards" })}>
          <Layers size={18} /> Séance de révision adaptée
        </button>
        <button type="button" className="btn-soft" onClick={downloadSheet}>
          <Download size={17} /> Télécharger ma fiche de révision
        </button>
      </div>

      {weakSkills.length > 0 && (
        <section className="card mt-5 p-5">
          <h2 className="font-extrabold">Compétences à renforcer</h2>
          <ul className="mt-3 space-y-2.5">
            {weakSkills.map(([skill, n]) => (
              <li key={skill} className="flex items-center gap-3">
                <span className="w-44 shrink-0 font-bold">{skill}</span>
                <div className="progress-track flex-1" aria-hidden>
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, n * 18)}%` }}
                  />
                </div>
                <span className="font-extrabold tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Plus la barre est longue, plus cette compétence mérite une séance ciblée.
          </p>
        </section>
      )}

      <section className="mt-6">
        <h2 className="font-display text-xl font-bold">Carnet d'erreurs personnel</h2>
        {state.errors.length === 0 ? (
          <p className="mt-2 text-[var(--dim)]">
            Aucune erreur enregistrée pour le moment. Quand tu te tromperas dans un exercice,
            l'erreur et sa correction viendront ici automatiquement — et disparaîtront quand
            tu répondras juste.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {state.errors.slice(0, 30).map((e) => (
              <li key={e.qid} className="card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip bg-[var(--bad-soft)] text-[var(--bad)]">{e.skill}</span>
                  <span className="text-xs font-bold text-[var(--dim)]">
                    {new Date(e.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
                  </span>
                </div>
                <p className="mt-1.5 font-bold" lang="en">{e.prompt}</p>
                <p className="mt-1 text-sm">
                  Ta réponse : <span lang="en" className="font-bold text-[var(--bad)]">{e.chosen}</span>
                  {" "}· Bonne réponse : <span lang="en" className="font-bold text-[var(--good)]">{e.correct}</span>
                </p>
                <p className="mt-1 text-sm text-[var(--dim)]">{e.explain}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="font-display text-xl font-bold">Mes favoris</h2>
        {favorites.length === 0 ? (
          <p className="mt-2 text-[var(--dim)]">
            Touche « Favori » sur une leçon ou un mot pour le retrouver ici.
          </p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {favorites.map((id) => {
              const word = ALL_WORDS.find((wd) => wd.id === id);
              const lesson = LEVELS.flatMap((l) => l.grammar).find((g) => g.id === id);
              const label = word ? `${word.word} · ${word.fr}` : lesson ? lesson.titleFr : id;
              return (
                <li key={id} className="chip !py-2 !text-sm bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                  <BookmarkCheck size={14} /> {label}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

// ── Certificates ─────────────────────────────────────────────────────────────
function downloadCertificate(cert: ProgressState["certificates"][number]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1131;
  const g = canvas.getContext("2d");
  if (!g) return;
  g.fillStyle = "#fbf6f0";
  g.fillRect(0, 0, 1600, 1131);
  g.strokeStyle = "#c9a24b";
  g.lineWidth = 6;
  g.strokeRect(48, 48, 1504, 1035);
  g.strokeStyle = "#e3b7c6";
  g.lineWidth = 2;
  g.strokeRect(72, 72, 1456, 987);
  g.textAlign = "center";
  g.fillStyle = "#8f76c4";
  g.font = "600 34px Georgia, serif";
  g.fillText("SALIMA ACADEMY", 800, 190);
  g.fillStyle = "#2e2a33";
  g.font = "italic 44px Georgia, serif";
  g.fillText("Certificat de réussite", 800, 285);
  g.font = "30px Georgia, serif";
  g.fillStyle = "#7a6f7d";
  g.fillText("Ce certificat interne est décerné à", 800, 385);
  g.fillStyle = "#a84a67";
  g.font = "bold 96px Georgia, serif";
  g.fillText("Salima", 800, 505);
  g.fillStyle = "#2e2a33";
  g.font = "36px Georgia, serif";
  g.fillText(`pour la validation du niveau ${cert.level} du parcours CECRL`, 800, 600);
  g.font = "32px Georgia, serif";
  g.fillText(
    `Résultat à l'examen de niveau : ${cert.score}/${cert.total} (${Math.round((cert.score / cert.total) * 100)} %)`,
    800,
    675,
  );
  g.fillStyle = "#7a6f7d";
  g.font = "28px Georgia, serif";
  g.fillText(
    `Délivré le ${new Date(cert.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`,
    800,
    770,
  );
  g.font = "24px Georgia, serif";
  g.fillText(`Identifiant : ${cert.certId}`, 800, 830);
  g.font = "italic 23px Georgia, serif";
  g.fillText(
    "Certificat interne à Salima Academy — il ne s'agit pas d'une certification officielle ILES ou CECRL.",
    800,
    960,
  );
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificat-salima-${cert.level}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}

function CertificatesScreen({ ctx }: { ctx: Ctx }) {
  const { state } = ctx;
  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "home" }} label="Accueil" />
      <h1 className="font-display mt-3 text-3xl font-bold">Mes certificats</h1>
      <p className="mt-1 max-w-2xl text-[var(--dim)]">
        Chaque certificat se débloque réellement quand tu valides l'examen d'un niveau avec
        au moins 70 %. Ce sont des certificats internes à Salima Academy, pas des
        certifications officielles ILES ou CECRL.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {LEVELS.map((lv) => {
          const cert = state.certificates.find((c) => c.level === lv.code);
          return (
            <article
              key={lv.id}
              className={`card p-5 ${cert ? "border-2 !border-[var(--gold)]" : "opacity-70"}`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Niveau {lv.code} · {lv.name}</h2>
                {cert ? <Award className="text-[var(--gold)]" aria-hidden /> : <Lock className="text-[var(--dim)]" aria-hidden />}
              </div>
              {cert ? (
                <>
                  <p className="mt-1.5 text-sm text-[var(--dim)]">
                    Validé le{" "}
                    {new Date(cert.date).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    · {cert.score}/{cert.total} · {cert.certId}
                  </p>
                  <button type="button" className="btn-primary mt-3" onClick={() => downloadCertificate(cert)}>
                    <Download size={17} /> Télécharger le certificat (image)
                  </button>
                </>
              ) : (
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  À débloquer : réussis l'examen de fin de niveau {lv.code} avec 70 % minimum.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ── Global search + dictionary ───────────────────────────────────────────────
function SearchScreen({ ctx }: { ctx: Ctx }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const words = q
    ? ALL_WORDS.filter(
        (wd) =>
          wd.word.toLowerCase().includes(q) ||
          wd.fr.toLowerCase().includes(q) ||
          wd.def.toLowerCase().includes(q),
      ).slice(0, 20)
    : [];
  const lessons = q
    ? LEVELS.flatMap((lv) =>
        lv.grammar
          .filter(
            (g) =>
              g.title.toLowerCase().includes(q) || g.titleFr.toLowerCase().includes(q),
          )
          .map((g) => ({ lv, g })),
      )
    : [];
  const modules = q
    ? LEVELS.flatMap((lv) =>
        [
          { label: `Écoute ${lv.code} · ${lv.listening.title}`, route: { name: "listening", code: lv.code } as Route },
          { label: `Lecture ${lv.code} · ${lv.reading.title}`, route: { name: "reading", code: lv.code } as Route },
          { label: `Speaking ${lv.code} · ${lv.speaking.title}`, route: { name: "speaking", code: lv.code } as Route },
          { label: `Writing ${lv.code} · ${lv.writing.title}`, route: { name: "writing", code: lv.code } as Route },
        ].filter((m) => m.label.toLowerCase().includes(q)),
      )
    : [];

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "home" }} label="Accueil" />
      <h1 className="font-display mt-3 text-3xl font-bold">Recherche & dictionnaire</h1>
      <label htmlFor="global-search" className="sr-only">
        Rechercher un mot, une leçon ou un module
      </label>
      <div className="relative mt-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dim)]" size={20} aria-hidden />
        <input
          id="global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Un mot anglais ou français, une règle de grammaire…"
          className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-3.5 pl-12 pr-4 text-lg shadow-sm"
        />
      </div>
      {!q && (
        <p className="mt-4 text-[var(--dim)]">
          Le dictionnaire intégré couvre les {ALL_WORDS.length} mots de la plateforme, avec
          définition, traduction, exemple et prononciation. Essaie « garden », « fier » ou
          « present perfect ».
        </p>
      )}
      {q && words.length === 0 && lessons.length === 0 && modules.length === 0 && (
        <p className="mt-4 text-[var(--dim)]" role="status">
          Aucun résultat pour « {query} ». Essaie un autre mot, en anglais ou en français.
        </p>
      )}
      {words.length > 0 && (
        <section className="mt-5">
          <h2 className="font-display text-xl font-bold">Dictionnaire</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {words.map((wd) => (
              <li key={wd.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-lg font-extrabold" lang="en">
                    {wd.word} <span className="font-semibold text-[var(--accent-strong)]">· {wd.fr}</span>
                  </p>
                  <SpeakButton text={wd.word} lang={ctx.state.accent} label={`Écouter le mot ${wd.word}`} small />
                </div>
                <p className="text-sm text-[var(--dim)]" lang="en">{wd.def}</p>
                <p className="mt-1.5 font-semibold" lang="en">« {wd.example} »</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {lessons.length > 0 && (
        <section className="mt-5">
          <h2 className="font-display text-xl font-bold">Leçons de grammaire</h2>
          <ul className="mt-3 space-y-2">
            {lessons.map(({ lv, g }) => (
              <li key={g.id}>
                <button
                  type="button"
                  className="card flex w-full items-center gap-3 p-4 text-left"
                  onClick={() => ctx.go({ name: "grammar", code: lv.code, id: g.id })}
                >
                  <span className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">{lv.code}</span>
                  <span className="font-extrabold">{g.titleFr}</span>
                  <ChevronRight className="ml-auto" size={18} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {modules.length > 0 && (
        <section className="mt-5">
          <h2 className="font-display text-xl font-bold">Modules</h2>
          <ul className="mt-3 space-y-2">
            {modules.map((m) => (
              <li key={m.label}>
                <button
                  type="button"
                  className="card flex w-full items-center gap-3 p-4 text-left font-extrabold"
                  onClick={() => ctx.go(m.route)}
                >
                  {m.label}
                  <ChevronRight className="ml-auto" size={18} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ── Notes ────────────────────────────────────────────────────────────────────
function NotesScreen({ ctx }: { ctx: Ctx }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const add = () => {
    if (!title.trim() || !body.trim()) {
      setError("Donne un titre et un contenu à ta note avant de l'enregistrer.");
      return;
    }
    setError(null);
    ctx.update((s) => ({
      ...s,
      notes: [
        { id: `note-${Date.now()}`, title: title.trim(), body: body.trim(), at: new Date().toISOString() },
        ...s.notes,
      ],
    }));
    setTitle("");
    setBody("");
  };
  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "home" }} label="Accueil" />
      <h1 className="font-display mt-3 text-3xl font-bold">Mes notes personnelles</h1>
      <section className="card mt-4 p-5">
        <label htmlFor="note-title" className="font-extrabold">Titre de la note</label>
        <input
          id="note-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex. : Pièges du present perfect"
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
        />
        <label htmlFor="note-body" className="mt-4 block font-extrabold">Contenu</label>
        <textarea
          id="note-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          placeholder="Écris ce que tu veux retenir…"
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 leading-relaxed"
        />
        {error && (
          <p className="mt-2 font-semibold text-[var(--bad)]" role="alert">{error}</p>
        )}
        <button type="button" className="btn-primary mt-3" onClick={add}>
          <NotebookPen size={17} /> Enregistrer la note
        </button>
      </section>
      {ctx.state.notes.length === 0 ? (
        <p className="mt-4 text-[var(--dim)]">Aucune note pour le moment.</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {ctx.state.notes.map((n) => (
            <li key={n.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-extrabold">{n.title}</h2>
                <button
                  type="button"
                  aria-label={`Supprimer la note ${n.title}`}
                  className="btn-soft !min-h-9 !px-2.5 text-sm"
                  onClick={() =>
                    ctx.update((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }))
                  }
                >
                  <X size={15} />
                </button>
              </div>
              <p className="mt-1 whitespace-pre-line text-[var(--dim)]">{n.body}</p>
              <p className="mt-2 text-xs font-bold text-[var(--dim)]">
                {new Date(n.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Resources ────────────────────────────────────────────────────────────────
function ResourcesScreen({ ctx }: { ctx: Ctx }) {
  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "home" }} label="Accueil" />
      <h1 className="font-display mt-3 text-3xl font-bold">Ressources fiables</h1>
      <p className="mt-1 max-w-2xl text-[var(--dim)]">
        Ton parcours est aligné sur le CECRL du Conseil de l'Europe. Ces ressources
        publiques vérifiées complètent ton apprentissage ; aucun contenu n'en est copié, et
        rien ici n'est présenté comme un document officiel ILES — tes documents ILES
        pourront être intégrés à la plateforme quand ils seront disponibles.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {RESOURCES.map((r) => (
          <li key={r.id} className="card p-5">
            <span className="chip bg-[var(--lavender-soft)] text-[var(--lavender)]">{r.tag}</span>
            <h2 className="mt-2 font-extrabold leading-snug">{r.name}</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">{r.desc}</p>
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-soft mt-3 text-sm"
              aria-label={`Ouvrir la ressource : ${r.name} (nouvel onglet)`}
            >
              Ouvrir <ExternalLink size={15} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Settings ─────────────────────────────────────────────────────────────────
function SettingsScreen({ ctx }: { ctx: Ctx }) {
  const { state, update } = ctx;
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "salima-academy-progression.json";
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Progression exportée : garde ce fichier en lieu sûr.");
  };

  const importProgress = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseState(text);
      update(() => parsed);
      setMessage("Progression importée avec succès. Bon retour, Salima !");
    } catch {
      setMessage("Ce fichier n'est pas une progression Salima Academy valide.");
    }
  };

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      setMessage("Les notifications ne sont pas disponibles sur cet appareil.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification("Salima Academy", {
        body: "Rappel activé : une petite séance d'anglais aujourd'hui, Salima ?",
      });
      setMessage("Notifications activées sur cet appareil.");
    } else {
      setMessage("Notifications refusées ou bloquées par le navigateur ; rien n'a été activé.");
    }
  };

  return (
    <div className="fade-up">
      <BackButton ctx={ctx} to={{ name: "home" }} label="Accueil" />
      <h1 className="font-display mt-3 text-3xl font-bold">Réglages</h1>
      {message && (
        <p className="mt-3 rounded-2xl bg-[var(--gold-soft)] px-4 py-3 font-semibold" role="status">
          {message}
        </p>
      )}

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Ton avatar</h2>
        <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Choisir ton avatar">
          {Object.entries(AVATARS).map(([key, a]) => (
            <button
              key={key}
              type="button"
              aria-pressed={state.avatar === key}
              aria-label={`Avatar ${a.label}`}
              onClick={() => update((s) => ({ ...s, avatar: key }))}
              className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 ${
                state.avatar === key ? "ring-2 ring-[var(--accent)] bg-[var(--accent-soft)]" : ""
              }`}
            >
              <Avatar kind={key} size={52} />
              <span className="text-xs font-extrabold">{a.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Accent audio préféré</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Tous les audios MP3 existent dans les deux accents ; ce choix s'applique partout et
          ne dépend jamais de la langue de ton navigateur.
        </p>
        <div className="mt-3 flex gap-2" role="group" aria-label="Choisir l'accent audio préféré">
          {(["en-GB", "en-US"] as Accent[]).map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={state.accent === a}
              className="btn-soft"
              onClick={() => update((s) => ({ ...s, accent: a }))}
            >
              {a === "en-GB" ? "🇬🇧 British (en-GB)" : "🇺🇸 American (en-US)"}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-extrabold">Apparence</h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choisir le thème">
          {(
            [
              ["auto", "Automatique"],
              ["light", "Clair ivoire"],
              ["dark", "Sombre prune"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={state.theme === value}
              className="btn-soft"
              onClick={() => update((s) => ({ ...s, theme: value }))}
            >
              {label}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-extrabold">Objectif quotidien</h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choisir l'objectif quotidien en XP">
          {[30, 50, 80, 120].map((xp) => (
            <button
              key={xp}
              type="button"
              aria-pressed={state.dailyGoalXp === xp}
              className="btn-soft tabular-nums"
              onClick={() => update((s) => ({ ...s, dailyGoalXp: xp }))}
            >
              {xp} XP / jour
            </button>
          ))}
        </div>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Concentration et rappels</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-soft"
            aria-pressed={state.focusMode}
            onClick={() => update((s) => ({ ...s, focusMode: !s.focusMode }))}
          >
            Mode concentration : {state.focusMode ? "activé" : "désactivé"}
          </button>
          <button type="button" className="btn-soft" onClick={enableNotifications}>
            Activer les rappels de révision
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          Le mode concentration masque la navigation pour ne garder que ta séance. Les
          rappels utilisent les notifications de ton appareil, avec ton autorisation.
        </p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-extrabold">Ta progression</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Sauvegardée automatiquement dans ce navigateur (localStorage) et restaurée à
          chaque visite sur cet appareil. Pour changer d'appareil ou de navigateur,
          exporte-la en fichier puis importe-la là-bas.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-soft" onClick={exportProgress}>
            <Download size={16} /> Exporter ma progression
          </button>
          <button type="button" className="btn-soft" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Importer une progression
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="sr-only"
            aria-label="Choisir un fichier de progression à importer"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importProgress(f);
              e.target.value = "";
            }}
          />
        </div>
      </section>

      <section className="card mt-4 border-2 !border-[var(--bad)] p-5">
        <h2 className="font-extrabold text-[var(--bad)]">Réinitialiser la progression</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Efface définitivement XP, leçons, flashcards, erreurs, favoris, notes, certificats
          et historique d'examens. Pense à exporter avant, si tu hésites.
        </p>
        {!confirmReset ? (
          <button type="button" className="btn-soft mt-3" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} /> Réinitialiser…
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="alert">
            <p className="w-full font-extrabold">Es-tu sûre, Salima ? Cette action est irréversible.</p>
            <button
              type="button"
              className="btn-primary !bg-none bg-[var(--bad)]"
              onClick={() => {
                try {
                  localStorage.removeItem(LS_KEY);
                } catch {
                  /* ignore */
                }
                update(() => defaultState());
                setConfirmReset(false);
                setMessage("Progression réinitialisée. Nouveau départ, Salima !");
              }}
            >
              Oui, tout effacer
            </button>
            <button type="button" className="btn-soft" onClick={() => setConfirmReset(false)}>
              Annuler
            </button>
          </div>
        )}
      </section>
      <Analytics />
    </div>
  );
}
