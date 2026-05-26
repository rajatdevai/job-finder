import React from 'react';
import KanbanBoard from '../components/tracker/KanbanBoard';
import { ClipboardList } from 'lucide-react';

/**
 * TrackerPage containing the drag-and-drop Kanban Board.
 */
export default function TrackerPage() {
  return (
    <div className="space-y-6 text-textPrimary">
      <div>
        <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight flex items-center gap-2 font-heading">
          <ClipboardList size={28} className="text-accentPrimary" />
          Application Tracker
        </h1>
        <p className="text-sm text-textSecondary mt-1">
          Monitor your job pipelines, organize follow-ups, and export records for backups.
        </p>
      </div>

      <div className="border-t border-borderMain/50 pt-6">
        <KanbanBoard />
      </div>
    </div>
  );
}
