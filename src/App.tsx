import { useState } from 'react';
import { Header } from './components/Header';
import { CurriculumView } from './components/CurriculumView';
import { VisualBriefView } from './components/VisualBriefView';
import { TerminalLabView } from './components/TerminalLabView';
import { CheatSheetView } from './components/CheatSheetView';
import { QuizSubView, QuizView } from './components/QuizView';
import { ProgressView } from './components/ProgressView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useProgress } from './hooks/useProgress';
import { useLanguageMode } from './hooks/useLanguageMode';
import { COURSE_INFO } from './data/syllabusData';
import { LabMode, NavTab } from './types';

export default function App() {
  const {
    progress,
    markTaskCompleted,
    markTroubleshootSolved,
    toggleModelPaperPracticed,
    incrementCommandsRun,
    setLastActiveWeek,
    recordQuizResult,
    resetProgress,
  } = useProgress();

  const { languageMode, setLanguageMode } = useLanguageMode();

  const [activeTab, setActiveTab] = useState<NavTab>('syllabus');
  const [activeWeekId, setActiveWeekId] = useState<string>(progress.lastActiveWeekId || 'week-1');
  const [activeLabMode, setActiveLabMode] = useState<LabMode>('guided');
  const [activeQuizKey, setActiveQuizKey] = useState<string>('all-mock');
  const [activeQuizSubView, setActiveQuizSubView] = useState<QuizSubView>('model-paper');
  const [prefillCommand, setPrefillCommand] = useState<string>('');

  const handleOpenVisuals = (weekId: string) => {
    setActiveWeekId(weekId);
    setLastActiveWeek(weekId);
    setActiveTab('visuals');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (weekId: string) => {
    setActiveWeekId(weekId);
    setLastActiveWeek(weekId);
    setActiveLabMode('guided');
    setActiveTab('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBreakFix = (weekId: string) => {
    setActiveWeekId(weekId);
    setLastActiveWeek(weekId);
    setActiveLabMode('breakfix');
    setActiveTab('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTryCommandInLab = (weekId: string, command: string) => {
    setActiveWeekId(weekId);
    setLastActiveWeek(weekId);
    setActiveLabMode('guided');
    setPrefillCommand(command);
    setActiveTab('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuiz = (quizKey: string) => {
    setActiveQuizKey(quizKey);
    setActiveQuizSubView('quiz');
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModelPapers = (weekId?: string) => {
    setActiveQuizKey(weekId || 'all-mock');
    setActiveQuizSubView('model-paper');
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-16 md:pb-0">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickQuiz={() => handleOpenModelPapers()}
      />

      <main className="flex-1">
        {activeTab === 'syllabus' && (
          <CurriculumView
            progress={progress}
            languageMode={languageMode}
            onChangeLanguageMode={setLanguageMode}
            onOpenVisuals={handleOpenVisuals}
            onOpenLab={handleOpenLab}
            onOpenBreakFix={handleOpenBreakFix}
            onOpenQuiz={handleOpenQuiz}
            onOpenModelPapers={handleOpenModelPapers}
          />
        )}

        {activeTab === 'visuals' && (
          <VisualBriefView
            activeWeekId={activeWeekId}
            languageMode={languageMode}
            onChangeLanguageMode={setLanguageMode}
            onSelectWeek={(weekId) => {
              setActiveWeekId(weekId);
              setLastActiveWeek(weekId);
            }}
            onOpenLab={handleOpenLab}
            onOpenBreakFix={handleOpenBreakFix}
            onTryCommandInLab={handleTryCommandInLab}
            onOpenQuiz={handleOpenQuiz}
          />
        )}

        {activeTab === 'lab' && (
          <TerminalLabView
            activeWeekId={activeWeekId}
            initialLabMode={activeLabMode}
            languageMode={languageMode}
            onChangeLanguageMode={setLanguageMode}
            progress={progress}
            prefillCommand={prefillCommand}
            onPrefillConsumed={() => setPrefillCommand('')}
            onSelectWeek={(weekId) => {
              setActiveWeekId(weekId);
              setLastActiveWeek(weekId);
            }}
            onCompleteTask={markTaskCompleted}
            onSolveTroubleshoot={markTroubleshootSolved}
            onCommandRun={incrementCommandsRun}
            onOpenVisuals={handleOpenVisuals}
            onOpenQuiz={handleOpenQuiz}
          />
        )}

        {activeTab === 'cheatsheet' && (
          <CheatSheetView
            languageMode={languageMode}
            onChangeLanguageMode={setLanguageMode}
            onTryInLab={handleTryCommandInLab}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            key={`${activeQuizKey}-${activeQuizSubView}`}
            initialQuizKey={activeQuizKey}
            initialSubView={activeQuizSubView}
            languageMode={languageMode}
            onChangeLanguageMode={setLanguageMode}
            progress={progress}
            onRecordResult={recordQuizResult}
            onToggleModelPaperPracticed={toggleModelPaperPracticed}
            onOpenLab={handleOpenLab}
            onTryCommandInLab={handleTryCommandInLab}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            progress={progress}
            onOpenLab={handleOpenLab}
            onOpenBreakFix={handleOpenBreakFix}
            onOpenQuiz={handleOpenQuiz}
            onOpenModelPapers={handleOpenModelPapers}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            LinuxLab · {COURSE_INFO.code} {COURSE_INFO.name} ({COURSE_INFO.semester})
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleOpenLab('capstone')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              CIE Practical Lab
            </button>
            <button
              type="button"
              onClick={() => handleOpenModelPapers()}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Model Papers
            </button>
            <a
              href={COURSE_INFO.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 transition-colors"
            >
              Syllabus PDF
            </a>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
