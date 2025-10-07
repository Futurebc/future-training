import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, Lock, Unlock, ClipboardList, PlayCircle, BookOpen, Trophy, RefreshCw, ShieldCheck } from "lucide-react";

/**
 * Future – New Starter Training Site (Manual-Exact, Open-Answer)
 * --------------------------------------------------------------
 * Changes in this version (per request):
 * - Uses the EXACT question wording and phases from "Future Manual 2022" (no renaming)
 * - Replaces multiple-choice with open answers to avoid wrong/mismatched options
 * - Adds simple Manager Review to approve knowledge tests (prevents self-marking)
 * - Keeps 50/50 weighting (Knowledge approved = 50%, Practical submitted = 50%)
 * - Gate: next module unlocks when Knowledge is APPROVED + Practical submitted
 */

// ---------- QUESTIONS FROM MANUAL (VERBATIM) ----------
// Source prompts pulled verbatim from the manual question list.
const Q = {
  morals: "Future’s Moral Code?",
  hotExclusive: "Six points to develop hot and exclusive companies?",
  salesProcess: "What is the sales Process? ",
  fourCloses: "What are the 4 closes?",
  pitchTimeDates: "How do you close….  Pitch for Time and Dates? ",
  qualityVacancy: "What are 6 points of a Quality Vacancy? ",
  vacancyRaising: "What is the vacancy Raising Process?",
  topDown: "What is the Top down model? ",
  buildingCommitment: "What are 6 Points of Building Commitment? ",
  interviewSix: "What are 6 points of an interview?",
  interviewMatching: "What is the Interview and Matching Process?",
  triangleNeeds: "What is the Triangle of needs? ",
  maslow: "How do we use Maslow?",
  herzberg: "Herzberg?",
  battery: "Battery analogy?",
  qualityMatch: "Six points of a quality match? ",
  managingOverview: "Six points of managing the overview? ",
  aroundTrack: "Going around the track(9 points)?"
};

// ---------- CURRICULUM (GROUPED BY TOPIC ORDER) ----------
const curriculum = [
  {
    id: "m1",
    title: "Sales Process & 4 closes",
    estMins: 60,
    focus: "Sales Process, 4 closes, Pitch for Time and Dates",
    goals: ["Understand the sales Process", "Recall the 4 closes", "Use Pitch for Time and Dates"],
    primer:
      "Study: sales Process; 4 closes; Pitch for Time and Dates.",
    questions: [Q.salesProcess, Q.fourCloses, Q.pitchTimeDates],
    practical: [
      { id: "m1p1", task: "Role‑play an outbound call using the sales Process and one close. Paste notes or link.", evidence: "urlOrText" },
      { id: "m1p2", task: "Write your Pitch for Time and Dates for a live prospect (word‑for‑word).", evidence: "text" }
    ]
  },
  {
    id: "m2",
    title: "Quality Vacancy & vacancy Raising Process",
    estMins: 55,
    focus: "6 points of a Quality Vacancy, vacancy Raising Process",
    goals: ["Define the 6 points of a Quality Vacancy", "Apply the vacancy Raising Process"],
    primer:
      "Study: 6 points of a Quality Vacancy; vacancy Raising Process.",
    questions: [Q.qualityVacancy, Q.vacancyRaising],
    practical: [
      { id: "m2p1", task: "Create a vacancy brief covering all 6 points of a Quality Vacancy.", evidence: "text" }
    ]
  },
  {
    id: "m3",
    title: "Top down model & 6 Points of Building Commitment",
    estMins: 55,
    focus: "Top down model, Building Commitment",
    goals: ["Use the Top down model", "Apply the 6 Points of Building Commitment"],
    primer: "Study: Top down model; 6 Points of Building Commitment.",
    questions: [Q.topDown, Q.buildingCommitment],
    practical: [
      { id: "m3p1", task: "Draft an account plan using the Top down model; list 6 Building Commitment actions.", evidence: "text" }
    ]
  },
  {
    id: "m4",
    title: "6 points of an interview, Interview and Matching, Triangle of needs",
    estMins: 70,
    focus: "Interview, Matching, Triangle of needs",
    goals: ["Use the 6 points of an interview", "Apply the Interview and Matching Process", "Use the Triangle of needs"],
    primer:
      "Study: 6 points of an interview; Interview and Matching Process; Triangle of needs.",
    questions: [Q.interviewSix, Q.interviewMatching, Q.triangleNeeds],
    practical: [
      { id: "m4p1", task: "Run a mock interview using the 6 points and produce a matching rationale using the Triangle of needs.", evidence: "text" }
    ]
  },
  {
    id: "m5",
    title: "Maslow, Herzberg, Battery analogy",
    estMins: 45,
    focus: "Motivation models",
    goals: ["How do we use Maslow?", "Herzberg?", "Battery analogy?"],
    primer: "Study: Maslow; Herzberg; Battery analogy.",
    questions: [Q.maslow, Q.herzberg, Q.battery],
    practical: [
      { id: "m5p1", task: "For a live candidate, map Maslow level; list Herzberg hygiene vs motivators; describe Battery reading.", evidence: "text" }
    ]
  },
  {
    id: "m6",
    title: "Six points of a quality match, managing the overview, Going around the track (9 points)",
    estMins: 65,
    focus: "Quality match; managing the overview; 9‑point track",
    goals: [
      "Apply six points of a quality match",
      "Use six points of managing the overview",
      "Apply Going around the track (9 points)"
    ],
    primer:
      "Study: six points of a quality match; six points of managing the overview; Going around the track (9 points).",
    questions: [Q.qualityMatch, Q.managingOverview, Q.aroundTrack],
    practical: [
      { id: "m6p1", task: "Write a matching rationale using six points of a quality match.", evidence: "text" },
      { id: "m6p2", task: "Create an overview control plan referencing the six points and the 9‑point track.", evidence: "text" }
    ]
  },
  {
    id: "m7",
    title: "Future’s Moral Code & developing hot and exclusive companies",
    estMins: 40,
    focus: "Moral Code; develop hot & exclusive companies (6 points)",
    goals: ["Recall Future’s Moral Code", "Use the six points to develop hot and exclusive companies"],
    primer: "Study: Future’s Moral Code; Six points to develop hot and exclusive companies.",
    questions: [Q.morals, Q.hotExclusive],
    practical: [
      { id: "m7p1", task: "List behaviours that demonstrate Future’s Moral Code in client/candidate situations.", evidence: "text" },
      { id: "m7p2", task: "Build a short plan to develop a company into a hot & exclusive account using the six points.", evidence: "text" }
    ]
  }
];

