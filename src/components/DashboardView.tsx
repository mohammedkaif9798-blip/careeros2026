import React from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  Check,
  FileText,
  Layers,
  Plus,
  UserPlus,
} from 'lucide-react';
import { Contact, JobApplication, JobStatus, NavTab, Skill } from '../types';

interface DashboardViewProps {
  jobs: JobApplication[];
  contacts: Contact[];
  skills: Skill[];
  onNavigate: (tab: NavTab) => void;
  onQuickAddJob: () => void;
  onQuickAddContact: () => void;
  onMarkContactedToday: (contactId: string) => void;
  onOpenJob: (job: JobApplication) => void;
}

const PIPELINE_ORDER: { status: JobStatus; color: string }[] = [
  { status: 'Wishlist', color: 'bg-slate-400 dark:bg-slate-600' },
  { status: 'Applied', color: 'bg-indigo-500' },
  { status: 'Interviewing', color: 'bg-amber-500' },
  { status: 'Offer', color: 'bg-emerald-600' },
  { status: 'Rejected', color: 'bg-rose-500' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  jobs,
  contacts,
  skills,
  onNavigate,
  onQuickAddJob,
  onQuickAddContact,
  onMarkContactedToday,
  onOpenJob,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);

  const sentJobs = jobs.filter((j) => j.status !== 'Wishlist');
  const interviewingJobs = jobs.filter((j) => j.status === 'Interviewing');
  const offerJobs = jobs.filter((j) => j.status === 'Offer');
  const respondedJobs = jobs.filter(
    (j) => j.status === 'Interviewing' || j.status === 'Offer' || j.status === 'Rejected'
  );

  const responseRate =
    sentJobs.length > 0 ? Math.round((respondedJobs.length / sentJobs.length) * 100) : 0;

  // Next upcoming interview sorted chronologically
  const upcomingInterviews = interviewingJobs
    .filter((j) => Boolean(j.interviewDate))
    .sort((a, b) => (a.interviewDate || '').localeCompare(b.interviewDate || ''));
  const nextInterview = upcomingInterviews[0] || interviewingJobs[0] || null;

  // Follow-ups needed: contacts whose followUpDate <= today + 4 days
  const fourDaysOut = new Date();
  fourDaysOut.setDate(fourDaysOut.getDate() + 4);
  const cutoffStr = fourDaysOut.toISOString().slice(0, 10);

  const dueContacts = contacts
    .filter((c) => c.followUpDate && c.followUpDate <= cutoffStr)
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

  const getDaysDiffLabel = (dateStr?: string) => {
    if (!dateStr) return 'Date TBD';
    const target = new Date(dateStr + 'T00:00:00');
    const today = new Date(todayStr + 'T00:00:00');
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `In ${diffDays} days`;
  };

  return (
    <div className="space-y-6">
      {/* Executive Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Executive Career Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pipeline velocity, upcoming interview prep, and high-priority outreach reminders.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onQuickAddJob}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Application
          </button>
          <button
            type="button"
            onClick={onQuickAddContact}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Contact
          </button>
        </div>
      </div>

      {/* 4-Column Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Applications Sent
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {sentJobs.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {jobs.filter((j) => j.status === 'Wishlist').length} in wishlist
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Interviews
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {interviewingJobs.length}
            </span>
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400 tabular-nums">
              {nextInterview?.interviewDate
                ? getDaysDiffLabel(nextInterview.interviewDate)
                : 'No date set'}
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Offers Received
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {offerJobs.length}
            </span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
              {offerJobs.length > 0 ? 'Negotiation active' : 'Pipeline building'}
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Response Rate
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
              {responseRate}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {respondedJobs.length} of {sentJobs.length} sent
            </span>
          </div>
        </div>
      </div>

      {/* Pipeline Proportion Bar */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Pipeline Distribution
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            Open Kanban Board
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
          {jobs.length > 0 &&
            PIPELINE_ORDER.map(({ status, color }) => {
              const count = jobs.filter((j) => j.status === status).length;
              if (count === 0) return null;
              const pct = (count / jobs.length) * 100;
              return (
                <div
                  key={status}
                  style={{ width: `${pct}%` }}
                  className={`${color} h-full transition-all duration-300`}
                  title={`${status}: ${count}`}
                />
              );
            })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          {PIPELINE_ORDER.map(({ status, color }) => {
            const count = jobs.filter((j) => j.status === status).length;
            return (
              <div key={status} className="flex items-center gap-2 tabular-nums">
                <span className={`w-2 h-2 rounded-xs ${color}`} aria-hidden="true" />
                <span>{status}</span>
                <span className="font-mono font-medium text-slate-900 dark:text-slate-200">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actionable Insights Two-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Next Upcoming Interview + Quick Launchers */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Next Upcoming Interview
              </h2>
              {nextInterview?.interviewDate && (
                <span className="text-xs font-mono tabular-nums text-amber-700 dark:text-amber-400 font-medium">
                  {nextInterview.interviewDate} · {getDaysDiffLabel(nextInterview.interviewDate)}
                </span>
              )}
            </div>

            {nextInterview ? (
              <div className="py-5 space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {nextInterview.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {nextInterview.company}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{nextInterview.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{nextInterview.salaryRange}</span>
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {nextInterview.notes || 'No interview prep notes recorded yet.'}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenJob(nextInterview)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Review Interview Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('interview')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Practice STAR Bank
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No active interviews scheduled right now.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('jobs')}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Update application statuses
                </button>
              </div>
            )}
          </div>

          {/* Quick Workspace Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              Quick Workspace Actions
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onNavigate('resume')}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 rounded-lg transition-colors text-left"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate">Tailor Resume & Cover Letter</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('skills')}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 rounded-lg transition-colors text-left"
              >
                <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate">Analyze Skill Gap ({skills.length} skills)</span>
              </button>
            </div>
          </div>
        </div>

        {/* High-Priority Follow-Ups Needed */}
        <div className="lg:col-span-6 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                High-Priority Follow-Ups
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Outreach reminders due now or within the next 4 days
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('network')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              View CRM
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-200 dark:divide-slate-800">
            {dueContacts.length > 0 ? (
              dueContacts.slice(0, 4).map((contact) => {
                const isOverdue = contact.followUpDate < todayStr;
                return (
                  <div
                    key={contact.id}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {contact.name}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {contact.role}, {contact.company}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                          {contact.connectionType}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span
                          className={`font-mono tabular-nums font-medium ${
                            isOverdue
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {contact.followUpDate} ({getDaysDiffLabel(contact.followUpDate)})
                        </span>
                      </div>
                      {contact.notes && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          {contact.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkContactedToday(contact.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Log Today
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center">
                <Briefcase className="w-5 h-5 mx-auto text-slate-400 mb-2" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  All networking follow-ups are up to date.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
