import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  LogOut,
  Megaphone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { AppDatabase } from '../types/resource';
import { validateImportedDatabase } from '../utils/storage';

interface TeacherPanelProps {
  database: AppDatabase;
  onAddResource: () => void;
  onEditAnnouncement: () => void;
  onImportDatabase: (db: AppDatabase) => void;
  onResetDefaults: () => void;
  onLogout: () => void;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  database,
  onAddResource,
  onEditAnnouncement,
  onImportDatabase,
  onResetDefaults,
  onLogout,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportJson = () => {
    const jsonString = JSON.stringify(database, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resurse-didactice-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Baza de date a fost exportată în format JSON.');
  };

  const handleCopyJsonCode = async () => {
    const jsonString = JSON.stringify(database, null, 2);
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      onNotify(
        'Codul JSON a fost copiat. Îl puteți lipi în INITIAL_DATABASE din src/data/resources.ts.'
      );
      setTimeout(() => setCopied(false), 2600);
    } catch {
      onNotify(
        'Nu am putut copia automat în clipboard. Folosiți butonul „Exportă resurse JSON”.',
        'error'
      );
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validation = validateImportedDatabase(parsed);
        if (!validation.ok) {
          onNotify(validation.error, 'error');
          return;
        }
        onImportDatabase(validation.data);
        onNotify(
          `Import reușit: ${validation.data.resources.length} resurse încărcate.`
        );
      } catch {
        onNotify('Fișierul selectat nu este un JSON valid.', 'error');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <section
      aria-label="Panou de administrare Profesor"
      className="no-print mb-6 rounded-2xl bg-indigo-50/75 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/70 p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-700 text-white flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-indigo-950 dark:text-indigo-100">
              Mod Profesor activ
            </h2>
            <p className="text-xs sm:text-sm text-indigo-900/75 dark:text-indigo-200/80">
              Modificările se salvează automat local în acest browser. Pentru publicare permanentă,
              copiați sau exportați fișierul JSON.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="self-start lg:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-900 dark:text-indigo-200 bg-white/80 dark:bg-stone-900/80 border border-indigo-200 dark:border-indigo-800 hover:bg-white dark:hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ieși din Modul Profesor</span>
        </button>
      </div>

      {/* Acțiuni principale de administrare */}
      <div className="mt-4 pt-4 border-t border-indigo-200/70 dark:border-indigo-800/50 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onAddResource}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Adaugă resursă</span>
        </button>

        <button
          type="button"
          onClick={onEditAnnouncement}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-stone-800 dark:text-stone-100 bg-white dark:bg-[#151B23] border border-stone-200 dark:border-stone-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Megaphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <span>Editează anunțul și profilul</span>
        </button>

        <div className="h-5 w-px bg-indigo-200 dark:bg-indigo-800 hidden sm:block mx-0.5" />

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-stone-800 dark:text-stone-100 bg-white dark:bg-[#151B23] border border-stone-200 dark:border-stone-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 text-stone-500 dark:text-stone-400" aria-hidden="true" />
          <span>Exportă resurse JSON</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-stone-800 dark:text-stone-100 bg-white dark:bg-[#151B23] border border-stone-200 dark:border-stone-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-stone-500 dark:text-stone-400" aria-hidden="true" />
          <span>Importă JSON</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileImport}
          className="hidden"
        />

        <button
          type="button"
          onClick={handleCopyJsonCode}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-stone-800 dark:text-stone-100 bg-white dark:bg-[#151B23] border border-stone-200 dark:border-stone-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 text-stone-500 dark:text-stone-400" aria-hidden="true" />
          )}
          <span>
            {copied ? 'Cod JSON copiat' : 'Copiază codul JSON pentru actualizare permanentă'}
          </span>
        </button>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 transition-colors cursor-pointer whitespace-nowrap sm:ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Resetează la datele inițiale</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 sm:ml-auto bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg px-2.5 py-1.5">
            <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
              Sigur resetați?
            </span>
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1 rounded text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
            >
              Da, resetează
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2 py-1 rounded text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-white/70 dark:hover:bg-stone-800 cursor-pointer"
            >
              Nu
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
