import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  BookOpenText,
  Calculator,
  Compass,
  FolderOpen,
  Globe2,
  HeartHandshake,
  Lock,
  Megaphone,
  Moon,
  Music,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sprout,
  Sun,
  X,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_DATABASE } from './data/resources';
import {
  Announcement,
  AppDatabase,
  CORE_DISCIPLINES,
  GRADE_LEVELS,
  GradeLevel,
  Resource,
  ResourceType,
  RESOURCE_TYPE_META,
  SiteConfig,
} from './types/resource';
import {
  clearSavedDatabase,
  loadDatabase,
  loadInitialTheme,
  normalizeSearchText,
  saveDatabase,
  saveTheme,
} from './utils/storage';
import { ResourceCard, getResourceIcon } from './components/ResourceCard';
import { ResourceModal } from './components/ResourceModal';
import { TeacherPinModal } from './components/TeacherPinModal';
import { TeacherPanel } from './components/TeacherPanel';
import { ResourceFormModal } from './components/ResourceFormModal';
import { AnnouncementModal } from './components/AnnouncementModal';

interface ToastState {
  message: string;
  variant: 'success' | 'error';
}

function getDisciplineIcon(discipline: string, className = 'w-4 h-4') {
  const norm = normalizeSearchText(discipline);
  if (norm.includes('romana') || norm.includes('comunicare')) {
    return <BookOpenText className={className} aria-hidden="true" />;
  }
  if (norm.includes('matematica')) {
    return <Calculator className={className} aria-hidden="true" />;
  }
  if (norm.includes('stiinte')) {
    return <Sprout className={className} aria-hidden="true" />;
  }
  if (norm.includes('explorarea') || norm.includes('geografie')) {
    return <Compass className={className} aria-hidden="true" />;
  }
  if (norm.includes('civica') || norm.includes('dezvoltare')) {
    return <HeartHandshake className={className} aria-hidden="true" />;
  }
  if (norm.includes('istorie')) {
    return <Globe2 className={className} aria-hidden="true" />;
  }
  if (norm.includes('arte')) {
    return <Palette className={className} aria-hidden="true" />;
  }
  if (norm.includes('muzica')) {
    return <Music className={className} aria-hidden="true" />;
  }
  return <BookMarked className={className} aria-hidden="true" />;
}

function compareDisciplines(a: string, b: string): number {
  const idxA = CORE_DISCIPLINES.indexOf(a);
  const idxB = CORE_DISCIPLINES.indexOf(b);
  if (idxA !== -1 && idxB !== -1) return idxA - idxB;
  if (idxA !== -1) return -1;
  if (idxB !== -1) return 1;
  return a.localeCompare(b, 'ro');
}

