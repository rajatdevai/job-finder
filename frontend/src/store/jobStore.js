import { create } from 'zustand';

export const useJobStore = create((set, get) => ({
  jobs: [],
  savedJobs: JSON.parse(localStorage.getItem('saved_jobs')) || [],
  applications: JSON.parse(localStorage.getItem('tracker_applications')) || [],
  isLoading: false,
  searchQuery: { keywords: '', location: '' },

  setJobs: (jobs) => set({ jobs }),
  setLoading: (isLoading) => set({ isLoading }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Wishlist / Saved Jobs
  saveJob: (job) => {
    const saved = get().savedJobs;
    if (saved.some((j) => j.id === job.id || j.apply_url === job.apply_url)) return;
    const updated = [...saved, { ...job, savedAt: new Date().toISOString() }];
    localStorage.setItem('saved_jobs', JSON.stringify(updated));
    set({ savedJobs: updated });

    // Also auto-add to Wishlist column in tracker
    get().addApplication({
      company: job.company,
      title: job.title,
      location: job.location,
      salary: job.salary || 'Not disclosed',
      source: job.source || 'Indeed',
      apply_url: job.apply_url,
      status: 'Wishlist',
      notes: `Saved from job search: ${job.match_reason || ''}`
    });
  },

  unsaveJob: (jobId) => {
    const updated = get().savedJobs.filter((j) => j.id !== jobId && j.apply_url !== jobId);
    localStorage.setItem('saved_jobs', JSON.stringify(updated));
    set({ savedJobs: updated });
  },

  // Applications Tracker
  addApplication: (app) => {
    const apps = get().applications;
    // Avoid double entry of same apply_url if present
    if (app.apply_url && apps.some((a) => a.apply_url === app.apply_url)) {
      return;
    }
    const newApp = {
      id: Math.random().toString(36).substring(7),
      dateApplied: new Date().toISOString().split('T')[0],
      notes: '',
      hrName: '',
      hrEmail: '',
      expectedSalary: '',
      nextAction: '',
      nextActionDate: '',
      source: 'Indeed',
      ...app
    };
    const updated = [...apps, newApp];
    localStorage.setItem('tracker_applications', JSON.stringify(updated));
    set({ applications: updated });
  },

  updateApplicationStatus: (id, status) => {
    const updated = get().applications.map((app) =>
      app.id === id || app.company?.toLowerCase() === id?.toLowerCase()
        ? { ...app, status }
        : app
    );
    localStorage.setItem('tracker_applications', JSON.stringify(updated));
    set({ applications: updated });
  },

  updateApplication: (id, fields) => {
    const updated = get().applications.map((app) =>
      app.id === id ? { ...app, ...fields } : app
    );
    localStorage.setItem('tracker_applications', JSON.stringify(updated));
    set({ applications: updated });
  },

  deleteApplication: (id) => {
    const updated = get().applications.filter((app) => app.id !== id);
    localStorage.setItem('tracker_applications', JSON.stringify(updated));
    set({ applications: updated });
  },

  exportToCSV: () => {
    const apps = get().applications;
    if (apps.length === 0) return;
    const headers = ['Company', 'Role Title', 'Status', 'Date Applied', 'Source', 'HR Name', 'HR Email', 'Next Action', 'Next Action Date', 'Notes'];
    const rows = apps.map((app) => [
      `"${(app.company || '').replace(/"/g, '""')}"`,
      `"${(app.title || '').replace(/"/g, '""')}"`,
      `"${app.status}"`,
      `"${app.dateApplied}"`,
      `"${app.source}"`,
      `"${(app.hrName || '').replace(/"/g, '""')}"`,
      `"${(app.hrEmail || '').replace(/"/g, '""')}"`,
      `"${(app.nextAction || '').replace(/"/g, '""')}"`,
      `"${app.nextActionDate || ''}"`,
      `"${(app.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `job_applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  clearJobs: () => set({ jobs: [] })
}));
