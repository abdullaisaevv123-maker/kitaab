import { useState } from 'react';
import { ArrowLeft, Bookmark, SlidersHorizontal, X } from 'lucide-react';
import {
  BookChapter,
  ReaderLineSpacing,
  ReaderThemeMode,
  UserPrefs,
} from '../types/app';
import { getStrings } from '../i18n/strings';

interface BookReaderScreenProps {
  chapter: BookChapter;
  prefs: UserPrefs;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onUpdatePrefs: (patch: Partial<UserPrefs>) => void;
  onBack: () => void;
}

export function BookReaderScreen({
  chapter,
  prefs,
  isBookmarked,
  onToggleBookmark,
  onUpdatePrefs,
  onBack,
}: BookReaderScreenProps) {
  const s = getStrings(prefs.language);
  const [showComfort, setShowComfort] = useState(false);

  const paperClass =
    prefs.readerTheme === ReaderThemeMode.SEPIA
      ? 'bg-[#F3E9D2] text-[#382B1A]'
      : prefs.readerTheme === ReaderThemeMode.DARK
        ? 'bg-[#0F1617] text-[#E7EFED]'
        : 'bg-[#FFFFFF] text-[#17201E]';

  const barClass =
    prefs.readerTheme === ReaderThemeMode.SEPIA
      ? 'bg-[#EBE0C6]/95 border-[#D5C4A1] text-[#382B1A]'
      : prefs.readerTheme === ReaderThemeMode.DARK
        ? 'bg-[#172123]/95 border-[#263437] text-[#E7EFED]'
        : 'bg-[#F6F4EE]/95 border-[#E3DED2] text-[#17201E]';

  const lineHeight =
    prefs.readerLineSpacing === ReaderLineSpacing.COMPACT
      ? 1.48
      : prefs.readerLineSpacing === ReaderLineSpacing.WIDE
        ? 1.95
        : 1.7;

  return (
    <div className={`fixed inset-0 z-50 flex flex-col ${paperClass}`}>
      {/* Header */}
      <header className={`h-14 px-4 border-b flex items-center justify-between gap-2 shrink-0 backdrop-blur ${barClass}`}>
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-sm font-semibold hover:bg-black/5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{s.back}</span>
        </button>
        <div className="min-w-0 text-center">
          <p className="font-bold text-sm truncate">{chapter.title}</p>
          <p className="text-[11px] opacity-70 truncate tabular-nums">{chapter.pageRange}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleBookmark}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-black/5 cursor-pointer"
            aria-label="Кыстырма"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#B86B2B] text-[#B86B2B]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setShowComfort((v) => !v)}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-black/5 cursor-pointer"
            aria-label={s.readerComfort}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Comfort Bar */}
      {showComfort && (
        <div className={`border-b p-4 shrink-0 ${barClass}`}>
          <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {([ReaderThemeMode.LIGHT, ReaderThemeMode.SEPIA, ReaderThemeMode.DARK] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdatePrefs({ readerTheme: t })}
                  className={`px-3 h-9 rounded-lg text-xs font-semibold border cursor-pointer ${
                    prefs.readerTheme === t
                      ? 'bg-[#0E6E5F] text-white border-[#0E6E5F]'
                      : 'border-current/20 opacity-80'
                  }`}
                >
                  {s.readerThemeLabel(t)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdatePrefs({ readerFontSizeSp: Math.max(13, prefs.readerFontSizeSp - 1) })}
                className="w-9 h-9 rounded-lg border border-current/20 text-sm font-bold cursor-pointer"
              >
                A-
              </button>
              <span className="text-xs font-semibold w-8 text-center tabular-nums">
                {prefs.readerFontSizeSp}
              </span>
              <button
                type="button"
                onClick={() => onUpdatePrefs({ readerFontSizeSp: Math.min(26, prefs.readerFontSizeSp + 1) })}
                className="w-9 h-9 rounded-lg border border-current/20 text-sm font-bold cursor-pointer"
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => onUpdatePrefs({ readerUseSerif: !prefs.readerUseSerif })}
                className="px-3 h-9 rounded-lg border border-current/20 text-xs font-semibold cursor-pointer"
              >
                {prefs.readerUseSerif ? s.readerSerif : s.readerSans}
              </button>
              <button
                type="button"
                onClick={() => setShowComfort(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-8">
        <article
          className={`max-w-2xl mx-auto space-y-5 ${prefs.readerUseSerif ? 'font-serif' : 'font-sans'}`}
          style={{ fontSize: `${prefs.readerFontSizeSp}px`, lineHeight }}
        >
          {chapter.blocks.map((block, idx) => {
            if (block.type === 'heading') {
              return (
                <h2 key={idx} className="font-display font-bold text-xl sm:text-2xl pt-2 leading-snug">
                  {block.text}
                </h2>
              );
            }
            if (block.type === 'page') {
              return (
                <div key={idx} className="py-2 text-center text-xs font-sans font-semibold opacity-55 tracking-wide tabular-nums">
                  · {block.text} ·
                </div>
              );
            }
            return (
              <p key={idx} className="opacity-92">
                {block.text}
              </p>
            );
          })}
        </article>
      </div>
    </div>
  );
}
