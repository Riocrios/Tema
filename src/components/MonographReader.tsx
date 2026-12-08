import React, { useState } from 'react';
import { PAPER_SECTIONS, PAPER_METADATA, PaperSectionData } from '../data/paperContent';
import { MathView } from './MathView';
import { BookOpen, ChevronRight, Bookmark, Search, Award, FileText, CheckCircle2 } from 'lucide-react';

export const MonographReader: React.FC = () => {
  const [activeSectionId, setActiveSectionId] = useState<string>(PAPER_SECTIONS[0].id);
  const [expandedProofs, setExpandedProofs] = useState<Record<string, boolean>>({
    'def-lattes': true,
    'thm-centralizer-structure': true,
    'thm-no-invariants': true,
    'thm-factor-dyn': true,
  });
  const [searchQuery, setSearchQuery] = useState('');

  const toggleProof = (label: string) => {
    setExpandedProofs((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const filteredSections = PAPER_SECTIONS.filter((sec) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      sec.title.toLowerCase().includes(q) ||
      sec.subtitle.toLowerCase().includes(q) ||
      sec.content.toLowerCase().includes(q)
    );
  });

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 text-stone-200">
      {/* Table of contents sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <div className="sticky top-6 rounded-2xl border border-stone-800 bg-stone-900/70 p-5 backdrop-blur">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400 uppercase mb-3">
            <Bookmark className="h-4 w-4" />
            Зміст монографії
          </div>

          <div className="relative mb-3">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-500" />
            <input
              type="text"
              placeholder="Пошук у статті..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-stone-800 bg-stone-950 pl-8 pr-3 py-1.5 text-xs text-stone-200 placeholder-stone-600 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <nav className="space-y-1 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
            {filteredSections.map((sec) => (
              <button
                key={sec.id}
                onClick={() => {
                  setActiveSectionId(sec.id);
                  const el = document.getElementById(sec.id);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors flex items-center justify-between ${
                  activeSectionId === sec.id
                    ? 'bg-amber-500/15 text-amber-200 font-semibold border border-amber-500/30'
                    : 'text-stone-400 hover:bg-stone-800/60 hover:text-stone-200'
                }`}
              >
                <div className="truncate">
                  <span className="font-mono text-amber-400 mr-1.5 font-bold">{sec.number}.</span>
                  {sec.title}
                </div>
                {activeSectionId === sec.id && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
              </button>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-stone-800/80 text-[11px] text-stone-500 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span>11 розділів • Повні доведення</span>
          </div>
        </div>
      </aside>

      {/* Main Reading Monograph Pane */}
      <main className="lg:col-span-8 xl:col-span-9 space-y-12">
        {/* Article Masthead */}
        <div className="rounded-3xl border border-stone-800 bg-gradient-to-br from-stone-900/90 via-stone-900/50 to-stone-950 p-8 shadow-2xl backdrop-blur">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
            <FileText className="h-3.5 w-3.5" />
            Наукова монографія • Алгебраїчна динаміка
          </div>

          <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-100 leading-tight">
            {PAPER_METADATA.title}
          </h1>

          <p className="mt-3 text-base text-stone-400 font-serif italic leading-relaxed">
            {PAPER_METADATA.subheading}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-stone-400 border-t border-stone-800/80 pt-4">
            <div>
              <span className="text-stone-500">Автори: </span>
              <span className="text-stone-300 font-medium">{PAPER_METADATA.authors[0].name}</span>
            </div>
            <div>
              <span className="text-stone-500">Класифікація: </span>
              <span className="font-mono text-amber-400/90">{PAPER_METADATA.classification}</span>
            </div>
            <div>
              <span className="text-stone-500">Дата: </span>
              <span className="text-stone-300">{PAPER_METADATA.date}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {PAPER_METADATA.keywords.map((kw, i) => (
              <span
                key={i}
                className="rounded-md border border-stone-800 bg-stone-950/80 px-2 py-0.5 text-[11px] text-stone-400"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Sections */}
        {filteredSections.map((sec) => (
          <article
            key={sec.id}
            id={sec.id}
            className="scroll-mt-6 rounded-3xl border border-stone-800/90 bg-stone-900/40 p-8 backdrop-blur shadow-xl space-y-6"
          >
            {/* Section Header */}
            <div className="border-b border-stone-800 pb-4">
              <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                Розділ {sec.number}
              </div>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-stone-100">
                {sec.title}
              </h2>
              <p className="mt-1 text-sm text-stone-400 italic font-serif">{sec.subtitle}</p>
            </div>

            {/* Section Body */}
            <div className="prose prose-invert prose-stone max-w-none text-stone-300 font-serif text-base leading-relaxed space-y-4">
              {sec.content.split('\n\n').map((paragraph, pIdx) => {
                if (!paragraph.trim()) return null;
                // Render paragraphs with math
                return (
                  <p key={pIdx} className="text-stone-300/95 leading-relaxed">
                    {paragraph.split('$').map((part, partIdx) => {
                      if (partIdx % 2 === 1) {
                        return <MathView key={partIdx} math={part} />;
                      }
                      return <span key={partIdx}>{part}</span>;
                    })}
                  </p>
                );
              })}
            </div>

            {/* Theorems in section */}
            {sec.theorems && sec.theorems.length > 0 && (
              <div className="space-y-4 pt-2">
                {sec.theorems.map((thm) => {
                  const isExpanded = expandedProofs[thm.label] ?? false;
                  const isCounter = thm.type === 'Контрприклад';
                  const isDef = thm.type === 'Означення';

                  let badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                  let boxBorder = 'border-l-4 border-l-amber-500 border-stone-800';

                  if (isCounter) {
                    badgeColor = 'bg-red-500/20 text-red-300 border-red-500/30';
                    boxBorder = 'border-l-4 border-l-red-500 border-stone-800';
                  } else if (isDef) {
                    badgeColor = 'bg-sky-500/20 text-sky-300 border-sky-500/30';
                    boxBorder = 'border-l-4 border-l-sky-500 border-stone-800';
                  }

                  return (
                    <div
                      key={thm.label}
                      className={`rounded-2xl border bg-stone-950/70 p-5 ${boxBorder} shadow-md`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeColor}`}
                          >
                            {thm.type}
                          </span>
                          <span className="font-serif text-base font-bold text-stone-100">
                            {thm.title}
                          </span>
                        </div>
                        <button
                          onClick={() => toggleProof(thm.label)}
                          className="self-start sm:self-auto text-xs font-sans text-stone-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
                        >
                          {isExpanded ? 'Приховати доведення' : 'Показати строге доведення'}
                        </button>
                      </div>

                      {/* Statement */}
                      <div className="mt-3 font-serif text-stone-200 text-sm leading-relaxed pl-1">
                        {thm.statement.split('$').map((part, partIdx) => {
                          if (partIdx % 2 === 1) {
                            return <MathView key={partIdx} math={part} />;
                          }
                          return <span key={partIdx}>{part}</span>;
                        })}
                      </div>

                      {/* Proof Collapsible */}
                      {isExpanded && (
                        <div className="mt-4 pt-3 border-t border-stone-800/80 font-serif text-xs text-stone-400 leading-relaxed bg-stone-900/40 p-4 rounded-xl border">
                          <div className="text-stone-300 font-semibold mb-1.5 font-sans flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
                            Доведення:
                          </div>
                          <div>
                            {thm.proof.split('$').map((part, partIdx) => {
                              if (partIdx % 2 === 1) {
                                return <MathView key={partIdx} math={part} />;
                              }
                              return <span key={partIdx}>{part}</span>;
                            })}
                          </div>
                          <div className="text-right text-stone-500 font-mono text-sm mt-1">∎</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        ))}
      </main>
    </div>
  );
};
