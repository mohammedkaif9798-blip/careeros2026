import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  RefreshCw,
  Wand2,
} from 'lucide-react';
import {
  JobApplication,
  ResumeDraft,
  ResumeGeneratedOutput,
} from '../types';

interface ResumeBuilderViewProps {
  draft: ResumeDraft;
  onChangeDraft: (draft: ResumeDraft) => void;
  output: ResumeGeneratedOutput | null;
  onSaveOutput: (output: ResumeGeneratedOutput | null) => void;
  jobs: JobApplication[];
  candidateName: string;
}

const TONES = [
  'Executive & Metrics-Driven',
  'Technical & Concise',
  'Product-Minded & Collaborative',
  'Leadership & Strategic',
];

export const ResumeBuilderView: React.FC<ResumeBuilderViewProps> = ({
  draft,
  onChangeDraft,
  output,
  onSaveOutput,
  jobs,
  candidateName,
}) => {
  const [activeDocTab, setActiveDocTab] = useState<'resume' | 'cover'>('resume');
  const [editMode, setEditMode] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleImportJob = (jobId: string) => {
    const selected = jobs.find((j) => j.id === jobId);
    if (!selected) return;
    onChangeDraft({
      ...draft,
      targetRole: selected.title,
      companyName: selected.company,
      jobDescription: selected.notes
        ? `${selected.title} at ${selected.company} (${selected.location}). Focus areas: ${selected.notes}`
        : `${selected.title} at ${selected.company}`,
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!draft.experience.trim() || !draft.jobDescription.trim()) {
      setErrorMsg('Please provide your past experience and target job description.');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/resume-cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate career documents.');
      }

      onSaveOutput({
        professionalSummary: data.professionalSummary ?? '',
        resumeBullets: Array.isArray(data.resumeBullets) ? data.resumeBullets : [],
        coverLetterParagraphs: Array.isArray(data.coverLetterParagraphs)
          ? data.coverLetterParagraphs
          : [],
        atsKeywords: Array.isArray(data.atsKeywords) ? data.atsKeywords : [],
        generatedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      setEditMode(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach Gemini generation service.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const getPlainResumeText = () => {
    if (!output) return '';
    return [
      `${candidateName} — ${draft.targetRole}`,
      '',
      'EXECUTIVE SUMMARY',
      output.professionalSummary,
      '',
      'SELECTED IMPACT & ACHIEVEMENTS',
      ...output.resumeBullets.map((b) => `• ${b}`),
      '',
      `CORE ATS KEYWORDS: ${output.atsKeywords.join(', ')}`,
    ].join('\n');
  };

  const getPlainCoverLetterText = () => {
    if (!output) return '';
    return [
      `Dear ${draft.companyName || 'Hiring'} Team,`,
      '',
      ...output.coverLetterParagraphs.flatMap((p) => [p, '']),
      'Sincerely,',
      candidateName,
    ].join('\n');
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadMarkdown = () => {
    if (!output) return;
    const content = `# ${candidateName} — ${draft.targetRole} (${draft.companyName})\n\n## Executive Summary\n${output.professionalSummary}\n\n## Tailored Resume Bullets\n${output.resumeBullets
      .map((b) => `- ${b}`)
      .join('\n')}\n\n## Cover Letter\nDear ${draft.companyName || 'Hiring'} Team,\n\n${output.coverLetterParagraphs.join(
      '\n\n'
    )}\n\nSincerely,\n${candidateName}\n`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(draft.companyName || 'tailored').toLowerCase().replace(/\s+/g, '-')}-career-pack.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            AI Resume & Cover Letter Builder
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate ATS-optimized resume bullet points and a tailored 3-paragraph cover letter powered by Gemini.
          </p>
        </div>

        {jobs.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="import-job-select"
              className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
            >
              Prefill from tracker:
            </label>
            <select
              id="import-job-select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleImportJob(e.target.value);
              }}
              className="px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="" disabled>
                Select tracked role...
              </option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.company} — {job.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Candidate & Target Inputs */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                value={draft.targetRole}
                onChange={(e) =>
                  onChangeDraft({ ...draft, targetRole: e.target.value })
                }
                placeholder="Staff Product Engineer"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Target Company
              </label>
              <input
                type="text"
                value={draft.companyName}
                onChange={(e) =>
                  onChangeDraft({ ...draft, companyName: e.target.value })
                }
                placeholder="Linear"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Writing Tone
            </label>
            <select
              value={draft.tone}
              onChange={(e) => onChangeDraft({ ...draft, tone: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Candidate Bio
            </label>
            <textarea
              rows={2}
              value={draft.bio}
              onChange={(e) => onChangeDraft({ ...draft, bio: e.target.value })}
              placeholder="Summarize your seniority, domain focus, and core strengths..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Past Experience & Measurable Outcomes *
            </label>
            <textarea
              rows={5}
              required
              value={draft.experience}
              onChange={(e) =>
                onChangeDraft({ ...draft, experience: e.target.value })
              }
              placeholder="Paste raw achievements, projects, and metrics..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Target Job Description *
            </label>
            <textarea
              rows={5}
              required
              value={draft.jobDescription}
              onChange={(e) =>
                onChangeDraft({ ...draft, jobDescription: e.target.value })
              }
              placeholder="Paste the job description to align ATS keywords and cover letter narrative..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg transition-colors"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            {isGenerating
              ? 'Generating Tailored Materials...'
              : 'Generate Resume & Cover Letter'}
          </button>
        </form>

        {/* Right Column: Rich Document Preview & Editor */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
            <div className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveDocTab('resume')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeDocTab === 'resume'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Tailored Resume
              </button>
              <button
                type="button"
                onClick={() => setActiveDocTab('cover')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeDocTab === 'cover'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Cover Letter (3 Paragraphs)
              </button>
            </div>

            {output && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditMode((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {editMode ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Text
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      activeDocTab,
                      activeDocTab === 'resume'
                        ? getPlainResumeText()
                        : getPlainCoverLetterText()
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedKey === activeDocTab ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy {activeDocTab === 'resume' ? 'Resume' : 'Letter'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  title="Download Markdown Pack"
                  className="p-1.5 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Document Canvas */}
          <div className="p-6 sm:p-8 min-h-[540px]">
            {isGenerating ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-full" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-5/6" />
                <div className="pt-4 space-y-3">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-full" />
                  <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-11/12" />
                  <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-4/5" />
                  <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-10/12" />
                </div>
              </div>
            ) : !output ? (
              <div className="h-[440px] flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <Wand2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Ready to Tailor Your Documents
                </h3>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Review the prefilled sample profile or paste your own achievements and job description on the left, then click{' '}
                  <strong className="font-medium text-slate-700 dark:text-slate-200">
                    Generate Resume & Cover Letter
                  </strong>
                  .
                </p>
              </div>
            ) : activeDocTab === 'resume' ? (
              <div className="space-y-6">
                <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {candidateName}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tailored for {draft.targetRole} · {draft.companyName}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    Generated {output.generatedAt}
                  </span>
                </div>

                {/* Executive Summary */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Executive Summary
                  </h3>
                  {editMode ? (
                    <textarea
                      rows={3}
                      value={output.professionalSummary}
                      onChange={(e) =>
                        onSaveOutput({
                          ...output,
                          professionalSummary: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  ) : (
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {output.professionalSummary}
                    </p>
                  )}
                </div>

                {/* ATS Resume Bullets */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                    Tailored ATS Impact Bullets
                  </h3>
                  {editMode ? (
                    <div className="space-y-2.5">
                      {output.resumeBullets.map((bullet, idx) => (
                        <textarea
                          key={idx}
                          rows={2}
                          value={bullet}
                          onChange={(e) => {
                            const updated = [...output.resumeBullets];
                            updated[idx] = e.target.value;
                            onSaveOutput({ ...output, resumeBullets: updated });
                          }}
                          className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      ))}
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {output.resumeBullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
                        >
                          <span
                            className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* ATS Keywords */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    Incorporated ATS Keywords
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {output.atsKeywords.join(' · ')}
                  </p>
                </div>
              </div>
            ) : (
              /* Cover Letter View */
              <div className="space-y-5 max-w-2xl">
                <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Cover Letter — {draft.companyName || 'Target Organization'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Role: {draft.targetRole} · Tone: {draft.tone}
                    </p>
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Dear {draft.companyName || 'Hiring'} Team,
                </p>

                {editMode ? (
                  <div className="space-y-3">
                    {output.coverLetterParagraphs.map((para, idx) => (
                      <div key={idx}>
                        <label className="block text-xs text-slate-400 mb-1">
                          Paragraph {idx + 1}
                        </label>
                        <textarea
                          rows={4}
                          value={para}
                          onChange={(e) => {
                            const updated = [...output.coverLetterParagraphs];
                            updated[idx] = e.target.value;
                            onSaveOutput({
                              ...output,
                              coverLetterParagraphs: updated,
                            });
                          }}
                          className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {output.coverLetterParagraphs.map((para, idx) => (
                      <p
                        key={idx}
                        className="text-sm text-slate-800 dark:text-slate-200 leading-7"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                )}

                <div className="pt-2 text-sm text-slate-800 dark:text-slate-200">
                  <p>Sincerely,</p>
                  <p className="font-semibold mt-1">{candidateName}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
