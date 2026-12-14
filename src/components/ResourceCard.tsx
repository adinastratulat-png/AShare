import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Pencil,
  PlayCircle,
  Presentation,
  Trash2,
} from 'lucide-react';
import {
  Resource,
  ResourceType,
  RESOURCE_TYPE_META,
} from '../types/resource';
import { formatRomanianDate, isSafeHttpUrl } from '../utils/storage';

interface ResourceCardProps {
  resource: Resource;
  isTeacherMode: boolean;
  onOpen: (resource: Resource) => void;
  onEdit: (resource: Resource) => void;
  onDelete: (resource: Resource) => void;
}

export function getResourceIcon(type: ResourceType, className = 'w-4 h-4') {
  switch (type) {
    case 'fisa':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case 'prezentare':
      return <Presentation className={className} aria-hidden="true" />;
    case 'lectie':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'test':
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case 'video':
      return <PlayCircle className={className} aria-hidden="true" />;
    case 'link':
      return <Link2 className={className} aria-hidden="true" />;
  }
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  isTeacherMode,
  onOpen,
  onEdit,
  onDelete,
}) => {
  const meta = RESOURCE_TYPE_META[resource.type];
  const hasInternalContent = Boolean(
    (resource.content && resource.content.trim().length > 0) ||
      (resource.quizQuestions && resource.quizQuestions.length > 0)
  );
  const hasSafeExternalLink = isSafeHttpUrl(resource.externalUrl);
  const isExternalOnly = !hasInternalContent && hasSafeExternalLink;
  const buttonLabel = resource.actionLabel || meta.defaultAction;

  return (
    <article className="group flex flex-col justify-between rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-stone-800 p-5 sm:p-6 transition-all duration-200 hover:border-indigo-300/90 dark:hover:border-indigo-700/70 hover:shadow-[0_8px_28px_-12px_rgba(55,48,163,0.16)] dark:hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.55)]">
      <div>
        {/* Rând superior: Badge colorat discret pentru tip + metadate curate */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${meta.badgeClass}`}
            >
              {getResourceIcon(resource.type, 'w-3.5 h-3.5')}
              <span>{meta.label}</span>
            </span>
            <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
              {resource.grade}
            </span>
          </div>

          <time
            dateTime={resource.publishedAt}
            className="text-xs text-stone-500 dark:text-stone-400 whitespace-nowrap tabular-nums pt-1"
          >
            {formatRomanianDate(resource.publishedAt)}
          </time>
        </div>

        {/* Capitol / Unitate de învățare */}
        <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400 mb-1.5">
          {resource.chapter}
        </p>

        {/* Titlu resursă */}
        <h3 className="text-[17px] sm:text-lg font-semibold leading-snug text-stone-900 dark:text-stone-50 mb-2.5 [text-wrap:balance]">
          {isExternalOnly ? (
            <a
              href={resource.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {resource.title}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onOpen(resource)}
              className="text-left hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors focus-visible:outline-none focus-visible:underline cursor-pointer"
            >
              {resource.title}
            </button>
          )}
        </h3>

        {/* Descriere scurtă */}
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300 line-clamp-3">
          {resource.description}
        </p>

        {/* Cuvinte-cheie ca text discret fără pastile */}
        {resource.keywords.length > 0 && (
          <p className="mt-3.5 text-xs text-stone-400 dark:text-stone-500 truncate">
            {resource.keywords.slice(0, 4).join(' · ')}
          </p>
        )}
      </div>

      {/* Footer card: Buton principal de acțiune + controale profesor */}
      <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-2">
        {isExternalOnly ? (
          <a
            href={resource.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151B23]"
          >
            <span>{buttonLabel}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onOpen(resource)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151B23]"
          >
            <span>{buttonLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        {isTeacherMode ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(resource)}
              aria-label={`Editează resursa ${resource.title}`}
              title="Editează resursa"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 transition-colors cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(resource)}
              aria-label={`Șterge resursa ${resource.title}`}
              title="Șterge resursa"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ) : (
          hasSafeExternalLink &&
          hasInternalContent && (
            <a
              href={resource.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-indigo-700 dark:text-stone-400 dark:hover:text-indigo-300 transition-colors whitespace-nowrap py-2 px-1"
              title="Deschide linkul extern"
            >
              <span>Link extern</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )
        )}
      </div>
    </article>
  );
};
