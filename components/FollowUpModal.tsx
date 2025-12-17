import React from 'react';
import { NewFollowUpData, User } from '../types';
import { DEFAULT_ASSIGNED_TO } from '../constants';

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddFollowUp: (followUpData: NewFollowUpData) => void;
  users: User[];
}

const FollowUpModal: React.FC<FollowUpModalProps> = ({ isOpen, onClose, onAddFollowUp, users }) => {
  const [type, setType] = React.useState<'Call' | 'Email' | 'Meeting'>('Call');
  const [date, setDate] = React.useState('');
  const [time, setTime] = React.useState('');
  const [assignedTo, setAssignedTo] = React.useState(users[0]?.name || DEFAULT_ASSIGNED_TO);
  const [notes, setNotes] = React.useState('');

  const handleSubmit = React.useCallback((e: React.FormEvent) => {
    e.preventDefault();

    if (date.trim() && time.trim() && assignedTo.trim()) {
      onAddFollowUp({ type, date, time, assignedTo, notes: notes.trim() || undefined });
      // Reset form fields
      setType('Call');
      setDate('');
      setTime('');
      setNotes('');
      // assignedTo can remain for convenience
      onClose(); // Close modal after submission
    } else {
      alert('Please fill in all required fields (Date, Time, Assigned To).');
    }
  }, [type, date, time, assignedTo, notes, onAddFollowUp, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 animate-fadeIn"
      onClick={onClose}
      aria-labelledby="followUpModalTitle"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--medium-bg)] p-6 sm:p-8 rounded-lg shadow-xl w-11/12 max-w-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="followUpModalTitle" className="text-xl sm:text-2xl font-bold mb-6 text-[var(--text-primary)] text-center">
          Schedule Follow-up
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="followUpType" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
              Follow-up Type
            </label>
            <select
              id="followUpType"
              value={type}
              onChange={(e) => setType(e.target.value as 'Call' | 'Email' | 'Meeting')}
              className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
              required
            >
              <option value="Call">Call</option>
              <option value="Email">Email</option>
              <option value="Meeting">Meeting</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="followUpDate" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Date
                </label>
                <input
                type="date"
                id="followUpDate"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                required
                />
            </div>
            <div>
                <label htmlFor="followUpTime" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Time
                </label>
                <input
                type="time"
                id="followUpTime"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                required
                />
            </div>
          </div>
          
          <div>
            <label htmlFor="followUpAssignedTo" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
              Assigned To
            </label>
             <select
              id="followUpAssignedTo"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
              required
            >
              {users.map(user => <option key={user.id} value={user.name}>{user.name}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="followUpNotes" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
              Notes (Optional)
            </label>
            <textarea
              id="followUpNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Any specific instructions or details for this follow-up..."
              className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] resize-y"
            ></textarea>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-md bg-gray-700 text-[var(--text-primary)] font-medium hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors"
            >
              Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FollowUpModal;