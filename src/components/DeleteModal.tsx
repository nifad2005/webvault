import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { WebsiteRecord } from '../lib/websiteService';

interface DeleteModalProps {
  website: WebsiteRecord | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({ website, onClose, onConfirm }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (website) {
      setIsDeleting(false);
      setError('');
    }
  }, [website]);

  useEffect(() => {
    if (!website) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [website, isDeleting, onClose]);

  if (!website) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError('');
    try {
      await onConfirm(website.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ডিলিট করা সম্ভব হয়নি।');
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h2 id="delete-modal-title" className="text-lg font-display font-bold text-zinc-950">
              ওয়েবসাইটটি ডিলিট করবেন?
            </h2>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
              আপনি <span className="font-semibold text-zinc-900">{website.name}</span> ডিলিট করতে যাচ্ছেন। ডিলিট করলে এই লিংকটি তালিকা থেকে স্থায়ীভাবে মুছে যাবে।
            </p>
          </div>
        </div>

        {error && (
          <p className="mt-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            বাতিল
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isDeleting ? 'ডিলিট হচ্ছে...' : 'হ্যাঁ, ডিলিট করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};