export default function App() {
  const [database, setDatabase] = useState<AppDatabase>(() => loadDatabase());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadInitialTheme());

  // Stări de căutare și filtrare (învățământ primar)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<'all' | string>('all');
  const [selectedGrade, setSelectedGrade] = useState<'all' | GradeLevel>('all');
  const [selectedType, setSelectedType] = useState<'all' | ResourceType>('all');
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // Stări modale și Mod Profesor
  const [activeResource, setActiveResource] = useState<Resource | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [resourceFormOpen, setResourceFormOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [deletingResource, setDeletingResource] = useState<Resource | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Aplică tema Light / Dark pe <html> și persistă preferința
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Salvează automat modificările în localStorage
  useEffect(() => {
    saveDatabase(database);
  }, [database]);

  // Sincronizează titlul tab-ului browserului
  useEffect(() => {
    document.title = `${database.siteConfig.platformTitle} | ${database.siteConfig.subject}`;
  }, [database.siteConfig.platformTitle, database.siteConfig.subject]);

  const showToast = (message: string, variant: 'success' | 'error' = 'success') => {
    setToast({ message, variant });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Lista disciplinelor existente în baza de date (ordonate conform CORE_DISCIPLINES)
  const availableDisciplines = useMemo(() => {
    const set = new Set<string>();
    database.resources.forEach((r) => {
      if (r.discipline?.trim()) set.add(r.discipline.trim());
    });
    return Array.from(set).sort(compareDisciplines);
  }, [database.resources]);

  // Generează automat lista de capitole din resurse (adaptată la disciplina și clasa selectate)
  const availableChapters = useMemo(() => {
    const source = database.resources.filter((r) => {
      if (selectedDiscipline !== 'all' && r.discipline !== selectedDiscipline) return false;
      if (selectedGrade !== 'all' && r.grade !== selectedGrade) return false;
      return true;
    });
    const set = new Set<string>();
    source.forEach((r) => {
      if (r.chapter.trim()) set.add(r.chapter.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ro'));
  }, [database.resources, selectedDiscipline, selectedGrade]);

  // Toate capitolele unice pentru autocomplete în formularul profesorului
  const allChapters = useMemo(() => {
    const set = new Set<string>();
    database.resources.forEach((r) => {
      if (r.chapter.trim()) set.add(r.chapter.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ro'));
  }, [database.resources]);

  // Resetează capitolul dacă nu mai există în combinația curentă
  useEffect(() => {
    if (selectedChapter !== 'all' && !availableChapters.includes(selectedChapter)) {
      setSelectedChapter('all');
    }
  }, [availableChapters, selectedChapter]);

  // Filtrare și sortare resurse
  const filteredResources = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery);

    return database.resources
      .filter((res) => {
        if (selectedDiscipline !== 'all' && res.discipline !== selectedDiscipline) return false;
        if (selectedGrade !== 'all' && res.grade !== selectedGrade) return false;
        if (selectedType !== 'all' && res.type !== selectedType) return false;
        if (selectedChapter !== 'all' && res.chapter !== selectedChapter) return false;

        if (normalizedQuery) {
          const haystack = normalizeSearchText(
            [res.title, res.discipline, res.description, res.chapter, res.grade, ...res.keywords].join(
              ' '
            )
          );
          return haystack.includes(normalizedQuery);
        }
        return true;
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [
    database.resources,
    searchQuery,
    selectedDiscipline,
    selectedGrade,
    selectedType,
    selectedChapter,
  ]);

  // Grupează resursele filtrate pe discipline de bază, în ordinea canonică
  const groupedByDiscipline = useMemo(() => {
    const map = new Map<string, Resource[]>();
    filteredResources.forEach((res) => {
      const key = res.discipline?.trim() || CORE_DISCIPLINES[0];
      const existing = map.get(key);
      if (existing) {
        existing.push(res);
      } else {
        map.set(key, [res]);
      }
    });

    return Array.from(map.entries())
      .sort(([discA], [discB]) => compareDisciplines(discA, discB))
      .map(([discipline, resources]) => ({ discipline, resources }));
  }, [filteredResources]);

  const activeFilterCount =
    (selectedDiscipline !== 'all' ? 1 : 0) +
    (selectedGrade !== 'all' ? 1 : 0) +
    (selectedType !== 'all' ? 1 : 0) +
    (selectedChapter !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedDiscipline('all');
    setSelectedGrade('all');
    setSelectedType('all');
    setSelectedChapter('all');
  };

  // Acțiuni Mod Profesor
  const handleSaveResource = (saved: Resource) => {
    setDatabase((prev) => {
      const exists = prev.resources.some((r) => r.id === saved.id);
      const nextResources = exists
        ? prev.resources.map((r) => (r.id === saved.id ? saved : r))
        : [saved, ...prev.resources];
      return { ...prev, resources: nextResources };
    });
    showToast(
      editingResource
        ? 'Resursa a fost actualizată.'
        : 'Resursa nouă a fost publicată.'
    );
    setEditingResource(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingResource) return;
    const removedTitle = deletingResource.title;
    setDatabase((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== deletingResource.id),
    }));
    setDeletingResource(null);
    showToast(`Resursa „${removedTitle}” a fost ștearsă.`);
  };

  const handleSaveAnnouncementAndProfile = (
    nextAnnouncement: Announcement,
    nextSiteConfig: SiteConfig
  ) => {
    setDatabase((prev) => ({
      ...prev,
      announcement: nextAnnouncement,
      siteConfig: nextSiteConfig,
    }));
    setAnnouncementDismissed(false);
    showToast('Anunțul și profilul platformei au fost actualizate.');
  };

  const handleResetDefaults = () => {
    clearSavedDatabase();
    setDatabase(INITIAL_DATABASE);
    setAnnouncementDismissed(false);
    resetAllFilters();
    showToast('Datele au fost resetate la resursele inițiale.');
  };

  const { siteConfig, announcement } = database;
  const showAnnouncement =
    announcement.active && announcement.message.trim().length > 0 && !announcementDismissed;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] dark:bg-[#0D1117] text-stone-900 dark:text-stone-100 transition-colors duration-200">
      {/* Header curat cu titlul platformei, căutare în timp real și comutator Light/Dark */}
      <header className="no-print sticky top-0 z-30 bg-[#F8F7F4]/92 dark:bg-[#0D1117]/92 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-6">
          {/* Zona 1: Numele platformei */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <span className="w-8 h-8 rounded-lg bg-indigo-700 dark:bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <BookMarked className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-bold text-[15px] sm:text-base tracking-tight text-stone-900 dark:text-stone-50 truncate max-w-[230px] sm:max-w-[320px] lg:max-w-none">
              {siteConfig.platformTitle}
            </span>
          </a>

          {/* Zona 2: Bară de căutare în timp real */}
          <div className="order-3 md:order-2 w-full md:flex-1 md:max-w-md">
            <label htmlFor="resource-search" className="sr-only">
              Caută resurse după titlu, disciplină, descriere sau cuvinte-cheie
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-stone-400 dark:text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="resource-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Caută după titlu, disciplină sau cuvinte-cheie..."
                className="w-full pl-10 pr-9 py-2 rounded-xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-stone-800 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Șterge căutarea"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Zona 3: Comutator discret Light / Dark Mode */}
          <div className="order-2 md:order-3 flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={
                theme === 'light'
                  ? 'Comută la modul întunecat'
                  : 'Comută la modul luminos'
              }
              title={theme === 'light' ? 'Mod întunecat' : 'Mod luminos'}
              className="inline-flex items-center justify-center gap-2 h-9 px-3 rounded-xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-50 hover:border-stone-300 dark:hover:border-stone-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden lg:inline text-xs font-medium">Mod întunecat</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span className="hidden lg:inline text-xs font-medium">Mod luminos</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Conținut principal */}
      <main id="top" className="no-print flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-9 pb-16">
        {/* Panou Profesor (vizibil doar după autentificarea cu PIN) */}
        {isTeacherMode && (
          <TeacherPanel
            database={database}
            onAddResource={() => {
              setEditingResource(null);
              setResourceFormOpen(true);
            }}
            onEditAnnouncement={() => setAnnouncementModalOpen(true)}
            onImportDatabase={(importedDb) => {
              setDatabase(importedDb);
              setAnnouncementDismissed(false);
              resetAllFilters();
            }}
            onResetDefaults={handleResetDefaults}
            onLogout={() => {
              setIsTeacherMode(false);
              showToast('Ați ieșit din Modul Profesor.');
            }}
            onNotify={showToast}
          />
        )}

        {/* Banner anunțuri rapide (opțional, editabil din Modul Profesor) */}
        {showAnnouncement && (
          <div
            role="region"
            aria-label="Anunț important"
            className="mb-7 rounded-2xl bg-amber-50/85 dark:bg-amber-950/25 border border-amber-200/90 dark:border-amber-800/60 px-4 sm:px-5 py-3.5 sm:py-4 flex items-start gap-3.5"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <Megaphone className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mb-1">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                  {announcement.label}
                </span>
                {announcement.dateInfo && (
                  <>
                    <span className="text-amber-400 dark:text-amber-700" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-amber-800/80 dark:text-amber-300/80">
                      {announcement.dateInfo}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-amber-950/90 dark:text-amber-100/90">
                {announcement.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Ascunde anunțul temporar"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-amber-700/70 hover:text-amber-950 dark:text-amber-300/70 dark:hover:text-amber-100 hover:bg-amber-200/50 dark:hover:bg-amber-900/40 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Introducere profesor & identitate școlară */}
        <section className="mb-8 pb-7 border-b border-stone-200/80 dark:border-stone-800/90">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-medium text-indigo-700 dark:text-indigo-400 mb-2">
                {siteConfig.schoolName && (
                  <>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {siteConfig.schoolName}
                    </span>
                    <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">
                      ·
                    </span>
                  </>
                )}
                <span>{siteConfig.subject}</span>
                <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">
                  ·
                </span>
                <span className="text-stone-600 dark:text-stone-300">
                  {siteConfig.targetAudience}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50 leading-tight mb-2.5 [text-wrap:balance]">
                Resurse pentru învățământul primar, grupate pe discipline
              </h1>
              <p className="text-[15px] sm:text-base leading-relaxed text-stone-600 dark:text-stone-300">
                {siteConfig.teacherDescription}
              </p>
            </div>

            <div className="text-sm text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {filteredResources.length}
              </span>{' '}
              {filteredResources.length === 1 ? 'resursă' : 'resurse'} în{' '}
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {groupedByDiscipline.length}
              </span>{' '}
              {groupedByDiscipline.length === 1 ? 'disciplină' : 'discipline'}
            </div>
          </div>
        </section>

        {/* Sistem de filtrare intuitiv (Disciplină, Clasă, Tip resursă, Capitol) */}
        <section aria-label="Filtrare resurse" className="mb-9 space-y-3.5">
          {/* Rând 1: Filtru după Disciplină de bază */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filtrează după disciplină de bază"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1 max-w-full"
            >
              <button
                type="button"
                onClick={() => setSelectedDiscipline('all')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDiscipline === 'all'
                    ? 'bg-indigo-700 dark:bg-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-[#151B23] text-stone-700 dark:text-stone-300 border border-stone-200/90 dark:border-stone-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                Toate disciplinele
              </button>

              {availableDisciplines.map((disc) => {
                const active = selectedDiscipline === disc;
                return (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => setSelectedDiscipline(disc)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-indigo-700 dark:bg-indigo-600 text-white shadow-xs'
                        : 'bg-white dark:bg-[#151B23] text-stone-700 dark:text-stone-300 border border-stone-200/90 dark:border-stone-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                  >
                    {getDisciplineIcon(disc, 'w-4 h-4')}
                    <span>{disc}</span>
                  </button>
                );
              })}
            </div>

            {/* Comutator mobil pentru filtrele secundare */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-[#151B23] border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>
                Clasă, Tip & Capitol
                {(selectedGrade !== 'all' ||
                  selectedType !== 'all' ||
                  selectedChapter !== 'all') &&
                  ' • Activ'}
              </span>
            </button>
          </div>

          {/* Rând 2: Filtru după Clasă (CP – IV) */}
          <div
            className={`${
              mobileFiltersOpen ? 'flex' : 'hidden md:flex'
            } flex-col gap-3 pt-1`}
          >
            <div
              role="group"
              aria-label="Filtrează după clasă"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mr-1">
                Clasă:
              </span>
              <button
                type="button"
                onClick={() => setSelectedGrade('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedGrade === 'all'
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    : 'bg-white dark:bg-[#151B23] text-stone-700 dark:text-stone-300 border border-stone-200/90 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                Toate (CP–IV)
              </button>

              {GRADE_LEVELS.map((grade) => {
                const active = selectedGrade === grade;
                return (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                        : 'bg-white dark:bg-[#151B23] text-stone-700 dark:text-stone-300 border border-stone-200/90 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                    }`}
                  >
                    {grade}
                  </button>
                );
              })}
            </div>

            {/* Rând 3: Tip resursă + Capitol */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filtrează după tipul resursei"
                className="flex flex-wrap items-center gap-1.5"
              >
                <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mr-1">
                  Tip:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedType('all')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedType === 'all'
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                      : 'bg-stone-200/60 dark:bg-stone-800/70 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  Toate tipurile
                </button>

                {(Object.keys(RESOURCE_TYPE_META) as ResourceType[]).map((typeKey) => {
                  const active = selectedType === typeKey;
                  const meta = RESOURCE_TYPE_META[typeKey];
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setSelectedType(typeKey)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                          : 'bg-stone-200/60 dark:bg-stone-800/70 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800'
                      }`}
                    >
                      {getResourceIcon(typeKey, 'w-3.5 h-3.5')}
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="chapter-filter"
                    className="text-xs font-medium text-stone-500 dark:text-stone-400 whitespace-nowrap"
                  >
                    Capitol:
                  </label>
                  <select
                    id="chapter-filter"
                    value={selectedChapter}
                    onChange={(e) => setSelectedChapter(e.target.value)}
                    className="min-w-[200px] max-w-[270px] px-3 py-1.5 rounded-lg bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-stone-800 text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="all">Toate capitolele ({availableChapters.length})</option>
                    {availableChapters.map((chap) => (
                      <option key={chap} value={chap}>
                        {chap}
                      </option>
                    ))}
                  </select>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Resetează</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Resurse grupate pe discipline de bază sau stare goală */}
        {groupedByDiscipline.length > 0 ? (
          <div className="space-y-11">
            {groupedByDiscipline.map(({ discipline, resources }) => (
              <section
                key={discipline}
                aria-labelledby={`disc-${normalizeSearchText(discipline).replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center justify-between gap-4 pb-3 mb-5 border-b border-stone-200/90 dark:border-stone-800">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60 flex items-center justify-center shrink-0">
                      {getDisciplineIcon(discipline, 'w-4 h-4')}
                    </span>
                    <h2
                      id={`disc-${normalizeSearchText(discipline).replace(/\s+/g, '-')}`}
                      className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 dark:text-stone-50 truncate"
                    >
                      {discipline}
                    </h2>
                  </div>

                  <span className="text-xs font-medium text-stone-500 dark:text-stone-400 whitespace-nowrap tabular-nums">
                    {resources.length} {resources.length === 1 ? 'resursă' : 'resurse'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {resources.map((resource) => (
                    <ResourceCard
                      key={resource.id}
                      resource={resource}
                      isTeacherMode={isTeacherMode}
                      onOpen={(res) => setActiveResource(res)}
                      onEdit={(res) => {
                        setEditingResource(res);
                        setResourceFormOpen(true);
                      }}
                      onDelete={(res) => setDeletingResource(res)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section
            aria-label="Nicio resursă găsită"
            className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-stone-800 px-6 py-14 text-center max-w-lg mx-auto"
          >
            <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50 mb-1.5">
              Nu am găsit resurse pentru filtrele alese
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mb-6">
              Încearcă un alt termen de căutare sau resetează filtrele active pentru a vedea toate
              materialele disponibile.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Resetează filtrele</span>
            </button>
          </section>
        )}
      </main>

      {/* Footer discret cu buton „Acces Profesor” */}
      <footer className="no-print border-t border-stone-200/80 dark:border-stone-800/90 bg-white/60 dark:bg-[#11161D]/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="font-semibold text-stone-700 dark:text-stone-300">
              {siteConfig.platformTitle}
            </span>
            {siteConfig.schoolName && (
              <>
                <span aria-hidden="true">·</span>
                <span>{siteConfig.schoolName}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{siteConfig.subject}</span>
          </div>

          <div className="flex items-center gap-4">
            {isTeacherMode ? (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mod Profesor activ</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPinModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors cursor-pointer py-1 px-2 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Acces Profesor</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modal vizualizare lecție / fișă / test interactiv */}
      <ResourceModal
        resource={activeResource}
        platformTitle={siteConfig.platformTitle}
        onClose={() => setActiveResource(null)}
      />

      {/* Modal autentificare PIN Profesor */}
      <TeacherPinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSuccess={() => {
          setIsTeacherMode(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast('Bun venit în Modul Profesor!');
        }}
      />

      {/* Modal formular adăugare / editare resursă */}
      <ResourceFormModal
        isOpen={resourceFormOpen}
        editingResource={editingResource}
        existingChapters={allChapters}
        onClose={() => {
          setResourceFormOpen(false);
          setEditingResource(null);
        }}
        onSave={handleSaveResource}
      />

      {/* Modal editare anunț principal și profil platformă */}
      <AnnouncementModal
        isOpen={announcementModalOpen}
        announcement={announcement}
        siteConfig={siteConfig}
        onClose={() => setAnnouncementModalOpen(false)}
        onSave={handleSaveAnnouncementAndProfile}
      />

      {/* Modal confirmare ștergere resursă */}
      {deletingResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingResource(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200 dark:border-stone-800 shadow-2xl p-6">
            <h2
              id="delete-confirm-title"
              className="text-base font-bold text-stone-900 dark:text-stone-50 mb-2"
            >
              Confirmare ștergere resursă
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-5">
              Sigur doriți să ștergeți resursa{' '}
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                „{deletingResource.title}”
              </span>
              ? Această acțiune o va elimina din lista curentă.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingResource(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors cursor-pointer"
              >
                Anulează
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
              >
                Șterge resursa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notificare discretă (Toast) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-xl px-4 py-3 shadow-lg border flex items-center gap-2.5 text-sm font-medium bg-white dark:bg-[#151B23] border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100"
        >
          {toast.variant === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