// ---------- STATE & HELPERS ----------
const STORAGE_KEY = "futureTrainingProgress_v2_manualExact";

function loadProgress() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : {}; } catch { return {}; }
}
function saveProgress(p) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {}
}

function usePersistentProgress() {
  const [progress, setProgress] = useState({});
  useEffect(() => { setProgress(loadProgress()); }, []);
  useEffect(() => saveProgress(progress), [progress]);
  return [progress, setProgress];
}

// ---------- UI PRIMITIVES ----------
const Card = ({ children }) => (
  <div className="rounded-2xl shadow-sm border border-gray-200 p-5 bg-white">{children}</div>
);
const Button = ({ children, className = "", ...props }) => (
  <button className={`px-4 py-2 rounded-2xl shadow-sm border border-gray-200 hover:shadow transition ${className}`} {...props}>{children}</button>
);
const ProgressBar = ({ value }) => (
  <div className="w-full h-3 bg-gray-100 rounded-xl"><div className="h-3 rounded-xl" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: "linear-gradient(90deg, rgba(99,102,241,1) 0%, rgba(59,130,246,1) 100%)" }} /></div>
);

// ---------- OPEN-ANSWER KNOWLEDGE TEST ----------
function OpenQuiz({ module, mp, onSubmitAnswers, managerMode, onApprove }) {
  const [answers, setAnswers] = useState(mp.answers || Object.fromEntries(module.questions.map((q) => [q, mp.answers?.[q] || ""])));
  const minLen = 12; // minimal characters to consider a response meaningful

  const allAnswered = module.questions.every((q) => (answers[q] || "").trim().length >= minLen);

  const handleSubmit = () => {
    if (!allAnswered) {
      alert(`Please answer every question in at least ${minLen} characters.`);
      return;
    }
    onSubmitAnswers(answers);
  };

  return (
    <Card>
      <div className="flex items-center gap-2 mb-2"><BookOpen className="w-5 h-5" /><h3 className="font-semibold text-lg">Knowledge Test (Open answers)</h3></div>
      <p className="text-sm text-gray-600 mb-4">Use wording from the manual where possible. Submit for manager review.</p>

      <div className="space-y-5">
        {module.questions.map((q, idx) => (
          <div key={idx}>
            <p className="font-medium">{idx + 1}. {q}</p>
            <textarea
              className="w-full min-h-[120px] p-3 mt-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="Type your answer here"
              value={answers[q] || ""}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        {!mp.quizSubmitted && (
          <Button onClick={handleSubmit} className="bg-indigo-600 text-white border-indigo-600">Submit for Review</Button>
        )}
        {mp.quizSubmitted && !mp.quizApproved && (
          <span className="text-sm text-amber-700">Submitted — awaiting manager approval.</span>
        )}
        {mp.quizApproved && (
          <span className="text-sm text-green-700 flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Approved</span>
        )}
      </div>

      {managerMode && mp.quizSubmitted && !mp.quizApproved && (
        <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-900"><ShieldCheck className="w-5 h-5"/> <span className="font-medium">Manager Review</span></div>
          <Button onClick={() => onApprove()} className="bg-emerald-600 text-white border-emerald-600">Approve Knowledge Test</Button>
        </div>
      )}
    </Card>
  );
}

// ---------- PRACTICAL TASKS ----------
function Practical({ module, onSubmit }) {
  const [evidence, setEvidence] = useState({});
  const fields = module.practical;
  const handleSubmit = () => {
    const allDone = fields.every(f => (evidence[f.id] || "").trim().length > 5);
    if (allDone) onSubmit?.(evidence); else alert("Please complete all practical tasks.");
  };
  return (
    <Card>
      <div className="flex items-center gap-2 mb-2"><ClipboardList className="w-5 h-5"/><h3 className="font-semibold text-lg">Practical Application</h3></div>
      <p className="text-sm text-gray-600 mb-4">Paste links or notes. Counts for 50% of module completion.</p>
      <div className="space-y-4">
        {fields.map((f) => (
          <div key={f.id}>
            <p className="font-medium mb-2">• {f.task}</p>
            <textarea className="w-full min-h-[90px] p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400" placeholder="Paste URL or notes here" value={evidence[f.id] || ""} onChange={(e) => setEvidence((ev) => ({ ...ev, [f.id]: e.target.value }))} />
          </div>
        ))}
      </div>
      <div className="mt-4"><Button onClick={handleSubmit} className="bg-indigo-600 text-white border-indigo-600">Submit Practical</Button></div>
    </Card>
  );
}

// ---------- MODULE VIEW ----------
function ModuleView({ module, progress, setProgress, index, isLocked, managerMode }) {
  const mp = progress[module.id] || { quizSubmitted: false, quizApproved: false, practicalDone: false, answers: {} };

  const completePct = useMemo(() => {
    const knowledge = mp.quizApproved ? 50 : 0; // approved by manager
    const practical = mp.practicalDone ? 50 : 0;
    return knowledge + practical;
  }, [mp]);

  const submitAnswers = (answers) => {
    const next = { ...progress, [module.id]: { ...mp, answers, quizSubmitted: true } };
    setProgress(next);
  };
  const approveQuiz = () => {
    const next = { ...progress, [module.id]: { ...mp, quizApproved: true } };
    setProgress(next);
  };
  const handlePractical = () => {
    const next = { ...progress, [module.id]: { ...mp, practicalDone: true } };
    setProgress(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{index + 1}. {module.title}</h2>
          <p className="text-sm text-gray-600">Focus: {module.focus} • Est. {module.estMins} mins</p>
        </div>
        <div className="flex items-center gap-2 text-sm">{isLocked ? <Lock className="w-5 h-5"/> : <Unlock className="w-5 h-5"/>}<span>{isLocked ? "Locked" : "Unlocked"}</span></div>
      </div>

      <Card>
        <div className="grid gap-2">
          <div className="flex items-center gap-2"><PlayCircle className="w-5 h-5"/><span className="font-medium">Learning Goals</span></div>
          <ul className="list-disc list-inside text-sm">{module.goals.map((g, i) => <li key={i}>{g}</li>)}</ul>
          <div className="flex items-center gap-2 mt-3"><BookOpen className="w-5 h-5"/><span className="font-medium">Primer / Notes</span></div>
          <p className="text-sm text-gray-700">{module.primer}</p>
        </div>
      </Card>

      <div className={`grid gap-4 ${isLocked ? "opacity-50 pointer-events-none" : ""}`}>
        <OpenQuiz module={module} mp={mp} managerMode={managerMode} onSubmitAnswers={submitAnswers} onApprove={approveQuiz} />
        <Practical module={module} onSubmit={handlePractical} />
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-2"><Trophy className="w-5 h-5"/><span className="font-semibold">Module Completion</span></div>
        <ProgressBar value={completePct} />
        <p className="text-sm text-gray-600 mt-2">{completePct}% complete • Knowledge {mp.quizApproved ? <CheckCircle2 className="inline w-4 h-4 text-green-600"/> : <Circle className="inline w-4 h-4"/>} • Practical {mp.practicalDone ? <CheckCircle2 className="inline w-4 h-4 text-green-600"/> : <Circle className="inline w-4 h-4"/>}</p>
      </Card>
    </div>
  );
}

// ---------- APP SHELL ----------
export default function TrainingApp() {
  const [progress, setProgress] = usePersistentProgress();
  const [active, setActive] = useState(0);
  const [managerMode, setManagerMode] = useState(false);
  const [managerKey, setManagerKey] = useState("");

  const unlocked = (idx) => {
    if (idx === 0) return true;
    const prev = curriculum[idx - 1];
    const mp = progress[prev.id] || {};
    return mp.quizApproved && mp.practicalDone;
  };

  const resetAll = () => {
    if (confirm("Reset all progress?")) { localStorage.removeItem(STORAGE_KEY); location.reload(); }
  };

  const tryEnableManager = () => {
    // Lightweight manager gate (MVP). Change the key in production.
    if ((managerKey || "").trim().toLowerCase() === "future") setManagerMode(true);
    else alert("Incorrect manager key.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <div className="max-w-5xl mx-auto p-6 md:p-10">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Future – New Starter Training</h1>
            <p className="text-sm text-gray-600">Manual‑exact questions • Knowledge (manager‑approved) + Practical (50/50) • Gate on approval + evidence</p>
          </div>
          <div className="flex items-center gap-2">
            {!managerMode ? (
              <div className="flex items-center gap-2">
                <input value={managerKey} onChange={(e) => setManagerKey(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-200" placeholder="Manager key"/>
                <Button onClick={tryEnableManager} className="bg-white"><ShieldCheck className="w-4 h-4 inline mr-2"/>Manager Mode</Button>
              </div>
            ) : (
              <div className="text-sm text-emerald-700 flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Manager mode on</div>
            )}
            <Button onClick={resetAll} className="bg-white"><RefreshCw className="w-4 h-4 inline mr-2"/>Reset</Button>
          </div>
        </header>

        <div className="grid md:grid-cols-[280px_1fr] gap-6">
          {/* Sidebar */}
          <Card>
            <p className="font-semibold mb-3">Pathway</p>
            <div className="space-y-2">
              {curriculum.map((m, i) => {
                const lock = !unlocked(i);
                const cp = progress[m.id] || {};
                const done = cp.quizApproved && cp.practicalDone;
                return (
                  <button key={m.id} className={`w-full text-left p-3 rounded-xl border transition ${active === i ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:bg-gray-50"}`} onClick={() => setActive(i)} disabled={lock}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{i + 1}. {m.title}</div>
                        <div className="text-xs text-gray-500">{m.focus}</div>
                      </div>
                      {lock ? <Lock className="w-4 h-4"/> : done ? <CheckCircle2 className="w-4 h-4 text-green-600"/> : <Circle className="w-4 h-4"/>}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Main */}
          <div className="space-y-6">
            <ModuleView key={curriculum[active].id} module={curriculum[active]} progress={progress} setProgress={setProgress} index={active} isLocked={!unlocked(active)} managerMode={managerMode} />

            <Card>
              <p className="font-semibold mb-2">Assessment & Unlock Rules</p>
              <ul className="list-disc list-inside text-sm text-gray-700">
                <li>Each module = 50% Knowledge (manager‑approved) + 50% Practical (submitted evidence).</li>
                <li>Knowledge test uses open answers with EXACT wording from the manual prompts.</li>
                <li>Next module unlocks only after Knowledge is approved and Practical is submitted.</li>
                <li>Progress saves automatically in your browser.</li>
                <li>Manager key (MVP default): <code>future</code> (change in production).</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
