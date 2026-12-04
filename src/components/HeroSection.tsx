import React, { useState } from 'react';
import { ArrowDown, Lock, Plus, Search } from 'lucide-react';

interface HeroSectionProps {
  totalCount: number;
  publicCount: number;
  categoryCount: number;
  isAdmin: boolean;
  isSignedIn: boolean;
  onFocusSearch: () => void;
  onOpenAddModal: () => void;
  onSignIn: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalCount,
  publicCount,
  categoryCount,
  isAdmin,
  isSignedIn,
  onFocusSearch,
  onOpenAddModal,
  onSignIn,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="max-w-7xl mx-auto px-6 pt-10 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Column: Typographic Hierarchy */}
        <div className="lg:col-span-6 flex flex-col justify-center py-2">
          <p className="text-xs font-semibold tracking-wide text-blue-600 mb-3">
            ব্যক্তিগত ওয়েব ডিরেক্টরি ও লঞ্চার
          </p>

          <h1
            className="font-display font-bold text-zinc-950 tracking-tight leading-[1.12] mb-5"
            style={{
              fontSize: 'clamp(2.25rem, 3.6vw, 3.35rem)',
              textWrap: 'balance',
            }}
          >
            আমার তৈরি সব ওয়েবসাইট এক ঠিকানায়
          </h1>

          <p className="text-base text-zinc-600 leading-relaxed max-w-xl mb-8">
            প্রতিটি ওয়েবসাইটের নাম, লাইভ লিংক এবং বিবরণ সুন্দরভাবে সাজিয়ে রাখুন। সার্চ করে মুহূর্তেই যেকোনো সাইট খুঁজে বের করুন ও সরাসরি ভিজিট করুন। ভিজিটররা শুধুমাত্র দেখতে পারবেন—লিংক যুক্ত বা ডিলিট করতে পারবেন কেবল আপনি।
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                নতুন ওয়েবসাইট যুক্ত করুন
              </button>
            ) : (
              <button
                type="button"
                onClick={onFocusSearch}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                ওয়েবসাইট খুঁজুন
              </button>
            )}

            {isAdmin ? (
              <button
                type="button"
                onClick={onFocusSearch}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowDown className="w-4 h-4" />
                তালিকা দেখুন
              </button>
            ) : !isSignedIn ? (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Lock className="w-4 h-4 text-zinc-500" />
                মালিক হিসেবে লগইন করুন
              </button>
            ) : null}
          </div>
        </div>

        {/* Right Column: Matching-height Editorial Visual */}
        <div className="lg:col-span-6">
          <div className="w-full h-full min-h-[260px] lg:min-h-[360px] rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100">
            {!imgError ? (
              <img
                src="/src/assets/images/hero_web_studio_1796377989745.jpg"
                alt="Modern web development studio workspace"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-500">
                <p className="font-display font-semibold text-zinc-700 text-lg">SiteVault Studio</p>
                <p className="text-sm text-zinc-500 mt-1">Web Project Archive</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Summary Strip */}
      <div className="mt-10 bg-white border border-zinc-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200">
        <div className="p-5">
          <p className="text-xs text-zinc-500 mb-1">সংরক্ষিত ওয়েবসাইট</p>
          <p className="text-2xl font-display font-bold text-zinc-950 tabular-nums">
            {totalCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500 mb-1">পাবলিক লাইভ সাইট</p>
          <p className="text-2xl font-display font-bold text-zinc-950 tabular-nums">
            {publicCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500 mb-1">ব্যবহৃত ক্যাটাগরি</p>
          <p className="text-2xl font-display font-bold text-zinc-950 tabular-nums">
            {categoryCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-zinc-500 mb-1">বর্তমান অ্যাক্সেস</p>
          <p className="text-sm font-semibold text-zinc-900 mt-1.5">
            {isAdmin ? 'অ্যাডমিন (যোগ ও সম্পাদনা সচল)' : 'ভিজিটর (শুধুমাত্র দেখার অনুমতি)'}
          </p>
        </div>
      </div>
    </section>
  );
};
