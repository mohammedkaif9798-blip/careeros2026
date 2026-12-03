import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { ConnectionType, Contact } from '../types';
import { Modal } from './Modal';

interface NetworkCrmViewProps {
  contacts: Contact[];
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onUpdateContact: (contact: Contact) => void;
  onDeleteContact: (id: string) => void;
  onMarkContactedToday: (contactId: string) => void;
  externalCreateTrigger?: number;
}

const CONNECTION_TYPES: ConnectionType[] = [
  'Referral',
  'Recruiter',
  'Peer',
  'Mentor',
];

const EMPTY_CONTACT: Omit<Contact, 'id'> = {
  name: '',
  role: '',
  company: '',
  connectionType: 'Peer',
  lastContacted: new Date().toISOString().slice(0, 10),
  followUpDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  email: '',
  linkedin: '',
  notes: '',
};

export const NetworkCrmView: React.FC<NetworkCrmViewProps> = ({
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  onMarkContactedToday,
  externalCreateTrigger = 0,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | ConnectionType>('All');
  const [dueOnly, setDueOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [formState, setFormState] = useState<Omit<Contact, 'id'>>(EMPTY_CONTACT);
  const [lastTrigger, setLastTrigger] = useState(0);

  if (externalCreateTrigger !== lastTrigger) {
    setLastTrigger(externalCreateTrigger);
    setEditingContact(null);
    setFormState({
      ...EMPTY_CONTACT,
      lastContacted: new Date().toISOString().slice(0, 10),
      followUpDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const soonDate = new Date();
  soonDate.setDate(soonDate.getDate() + 4);
  const soonCutoffStr = soonDate.toISOString().slice(0, 10);

  const dueCount = useMemo(
    () => contacts.filter((c) => c.followUpDate && c.followUpDate <= soonCutoffStr).length,
    [contacts, soonCutoffStr]
  );

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contacts
      .filter((c) => {
        if (typeFilter !== 'All' && c.connectionType !== typeFilter) return false;
        if (dueOnly && (!c.followUpDate || c.followUpDate > soonCutoffStr)) return false;
        if (q) {
          const hay = `${c.name} ${c.role} ${c.company} ${c.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (a.followUpDate || '9999').localeCompare(b.followUpDate || '9999'));
  }, [contacts, searchQuery, typeFilter, dueOnly, soonCutoffStr]);

  const openCreateModal = () => {
    setEditingContact(null);
    setFormState({
      ...EMPTY_CONTACT,
      lastContacted: todayStr,
      followUpDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEditModal = (contact: Contact) => {
    setEditingContact(contact);
    setFormState({
      name: contact.name,
      role: contact.role,
      company: contact.company,
      connectionType: contact.connectionType,
      lastContacted: contact.lastContacted,
      followUpDate: contact.followUpDate,
      email: contact.email || '',
      linkedin: contact.linkedin || '',
      notes: contact.notes,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.company.trim()) return;
    if (editingContact) {
      onUpdateContact({ ...formState, id: editingContact.id });
    } else {
      onAddContact(formState);
    }
    setModalOpen(false);
  };

  const getReminderMeta = (dateStr: string) => {
    if (!dateStr) {
      return { label: 'No reminder', tone: 'text-slate-400 dark:text-slate-500' };
    }
    if (dateStr < todayStr) {
      return { label: `${dateStr} · Overdue`, tone: 'text-rose-600 dark:text-rose-400 font-medium' };
    }
    if (dateStr <= soonCutoffStr) {
      return { label: `${dateStr} · Due soon`, tone: 'text-amber-700 dark:text-amber-400 font-medium' };
    }
    return { label: dateStr, tone: 'text-slate-600 dark:text-slate-400' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Network & Outreach CRM
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Maintain warm relationships with referrals, recruiters, peers, and executive mentors.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Contact
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Contacts
          </p>
          <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {contacts.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Follow-Ups Due
          </p>
          <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-amber-700 dark:text-amber-400">
            {dueCount}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Referrals
          </p>
          <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
            {contacts.filter((c) => c.connectionType === 'Referral').length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mentors & Peers
          </p>
          <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {
              contacts.filter(
                (c) => c.connectionType === 'Mentor' || c.connectionType === 'Peer'
              ).length
            }
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search contacts by name, company, role, or notes..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
            {(['All', ...CONNECTION_TYPES] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === t
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDueOnly((prev) => !prev)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              dueOnly
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Follow-ups Due ({dueCount})
          </button>
        </div>
      </div>

      {/* Contact Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Role & Company</th>
                <th className="py-3 px-4">Connection</th>
                <th className="py-3 px-4">Last Contacted</th>
                <th className="py-3 px-4">Follow-Up Reminder</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredContacts.map((contact) => {
                const reminder = getReminderMeta(contact.followUpDate);
                return (
                  <tr
                    key={contact.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {contact.name}
                      </div>
                      {(contact.email || contact.linkedin) && (
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                          {contact.email || contact.linkedin}
                        </div>
                      )}
                      {contact.notes && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 max-w-[280px]">
                          {contact.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="text-slate-800 dark:text-slate-200 font-medium">
                        {contact.company}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {contact.role}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {contact.connectionType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
                      {contact.lastContacted}
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono tabular-nums text-xs">
                      <span className={reminder.tone}>{reminder.label}</span>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onMarkContactedToday(contact.id)}
                          title="Log touchpoint today (+14d reminder)"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300 rounded-md transition-colors whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Log Today
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(contact)}
                          aria-label={`Edit ${contact.name}`}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteContact(contact.id)}
                          aria-label={`Delete ${contact.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredContacts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Users className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No contacts match your current filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Contact Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingContact ? `Edit ${editingContact.name}` : 'Add Networking Contact'}
        subtitle="Track outreach cadence, relationship context, and follow-up dates"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="e.g. Sarah Chen"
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
                placeholder="e.g. Stripe"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Role / Title
              </label>
              <input
                type="text"
                value={formState.role}
                onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                placeholder="e.g. Engineering Director"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Connection Type
              </label>
              <select
                value={formState.connectionType}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    connectionType: e.target.value as ConnectionType,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CONNECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Last Contacted
              </label>
              <input
                type="date"
                value={formState.lastContacted}
                onChange={(e) =>
                  setFormState({ ...formState, lastContacted: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Follow-Up Reminder
              </label>
              <input
                type="date"
                value={formState.followUpDate}
                onChange={(e) =>
                  setFormState({ ...formState, followUpDate: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={formState.email || ''}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                placeholder="name@company.com"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                LinkedIn URL
              </label>
              <input
                type="text"
                value={formState.linkedin || ''}
                onChange={(e) => setFormState({ ...formState, linkedin: e.target.value })}
                placeholder="linkedin.com/in/..."
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Outreach Context & Notes
            </label>
            <textarea
              rows={3}
              value={formState.notes}
              onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
              placeholder="How you met, topics discussed, next promised action..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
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
              {editingContact ? 'Save Contact' : 'Add Contact'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
