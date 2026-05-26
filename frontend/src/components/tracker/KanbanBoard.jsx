import React, { useState } from 'react';
import { useJobStore } from '../../store/jobStore';
import ApplicationCard from './ApplicationCard';
import { Plus, Download, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * KanbanBoard component displaying columns of applications.
 */
export default function KanbanBoard() {
  const { applications, addApplication, updateApplicationStatus, exportToCSV } = useJobStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [targetColumn, setTargetColumn] = useState('Wishlist');
  const [newAppForm, setNewAppForm] = useState({
    company: '',
    title: '',
    location: '',
    expectedSalary: '',
    source: 'LinkedIn'
  });

  const columns = [
    { title: 'Wishlist', status: 'Wishlist', color: 'border-t-indigo-500 bg-indigo-500/5' },
    { title: 'Applied', status: 'Applied', color: 'border-t-accentPrimary bg-accentPrimary/5' },
    { title: 'Interviewing', status: 'Interviewing', color: 'border-t-warning bg-warning/5' },
    { title: 'Offer / Rejected', status: 'Offer/Rejected', color: 'border-t-success bg-success/5' }
  ];

  const getColumnApps = (status) => {
    return applications.filter((app) => {
      if (status === 'Offer/Rejected') {
        return app.status === 'Offer' || app.status === 'Rejected' || app.status === 'Offer/Rejected';
      }
      return app.status === status;
    });
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e, appId) => {
    e.dataTransfer.setData('application/json', appId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('application/json');
    if (appId) {
      updateApplicationStatus(appId, targetStatus);
      toast.success(`Application moved to "${targetStatus}"`);
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newAppForm.company || !newAppForm.title) {
      toast.error('Company and Role Title are required.');
      return;
    }
    
    addApplication({
      ...newAppForm,
      status: targetColumn
    });

    setNewAppForm({ company: '', title: '', location: '', expectedSalary: '', source: 'LinkedIn' });
    setShowAddModal(false);
    toast.success('Added application to board!');
  };

  return (
    <div className="space-y-6 text-textPrimary">
      {/* Top Header controls */}
      <div className="flex justify-between items-center gap-3">
        <h2 className="text-xl font-bold font-heading">Application Board</h2>
        <button
          onClick={exportToCSV}
          disabled={applications.length === 0}
          className="border border-borderMain hover:bg-bgCard disabled:opacity-40 disabled:hover:bg-transparent text-textSecondary hover:text-textPrimary px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {columns.map((col) => {
          const colApps = getColumnApps(col.status);
          return (
            <div
              key={col.status}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`rounded-2xl border border-borderMain border-t-4 ${col.color} p-4 min-h-[500px] flex flex-col space-y-4 transition`}
            >
              {/* Column Header */}
              <div className="flex justify-between items-center pb-2 border-b border-borderMain/50">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-textPrimary">{col.title}</span>
                  <span className="bg-bgMain text-textSecondary text-[10px] font-bold px-2 py-0.5 rounded-full border border-borderMain/50">
                    {colApps.length}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setTargetColumn(col.status);
                    setShowAddModal(true);
                  }}
                  className="p-1 hover:bg-bgCard hover:text-accentPrimary rounded text-textSecondary transition"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Cards list */}
              <div className="flex-1 flex flex-col gap-3.5 overflow-y-auto">
                {colApps.map((app) => (
                  <div
                    key={app.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app.id)}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <ApplicationCard app={app} />
                  </div>
                ))}

                {colApps.length === 0 && (
                  <div className="text-center py-10 text-textSecondary text-xs border border-dashed border-borderMain/30 rounded-xl bg-bgCard/10 flex flex-col items-center justify-center gap-1">
                    <span>Drop applications here</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add application manual modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-bgCard border border-borderMain rounded-xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-textPrimary border-b border-borderMain/50 pb-2">
              Add Job to {targetColumn} Column
            </h3>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs text-textSecondary">
              <div className="space-y-1">
                <label className="font-bold uppercase text-[10px]">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google"
                  value={newAppForm.company}
                  onChange={(e) => setNewAppForm({ ...newAppForm, company: e.target.value })}
                  className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold uppercase text-[10px]">Role Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Frontend Lead"
                  value={newAppForm.title}
                  onChange={(e) => setNewAppForm({ ...newAppForm, title: e.target.value })}
                  className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold uppercase text-[10px]">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Bangalore"
                    value={newAppForm.location}
                    onChange={(e) => setNewAppForm({ ...newAppForm, location: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold uppercase text-[10px]">Expected Salary (LPA)</label>
                  <input
                    type="text"
                    placeholder="e.g. 18 LPA"
                    value={newAppForm.expectedSalary}
                    onChange={(e) => setNewAppForm({ ...newAppForm, expectedSalary: e.target.value })}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold uppercase text-[10px]">Source</label>
                <input
                  type="text"
                  placeholder="e.g. Referral, LinkedIn"
                  value={newAppForm.source}
                  onChange={(e) => setNewAppForm({ ...newAppForm, source: e.target.value })}
                  className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-borderMain/20">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="border border-borderMain hover:bg-bgMain px-4 py-2 rounded-lg text-textSecondary hover:text-textPrimary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-accentPrimary hover:bg-accentHover text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Add Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
