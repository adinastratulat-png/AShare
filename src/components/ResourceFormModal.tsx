import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  CORE_DISCIPLINES,
  GRADE_LEVELS,
  GradeLevel,
  QuizQuestion,
  Resource,
  ResourceType,
  RESOURCE_TYPE_META,
} from '../types/resource';
import { getTodayIsoDate, isSafeHttpUrl } from '../utils/storage';

interface ResourceFormModalProps {
  isOpen: boolean;
  editingResource: Resource | null;
  existingChapters: string[];
  onClose: () => void;
  onSave: (resource: Resource) => void;
}

export const ResourceFormModal: React.FC<ResourceFormModalProps> = ({
  isOpen,
  editingResource,
  existingChapters,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState<string>(CORE_DISCIPLINES[0]);
  const [grade, setGrade] = useState<GradeLevel>('Clasa I');
  const [chapter, setChapter] = useState('');
  const [type, setType] = useState<ResourceType>('lectie');
  const [description, setDescription] = useState('');
  const [publishedAt, setPublishedAt] = useState(getTodayIsoDate());
  const [keywordsText, setKeywordsText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [actionLabel, setActionLabel] = useState('');
  const [content, setContent] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    if (editingResource) {
      setTitle(editingResource.title);
      setDiscipline(editingResource.discipline || CORE_DISCIPLINES[0]);
      setGrade(editingResource.grade);
      setChapter(editingResource.chapter);
      setType(editingResource.type);
      setDescription(editingResource.description);
      setPublishedAt(editingResource.publishedAt || getTodayIsoDate());
      setKeywordsText(editingResource.keywords.join(', '));
      setExternalUrl(editingResource.externalUrl || '');
      setActionLabel(editingResource.actionLabel || '');
      setContent(editingResource.content || '');
      setQuizQuestions(editingResource.quizQuestions || []);
    } else {
      setTitle('');
      setDiscipline(CORE_DISCIPLINES[0]);
      setGrade('Clasa I');
      setChapter('');
      setType('lectie');
      setDescription('');
      setPublishedAt(getTodayIsoDate());
      setKeywordsText('');
      setExternalUrl('');
      setActionLabel('');
      setContent('');
      setQuizQuestions([]);
    }
  }, [isOpen, editingResource]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const disciplineOptions = CORE_DISCIPLINES.includes(discipline)
    ? CORE_DISCIPLINES
    : [discipline, ...CORE_DISCIPLINES];

  const handleAddQuestion = () => {
    setQuizQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${prev.length + 1}`,
        question: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: '',
      },
    ]);
  };

  const handleUpdateQuestion = (
    idx: number,
    updater: (q: QuizQuestion) => QuizQuestion
  ) => {
    setQuizQuestions((prev) => prev.map((q, i) => (i === idx ? updater(q) : q)));
  };

  const handleRemoveQuestion = (idx: number) => {
    setQuizQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDiscipline = discipline.trim() || CORE_DISCIPLINES[0];
    const cleanChapter = chapter.trim();
    const cleanDescription = description.trim();
    const cleanUrl = externalUrl.trim();
    const cleanContent = content.trim();

    if (!cleanTitle || !cleanChapter || !cleanDescription) {
      setFormError('Completați câmpurile obligatorii: Titlu, Capitol și Descriere.');
      return;
    }

    if (cleanUrl && !isSafeHttpUrl(cleanUrl)) {
      setFormError('Linkul extern trebuie să înceapă cu https:// sau http://.');
      return;
    }

    const validQuizQuestions = quizQuestions
      .map((q) => ({
        ...q,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()).filter(Boolean),
        explanation: q.explanation?.trim() || undefined,
      }))
      .filter((q) => q.question.length > 0 && q.options.length >= 2)
      .map((q) => ({
        ...q,
        correctIndex: Math.min(q.correctIndex, q.options.length - 1),
      }));

    if (!cleanUrl && !cleanContent && validQuizQuestions.length === 0) {
      setFormError(
        'Adăugați fie un link extern (Google Drive / PDF / YouTube), fie conținut text sau întrebări de test.'
      );
      return;
    }

    const keywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    const saved: Resource = {
      id: editingResource?.id || `res-${Date.now()}`,
      title: cleanTitle,
      discipline: cleanDiscipline,
      grade,
      chapter: cleanChapter,
      type,
      description: cleanDescription,
      publishedAt: publishedAt || getTodayIsoDate(),
      keywords,
      externalUrl: cleanUrl || undefined,
      actionLabel: actionLabel.trim() || undefined,
      content: cleanContent || undefined,
      quizQuestions: validQuizQuestions.length > 0 ? validQuizQuestions : undefined,
    };

    onSave(saved);
    onClose();
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-stone-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col bg-white dark:bg-[#151B23] sm:rounded-2xl border-0 sm:border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#11161D]">
          <h2
            id="resource-form-title"
            className="text-lg font-bold text-stone-900 dark:text-stone-50"
          >
            {editingResource ? 'Editează resursa didactică' : 'Adaugă o resursă nouă'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Închide formularul"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {formError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm text-rose-800 dark:text-rose-200">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="res-title" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
              Titlu resursă *
            </label>
            <input
              id="res-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex. Fișă de lucru: Adunarea cu trecere peste ordin"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="res-discipline" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Disciplină de bază *
              </label>
              <select
                id="res-discipline"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className={inputClass}
              >
                {disciplineOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="res-grade" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Clasă (învățământ primar) *
              </label>
              <select
                id="res-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className={inputClass}
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="res-type" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Tip resursă *
              </label>
              <select
                id="res-type"
                value={type}
                onChange={(e) => setType(e.target.value as ResourceType)}
                className={inputClass}
              >
                {(Object.keys(RESOURCE_TYPE_META) as ResourceType[]).map((t) => (
                  <option key={t} value={t}>
                    {RESOURCE_TYPE_META[t].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="res-date" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Data publicării
              </label>
              <input
                id="res-date"
                type="date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="res-chapter" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Capitol / Unitate de învățare *
              </label>
              <input
                id="res-chapter"
                type="text"
                required
                list="chapter-suggestions"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                placeholder="ex. Alfabetul și grupurile de litere"
                className={inputClass}
              />
              <datalist id="chapter-suggestions">
                {existingChapters.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="res-keywords" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Cuvinte-cheie (separate prin virgulă)
              </label>
              <input
                id="res-keywords"
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="ex. silabe, lectură, exerciții"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="res-desc" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
              Descriere scurtă (afișată pe card) *
            </label>
            <textarea
              id="res-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Rezumat scurt al materialului pentru elevi și părinți..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="res-url" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Link extern (Google Drive, PDF, YouTube — opțional)
              </label>
              <input
                id="res-url"
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="res-cta" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Text buton (opțional)
              </label>
              <input
                id="res-cta"
                type="text"
                value={actionLabel}
                onChange={(e) => setActionLabel(e.target.value)}
                placeholder={RESOURCE_TYPE_META[type].defaultAction}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="res-content" className="block text-sm font-medium text-stone-700 dark:text-stone-300">
                Conținut lecție / instrucțiuni formatate (afișat în modal)
              </label>
              <span className="text-[11px] text-stone-500 dark:text-stone-400">
                Suportă ## Titlu, &gt; De reținut, - Listă, **bold**
              </span>
            </div>
            <textarea
              id="res-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`## 1. De reținut\nScrieți aici explicațiile, exercițiile sau indicațiile...\n\n> Exemplu evidențiat pentru copii`}
              className={`${inputClass} font-mono text-xs leading-relaxed`}
            />
          </div>

          {/* Constructor opțional pentru întrebări Quiz */}
          {(type === 'test' || quizQuestions.length > 0) && (
            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
                    Întrebări interactive Test / Quiz ({quizQuestions.length})
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Elevii vor putea rezolva testul direct în fereastra resursei.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adaugă întrebare</span>
                </button>
              </div>

              {quizQuestions.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/40 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                      Întrebarea {qIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(qIdx)}
                      className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Elimină</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) =>
                      handleUpdateQuestion(qIdx, (prev) => ({
                        ...prev,
                        question: e.target.value,
                      }))
                    }
                    placeholder="Enunțul întrebării..."
                    className={inputClass}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctIndex === optIdx}
                          onChange={() =>
                            handleUpdateQuestion(qIdx, (prev) => ({
                              ...prev,
                              correctIndex: optIdx,
                            }))
                          }
                          title="Marchează ca răspuns corect"
                          className="accent-indigo-600 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            handleUpdateQuestion(qIdx, (prev) => {
                              const nextOpts = [...prev.options];
                              nextOpts[optIdx] = e.target.value;
                              return { ...prev, options: nextOpts };
                            })
                          }
                          placeholder={`Varianta ${String.fromCharCode(65 + optIdx)}`}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={q.explanation || ''}
                    onChange={(e) =>
                      handleUpdateQuestion(qIdx, (prev) => ({
                        ...prev,
                        explanation: e.target.value,
                      }))
                    }
                    placeholder="Explicație scurtă afișată după verificare (opțional)..."
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              {editingResource ? 'Salvează modificările' : 'Publică resursa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
