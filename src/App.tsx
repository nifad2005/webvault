import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  LayoutGrid,
  List,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DeleteModal } from './components/DeleteModal';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { WebsiteCard } from './components/WebsiteCard';
import { WebsiteModal } from './components/WebsiteModal';
import { auth, googleProvider } from './lib/firebase';
import { WEBSITE_CATEGORIES, WebsiteCategory, WebsiteInput } from './lib/validation';
import {
  createWebsite,
  deleteWebsite,
  subscribeOwnerWebsites,
  subscribePublicWebsites,
  updateWebsite,
  verifyIsAdmin,
  WebsiteRecord,
} from './lib/websiteService';

type SortOrder = 'newest' | 'az';
type ViewMode = 'grid' | 'list';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const [websites, setWebsites] = useState<WebsiteRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<WebsiteCategory | 'All'>('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState<WebsiteRecord | null>(null);
  const [deletingWebsite, setDeletingWebsite] = useState<WebsiteRecord | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminStatus = await verifyIsAdmin(currentUser);
        setIsAdmin(adminStatus);
        if (!adminStatus) {
          setAuthNotice(
            `${currentUser.email ?? 'এই অ্যাকাউন্ট'} ভিজিটর হিসেবে লগইন আছে। নতুন ওয়েবসাইট যুক্ত বা ডিলিট করার অনুমতি কেবল মালিকের।`
          );
        } else {
          setAuthNotice('');
        }
      } else {
        setIsAdmin(false);
        setAuthNotice('');
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to Firestore websites once authReady is known
  useEffect(() => {
    if (!authReady) return;
    setLoadingData(true);
    setDataError('');

    const onData = (items: WebsiteRecord[]) => {
      setWebsites(items);
      setLoadingData(false);
    };

    const onError = (err: Error) => {
      console.error(err);
      setDataError('ওয়েবসাইট তালিকা লোড করা সম্ভব হয়নি।');
      setLoadingData(false);
    };

    const unsubscribe =
      user && isAdmin
        ? subscribeOwnerWebsites(user.uid, onData, onError)
        : subscribePublicWebsites(onData, onError);

    return () => unsubscribe();
  }, [authReady, user, isAdmin]);

  // Keyboard shortcut '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('লগইন সম্পন্ন করা যায়নি। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setAuthNotice('');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleFocusSearch = () => {
    const dir = document.getElementById('directory');
    if (dir) {
      dir.scrollIntoView({ behavior: 'smooth' });
    }
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 250);
  };

  const handleOpenAddModal = () => {
    if (!isAdmin) return;
    setEditingWebsite(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (site: WebsiteRecord) => {
    if (!isAdmin) return;
    setEditingWebsite(site);
    setIsModalOpen(true);
  };

  const handleSaveWebsite = async (input: WebsiteInput, editingId?: string) => {
    if (!user || !isAdmin) {
      throw new Error('শুধুমাত্র অ্যাডমিন এই পরিবর্তন করতে পারবেন।');
    }
    if (editingId) {
      await updateWebsite(editingId, input);
    } else {
      await createWebsite(input, user.uid);
    }
  };

  const handleDeleteWebsite = async (id: string) => {
    if (!user || !isAdmin) {
      throw new Error('শুধুমাত্র অ্যাডমিন ডিলিট করতে পারবেন।');
    }
    await deleteWebsite(id);
  };

  const filteredWebsites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = websites.filter((site) => {
      const matchesCat = selectedCategory === 'All' || site.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        site.name.toLowerCase().includes(q) ||
        site.url.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q)
      );
    });

    if (sortOrder === 'az') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [websites, searchQuery, selectedCategory, sortOrder]);

  const publicCount = useMemo(
    () => websites.filter((w) => w.visibility === 'public').length,
    [websites]
  );

  const activeCategoryCount = useMemo(() => {
    return new Set(websites.map((w) => w.category)).size;
  }, [websites]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#09090B]">
      <Header
        authReady={authReady}
        isSignedIn={Boolean(user)}
        isAdmin={isAdmin}
        isSigningIn={isSigningIn}
        onSelectCategory={setSelectedCategory}
        onOpenAddModal={handleOpenAddModal}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        <HeroSection
          totalCount={websites.length}
          publicCount={publicCount}
          categoryCount={activeCategoryCount}
          isAdmin={isAdmin}
          isSignedIn={Boolean(user)}
          onFocusSearch={handleFocusSearch}
          onOpenAddModal={handleOpenAddModal}
          onSignIn={handleSignIn}
        />

        {/* Directory & Search Workspace */}
        <section id="directory" className="max-w-7xl mx-auto px-6 pb-20">
          {/* Account Access Banner (when signed in or notice present) */}
          {(user || authNotice) && (
            <div className="mb-6 bg-white border border-zinc-200 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm">
                {isAdmin ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-zinc-800">
                      অ্যাডমিন হিসেবে সংযুক্ত: <span className="font-medium">{user?.email}</span>
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-zinc-500 shrink-0" />
                    <span className="text-zinc-700">{authNotice}</span>
                  </>
                )}
              </div>

              {user && (
                <div className="flex items-center gap-3 shrink-0">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={handleOpenAddModal}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      নতুন সাইট যোগ
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-xs font-medium text-zinc-600 hover:text-zinc-950 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    সাইন আউট
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Search & Filter Controls */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              {/* Search Box */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  id="site-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="নাম, লিংক বা বিবরণ দিয়ে ওয়েবসাইট সার্চ করুন... (শর্টকাট: /)"
                  aria-label="ওয়েবসাইট সার্চ করুন"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="সার্চ মুছুন"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sort & View Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label="সাজানোর ধরন"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  className="px-3 py-2.5 text-xs font-medium text-zinc-700 bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  <option value="newest">নতুন থেকে পুরোনো</option>
                  <option value="az">নাম অনুযায়ী (A–Z)</option>
                </select>

                <div className="flex items-center p-1 bg-zinc-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="গ্রিড ভিউ"
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="লিস্ট ভিউ"
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Segmented Category Filter Tabs */}
            <div className="flex items-center justify-between gap-4 flex-wrap pt-1">
              <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  সবগুলো
                </button>
                {WEBSITE_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCategory === category
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <p className="text-xs text-zinc-500 tabular-nums whitespace-nowrap">
                দেখানো হচ্ছে {filteredWebsites.length}টি ওয়েবসাইট
              </p>
            </div>
          </div>

          {/* Directory Results States */}
          {dataError ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-red-700 mb-3">{dataError}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-xs font-medium text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : loadingData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-zinc-200 rounded-xl p-6 h-56 animate-pulse flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-lg bg-zinc-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-zinc-200 rounded w-2/3" />
                        <div className="h-3 bg-zinc-100 rounded w-1/3" />
                      </div>
                    </div>
                    <div className="h-3 bg-zinc-100 rounded w-full mt-5" />
                    <div className="h-3 bg-zinc-100 rounded w-4/5 mt-2" />
                  </div>
                  <div className="h-8 bg-zinc-100 rounded w-1/2 mt-4" />
                </div>
              ))}
            </div>
          ) : websites.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
              <h2 className="text-lg font-display font-semibold text-zinc-950 mb-2">
                এখনও কোনো ওয়েবসাইট যুক্ত করা হয়নি
              </h2>
              <p className="text-sm text-zinc-600 max-w-md mx-auto mb-6">
                {isAdmin
                  ? 'আপনার তৈরি করা প্রথম ওয়েবসাইটের নাম, লিংক এবং বিবরণ যুক্ত করে তালিকা তৈরি শুরু করুন।'
                  : 'সাইটের মালিক এখনও কোনো পাবলিক ওয়েবসাইট প্রকাশ করেননি।'}
              </p>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  প্রথম ওয়েবসাইট যুক্ত করুন
                </button>
              ) : !user ? (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-800 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  মালিক হলে লগইন করুন
                </button>
              ) : null}
            </div>
          ) : filteredWebsites.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
              <h2 className="text-lg font-display font-semibold text-zinc-950 mb-2">
                সার্চের সাথে মিলে এমন কোনো ওয়েবসাইট পাওয়া যায়নি
              </h2>
              <p className="text-sm text-zinc-600 mb-5">
                অন্য কোনো নাম, লিংক বা ক্যাটাগরি দিয়ে খুঁজে দেখুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 text-xs font-medium text-zinc-900 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                ফিল্টার রিসেট করুন
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWebsites.map((site) => (
                <WebsiteCard
                  key={site.id}
                  website={site}
                  isAdmin={isAdmin}
                  viewMode="grid"
                  onEdit={handleOpenEditModal}
                  onDelete={setDeletingWebsite}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredWebsites.map((site) => (
                <WebsiteCard
                  key={site.id}
                  website={site}
                  isAdmin={isAdmin}
                  viewMode="list"
                  onEdit={handleOpenEditModal}
                  onDelete={setDeletingWebsite}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>SiteVault · ব্যক্তিগত ওয়েবসাইট সংগ্রহশালা</p>
          <p>ভিজিটরদের জন্য রিড-অনলি · শুধুমাত্র অনুমোদিত মালিক সম্পাদনা করতে পারবেন</p>
        </div>
      </footer>

      {/* Owner-Only Modals */}
      {isAdmin && (
        <>
          <WebsiteModal
            isOpen={isModalOpen}
            editingWebsite={editingWebsite}
            onClose={() => {
              setIsModalOpen(false);
              setEditingWebsite(null);
            }}
            onSubmit={handleSaveWebsite}
          />
          <DeleteModal
            website={deletingWebsite}
            onClose={() => setDeletingWebsite(null)}
            onConfirm={handleDeleteWebsite}
          />
        </>
      )}
    </div>
  );
}
