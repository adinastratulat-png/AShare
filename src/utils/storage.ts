import { INITIAL_DATABASE } from '../data/resources';
import {
  AppDatabase,
  CORE_DISCIPLINES,
  GRADE_LEVELS,
  GradeLevel,
  QuizQuestion,
  Resource,
  ResourceType,
  RESOURCE_TYPE_META,
} from '../types/resource';

const STORAGE_KEY = 'resurse_didactice_primar_v2';
const THEME_KEY = 'resurse_didactice_theme_v1';

/**
 * Verifică dacă un URL este sigur pentru navigare (doar http:// sau https://).
 */
export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Formatează o dată ISO (YYYY-MM-DD) în limba română (ex. 12 dec. 2026).
 */
export function formatRomanianDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('ro-RO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Returnează data curentă în format YYYY-MM-DD.
 */
export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Normalizează șiruri pentru căutare tolerantă la diacritice românești
 * (astfel elevii găsesc „științe” și dacă tastează „stiinte”).
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[șş]/g, 's')
    .replace(/[țţ]/g, 't')
    .trim();
}

/**
 * Validează și sanitizează un obiect JSON importat.
 */
export function validateImportedDatabase(raw: unknown): {
  ok: true;
  data: AppDatabase;
} | {
  ok: false;
  error: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Fișierul JSON nu are o structură validă.' };
  }

  const obj = raw as Record<string, unknown>;

  // Permite importul fie al întregii baze de date ({ siteConfig, announcement, resources }),
  // fie direct al unui array de resurse.
  const rawResources = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.resources)
      ? obj.resources
      : null;

  if (!rawResources) {
    return {
      ok: false,
      error: 'JSON-ul trebuie să conțină o listă de resurse („resources”).',
    };
  }

  const validTypes = Object.keys(RESOURCE_TYPE_META) as ResourceType[];
  const sanitizedResources: Resource[] = [];

  for (let i = 0; i < rawResources.length; i++) {
    const item = rawResources[i];
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;

    const title = typeof r.title === 'string' ? r.title.trim() : '';
    const discipline =
      typeof r.discipline === 'string' && r.discipline.trim()
        ? r.discipline.trim()
        : CORE_DISCIPLINES[0];
    const chapter = typeof r.chapter === 'string' ? r.chapter.trim() : 'General';
    const description = typeof r.description === 'string' ? r.description.trim() : '';
    if (!title) continue;

    const grade: GradeLevel = GRADE_LEVELS.includes(r.grade as GradeLevel)
      ? (r.grade as GradeLevel)
      : 'Clasa I';

    const type: ResourceType = validTypes.includes(r.type as ResourceType)
      ? (r.type as ResourceType)
      : 'lectie';

    const externalUrl =
      typeof r.externalUrl === 'string' && isSafeHttpUrl(r.externalUrl)
        ? r.externalUrl.trim()
        : undefined;

    const keywords = Array.isArray(r.keywords)
      ? r.keywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0).map((k) => k.trim())
      : [];

    let quizQuestions: QuizQuestion[] | undefined;
    if (Array.isArray(r.quizQuestions)) {
      const validQs = r.quizQuestions
        .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
        .map((q, idx): QuizQuestion | null => {
          const question = typeof q.question === 'string' ? q.question.trim() : '';
          const options = Array.isArray(q.options)
            ? q.options.filter((o): o is string => typeof o === 'string' && o.trim().length > 0)
            : [];
          const correctIndex =
            typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < options.length
              ? q.correctIndex
              : 0;
          if (!question || options.length < 2) return null;
          return {
            id: typeof q.id === 'string' && q.id ? q.id : `q-${idx + 1}`,
            question,
            options,
            correctIndex,
            explanation: typeof q.explanation === 'string' ? q.explanation.trim() : undefined,
          };
        })
        .filter((q): q is QuizQuestion => q !== null);

      if (validQs.length > 0) {
        quizQuestions = validQs;
      }
    }

    sanitizedResources.push({
      id: typeof r.id === 'string' && r.id.trim() ? r.id.trim() : `res-import-${Date.now()}-${i}`,
      title,
      discipline,
      grade,
      chapter: chapter || 'General',
      type,
      description,
      publishedAt:
        typeof r.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.publishedAt)
          ? r.publishedAt
          : getTodayIsoDate(),
      keywords,
      externalUrl,
      actionLabel:
        typeof r.actionLabel === 'string' && r.actionLabel.trim()
          ? r.actionLabel.trim()
          : undefined,
      content: typeof r.content === 'string' ? r.content : undefined,
      quizQuestions,
    });
  }

  if (sanitizedResources.length === 0) {
    return {
      ok: false,
      error: 'Nu a fost găsită nicio resursă validă în fișierul selectat.',
    };
  }

  const rawSite = (obj.siteConfig && typeof obj.siteConfig === 'object'
    ? obj.siteConfig
    : {}) as Record<string, unknown>;

  const rawAnn = (obj.announcement && typeof obj.announcement === 'object'
    ? obj.announcement
    : {}) as Record<string, unknown>;

  const data: AppDatabase = {
    siteConfig: {
      platformTitle:
        typeof rawSite.platformTitle === 'string' && rawSite.platformTitle.trim()
          ? rawSite.platformTitle.trim()
          : INITIAL_DATABASE.siteConfig.platformTitle,
      subject:
        typeof rawSite.subject === 'string' && rawSite.subject.trim()
          ? rawSite.subject.trim()
          : INITIAL_DATABASE.siteConfig.subject,
      targetAudience:
        typeof rawSite.targetAudience === 'string' && rawSite.targetAudience.trim()
          ? rawSite.targetAudience.trim()
          : INITIAL_DATABASE.siteConfig.targetAudience,
      teacherDescription:
        typeof rawSite.teacherDescription === 'string' && rawSite.teacherDescription.trim()
          ? rawSite.teacherDescription.trim()
          : INITIAL_DATABASE.siteConfig.teacherDescription,
      schoolName:
        typeof rawSite.schoolName === 'string'
          ? rawSite.schoolName.trim()
          : INITIAL_DATABASE.siteConfig.schoolName,
    },
    announcement: {
      active:
        typeof rawAnn.active === 'boolean'
          ? rawAnn.active
          : INITIAL_DATABASE.announcement.active,
      label:
        typeof rawAnn.label === 'string' && rawAnn.label.trim()
          ? rawAnn.label.trim()
          : INITIAL_DATABASE.announcement.label,
      message:
        typeof rawAnn.message === 'string'
          ? rawAnn.message.trim()
          : INITIAL_DATABASE.announcement.message,
      dateInfo:
        typeof rawAnn.dateInfo === 'string'
          ? rawAnn.dateInfo.trim()
          : INITIAL_DATABASE.announcement.dateInfo,
    },
    resources: sanitizedResources,
  };

  return { ok: true, data };
}

export function loadDatabase(): AppDatabase {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_DATABASE;
    const parsed = JSON.parse(saved);
    const validated = validateImportedDatabase(parsed);
    if (validated.ok) return validated.data;
    return INITIAL_DATABASE;
  } catch {
    return INITIAL_DATABASE;
  }
}

export function saveDatabase(db: AppDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignoră erorile de cotă în modul privat al browserului
  }
}

export function clearSavedDatabase(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}
