import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Lock, Pencil, Trash2 } from 'lucide-react';
import { extractHostname } from '../lib/validation';
import { WebsiteRecord } from '../lib/websiteService';

interface WebsiteCardProps {
  website: WebsiteRecord;
  isAdmin: boolean;
  viewMode: 'grid' | 'list';
  onEdit: (website: WebsiteRecord) => void;
  onDelete: (website: WebsiteRecord) => void;
}

function formatDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export const WebsiteCard: React.FC<WebsiteCardProps> = ({
  website,
  isAdmin,
  viewMode,
  onEdit,
  onDelete,
}) => {
  const [faviconError, setFaviconError] = useState(false);
  const [copied, setCopied] = useState(false);

  const hostname = extractHostname(website.url);
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`;
  const initial = (website.name.trim().charAt(0) || 'W').toUpperCase();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(website.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  if (viewMode === 'list') {
    return (
      <article className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-300 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center shrink-0 overflow-hidden">
            {!faviconError ? (
              <img
                src={faviconUrl}
                alt={`${website.name} icon`}
                referrerPolicy="no-referrer"
                onError={() => setFaviconError(true)}
                className="w-6 h-6 object-contain"
              />
            ) : (
              <span className="font-display font-bold text-base text-zinc-700">{initial}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-display font-semibold text-zinc-950 truncate">
                {website.name}
              </h3>
              {website.visibility === 'private' && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500 shrink-0">
                  <Lock className="w-3 h-3" />
                  প্রাইভেট
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5 flex-wrap">
              <span>{website.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{hostname}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDate(website.createdAtMs)}</span>
            </div>

            <p className="text-sm text-zinc-600 mt-2 line-clamp-2">{website.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <a
            href={website.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            ভিজিট করুন
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="লিংক কপি করুন"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'কপি হয়েছে' : 'কপি'}
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => onEdit(website)}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="সম্পাদনা করুন"
              >
                <Pencil className="w-3.5 h-3.5" />
                এডিট
              </button>
              <button
                type="button"
                onClick={() => onDelete(website)}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-red-600 bg-white border border-zinc-200 rounded-lg hover:bg-red-50 hover:border-red-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="ডিলিট করুন"
              >
                <Trash2 className="w-3.5 h-3.5" />
                ডিলিট
              </button>
            </>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white border border-zinc-200 rounded-xl p-6 hover:border-zinc-300 transition-colors flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center shrink-0 overflow-hidden">
            {!faviconError ? (
              <img
                src={faviconUrl}
                alt={`${website.name} icon`}
                referrerPolicy="no-referrer"
                onError={() => setFaviconError(true)}
                className="w-6 h-6 object-contain"
              />
            ) : (
              <span className="font-display font-bold text-base text-zinc-700">{initial}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-display font-semibold text-zinc-950 truncate">
                {website.name}
              </h3>
              {website.visibility === 'private' && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500 shrink-0">
                  <Lock className="w-3 h-3" />
                  প্রাইভেট
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-zinc-500 mt-1 flex-wrap">
              <span>{website.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDate(website.createdAtMs)}</span>
            </div>
          </div>
        </div>

        <p className="font-mono text-xs text-zinc-500 truncate mt-4 pb-3 border-b border-zinc-100">
          {website.url}
        </p>

        <p className="text-sm text-zinc-600 leading-relaxed mt-3 line-clamp-3">
          {website.description}
        </p>
      </div>

      <div className="pt-5 mt-5 border-t border-zinc-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <a
            href={website.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            ভিজিট করুন
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="লিংক কপি করুন"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'কপি হয়েছে' : 'কপি'}
          </button>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(website)}
              aria-label={`${website.name} এডিট করুন`}
              className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
              title="এডিট করুন"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(website)}
              aria-label={`${website.name} ডিলিট করুন`}
              className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              title="ডিলিট করুন"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
