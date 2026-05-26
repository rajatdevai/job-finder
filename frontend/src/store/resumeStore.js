import { create } from 'zustand';

export const useResumeStore = create((set) => ({
  parsedResume: JSON.parse(localStorage.getItem('parsed_resume')) || null,
  rawText: localStorage.getItem('raw_resume_text') || '',
  isUploading: false,

  setParsedResume: (data) => {
    localStorage.setItem('parsed_resume', JSON.stringify(data));
    set({ parsedResume: data });
  },

  setRawText: (text) => {
    localStorage.setItem('raw_resume_text', text);
    set({ rawText: text });
  },

  setIsUploading: (val) => set({ isUploading: val }),

  clearResume: () => {
    localStorage.removeItem('parsed_resume');
    localStorage.removeItem('raw_resume_text');
    set({ parsedResume: null, rawText: '' });
  }
}));
