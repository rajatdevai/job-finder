import React from 'react';
import { NavLink } from 'react-router-dom';
import { MessageSquare, Search, FileText, ClipboardList, Settings, Bot, Mail } from 'lucide-react';

/**
 * Sidebar navigation component.
 */
export default function Sidebar() {
  const links = [
    { to: '/', label: 'Chat Assistant', icon: MessageSquare },
    { to: '/jobs', label: 'Job Discovery', icon: Search },
    { to: '/resume', label: 'Resume Hub', icon: FileText },
    { to: '/tracker', label: 'Application Board', icon: ClipboardList },
    { to: '/mailing', label: 'Mailing Hub', icon: Mail },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-bgSidebar border-r border-borderMain flex flex-col justify-between h-full select-none shrink-0">
      <div className="p-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 mb-8">
          <div className="p-2 bg-accentPrimary rounded-xl text-white shadow-lg shadow-accentPrimary/20">
            <Bot size={22} />
          </div>
          <span className="font-extrabold text-lg tracking-tight font-heading text-textPrimary">
            Job-Jarvis
          </span>
        </div>

        {/* Links */}
        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-accentPrimary text-white shadow-md shadow-accentPrimary/10'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-bgCard'
                  }`
                }
              >
                <Icon size={18} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-6 text-[10px] text-textSecondary/50 font-medium">
        Job-Jarvis Copilot v1.0.0
      </div>
    </div>
  );
}
