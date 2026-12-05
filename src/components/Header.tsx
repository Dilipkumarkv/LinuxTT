import React from 'react';
import { BookOpen, Presentation, Terminal, BookMarked, ClipboardCheck, BarChart3 } from 'lucide-react';
import { NavTab } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onQuickQuiz: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'syllabus', label: 'Syllabus', mobileLabel: 'Syllabus', icon: BookOpen },
  { id: 'visuals', label: 'Visual Brief', mobileLabel: '10m Brief', icon: Presentation },
  { id: 'lab', label: 'Terminal Lab', mobileLabel: 'Lab', icon: Terminal },
  { id: 'cheatsheet', label: 'Cheat Sheet', mobileLabel: 'Commands', icon: BookMarked },
  { id: 'quiz', label: 'Model Papers', mobileLabel: 'Papers', icon: ClipboardCheck },
  { id: 'progress', label: 'Progress', mobileLabel: 'Progress', icon: BarChart3 },
];

export const Header: React.FC<HeaderProps> = ({ activeTab, onSelectTab, onQuickQuiz }) => {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('syllabus')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
          >
            LinuxLab
          </button>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    isActive
                      ? 'text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 bottom-0 h-0.5 bg-sky-600 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton
              variant="header"
              fallbackAction={onQuickQuiz}
              fallbackLabel="Model Papers"
            />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (compact height to respect <=15% sticky budget) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-6 h-14">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full px-0.5">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
