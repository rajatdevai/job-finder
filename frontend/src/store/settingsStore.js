import { create } from 'zustand';

export const useSettingsStore = create((set, get) => ({
  openaiKey: localStorage.getItem('openai_key') || '',
  googleKey: localStorage.getItem('google_key') || '',
  googleCx: localStorage.getItem('google_cx') || '',
  gmailUser: localStorage.getItem('gmail_user') || '',
  gmailAppPassword: localStorage.getItem('gmail_app_pass') || '',
  hunterKey: localStorage.getItem('hunter_key') || '',
  adzunaAppId: localStorage.getItem('adzuna_app_id') || '',
  adzunaApiKey: localStorage.getItem('adzuna_api_key') || '',
  jsearchApiKey: localStorage.getItem('jsearch_api_key') || '',
  isKeyModalOpen: !localStorage.getItem('openai_key'),

  setOpenaiKey: (key) => {
    localStorage.setItem('openai_key', key);
    set({ openaiKey: key, isKeyModalOpen: !key });
  },

  setGoogleKey: (key) => {
    localStorage.setItem('google_key', key);
    set({ googleKey: key });
  },

  setGoogleCx: (cx) => {
    localStorage.setItem('google_cx', cx);
    set({ googleCx: cx });
  },

  setGmailUser: (user) => {
    localStorage.setItem('gmail_user', user);
    set({ gmailUser: user });
  },

  setGmailAppPassword: (pass) => {
    localStorage.setItem('gmail_app_pass', pass);
    set({ gmailAppPassword: pass });
  },

  setHunterKey: (key) => {
    localStorage.setItem('hunter_key', key);
    set({ hunterKey: key });
  },

  setAdzunaAppId: (id) => {
    localStorage.setItem('adzuna_app_id', id);
    set({ adzunaAppId: id });
  },

  setAdzunaApiKey: (key) => {
    localStorage.setItem('adzuna_api_key', key);
    set({ adzunaApiKey: key });
  },

  setJsearchApiKey: (key) => {
    localStorage.setItem('jsearch_api_key', key);
    set({ jsearchApiKey: key });
  },

  setKeyModalOpen: (isOpen) => set({ isKeyModalOpen: isOpen }),

  clearSettings: () => {
    localStorage.removeItem('openai_key');
    localStorage.removeItem('google_key');
    localStorage.removeItem('google_cx');
    localStorage.removeItem('gmail_user');
    localStorage.removeItem('gmail_app_pass');
    localStorage.removeItem('hunter_key');
    localStorage.removeItem('adzuna_app_id');
    localStorage.removeItem('adzuna_api_key');
    localStorage.removeItem('jsearch_api_key');
    set({
      openaiKey: '',
      googleKey: '',
      googleCx: '',
      gmailUser: '',
      gmailAppPassword: '',
      hunterKey: '',
      adzunaAppId: '',
      adzunaApiKey: '',
      jsearchApiKey: '',
      isKeyModalOpen: true,
    });
  },

  validateKey: async (key) => {
    if (!key || !key.startsWith('sk-')) return false;
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${key}`
        }
      });
      return response.ok;
    } catch (e) {
      return false;
    }
  }
}));
