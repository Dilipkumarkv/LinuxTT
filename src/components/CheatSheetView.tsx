import React, { useMemo, useState } from 'react';
import { BookOpenText, Check, Copy, Search, Terminal } from 'lucide-react';
import {
  CHEAT_SHEET_CATEGORIES,
  CHEAT_SHEET_COMMANDS,
  CheatSheetCategoryId,
} from '../data/cheatSheetData';
import {
  GLOSSARY_CATEGORIES,
  GlossaryCategoryId,
  JARGON_GLOSSARY,
} from '../data/kannadaBridgeData';
import { LanguageBridgeToggle } from './LanguageBridgeToggle';
import { LanguageMode } from '../types';

interface CheatSheetViewProps {
  languageMode: LanguageMode;
  onChangeLanguageMode: (mode: LanguageMode) => void;
  onTryInLab: (weekId: string, command: string) => void;
}

type CheatSheetSubView = 'commands' | 'glossary';

export const CheatSheetView: React.FC<CheatSheetViewProps> = ({
  languageMode,
  onChangeLanguageMode,
  onTryInLab,
}) => {
  const [subView, setSubView] = useState<CheatSheetSubView>('commands');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CheatSheetCategoryId>('all');
  const [selectedGlossaryCat, setSelectedGlossaryCat] = useState<'all' | GlossaryCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const showKannada = languageMode === 'en-kn';

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    }
  };

  const filteredByCategory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return CHEAT_SHEET_CATEGORIES.filter(
      (cat) => selectedCategory === 'all' || cat.id === selectedCategory
    )
      .map((cat) => {
        const items = CHEAT_SHEET_COMMANDS.filter((item) => {
          if (item.category !== cat.id) return false;
          if (!q) return true;
          return (
            item.command.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.example.toLowerCase().includes(q) ||
            item.weekLabel.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
          );
        });
        return { category: cat, items };
      })
      .filter((group) => group.items.length > 0);
  }, [selectedCategory, searchQuery]);

  const filteredGlossary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JARGON_GLOSSARY.filter((item) => {
      if (selectedGlossaryCat !== 'all' && item.category !== selectedGlossaryCat) {
        return false;
      }
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.simpleEnglish.toLowerCase().includes(q) ||
        item.kannadaMeaning.toLowerCase().includes(q) ||
        item.analogy.toLowerCase().includes(q) ||
        item.exampleCommand.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [selectedGlossaryCat, searchQuery]);

  const totalVisibleCommands = useMemo(
    () => filteredByCategory.reduce((sum, g) => sum + g.items.length, 0),
    [filteredByCategory]
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Header & Search */}
      <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1.5">
          <p className="text-xs text-slate-500 tabular-nums">
            Quick Reference · {CHEAT_SHEET_COMMANDS.length} Commands · {JARGON_GLOSSARY.length} Bilingual Terms · 25CS41I
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {subView === 'commands'
              ? 'Linux Command Cheat Sheet'
              : 'Linux Jargon Decoder (EN + ಕನ್ನಡ)'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {subView === 'commands'
              ? 'Look up any Linux command by function, copy ready-to-use syntax, or launch it directly inside the interactive Terminal Lab.'
              : 'Plain-English and Kannada explanations with real-world analogies for every tricky Linux word in the 25CS41I syllabus.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <LanguageBridgeToggle
            languageMode={languageMode}
            onChange={onChangeLanguageMode}
          />
          <div className="relative w-full sm:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                subView === 'commands'
                  ? 'Filter by command, task, or week...'
                  : 'Decode a term (e.g., kernel, daemon, ACL)...'
              }
              aria-label={
                subView === 'commands'
                  ? 'Search Linux commands'
                  : 'Search Linux jargon terms'
              }
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
            />
          </div>
        </div>
      </section>

      {/* Primary Sub-View Switcher: Command Reference | Jargon Decoder */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          role="tablist"
          aria-label="Cheat Sheet mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'commands'}
            onClick={() => setSubView('commands')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subView === 'commands'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Command Reference ({CHEAT_SHEET_COMMANDS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'glossary'}
            onClick={() => setSubView('glossary')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subView === 'glossary'
                ? 'bg-white text-sky-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpenText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Jargon Decoder ({JARGON_GLOSSARY.length})
          </button>
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          {subView === 'commands'
            ? `Showing ${totalVisibleCommands} ${totalVisibleCommands === 1 ? 'command' : 'commands'}`
            : `Showing ${filteredGlossary.length} ${filteredGlossary.length === 1 ? 'term' : 'terms'}`}
        </p>
      </div>

      {subView === 'commands' ? (
        <>
          {/* Functional Category Filter Tabs */}
          <section className="space-y-2">
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
              role="tablist"
              aria-label="Filter commands by function"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Categories
              </button>
              {CHEAT_SHEET_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </section>

          {/* Categorized Command Sections */}
          {filteredByCategory.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                No commands matched "{searchQuery}"
              </p>
              <p className="text-sm text-slate-600">
                Try searching a broader term like <code className="text-slate-800">chmod</code>,{' '}
                <code className="text-slate-800">disk</code>, or{' '}
                <code className="text-slate-800">firewall</code>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 rounded-lg hover:bg-sky-100 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredByCategory.map(({ category, items }) => (
                <section key={category.id} className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h2 className="text-lg font-bold text-slate-900">{category.title}</h2>
                    <p className="text-xs text-slate-500">{category.summary}</p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {items.map((item) => {
                      const isCopied = copiedId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 flex-1 min-w-0 items-baseline">
                            <div className="md:col-span-4 min-w-0">
                              <code className="text-sm font-semibold text-slate-950 break-words">
                                {item.command}
                              </code>
                              <p className="text-xs text-slate-400 mt-0.5">{item.weekLabel}</p>
                            </div>

                            <div className="md:col-span-5 text-sm text-slate-600 leading-relaxed">
                              {item.description}
                            </div>

                            <div className="md:col-span-3 min-w-0">
                              <code
                                className="block text-xs text-sky-800 bg-slate-100/90 px-2.5 py-1.5 rounded-md truncate"
                                title={item.example}
                              >
                                $ {item.example}
                              </code>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopy(item.id, item.example)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
                              aria-label={`Copy example ${item.example}`}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                                  <span className="text-emerald-700 font-semibold">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onTryInLab(item.weekId, item.example)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              Try in Lab
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Bilingual Jargon Decoder Sub-View */
        <section className="space-y-5">
          <div
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
            role="tablist"
            aria-label="Filter glossary by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedGlossaryCat === 'all'}
              onClick={() => setSelectedGlossaryCat('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedGlossaryCat === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Terms
            </button>
            {GLOSSARY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedGlossaryCat === cat.id}
                onClick={() => setSelectedGlossaryCat(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedGlossaryCat === cat.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                No Linux terms matched "{searchQuery}"
              </p>
              <p className="text-sm text-slate-600">
                Try searching <code className="text-slate-800">kernel</code>,{' '}
                <code className="text-slate-800">daemon</code>,{' '}
                <code className="text-slate-800">swap</code>, or{' '}
                <code className="text-slate-800">ssh</code>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGlossaryCat('all');
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 rounded-lg hover:bg-sky-100 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGlossary.map((item) => {
                const isCopied = copiedId === item.id;
                return (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <p className="text-xs text-slate-500">
                        {item.categoryLabel} · {item.weekId.replace('week-', 'Week ')}
                      </p>
                      <h2 className="text-lg font-bold text-slate-900">{item.term}</h2>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {item.simpleEnglish}
                      </p>
                      <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 space-y-1">
                        <p className="text-[11px] font-semibold text-sky-800">
                          ಕನ್ನಡ ಅರ್ಥ {showKannada ? '' : '(Kannada Bridge)'}
                        </p>
                        <p className="font-kannada text-sm text-slate-800">
                          {item.kannadaMeaning}
                        </p>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="font-semibold text-slate-800">Real-world analogy:</strong>{' '}
                        {item.analogy}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <code className="text-xs text-sky-800 bg-slate-100 px-2.5 py-1.5 rounded-md truncate max-w-[240px]">
                        $ {item.exampleCommand}
                      </code>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.exampleCommand)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          )}
                          {isCopied ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onTryInLab(item.weekId, item.exampleCommand)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Try in Lab
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
