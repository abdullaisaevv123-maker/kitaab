import { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  FileText,
  Lock,
  Search,
  Trash2,
  X,
  ShieldCheck,
} from 'lucide-react';
import {
  BookChapter,
  SharedPdfItem,
  UploadContentType,
  UserPrefs,
  purchaseKeyFor,
} from '../types/app';
import { getStrings } from '../i18n/strings';
import { formatBytes } from '../lib/upload';

interface BookLibraryScreenProps {
  prefs: UserPrefs;
  isAdmin: boolean;
  pdfs: SharedPdfItem[];
  chapters: BookChapter[];
  bookmarkedIds: Set<string>;
  ownedKeys: Set<string>;
  onOpenChapter: (chapter: BookChapter) => void;
  onToggleBookmark: (chapterId: string) => void;
  onOpenPdf: (pdf: SharedPdfItem) => void;
  onDeletePdf?: (pdf: SharedPdfItem) => void;
}

export function BookLibraryScreen({
  prefs,
  isAdmin,
  pdfs,
  chapters,
  bookmarkedIds,
  ownedKeys,
  onOpenChapter,
  onToggleBookmark,
  onOpenPdf,
  onDeletePdf,
}: BookLibraryScreenProps) {
  const s = getStrings(prefs.language);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'bookmarks'>('all');

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chapters.filter((ch) => {
      if (filterMode === 'bookmarks' && !bookmarkedIds.has(ch.id)) return false;
      if (!q) return true;
      if (ch.title.toLowerCase().includes(q) || ch.subtitle.toLowerCase().includes(q)) return true;
      return ch.blocks.some((b) => b.text.toLowerCase().includes(q));
    });
  }, [chapters, searchQuery, filterMode, bookmarkedIds]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
          {s.libraryHeading}
        </h1>
        <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{s.librarySub}</p>
      </div>

      {/* Admin-only PDF library section (User private PDF uploads completely removed!) */}
      <section className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#17201E] dark:text-[#E7EFED]">
              {s.libraryCloudTitle}
            </h2>
            <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">{s.libraryCloudSub}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#0E6E5F] dark:text-[#5AD1B8]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{s.libraryAdminOnlyNote}</span>
          </div>
        </div>

        {pdfs.length === 0 ? (
          <div className="rounded-2xl bg-[#F6F4EE] dark:bg-[#0F1617] border border-dashed border-[#CAC4B6] dark:border-[#3B4B4E] p-8 text-center">
            <FileText className="w-8 h-8 text-[#4F5D59] dark:text-[#A5B5B2] mx-auto mb-2 opacity-60" />
            <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2]">{s.libraryCloudEmpty}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pdfs.map((pdf) => {
              const owned =
                pdf.priceKgs <= 0 ||
                isAdmin ||
                ownedKeys.has(purchaseKeyFor(UploadContentType.PDF, pdf.id));
              return (
                <div
                  key={pdf.id}
                  className="rounded-2xl border border-[#E3DED2] dark:border-[#263437] bg-[#F6F4EE]/60 dark:bg-[#0F1617] overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPdf(pdf)}
                    className="h-36 bg-[#ECE8DF] dark:bg-[#223033] overflow-hidden relative cursor-pointer"
                  >
                    <img
                      src={pdf.coverImageUrl || '/assets/aistudio/img_book_banner_d1ce91ec.jpg'}
                      alt={pdf.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1 tabular-nums">
                        PDF · {pdf.language}
                        {pdf.fileSizeBytes > 0 ? ` · ${formatBytes(pdf.fileSizeBytes)}` : ''}
                        {pdf.isAdultContent ? ` · ${s.adultBadge}` : ''}
                      </p>
                      <h3 className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] line-clamp-2">
                        {pdf.title}
                      </h3>
                      {pdf.description && (
                        <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1 line-clamp-2">
                          {pdf.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPdf(pdf)}
                        className={`flex-1 h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          owned
                            ? 'bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white'
                            : 'bg-[#B86B2B] hover:bg-[#9C5A23] text-white'
                        }`}
                      >
                        {owned ? (
                          <>
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{s.openPdfBtn}</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>{pdf.priceKgs} {s.currency}</span>
                          </>
                        )}
                      </button>
                      {isAdmin && onDeletePdf && (
                        <button
                          type="button"
                          onClick={() => onDeletePdf(pdf)}
                          aria-label={s.delete}
                          className="w-10 h-10 rounded-xl border border-[#E3DED2] dark:border-[#263437] text-[#B42318] dark:text-[#FFB4AB] hover:bg-[#FEE4E2] dark:hover:bg-[#5C1A16] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Built-in 174-page Book */}
      <section className="space-y-4">
        <div className="relative rounded-3xl overflow-hidden bg-[#0E6E5F]">
          <img
            src="/assets/aistudio/img_book_banner_d1ce91ec.jpg"
            alt={s.builtInBannerTitle}
            className="w-full h-44 sm:h-52 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#052E27]/95 via-[#052E27]/75 to-transparent p-6 flex flex-col justify-end text-white">
            <p className="text-[11px] font-semibold tracking-wider text-[#CBEAE2] mb-1">
              {s.builtInBannerMeta}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold">{s.builtInBannerTitle}</h2>
            <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-lg">{s.libraryHeroDesc}</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4F5D59] dark:text-[#A5B5B2] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={s.searchPlaceholder}
              className="w-full h-11 rounded-xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] pl-10 pr-10 text-sm focus:outline-none focus:border-[#0E6E5F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-8 h-8 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#4F5D59] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`h-11 px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                filterMode === 'all'
                  ? 'bg-[#0E6E5F] text-white'
                  : 'bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] text-[#4F5D59] dark:text-[#A5B5B2]'
              }`}
            >
              {s.filterAll(chapters.length)}
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('bookmarks')}
              className={`h-11 px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                filterMode === 'bookmarks'
                  ? 'bg-[#0E6E5F] text-white'
                  : 'bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] text-[#4F5D59] dark:text-[#A5B5B2]'
              }`}
            >
              {s.filterBookmarks(bookmarkedIds.size)}
            </button>
          </div>
        </div>

        {/* Chapters List */}
        {filteredChapters.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-8 text-center">
            <p className="font-semibold text-sm text-[#17201E] dark:text-[#E7EFED]">
              {s.noBookmarksTitle}
            </p>
            <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{s.noBookmarksSub}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredChapters.map((ch) => {
              const bookmarked = bookmarkedIds.has(ch.id);
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 flex items-start gap-3 hover:border-[#0E6E5F] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenChapter(ch)}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <p className="text-[11px] font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
                      {ch.pageRange} · {s.readMinutes(ch.readMinutes)}
                    </p>
                    <h3 className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] mt-0.5">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5 line-clamp-1">
                      {ch.subtitle}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(ch.id)}
                    aria-label="Кыстырма"
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                      bookmarked
                        ? 'bg-[#F6DFC9] dark:bg-[#583316] text-[#B86B2B] dark:text-[#E8A86D]'
                        : 'text-[#4F5D59] dark:text-[#A5B5B2] hover:bg-[#ECE8DF] dark:hover:bg-[#223033]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
