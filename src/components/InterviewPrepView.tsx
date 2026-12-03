import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { InterviewQuestion, StarCategory } from '../types';
import { Modal } from './Modal';

interface InterviewPrepViewProps {
  questions: InterviewQuestion[];
  onUpdateQuestion: (question: InterviewQuestion) => void;
  onAddQuestion: (question: Omit<InterviewQuestion, 'id'>) => void;
  onDeleteQuestion: (id: string) => void;
}

const CATEGORIES: StarCategory[] = [
  'Leadership',
  'Conflict & Alignment',
  'Technical Architecture',
  'Execution & Ambiguity',
  'Failure & Growth',
];

export const InterviewPrepView: React.FC<InterviewPrepViewProps> = ({
  questions,
  onUpdateQuestion,
  onAddQuestion,
  onDeleteQuestion,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | StarCategory>('All');
  const [expandedSampleIds, setExpandedSampleIds] = useState<Record<string, boolean>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newCategory, setNewCategory] = useState<StarCategory>('Leadership');
  const [newDifficulty, setNewDifficulty] = useState<'Senior' | 'Staff' | 'Executive'>(
    'Staff'
  );
  const [newSituation, setNewSituation] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newAction, setNewAction] = useState('');
  const [newResult, setNewResult] = useState('');

  const practicedCount = useMemo(
    () => questions.filter((q) => q.practiced).length,
    [questions]
  );

  const filteredQuestions = useMemo(() => {
    if (categoryFilter === 'All') return questions;
    return questions.filter((q) => q.category === categoryFilter);
  }, [questions, categoryFilter]);

  const toggleSample = (id: string) => {
    setExpandedSampleIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEvaluateStar = async (q: InterviewQuestion) => {
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });

    if (!q.userDraft.trim()) {
      setErrorById((prev) => ({
        ...prev,
        [q.id]: 'Write a draft STAR response before requesting Gemini coaching feedback.',
      }));
      return;
    }

    setEvaluatingId(q.id);
    try {
      const response = await fetch('/api/ai/interview-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q.question,
          draftAnswer: q.userDraft,
          category: q.category,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to evaluate STAR response.');
      }

      onUpdateQuestion({
        ...q,
        practiced: true,
        lastFeedback: data,
      });
    } catch (err: unknown) {
      setErrorById((prev) => ({
        ...prev,
        [q.id]:
          err instanceof Error
            ? err.message
            : 'Unable to reach Gemini interview coaching service.',
      }));
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleAddCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    onAddQuestion({
      question: newQuestionText.trim(),
      category: newCategory,
      difficulty: newDifficulty,
      practiced: false,
      userDraft: '',
      sampleAnswer: {
        situation:
          newSituation.trim() || 'Describe the organizational context, stakes, and baseline metrics.',
        task:
          newTask.trim() || 'Clarify your specific ownership and objective within the team.',
        action:
          newAction.trim() || 'Detail the technical or leadership decisions you personally executed.',
        result:
          newResult.trim() || 'Quantify the outcome, business impact, and durable lesson learned.',
      },
    });
    setNewQuestionText('');
    setNewSituation('');
    setNewTask('');
    setNewAction('');
    setNewResult('');
    setAddModalOpen(false);
  };

  const progressPct =
    questions.length > 0 ? Math.round((practicedCount / questions.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Interview Prep & STAR Bank
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Rehearse behavioral prompts using the Situation, Task, Action, Result framework with collapsible benchmark answers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Question
        </button>
      </div>

      {/* Readiness Progress + Category Filters */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Bank Readiness
            </span>
            <span className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              {practicedCount} / {questions.length} practiced ({progressPct}%)
            </span>
          </div>
          <div className="w-full sm:w-56 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-indigo-600 transition-all duration-300"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((q, index) => {
          const isSampleOpen = Boolean(expandedSampleIds[q.id]);
          const isEvaluating = evaluatingId === q.id;
          const qError = errorById[q.id];

          return (
            <div
              key={q.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
            >
              <div className="p-5 sm:p-6 space-y-4">
                {/* Metadata & Question Prompt */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      <span className="font-medium text-indigo-600 dark:text-indigo-400">
                        {q.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty} level</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          q.practiced
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {q.practiced ? 'Practiced' : 'Not practiced'}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {q.question}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQuestion({ ...q, practiced: !q.practiced })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        q.practiced
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {q.practiced ? 'Practiced' : 'Mark Practiced'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(q.id)}
                      aria-label="Delete question"
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* User STAR Draft Area */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`draft-${q.id}`}
                      className="text-xs font-medium text-slate-600 dark:text-slate-400"
                    >
                      Your STAR Practice Draft (auto-saved)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleEvaluateStar(q)}
                      disabled={isEvaluating}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-60 whitespace-nowrap"
                    >
                      {isEvaluating ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Cpu className="w-3.5 h-3.5" />
                      )}
                      {isEvaluating ? 'Reviewing STAR...' : 'Coach with Gemini'}
                    </button>
                  </div>
                  <textarea
                    id={`draft-${q.id}`}
                    rows={3}
                    value={q.userDraft}
                    onChange={(e) =>
                      onUpdateQuestion({ ...q, userDraft: e.target.value })
                    }
                    placeholder="Outline Situation, Task, Action (what you personally did), and measurable Result..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {qError && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{qError}</span>
                  </div>
                )}

                {/* Gemini Coaching Feedback */}
                {q.lastFeedback && (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        STAR Evaluation
                      </span>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        <span>S: {q.lastFeedback.starScores.situation}/5</span>
                        <span>T: {q.lastFeedback.starScores.task}/5</span>
                        <span>A: {q.lastFeedback.starScores.action}/5</span>
                        <span>R: {q.lastFeedback.starScores.result}/5</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                          Strengths
                        </p>
                        <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
                          {q.lastFeedback.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-amber-700 dark:text-amber-400 mb-1">
                          Areas to Sharpen
                        </p>
                        <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
                          {q.lastFeedback.improvements.map((imp, i) => (
                            <li key={i}>{imp}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Polished Executive Delivery
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {q.lastFeedback.polishedAnswer}
                      </p>
                    </div>
                  </div>
                )}

                {/* Collapsible Sample Answer Trigger */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleSample(q.id)}
                    aria-expanded={isSampleOpen}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    {isSampleOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    {isSampleOpen ? 'Hide Sample STAR Answer' : 'Show Sample STAR Answer'}
                  </button>

                  {isSampleOpen && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                          Situation
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {q.sampleAnswer.situation}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                          Task
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {q.sampleAnswer.task}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                          Action
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {q.sampleAnswer.action}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                          Result
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {q.sampleAnswer.result}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Question Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Behavioral Question"
        subtitle="Expand your STAR method interview bank with role-specific prompts"
      >
        <form onSubmit={handleAddCustomQuestion} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Question Prompt *
            </label>
            <textarea
              rows={2}
              required
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="e.g. Tell me about a time you had to deprecate a legacy system customers relied on..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                STAR Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as StarCategory)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Level
              </label>
              <select
                value={newDifficulty}
                onChange={(e) =>
                  setNewDifficulty(e.target.value as 'Senior' | 'Staff' | 'Executive')
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Senior">Senior</option>
                <option value="Staff">Staff</option>
                <option value="Executive">Executive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Sample Situation (Optional)
              </label>
              <input
                type="text"
                value={newSituation}
                onChange={(e) => setNewSituation(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Sample Task (Optional)
              </label>
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Sample Action (Optional)
              </label>
              <input
                type="text"
                value={newAction}
                onChange={(e) => setNewAction(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Sample Result (Optional)
              </label>
              <input
                type="text"
                value={newResult}
                onChange={(e) => setNewResult(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Add Question
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
