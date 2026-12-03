import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  Skill,
  SkillCategory,
  SkillGapResult,
  SkillLevel,
} from '../types';

interface SkillMatrixViewProps {
  skills: Skill[];
  onAddSkill: (skill: Omit<Skill, 'id'>) => void;
  onUpdateSkill: (skill: Skill) => void;
  onDeleteSkill: (id: string) => void;
  jdState: { targetRole: string; jobDescription: string };
  onChangeJdState: (next: { targetRole: string; jobDescription: string }) => void;
  gapResult: SkillGapResult | null;
  onSaveGapResult: (result: SkillGapResult | null) => void;
}

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const CATEGORIES: SkillCategory[] = [
  'Frontend',
  'Backend & Systems',
  'Architecture',
  'Leadership',
  'Product & AI',
];

const LEVEL_PERCENT: Record<SkillLevel, number> = {
  Beginner: 25,
  Intermediate: 50,
  Advanced: 75,
  Expert: 100,
};

const LEVEL_COLOR: Record<SkillLevel, string> = {
  Beginner: 'bg-slate-400 dark:bg-slate-600',
  Intermediate: 'bg-sky-500',
  Advanced: 'bg-indigo-500',
  Expert: 'bg-emerald-600',
};

const COMMON_TECH_TERMS = [
  'typescript',
  'react',
  'next.js',
  'graphql',
  'node.js',
  'distributed systems',
  'system design',
  'leadership',
  'architecture',
  'websockets',
  'kubernetes',
  'docker',
  'postgresql',
  'redis',
  'testing',
  'ci/cd',
  'accessibility',
  'performance',
  'python',
  'go',
  'rust',
  'aws',
  'gcp',
  'terraform',
  'ai',
  'llm',
  'product',
  'mentorship',
  'sync engines',
  'api federation',
];

