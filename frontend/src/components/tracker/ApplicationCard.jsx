import React, { useState } from 'react';
import { Calendar, User, Mail, DollarSign, Edit3, Trash2, ArrowRight, ExternalLink, Bookmark, Clock } from 'lucide-react';
import { useJobStore } from '../../store/jobStore';
import toast from 'react-hot-toast';

/**
 * ApplicationCard component for single Kanban column rows.
 * @param {object} props
 * @param {object} props.app
 */
export default function ApplicationCard({ app }) {
  const { updateApplication, deleteApplication, updateApplicationStatus } = useJobStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...app });

  const columns = ['Wishlist', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

  const getDomain = (company) => {
    if (!company) return 'company.com';
    return `${company.replace(/\s+/g, '').toLowerCase()}.com`;
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateApplication(app.id, editForm);
    setIsEditing(false);
    toast.success('Application updated successfully!');
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete ${app.title} at ${app.company}?`)) {
      deleteApplication(app.id);
      toast.success('Application removed.');
    }
  };

  const handleStatusChange = (status) => {
    updateApplicationStatus(app.id, status);
    toast.success(`Moved application to ${status}`);
  };

  return (
    <div className="bg-bgCard border border-borderMain rounded-xl p-4 hover:border-accentPrimary/50 shadow-sm hover:shadow-[0_2px_12px_rgba(99,102,241,0.08)] transition group space-y-3">
      {/* Top Details */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex items-center gap-2.5">
          <img
            src={`https://www.google.com/s2/favicons?domain=${getDomain(app.company)}&sz=64`}
            alt=""
            onError={(e) => {
              e.target.src = 'https://www.google.com/s2/favicons?domain=google.com&sz=64'; // fallback
            }}
            className="w-7 h-7 rounded-md bg-white p-0.5 object-contain shrink-0"
          />
          <div>
            <h4 className="font-bold text-textPrimary text-sm group-hover:text-accentPrimary transition line-clamp-1">
              {app.title}
            </h4>
            <p className="text-[11px] text-textSecondary font-semibold line-clamp-1">{app.company}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button
            onClick={() => {
              setEditForm({ ...app });
              setIsEditing(true);
            }}
            className="p-1 hover:text-accentPrimary text-textSecondary transition"
            title="Edit details"
          >
            <Edit3 size={13} />
          </button>
          <button
            onClick={handleDelete}
            className="p-1 hover:text-error text-textSecondary transition"
            title="Delete application"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Attributes Row */}
      <div className="space-y-1.5 text-[11px] text-textSecondary border-t border-borderMain/30 pt-2 font-medium">
        <div className="flex items-center gap-1">
          <Calendar size={12} className="text-accentPrimary" />
          <span>Applied: {app.dateApplied || 'N/A'}</span>
        </div>
        
        {app.expectedSalary && (
          <div className="flex items-center gap-1">
            <DollarSign size={12} className="text-success" />
            <span>Pay: ₹{app.expectedSalary}</span>
          </div>
        )}

        {app.nextAction && (
          <div className="flex items-center gap-1 bg-warning/10 border border-warning/20 text-warning px-1.5 py-0.5 rounded-md mt-1 font-semibold">
            <Clock size={11} className="shrink-0" />
            <span className="line-clamp-1">Next: {app.nextAction} ({app.nextActionDate || 'TBD'})</span>
          </div>
        )}
      </div>

      {/* Move Column Dropdown */}
      <div className="flex justify-between items-center gap-2 pt-2 border-t border-borderMain/20">
        <span className="text-[9px] uppercase tracking-wider font-extrabold text-textSecondary">Move To:</span>
        <select
          value={app.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="bg-bgMain border border-borderMain/70 rounded-md text-[10px] py-1 px-1.5 text-textPrimary focus:outline-none focus:border-accentPrimary cursor-pointer font-bold"
        >
          {columns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      {/* Edit Details Overlay Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
          <div className="w-full max-w-lg bg-bgCard border border-borderMain rounded-xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-textPrimary border-b border-borderMain/50 pb-2">
              Edit Application: {app.title} at {app.company}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs text-textSecondary">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">Company</label>
                  <input
                    type="text"
                    value={editForm.company}
                    onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">Role Title</label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">Date Applied</label>
                  <input
                    type="date"
                    value={editForm.dateApplied}
                    onChange={(e) => setEditForm({ ...editForm, dateApplied: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">Source (Referral/LinkedIn)</label>
                  <input
                    type="text"
                    value={editForm.source}
                    onChange={(e) => setEditForm({ ...editForm, source: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">Salary (LPA)</label>
                  <input
                    type="text"
                    value={editForm.expectedSalary}
                    onChange={(e) => setEditForm({ ...editForm, expectedSalary: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">HR Name</label>
                  <input
                    type="text"
                    value={editForm.hrName}
                    onChange={(e) => setEditForm({ ...editForm, hrName: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase">HR Email</label>
                  <input
                    type="email"
                    value={editForm.hrEmail}
                    onChange={(e) => setEditForm({ ...editForm, hrEmail: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-borderMain/20 pt-2">
                <div className="col-span-2 space-y-1">
                  <label className="font-bold text-[10px] uppercase text-warning">Next Follow-up Action</label>
                  <input
                    type="text"
                    value={editForm.nextAction}
                    placeholder="e.g. Follow-up email"
                    onChange={(e) => setEditForm({ ...editForm, nextAction: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[10px] uppercase text-warning">Action Due Date</label>
                  <input
                    type="date"
                    value={editForm.nextActionDate}
                    onChange={(e) => setEditForm({ ...editForm, nextActionDate: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase">Notes</label>
                <textarea
                  value={editForm.notes}
                  rows={3}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-borderMain/20">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="border border-borderMain hover:bg-bgMain px-4 py-2 rounded-lg text-textSecondary hover:text-textPrimary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-accentPrimary hover:bg-accentHover text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Save Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
