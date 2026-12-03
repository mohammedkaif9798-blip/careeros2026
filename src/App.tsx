import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  FileText,
  Layers,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { InterviewPrepView } from './components/InterviewPrepView';
import { JobTrackerView } from './components/JobTrackerView';
import { Modal } from './components/Modal';
import { NetworkCrmView } from './components/NetworkCrmView';
import { ResumeBuilderView } from './components/ResumeBuilderView';
import { SkillMatrixView } from './components/SkillMatrixView';
import {
  Contact,
  InterviewQuestion,
  JobApplication,
  NavTab,
  ResumeDraft,
  ResumeGeneratedOutput,
  Skill,
  SkillGapResult,
  UserProfile,
} from './types';
import {
  getInitialCareerState,
  resetAllCareerData,
  saveStorage,
  STORAGE_KEYS,
} from './utils/storage';

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'jobs', label: 'Job Tracker', icon: Briefcase },
  { id: 'skills', label: 'Skill Matrix', icon: Layers },
  { id: 'resume', label: 'Resume & Letter', icon: FileText },
  { id: 'network', label: 'Network CRM', icon: Users },
  { id: 'interview', label: 'Interview Prep', icon: MessageSquare },
];

export default function App() {
  const [initialState] = useState(() => getInitialCareerState());

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );

  const [jobs, setJobs] = useState<JobApplication[]>(initialState.jobs);
  const [skills, setSkills] = useState<Skill[]>(initialState.skills);
  const [contacts, setContacts] = useState<Contact[]>(initialState.contacts);
  const [questions, setQuestions] = useState<InterviewQuestion[]>(initialState.questions);
  const [resumeDraft, setResumeDraft] = useState<ResumeDraft>(initialState.resumeDraft);
  const [resumeOutput, setResumeOutput] = useState<ResumeGeneratedOutput | null>(
    initialState.resumeOutput
  );
  const [skillGapJd, setSkillGapJd] = useState(initialState.skillGapJd);
  const [skillGapResult, setSkillGapResult] = useState<SkillGapResult | null>(
    initialState.skillGapResult
  );
  const [profile, setProfile] = useState<UserProfile>(initialState.profile);

  const [jobCreateTrigger, setJobCreateTrigger] = useState(0);
  const [contactCreateTrigger, setContactCreateTrigger] = useState(0);
  const [selectedJobForModal, setSelectedJobForModal] = useState<JobApplication | null>(
    null
  );

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState(profile.name);
  const [profileHeadlineDraft, setProfileHeadlineDraft] = useState(profile.headline);
  const [avatarError, setAvatarError] = useState(false);

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Persist theme changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  // Persist workspace slices to localStorage
  useEffect(() => saveStorage(STORAGE_KEYS.JOBS, jobs), [jobs]);
  useEffect(() => saveStorage(STORAGE_KEYS.SKILLS, skills), [skills]);
  useEffect(() => saveStorage(STORAGE_KEYS.CONTACTS, contacts), [contacts]);
  useEffect(() => saveStorage(STORAGE_KEYS.QUESTIONS, questions), [questions]);
  useEffect(() => saveStorage(STORAGE_KEYS.RESUME_DRAFT, resumeDraft), [resumeDraft]);
  useEffect(() => saveStorage(STORAGE_KEYS.RESUME_OUTPUT, resumeOutput), [resumeOutput]);
  useEffect(() => saveStorage(STORAGE_KEYS.SKILL_GAP_JD, skillGapJd), [skillGapJd]);
  useEffect(
    () => saveStorage(STORAGE_KEYS.SKILL_GAP_RESULT, skillGapResult),
    [skillGapResult]
  );
  useEffect(() => saveStorage(STORAGE_KEYS.PROFILE, profile), [profile]);

  const makeId = (prefix: string) =>
    `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  // Job handlers
  const handleAddJob = (job: Omit<JobApplication, 'id'>) => {
    setJobs((prev) => [{ ...job, id: makeId('job') }, ...prev]);
  };
  const handleUpdateJob = (updated: JobApplication) => {
    setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
  };
  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  // Skill handlers
  const handleAddSkill = (skill: Omit<Skill, 'id'>) => {
    setSkills((prev) => [...prev, { ...skill, id: makeId('skill') }]);
  };
  const handleUpdateSkill = (updated: Skill) => {
    setSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };
  const handleDeleteSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  // Contact handlers
  const handleAddContact = (contact: Omit<Contact, 'id'>) => {
    setContacts((prev) => [{ ...contact, id: makeId('contact') }, ...prev]);
  };
  const handleUpdateContact = (updated: Contact) => {
    setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };
  const handleDeleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };
  const handleMarkContactedToday = (contactId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextFollowUp = new Date(Date.now() + 14 * 86400000)
      .toISOString()
      .slice(0, 10);
    setContacts((prev) =>
      prev.map((c) =>
        c.id === contactId
          ? { ...c, lastContacted: today, followUpDate: nextFollowUp }
          : c
      )
    );
  };

  // Interview question handlers
  const handleUpdateQuestion = (updated: InterviewQuestion) => {
    setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
  };
  const handleAddQuestion = (question: Omit<InterviewQuestion, 'id'>) => {
    setQuestions((prev) => [{ ...question, id: makeId('q') }, ...prev]);
  };
  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleResetDemo = () => {
    resetAllCareerData();
    const fresh = getInitialCareerState();
    setJobs(fresh.jobs);
    setSkills(fresh.skills);
    setContacts(fresh.contacts);
    setQuestions(fresh.questions);
    setResumeDraft(fresh.resumeDraft);
    setResumeOutput(fresh.resumeOutput);
    setSkillGapJd(fresh.skillGapJd);
    setSkillGapResult(fresh.skillGapResult);
    setProfile(fresh.profile);
    setResetConfirmOpen(false);
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab)!;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Brand Wordmark */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveTab('dashboard');
            setMobileMenuOpen(false);
          }}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 font-display"
        >
          Career OS
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Sidebar Navigation */}
      <nav aria-label="Primary sections" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'jobs' && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {jobs.length}
                </span>
              )}
              {item.id === 'network' && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {contacts.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer: Profile & Workspace Controls */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            setProfileNameDraft(profile.name);
            setProfileHeadlineDraft(profile.headline);
            setProfileModalOpen(true);
          }}
          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors text-left"
        >
          {!avatarError ? (
            <img
              src={profile.avatarUrl}
              alt={`${profile.name} portrait`}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-semibold shrink-0">
              {profile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {profile.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {profile.headline}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            title="Reset sample data"
            aria-label="Reset sample data"
            className="p-2 text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Fixed Sidebar (260px) */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[260px] max-w-[80vw] h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb Left — Primary Action Right */}
        <header className="h-16 px-4 sm:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 whitespace-nowrap">
                Career OS
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label="Toggle dark mode"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('jobs');
                setJobCreateTrigger((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New Application
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1360px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              jobs={jobs}
              contacts={contacts}
              skills={skills}
              onNavigate={setActiveTab}
              onQuickAddJob={() => {
                setActiveTab('jobs');
                setJobCreateTrigger((n) => n + 1);
              }}
              onQuickAddContact={() => {
                setActiveTab('network');
                setContactCreateTrigger((n) => n + 1);
              }}
              onMarkContactedToday={handleMarkContactedToday}
              onOpenJob={(job) => {
                setSelectedJobForModal(job);
                setActiveTab('jobs');
              }}
            />
          )}

          {activeTab === 'jobs' && (
            <JobTrackerView
              jobs={jobs}
              onAddJob={handleAddJob}
              onUpdateJob={handleUpdateJob}
              onDeleteJob={handleDeleteJob}
              externalCreateTrigger={jobCreateTrigger}
              selectedJobForModal={selectedJobForModal}
              onClearExternalSelectedJob={() => setSelectedJobForModal(null)}
            />
          )}

          {activeTab === 'skills' && (
            <SkillMatrixView
              skills={skills}
              onAddSkill={handleAddSkill}
              onUpdateSkill={handleUpdateSkill}
              onDeleteSkill={handleDeleteSkill}
              jdState={skillGapJd}
              onChangeJdState={setSkillGapJd}
              gapResult={skillGapResult}
              onSaveGapResult={setSkillGapResult}
            />
          )}

          {activeTab === 'resume' && (
            <ResumeBuilderView
              draft={resumeDraft}
              onChangeDraft={setResumeDraft}
              output={resumeOutput}
              onSaveOutput={setResumeOutput}
              jobs={jobs}
              candidateName={profile.name}
            />
          )}

          {activeTab === 'network' && (
            <NetworkCrmView
              contacts={contacts}
              onAddContact={handleAddContact}
              onUpdateContact={handleUpdateContact}
              onDeleteContact={handleDeleteContact}
              onMarkContactedToday={handleMarkContactedToday}
              externalCreateTrigger={contactCreateTrigger}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewPrepView
              questions={questions}
              onUpdateQuestion={handleUpdateQuestion}
              onAddQuestion={handleAddQuestion}
              onDeleteQuestion={handleDeleteQuestion}
            />
          )}
        </main>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Executive Profile"
        subtitle="Personalize your name and headline across generated resumes and cover letters"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!profileNameDraft.trim()) return;
            setProfile({
              ...profile,
              name: profileNameDraft.trim(),
              headline: profileHeadlineDraft.trim() || 'Technology Leader',
            });
            setProfileModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profileNameDraft}
              onChange={(e) => setProfileNameDraft(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Current Title / Target Headline
            </label>
            <input
              type="text"
              value={profileHeadlineDraft}
              onChange={(e) => setProfileHeadlineDraft(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Save Profile
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Demo Data Confirmation Modal */}
      <Modal
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Sample Workspace Data"
        subtitle="Restore initial 3 applications, 4 skills, 5 contacts, and STAR bank"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            This will overwrite your locally saved applications, skills, contacts, and interview drafts back to the default sample dataset.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
            >
              Reset Data
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
