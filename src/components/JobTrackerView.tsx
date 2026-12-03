import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  GripVertical,
  LayoutGrid,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import { JobApplication, JobStatus, Priority } from '../types';
import { Modal } from './Modal';

interface JobTrackerViewProps {
  jobs: JobApplication[];
  onAddJob: (job: Omit<JobApplication, 'id'>) => void;
  onUpdateJob: (job: JobApplication) => void;
  onDeleteJob: (id: string) => void;
  externalCreateTrigger?: number;
  selectedJobForModal?: JobApplication | null;
  onClearExternalSelectedJob?: () => void;
}

const STATUS_COLUMNS: JobStatus[] = [
  'Wishlist',
  'Applied',
  'Interviewing',
  'Offer',
  'Rejected',
];

const PRIORITY_STYLES: Record<Priority, string> = {
  High: 'text-rose-700 dark:text-rose-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Low: 'text-slate-500 dark:text-slate-400',
};

const EMPTY_JOB_FORM: Omit<JobApplication, 'id'> = {
  title: '',
  company: '',
  location: 'Remote',
  salaryRange: '',
  status: 'Wishlist',
  priority: 'Medium',
  dateApplied: new Date().toISOString().slice(0, 10),
  interviewDate: '',
  url: '',
  notes: '',
};

