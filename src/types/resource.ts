/**
 * Tipurile principale de date pentru platforma de resurse didactice (Învățământ primar).
 */

export type GradeLevel =
  | 'Clasa pregătitoare'
  | 'Clasa I'
  | 'Clasa a II-a'
  | 'Clasa a III-a'
  | 'Clasa a IV-a';

export type ResourceType =
  | 'fisa'
  | 'prezentare'
  | 'lectie'
  | 'test'
  | 'video'
  | 'link';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface Resource {
  id: string;
  title: string;
  /** Disciplina de bază (ex. Limba și literatura română, Matematică, Științe ale naturii) */
  discipline: string;
  grade: GradeLevel;
  chapter: string;
  type: ResourceType;
  description: string;
  publishedAt: string; // Format ISO YYYY-MM-DD
  keywords: string[];
  /** Link extern către Google Drive, PDF, YouTube sau alt site educațional */
  externalUrl?: string;
  /** Etichetă personalizată opțională pentru butonul principal */
  actionLabel?: string;
  /** Conținut text formatat direct în platformă (suportă ## titluri, - liste, > formule, **bold**) */
  content?: string;
  /** Întrebări interactive pentru resursele de tip Test / Quiz */
  quizQuestions?: QuizQuestion[];
}

export interface Announcement {
  active: boolean;
  label: string;
  message: string;
  dateInfo?: string;
}

export interface SiteConfig {
  platformTitle: string;
  subject: string;
  targetAudience: string;
  teacherDescription: string;
  schoolName?: string;
}

export interface AppDatabase {
  siteConfig: SiteConfig;
  announcement: Announcement;
  resources: Resource[];
}

export const GRADE_LEVELS: GradeLevel[] = [
  'Clasa pregătitoare',
  'Clasa I',
  'Clasa a II-a',
  'Clasa a III-a',
  'Clasa a IV-a',
];

/**
 * Disciplinele de bază pentru învățământul primar (ordinea afișării grupurilor).
 */
export const CORE_DISCIPLINES: string[] = [
  'Limba și literatura română',
  'Matematică',
  'Științe ale naturii',
  'Explorarea mediului',
  'Educație civică',
  'Istorie',
  'Geografie',
  'Dezvoltare personală',
  'Arte vizuale și abilități practice',
  'Muzică și mișcare',
];

export const RESOURCE_TYPE_META: Record<
  ResourceType,
  {
    label: string;
    shortLabel: string;
    defaultAction: string;
    badgeClass: string;
    accentTextClass: string;
  }
> = {
  fisa: {
    label: 'Fișă de lucru',
    shortLabel: 'Fișă de lucru',
    defaultAction: 'Deschide fișa',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    accentTextClass: 'text-emerald-700 dark:text-emerald-400',
  },
  prezentare: {
    label: 'Prezentare',
    shortLabel: 'Prezentare',
    defaultAction: 'Vezi prezentarea',
    badgeClass:
      'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    accentTextClass: 'text-amber-700 dark:text-amber-400',
  },
  lectie: {
    label: 'Lecție / Notițe',
    shortLabel: 'Lecție',
    defaultAction: 'Citește lecția',
    badgeClass:
      'bg-indigo-50 text-indigo-800 border border-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
    accentTextClass: 'text-indigo-700 dark:text-indigo-400',
  },
  test: {
    label: 'Test / Quiz',
    shortLabel: 'Test / Quiz',
    defaultAction: 'Începe testul',
    badgeClass:
      'bg-rose-50 text-rose-800 border border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    accentTextClass: 'text-rose-700 dark:text-rose-400',
  },
  video: {
    label: 'Video',
    shortLabel: 'Video',
    defaultAction: 'Vizionează lecția',
    badgeClass:
      'bg-sky-50 text-sky-800 border border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
    accentTextClass: 'text-sky-700 dark:text-sky-400',
  },
  link: {
    label: 'Link util',
    shortLabel: 'Link util',
    defaultAction: 'Deschide resursa',
    badgeClass:
      'bg-stone-100 text-stone-700 border border-stone-200/90 dark:bg-stone-800/70 dark:text-stone-300 dark:border-stone-700',
    accentTextClass: 'text-stone-700 dark:text-stone-300',
  },
};
