import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  normalizeWebsiteUrl,
  validateWebsiteInput,
  WEBSITE_CATEGORIES,
  WEBSITE_CONSTRAINTS,
  WebsiteCategory,
  WebsiteInput,
  WebsiteVisibility,
} from '../lib/validation';
import { WebsiteRecord } from '../lib/websiteService';

interface WebsiteModalProps {
  isOpen: boolean;
  editingWebsite: WebsiteRecord | null;
  onClose: () => void;
  onSubmit: (input: WebsiteInput, editingId?: string) => Promise<void>;
}

export const WebsiteModal: React.FC<WebsiteModalProps> = ({
  isOpen,
  editingWebsite,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<WebsiteCategory>('Web App');
  const [visibility, setVisibility] = useState<WebsiteVisibility>('public');
  const [errors, setErrors] = useState<Partial<Record<keyof WebsiteInput, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (editingWebsite) {
        setName(editingWebsite.name);
        setUrl(editingWebsite.url);
        setDescription(editingWebsite.description);
        setCategory(editingWebsite.category);
        setVisibility(editingWebsite.visibility);
      } else {
        setName('');
        setUrl('');
        setDescription('');
        setCategory('Web App');
        setVisibility('public');
      }
      setErrors({});
      setSubmitError('');
      setIsSaving(false);
    }
  }, [isOpen, editingWebsite]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const payload: WebsiteInput = {
      name,
      url: normalizeWebsiteUrl(url),
      description,
      category,
      visibility,
    };

    const validation = validateWebsiteInput(payload);
    if (!validation.valid || !validation.sanitized) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      await onSubmit(validation.sanitized, editingWebsite?.id);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="website-modal-title"
        className="w-full max-w-lg bg-white border border-zinc-200 rounded-2xl p-6 sm:p-7"
      >
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
          <h2 id="website-modal-title" className="text-xl font-display font-bold text-zinc-950">
            {editingWebsite ? 'ওয়েবসাইট তথ্য সম্পাদনা' : 'নতুন ওয়েবসাইট যুক্ত করুন'}
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-2 text-zinc-400 hover:text-zinc-900 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {submitError && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {submitError}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="site-name" className="text-sm font-medium text-zinc-800">
                ওয়েবসাইটের নাম
              </label>
              <span className="text-xs text-zinc-400 tabular-nums">
                {name.length}/{WEBSITE_CONSTRAINTS.nameMax}
              </span>
            </div>
            <input
              id="site-name"
              type="text"
              value={name}
              maxLength={WEBSITE_CONSTRAINTS.nameMax}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: আমার পোর্টফোলিও ওয়েবসাইট"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              required
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="site-url" className="text-sm font-medium text-zinc-800">
                ওয়েবসাইট লিংক (URL)
              </label>
              <span className="text-xs text-zinc-400 tabular-nums">
                {url.length}/{WEBSITE_CONSTRAINTS.urlMax}
              </span>
            </div>
            <input
              id="site-url"
              type="text"
              value={url}
              maxLength={WEBSITE_CONSTRAINTS.urlMax}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://myproject.vercel.app"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              required
            />
            {errors.url && <p className="text-xs text-red-600 mt-1">{errors.url}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="site-desc" className="text-sm font-medium text-zinc-800">
                বিবরণ (Description)
              </label>
              <span className="text-xs text-zinc-400 tabular-nums">
                {description.length}/{WEBSITE_CONSTRAINTS.descriptionMax}
              </span>
            </div>
            <textarea
              id="site-desc"
              rows={3}
              value={description}
              maxLength={WEBSITE_CONSTRAINTS.descriptionMax}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="এই ওয়েবসাইটটি কী কাজ করে তার সংক্ষিপ্ত বিবরণ লিখুন..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 resize-none"
              required
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="site-category" className="block text-sm font-medium text-zinc-800 mb-1.5">
                ক্যাটাগরি
              </label>
              <select
                id="site-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as WebsiteCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              >
                {WEBSITE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="site-visibility" className="block text-sm font-medium text-zinc-800 mb-1.5">
                দৃশ্যমানতা
              </label>
              <select
                id="site-visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as WebsiteVisibility)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="public">পাবলিক (ভিজিটররা দেখবে)</option>
                <option value="private">প্রাইভেট (শুধু আপনি দেখবেন)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSaving ? 'সংরক্ষণ হচ্ছে...' : editingWebsite ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