export const SkillMatrixView: React.FC<SkillMatrixViewProps> = ({
  skills,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
  jdState,
  onChangeJdState,
  gapResult,
  onSaveGapResult,
}) => {
  const [newName, setNewName] = useState('');
  const [newLevel, setNewLevel] = useState<SkillLevel>('Intermediate');
  const [newCategory, setNewCategory] = useState<SkillCategory>('Frontend');
  const [newYears, setNewYears] = useState<string>('3');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredSkills = useMemo(() => {
    if (categoryFilter === 'All') return skills;
    return skills.filter((s) => s.category === categoryFilter);
  }, [skills, categoryFilter]);

  // Deterministic live keyword estimate from JD + current skills
  const liveEstimate = useMemo(() => {
    const text = `${jdState.targetRole} ${jdState.jobDescription}`.toLowerCase();
    const detectedTerms = COMMON_TECH_TERMS.filter((term) => text.includes(term));
    const userSkillText = skills.map((s) => s.name.toLowerCase()).join(' ');

    if (detectedTerms.length === 0) {
      return {
        score: skills.length > 0 ? Math.min(85, 35 + skills.length * 10) : 0,
        matched: skills.map((s) => s.name),
        missing: [] as string[],
      };
    }

    const matchedTerms: string[] = [];
    const missingTerms: string[] = [];

    detectedTerms.forEach((term) => {
      const words = term.split(' ');
      const isCovered = words.some((w) => w.length > 2 && userSkillText.includes(w));
      if (isCovered) {
        matchedTerms.push(term);
      } else {
        missingTerms.push(term);
      }
    });

    const rawPct = Math.round((matchedTerms.length / detectedTerms.length) * 100);
    return {
      score: rawPct,
      matched: matchedTerms,
      missing: missingTerms,
    };
  }, [jdState, skills]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddSkill({
      name: newName.trim(),
      level: newLevel,
      category: newCategory,
      years: Number(newYears) || 1,
    });
    setNewName('');
  };

  const handleQuickAddMissing = (skillName: string) => {
    const exists = skills.some(
      (s) => s.name.toLowerCase() === skillName.toLowerCase()
    );
    if (exists) return;
    onAddSkill({
      name: skillName,
      level: 'Beginner',
      category: 'Architecture',
      years: 1,
    });
  };

  const runGeminiAnalysis = async () => {
    setErrorMsg(null);
    if (!jdState.targetRole.trim() && !jdState.jobDescription.trim()) {
      setErrorMsg('Please enter a target job title or paste a job description first.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/ai/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills,
          targetRole: jdState.targetRole,
          jobDescription: jdState.jobDescription,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to run Gemini gap analysis.');
      }

      onSaveGapResult({
        matchScore: Number(data.matchScore ?? 0),
        summary: data.summary ?? '',
        matchedSkills: Array.isArray(data.matchedSkills) ? data.matchedSkills : [],
        missingSkills: Array.isArray(data.missingSkills) ? data.missingSkills : [],
        recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
        analyzedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'gemini',
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach Gemini analysis service.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const activeScore = gapResult ? gapResult.matchScore : liveEstimate.score;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Skill Matrix & Gap Analysis
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Benchmark your proficiency inventory against target job descriptions and uncover missing capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Current Skills Inventory */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Add Skill to Matrix
            </h2>
            <form onSubmit={handleAddSkill} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Skill name (e.g. Kubernetes, Rust, Product Strategy)"
                  className="sm:col-span-6 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select
                  aria-label="Proficiency level"
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as SkillLevel)}
                  className="sm:col-span-3 px-2.5 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Skill category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as SkillCategory)}
                  className="sm:col-span-3 px-2.5 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="skill-years"
                    className="text-xs text-slate-500 dark:text-slate-400"
                  >
                    Years:
                  </label>
                  <input
                    id="skill-years"
                    type="number"
                    min={0}
                    max={40}
                    value={newYears}
                    onChange={(e) => setNewYears(e.target.value)}
                    className="w-16 px-2.5 py-1.5 text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Skill
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Skill Inventory
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {filteredSkills.length}
                </span>
              </div>
              <select
                aria-label="Filter skills by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | SkillCategory)}
                className="px-2.5 py-1 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredSkills.map((skill) => {
                const pct = LEVEL_PERCENT[skill.level];
                return (
                  <div key={skill.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {skill.name}
                        </h3>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{skill.category}</span>
                          {skill.years !== undefined && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {skill.years} yrs
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Proficiency for ${skill.name}`}
                          value={skill.level}
                          onChange={(e) =>
                            onUpdateSkill({
                              ...skill,
                              level: e.target.value as SkillLevel,
                            })
                          }
                          className="px-2 py-1 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {LEVELS.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onDeleteSkill(skill.id)}
                          aria-label={`Remove ${skill.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full transition-all duration-300 ${LEVEL_COLOR[skill.level]}`}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 w-9 text-right">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredSkills.length === 0 && (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No skills recorded in this category yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Target JD & Gap Analysis */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Target Role & Job Description
              </h2>
              <button
                type="button"
                onClick={runGeminiAnalysis}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {isAnalyzing ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cpu className="w-3.5 h-3.5" />
                )}
                {isAnalyzing ? 'Analyzing Fit...' : 'Analyze with Gemini'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Target Job Title
              </label>
              <input
                type="text"
                value={jdState.targetRole}
                onChange={(e) =>
                  onChangeJdState({ ...jdState, targetRole: e.target.value })
                }
                placeholder="e.g. Staff Product Engineer"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Job Description
              </label>
              <textarea
                rows={5}
                value={jdState.jobDescription}
                onChange={(e) =>
                  onChangeJdState({ ...jdState, jobDescription: e.target.value })
                }
                placeholder="Paste requirements, responsibilities, and desired qualifications..."
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Match Score & Missing Skills Report */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {gapResult ? `Gemini Fit Evaluation · ${gapResult.analyzedAt}` : 'Instant Keyword Match Estimate'}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    {activeScore}%
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    match score
                  </span>
                </div>
              </div>
              <div className="w-36">
                <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, Math.max(0, activeScore))}%` }}
                    className={`h-full transition-all duration-300 ${
                      activeScore >= 75
                        ? 'bg-emerald-600'
                        : activeScore >= 50
                        ? 'bg-indigo-600'
                        : 'bg-amber-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            {gapResult ? (
              <div className="space-y-5">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {gapResult.summary}
                </p>

                {/* Matched */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Matched Capabilities ({gapResult.matchedSkills.length})
                  </h3>
                  <ul className="space-y-1.5">
                    {gapResult.matchedSkills.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Identified Missing Skills ({gapResult.missingSkills.length})
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {gapResult.missingSkills.map((gap, idx) => (
                      <div
                        key={idx}
                        className="p-3 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {gap.name}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span
                              className={`font-medium ${
                                gap.priority === 'High'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : gap.priority === 'Medium'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {gap.priority} priority
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {gap.reason}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAddMissing(gap.name)}
                          className="px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-md whitespace-nowrap shrink-0"
                        >
                          + Track
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                {gapResult.recommendations.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      Upskilling Action Plan
                    </h3>
                    <ol className="space-y-1.5 list-decimal list-inside text-xs text-slate-600 dark:text-slate-300">
                      {gapResult.recommendations.map((rec, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {rec}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Live keyword preview checks core technical requirements in your pasted job description. Run{' '}
                  <strong className="font-medium text-slate-700 dark:text-slate-200">
                    Analyze with Gemini
                  </strong>{' '}
                  for a deeper proficiency-weighted gap audit and tailored upskilling plan.
                </p>

                {liveEstimate.missing.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      Detected Unlisted JD Terms
                    </h3>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                      {liveEstimate.missing.map((term) => (
                        <div
                          key={term}
                          className="px-3 py-2 flex items-center justify-between text-xs"
                        >
                          <span className="capitalize text-slate-700 dark:text-slate-300">
                            {term}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickAddMissing(
                                term.replace(/\b\w/g, (c) => c.toUpperCase())
                              )
                            }
                            className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                          >
                            + Add to Skills
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
