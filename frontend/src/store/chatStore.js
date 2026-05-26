import { create } from 'zustand';
import { useSettingsStore } from './settingsStore';
import { useResumeStore } from './resumeStore';

export const useChatStore = create((set, get) => ({
  messages: JSON.parse(localStorage.getItem('chat_history')) || [
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hey! I'm **Job-Jarvis**, your personal career copilot. Upload your resume or tell me what roles you're aiming for, and let's get you hired! 🚀",
      timestamp: new Date().toISOString()
    }
  ],
  isLoading: false,
  isStreaming: false,

  persistHistory: () => {
    localStorage.setItem('chat_history', JSON.stringify(get().messages));
  },

  addMessage: (message) => {
    set((state) => {
      const updated = [...state.messages, { id: Math.random().toString(36).substring(7), timestamp: new Date().toISOString(), ...message }];
      return { messages: updated };
    });
    get().persistHistory();
  },

  clearMessages: () => {
    localStorage.removeItem('chat_history');
    set({
      messages: [
        {
          id: 'welcome',
          sender: 'assistant',
          text: "Hey! I'm **Job-Jarvis**, your personal career copilot. Upload your resume or tell me what roles you're aiming for, and let's get you hired! 🚀",
          timestamp: new Date().toISOString()
        }
      ]
    });
  },

  sendMessage: async (text) => {
    if (!text.trim()) return;

    // Add user message
    const userMsgId = Math.random().toString(36).substring(7);
    const userMessage = {
      id: userMsgId,
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };
    
    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true
    }));
    get().persistHistory();

    const settings = useSettingsStore.getState();
    const openaiKey = settings.openaiKey;
    const googleKey = settings.googleKey;
    const googleCx = settings.googleCx;
    const adzunaAppId = settings.adzunaAppId;
    const adzunaApiKey = settings.adzunaApiKey;
    const jsearchApiKey = settings.jsearchApiKey;
    const hunterKey = settings.hunterKey;

    const resumeContext = useResumeStore.getState().parsedResume;
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    try {
      // Create request payload of history
      const recentMessages = get().messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-openai-key': openaiKey,
          'x-google-key': googleKey || '',
          'x-google-cx': googleCx || '',
          'x-adzuna-id': adzunaAppId || '',
          'x-adzuna-key': adzunaApiKey || '',
          'x-jsearch-key': jsearchApiKey || '',
          'x-hunter-key': hunterKey || ''
        },
        body: JSON.stringify({
          messages: recentMessages,
          resumeContext
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error?.message || 'Failed to connect to assistant');
      }

      set({ isLoading: false, isStreaming: true });

      // Create dummy assistant message for streaming
      const assistantMsgId = Math.random().toString(36).substring(7);
      set((state) => ({
        messages: [
          ...state.messages,
          {
            id: assistantMsgId,
            sender: 'assistant',
            text: '',
            timestamp: new Date().toISOString()
          }
        ]
      }));

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';
      let metadata = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          if (cleanLine.startsWith('data: ')) {
            const dataStr = cleanLine.substring(6);
            if (dataStr === '[DONE]') continue;

            if (dataStr.startsWith('[METADATA]')) {
              try {
                metadata = JSON.parse(dataStr.substring(10));
                set((state) => ({
                  messages: state.messages.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, intent: metadata.intent, toolData: metadata.toolData }
                      : m
                  )
                }));
                get().persistHistory();
              } catch (e) {
                console.error('Failed to parse metadata', e);
              }
              continue;
            }

            try {
              const parsed = JSON.parse(dataStr);
              const textChunk = parsed.choices?.[0]?.delta?.content || '';
              if (textChunk) {
                fullText += textChunk;
                set((state) => ({
                  messages: state.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, text: fullText } : m
                  )
                }));
              }
            } catch (err) {
              // Ignore partial JSON parse errors for non-JSON lines
            }
          }
        }
      }

      set({ isStreaming: false });
      get().persistHistory();
    } catch (error) {
      console.error('Chat error:', error);
      set({ isLoading: false, isStreaming: false });
      
      set((state) => ({
        messages: [
          ...state.messages,
          {
            id: Math.random().toString(36).substring(7),
            sender: 'assistant',
            text: `⚠️ **Error:** ${error.message || 'Could not communicate with Jarvis. Please verify your API Key and check if the backend is running.'}`,
            timestamp: new Date().toISOString(),
            isError: true
          }
        ]
      }));
      get().persistHistory();
    }
  }
}));
