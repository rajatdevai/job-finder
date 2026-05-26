import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import ApiKeyModal from './components/layout/ApiKeyModal';

// Import views
import ChatPage from './pages/ChatPage';
import JobSearchPage from './pages/JobSearchPage';
import ResumePage from './pages/ResumePage';
import TrackerPage from './pages/TrackerPage';
import SettingsPage from './pages/SettingsPage';
import MailingPage from './pages/MailingPage';

/**
 * Root Application component.
 */
export default function App() {
  return (
    <Router>
      <div className="flex h-screen w-screen bg-bgMain overflow-hidden font-sans">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Inner Content Section */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden">
          {/* Header Dashboard Metrics */}
          <Header />

          {/* Router Content Container */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-bgMain/20">
            <Routes>
              <Route path="/" element={<ChatPage />} />
              <Route path="/jobs" element={<JobSearchPage />} />
              <Route path="/resume" element={<ResumePage />} />
              <Route path="/tracker" element={<TrackerPage />} />
              <Route path="/mailing" element={<MailingPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
        </div>
      </div>

      {/* Global API Key Gate Modal */}
      <ApiKeyModal />

      {/* Dark Theme Hot Toasts container */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1c1c1f',
            color: '#f4f4f5',
            border: '1px solid #2a2a2e',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: '600'
          },
          success: {
            iconTheme: {
              primary: '#22c55e',
              secondary: '#1c1c1f'
            }
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#1c1c1f'
            }
          }
        }}
      />
    </Router>
  );
}
