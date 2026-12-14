import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Announcement, SiteConfig } from '../types/resource';

interface AnnouncementModalProps {
  isOpen: boolean;
  announcement: Announcement;
  siteConfig: SiteConfig;
  onClose: () => void;
  onSave: (announcement: Announcement, siteConfig: SiteConfig) => void;
}

export const AnnouncementModal: React.FC<AnnouncementModalProps> = ({
  isOpen,
  announcement,
  siteConfig,
  onClose,
  onSave,
}) => {
  const [active, setActive] = useState(announcement.active);
  const [label, setLabel] = useState(announcement.label);
  const [message, setMessage] = useState(announcement.message);
  const [dateInfo, setDateInfo] = useState(announcement.dateInfo || '');

  const [platformTitle, setPlatformTitle] = useState(siteConfig.platformTitle);
  const [subject, setSubject] = useState(siteConfig.subject);
  const [targetAudience, setTargetAudience] = useState(siteConfig.targetAudience);
  const [teacherDescription, setTeacherDescription] = useState(siteConfig.teacherDescription);
  const [schoolName, setSchoolName] = useState(siteConfig.schoolName || '');

  useEffect(() => {
    if (!isOpen) return;
    setActive(announcement.active);
    setLabel(announcement.label);
    setMessage(announcement.message);
    setDateInfo(announcement.dateInfo || '');
    setPlatformTitle(siteConfig.platformTitle);
    setSubject(siteConfig.subject);
    setTargetAudience(siteConfig.targetAudience);
    setTeacherDescription(siteConfig.teacherDescription);
    setSchoolName(siteConfig.schoolName || '');
  }, [isOpen, announcement, siteConfig]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        active,
        label: label.trim() || 'Anunț important',
        message: message.trim(),
        dateInfo: dateInfo.trim() || undefined,
      },
      {
        platformTitle: platformTitle.trim() || siteConfig.platformTitle,
        subject: subject.trim() || siteConfig.subject,
        targetAudience: targetAudience.trim() || siteConfig.targetAudience,
        teacherDescription: teacherDescription.trim() || siteConfig.teacherDescription,
        schoolName: schoolName.trim() || undefined,
      }
    );
    onClose();
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-stone-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl h-full sm:h-auto sm:max-h-[90vh] flex flex-col bg-white dark:bg-[#151B23] sm:rounded-2xl border-0 sm:border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#11161D]">
          <h2
            id="announcement-modal-title"
            className="text-lg font-bold text-stone-900 dark:text-stone-50"
          >
            Editează anunțul și profilul platformei
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Închide"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Secțiune 1: Anunț rapid */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                Banner anunțuri rapide
              </h3>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
                <span>Afișează bannerul sus</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ann-label" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Etichetă anunț
                </label>
                <input
                  id="ann-label"
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Anunț important"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ann-date" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Notă dată / termen (opțional)
                </label>
                <input
                  id="ann-date"
                  type="text"
                  value={dateInfo}
                  onChange={(e) => setDateInfo(e.target.value)}
                  placeholder="ex. Termen: joi, 17 decembrie"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="ann-msg" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Mesajul anunțului
              </label>
              <textarea
                id="ann-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Scrieți detalii despre teme, date de teste sau observații pentru elevi..."
                className={inputClass}
              />
            </div>
          </div>

          {/* Secțiune 2: Identitate platformă */}
          <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-3.5">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">
              Identitatea platformei
            </h3>

            <div>
              <label htmlFor="site-title" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Titlul platformei
              </label>
              <input
                id="site-title"
                type="text"
                value={platformTitle}
                onChange={(e) => setPlatformTitle(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="site-subject" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Materia / Domeniul
                </label>
                <input
                  id="site-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="site-audience" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                  Public țintă
                </label>
                <input
                  id="site-audience"
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="site-school" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Unitate de învățământ (opțional)
              </label>
              <input
                id="site-school"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="site-desc" className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">
                Scurtă descriere a profesorului
              </label>
              <textarea
                id="site-desc"
                rows={2}
                value={teacherDescription}
                onChange={(e) => setTeacherDescription(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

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
              Salvează modificările
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
