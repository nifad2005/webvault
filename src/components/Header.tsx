import React from 'react';
import { WebsiteCategory } from '../lib/validation';

interface HeaderProps {
  authReady: boolean;
  isSignedIn: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  onSelectCategory: (category: WebsiteCategory | 'All') => void;
  onOpenAddModal: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  authReady,
  isSignedIn,
  isAdmin,
  isSigningIn,
  onSelectCategory,
  onOpenAddModal,
  onSignIn,
  onSignOut,
}) => {
  const handleNavClick = (category: WebsiteCategory | 'All') => {
    onSelectCategory(category);
    const el = document.getElementById('directory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-xl font-display font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          SiteVault
        </a>

        {/* Zone 2: Concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('All')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            সব ওয়েবসাইট
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('Web App')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ওয়েব অ্যাপ
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('Portfolio')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            পোর্টফোলিও
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('Tool')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            টুলস
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {!authReady ? (
            <span className="px-4 py-2 text-xs font-medium text-zinc-400 whitespace-nowrap shrink-0">
              লোড হচ্ছে...
            </span>
          ) : isAdmin ? (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              + নতুন ওয়েবসাইট
            </button>
          ) : isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-sm font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              লগআউট
            </button>
          ) : (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isSigningIn ? 'লগইন হচ্ছে...' : 'অ্যাডমিন লগইন'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