export const JobTrackerView: React.FC<JobTrackerViewProps> = ({
  jobs,
  onAddJob,
  onUpdateJob,
  onDeleteJob,
  externalCreateTrigger = 0,
  selectedJobForModal,
  onClearExternalSelectedJob,
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | JobStatus>('All');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');

  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<JobStatus | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);
  const [formState, setFormState] = useState<Omit<JobApplication, 'id'>>(EMPTY_JOB_FORM);
  const [lastExternalTrigger, setLastExternalTrigger] = useState(0);

  // Sync external create trigger from Dashboard / Topbar
  if (externalCreateTrigger !== lastExternalTrigger) {
    setLastExternalTrigger(externalCreateTrigger);
    setEditingJob(null);
    setFormState({
      ...EMPTY_JOB_FORM,
      dateApplied: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  // Sync external job selection from Dashboard
  React.useEffect(() => {
    if (selectedJobForModal) {
      setEditingJob(selectedJobForModal);
      setFormState({
        title: selectedJobForModal.title,
        company: selectedJobForModal.company,
        location: selectedJobForModal.location,
        salaryRange: selectedJobForModal.salaryRange,
        status: selectedJobForModal.status,
        priority: selectedJobForModal.priority,
        dateApplied: selectedJobForModal.dateApplied,
        interviewDate: selectedJobForModal.interviewDate || '',
        url: selectedJobForModal.url || '',
        notes: selectedJobForModal.notes,
      });
      setModalOpen(true);
      onClearExternalSelectedJob?.();
    }
  }, [selectedJobForModal, onClearExternalSelectedJob]);

  const companies = useMemo(() => {
    return Array.from(new Set(jobs.map((j) => j.company))).sort();
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (statusFilter !== 'All' && job.status !== statusFilter) return false;
      if (companyFilter !== 'All' && job.company !== companyFilter) return false;
      if (priorityFilter !== 'All' && job.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${job.title} ${job.company} ${job.location} ${job.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, searchQuery, statusFilter, companyFilter, priorityFilter]);

  const openCreateModal = (initialStatus: JobStatus = 'Wishlist') => {
    setEditingJob(null);
    setFormState({
      ...EMPTY_JOB_FORM,
      status: initialStatus,
      dateApplied: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEditModal = (job: JobApplication) => {
    setEditingJob(job);
    setFormState({
      title: job.title,
      company: job.company,
      location: job.location,
      salaryRange: job.salaryRange,
      status: job.status,
      priority: job.priority,
      dateApplied: job.dateApplied,
      interviewDate: job.interviewDate || '',
      url: job.url || '',
      notes: job.notes,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.company.trim()) return;
    if (editingJob) {
      onUpdateJob({
        ...formState,
        id: editingJob.id,
      });
    } else {
      onAddJob(formState);
    }
    setModalOpen(false);
  };

  const handleDropOnColumn = (targetStatus: JobStatus) => {
    if (!draggedJobId) return;
    const job = jobs.find((j) => j.id === draggedJobId);
    if (job && job.status !== targetStatus) {
      onUpdateJob({ ...job, status: targetStatus });
    }
    setDraggedJobId(null);
    setDragOverStatus(null);
  };

  return (
    <div className="space-y-5">
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Job Application Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Drag applications across pipeline stages or click any role to edit notes and interview dates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Segmented View Toggle */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              Table
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal('Wishlist')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Application
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search job title, company, or notes..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | JobStatus)}
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Statuses</option>
            {STATUS_COLUMNS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by company"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Companies</option>
            {companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'All' | Priority)}
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          {(searchQuery || statusFilter !== 'All' || companyFilter !== 'All' || priorityFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
                setCompanyFilter('All');
                setPriorityFilter('All');
              }}
              className="px-3 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-5 gap-4 min-w-[1080px]">
            {STATUS_COLUMNS.map((status) => {
              const columnJobs = filteredJobs.filter((j) => j.status === status);
              const isDropTarget = dragOverStatus === status;
              return (
                <div
                  key={status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverStatus !== status) setDragOverStatus(status);
                  }}
                  onDragLeave={() => {
                    if (dragOverStatus === status) setDragOverStatus(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnColumn(status);
                  }}
                  className={`flex flex-col rounded-xl border transition-colors min-h-[420px] ${
                    isDropTarget
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-600'
                      : 'bg-slate-100/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between px-3.5 py-3 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {status}
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {columnJobs.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCreateModal(status)}
                      aria-label={`Add job to ${status}`}
                      className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-2.5 space-y-2.5 flex-1">
                    {columnJobs.map((job) => (
                      <div
                        key={job.id}
                        draggable
                        onDragStart={() => setDraggedJobId(job.id)}
                        onDragEnd={() => {
                          setDraggedJobId(null);
                          setDragOverStatus(null);
                        }}
                        onClick={() => openEditModal(job)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openEditModal(job);
                          }
                        }}
                        className={`group cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 rounded-lg p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          draggedJobId === job.id ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                            {job.title}
                          </h4>
                          <GripVertical className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-500 shrink-0 mt-0.5" />
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {job.company}
                          </span>
                          {job.salaryRange && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{job.salaryRange}</span>
                            </>
                          )}
                        </div>

                        {job.interviewDate && job.status === 'Interviewing' && (
                          <div className="mt-2.5 flex items-center gap-1.5 text-xs font-mono tabular-nums text-amber-700 dark:text-amber-400">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>Interview {job.interviewDate}</span>
                          </div>
                        )}

                        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {job.dateApplied}
                          </span>
                          <span className={`font-medium ${PRIORITY_STYLES[job.priority]}`}>
                            {job.priority} priority
                          </span>
                        </div>
                      </div>
                    ))}

                    {columnJobs.length === 0 && (
                      <div className="h-24 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-400 dark:text-slate-500">
                        Drop role here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Role & Location</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4 text-right">Compensation</th>
                  <th className="py-3 px-4 text-right">Applied</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => openEditModal(job)}
                        className="text-left font-medium text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        {job.title}
                      </button>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {job.location}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">
                      {job.company}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Change stage for ${job.title}`}
                        value={job.status}
                        onChange={(e) =>
                          onUpdateJob({ ...job, status: e.target.value as JobStatus })
                        }
                        className="px-2.5 py-1 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {STATUS_COLUMNS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-medium ${PRIORITY_STYLES[job.priority]}`}>
                        {job.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                      {job.salaryRange || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {job.dateApplied}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(job)}
                          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                        >
                          Notes / Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredJobs.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                    >
                      No job applications match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Job Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingJob ? `${editingJob.title} — ${editingJob.company}` : 'Add Job Application'}
        subtitle={editingJob ? 'Update pipeline stage, dates, and interview notes' : 'Track a new role in your career pipeline'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Job Title *
              </label>
              <input
                type="text"
                required
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                placeholder="e.g. Staff Product Engineer"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Company *
              </label>
              <input
                type="text"
                required
                value={formState.company}
                onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                placeholder="e.g. Linear"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Salary Range
              </label>
              <input
                type="text"
                value={formState.salaryRange}
                onChange={(e) => setFormState({ ...formState, salaryRange: e.target.value })}
                placeholder="e.g. $220,000 – $260,000"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                placeholder="e.g. San Francisco / Remote"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Pipeline Stage
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState({ ...formState, status: e.target.value as JobStatus })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {STATUS_COLUMNS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Priority Tag
              </label>
              <select
                value={formState.priority}
                onChange={(e) =>
                  setFormState({ ...formState, priority: e.target.value as Priority })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Date Applied
              </label>
              <input
                type="date"
                value={formState.dateApplied}
                onChange={(e) => setFormState({ ...formState, dateApplied: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Next Interview Date (Optional)
              </label>
              <input
                type="date"
                value={formState.interviewDate || ''}
                onChange={(e) => setFormState({ ...formState, interviewDate: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Job Posting URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={formState.url || ''}
                onChange={(e) => setFormState({ ...formState, url: e.target.value })}
                placeholder="https://company.com/careers/role"
                className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {formState.url && (
                <a
                  href={formState.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                  title="Open job link"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Application & Interview Notes
            </label>
            <textarea
              rows={5}
              value={formState.notes}
              onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
              placeholder="Record recruiter contacts, interview loop topics, compensation expectations, and key talking points..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            {editingJob ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteJob(editingJob.id);
                  setModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Application
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                {editingJob ? 'Save Changes' : 'Create Application'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
