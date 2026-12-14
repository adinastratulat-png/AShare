import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Printer,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { Resource, RESOURCE_TYPE_META } from '../types/resource';
import { formatRomanianDate, isSafeHttpUrl } from '../utils/storage';
import { getResourceIcon } from './ResourceCard';
import { RichTextRenderer } from './RichTextRenderer';

interface ResourceModalProps {
  resource: Resource | null;
  platformTitle: string;
  onClose: () => void;
}

export const ResourceModal: React.FC<ResourceModalProps> = ({
  resource,
  platformTitle,
  onClose,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Resetează starea quiz-ului când se deschide altă resursă
  useEffect(() => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  }, [resource?.id]);

  // Închidere cu tasta Escape
  useEffect(() => {
    if (!resource) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [resource, onClose]);

  if (!resource) return null;

  const meta = RESOURCE_TYPE_META[resource.type];
  const hasSafeExternal = isSafeHttpUrl(resource.externalUrl);
  const questions = resource.quizQuestions ?? [];
  const hasQuiz = questions.length > 0;

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 bg-stone-950/60 backdrop-blur-[2px] print-only-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl h-full sm:h-auto sm:max-h-[90vh] flex flex-col bg-white dark:bg-[#151B23] sm:rounded-2xl border-0 sm:border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden print-only-modal">
        {/* Header modal */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-[#11161D]">
          <div className="min-w-0">
            <div className="hidden print:block text-xs text-stone-500 mb-1">
              {platformTitle}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500 dark:text-stone-400 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-semibold ${meta.badgeClass}`}
              >
                {getResourceIcon(resource.type, 'w-3.5 h-3.5')}
                <span>{meta.label}</span>
              </span>
              <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                {resource.discipline}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-stone-700 dark:text-stone-300">
                {resource.grade}
              </span>
              <span aria-hidden="true">·</span>
              <span>{resource.chapter}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatRomanianDate(resource.publishedAt)}</span>
            </div>
            <h2
              id="resource-modal-title"
              className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 leading-snug [text-wrap:balance]"
            >
              {resource.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0 no-print">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-stone-700 dark:text-stone-200 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors cursor-pointer whitespace-nowrap"
              title="Tipărește sau salvează ca PDF"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Tipărește / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Închide fereastra"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Conținut derulabil */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
          {/* Rezumat scurt */}
          <p className="text-[15px] leading-relaxed text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-900/50 border border-stone-200/70 dark:border-stone-800 rounded-xl px-4 py-3">
            {resource.description}
          </p>

          {/* Conținut lecție / fișă */}
          {resource.content && resource.content.trim().length > 0 && (
            <RichTextRenderer content={resource.content} />
          )}

          {/* Modul interactiv Test / Quiz */}
          {hasQuiz && (
            <section className="pt-2 space-y-5" aria-label="Test interactiv">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200 dark:border-stone-800">
                <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
                  Întrebări ({questions.length})
                </h3>
                {quizSubmitted && (
                  <div className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
                    Scor obținut: {correctCount} / {questions.length} (
                    {Math.round((correctCount / questions.length) * 100)}%)
                  </div>
                )}
              </div>

              <div className="space-y-5">
                {questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isCorrect = quizSubmitted && chosen === q.correctIndex;
                  const isWrong = quizSubmitted && chosen !== undefined && chosen !== q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 p-4 sm:p-5"
                    >
                      <p className="font-medium text-[15.5px] text-stone-900 dark:text-stone-50 mb-3.5">
                        <span className="font-semibold text-indigo-700 dark:text-indigo-400 mr-2 tabular-nums">
                          {qIdx + 1}.
                        </span>
                        {q.question}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          let optionClass =
                            'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#151B23] text-stone-800 dark:text-stone-200 hover:border-indigo-400 dark:hover:border-indigo-500';

                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              optionClass =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                            } else if (isSelected && optIdx !== q.correctIndex) {
                              optionClass =
                                'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                            } else {
                              optionClass =
                                'border-stone-200/70 dark:border-stone-800 bg-white/60 dark:bg-[#151B23]/60 text-stone-500 dark:text-stone-400';
                            }
                          } else if (isSelected) {
                            optionClass =
                              'border-indigo-600 dark:border-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100 font-semibold';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`flex items-center justify-between gap-2 text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                                quizSubmitted ? 'cursor-default' : 'cursor-pointer'
                              } ${optionClass}`}
                            >
                              <span>
                                <span className="font-mono text-xs mr-2 opacity-70">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <CheckCircle2
                                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                                  aria-label="Răspuns corect"
                                />
                              )}
                              {quizSubmitted && isSelected && optIdx !== q.correctIndex && (
                                <XCircle
                                  className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
                                  aria-label="Răspuns greșit"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && q.explanation && (
                        <div
                          className={`mt-3.5 text-sm rounded-lg px-3.5 py-2.5 border ${
                            isCorrect
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                              : isWrong
                                ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200'
                                : 'bg-stone-100 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200'
                          }`}
                        >
                          <span className="font-semibold">
                            {isCorrect ? 'Corect! ' : 'Explicație: '}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 no-print">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    disabled={answeredCount === 0}
                    onClick={() => setQuizSubmitted(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Verifică răspunsurile ({answeredCount}/{questions.length})
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-stone-800 dark:text-stone-100 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Reia testul</span>
                  </button>
                )}

                {quizSubmitted && (
                  <p className="text-sm text-stone-600 dark:text-stone-300">
                    {correctCount === questions.length
                      ? 'Excelent! Ai răspuns corect la toate întrebările.'
                      : correctCount >= Math.ceil(questions.length * 0.6)
                        ? 'Foarte bine! Revizuiește explicațiile pentru a ajunge la 100%.'
                        : 'Merită să mai repeți lecția și să încerci din nou.'}
                  </p>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Footer modal */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-[#11161D] no-print">
          <div className="text-xs text-stone-500 dark:text-stone-400 truncate max-w-full sm:max-w-[55%]">
            {resource.keywords.length > 0
              ? `Cuvinte-cheie: ${resource.keywords.join(', ')}`
              : platformTitle}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {hasSafeExternal && (
              <a
                href={resource.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap"
              >
                <span>Deschide resursa externă</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-stone-700 dark:text-stone-200 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors cursor-pointer"
            >
              Închide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
