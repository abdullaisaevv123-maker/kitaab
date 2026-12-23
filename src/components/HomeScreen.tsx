import {
  BookOpen,
  Video,
  Dumbbell,
  Wallet,
  ChevronRight,
  Lock,
  Sparkles,
  ShieldCheck,
  Clock,
  Headphones,
} from 'lucide-react';
import {
  AppTab,
  SharedCourseItem,
  SharedPdfItem,
  SharedVideoItem,
  UploadContentType,
  UserPrefs,
  purchaseKeyFor,
} from '../types/app';
import { getStrings } from '../i18n/strings';
import { TOTAL_SCHEDULED_DAYS } from '../data/programContent';

interface HomeScreenProps {
  prefs: UserPrefs;
  isAdmin: boolean;
  walletBalance: number;
  completedCount: number;
  hasPendingReceipt: boolean;
  pdfs: SharedPdfItem[];
  videos: SharedVideoItem[];
  courses: SharedCourseItem[];
  ownedKeys: Set<string>;
  onNavigate: (tab: AppTab) => void;
  onOpenTopUp: () => void;
  onOpenSupport: () => void;
  onOpenPdf: (pdf: SharedPdfItem) => void;
  onOpenVideo: (video: SharedVideoItem) => void;
  onOpenCourse: (course: SharedCourseItem) => void;
}

export function HomeScreen({
  prefs,
  isAdmin,
  walletBalance,
  completedCount,
  hasPendingReceipt,
  pdfs,
  videos,
  courses,
  ownedKeys,
  onNavigate,
  onOpenTopUp,
  onOpenSupport,
  onOpenPdf,
  onOpenVideo,
  onOpenCourse,
}: HomeScreenProps) {
  const s = getStrings(prefs.language);
  const progressPct = Math.min(100, Math.round((completedCount / TOTAL_SCHEDULED_DAYS) * 100));
  const isAdult = prefs.age >= 18;

  return (
    <div className="space-y-6">
      {/* Top Greeting & Wallet */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
            {s.homeGreeting(prefs.displayName || s.homeDefaultName)}
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">
            {s.homeEyebrow}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTopUp}
          className="h-11 px-4 rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] flex items-center gap-2.5 shadow-sm hover:border-[#0E6E5F] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Wallet className="w-4 h-4 text-[#0E6E5F] dark:text-[#5AD1B8]" />
          <span className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] tabular-nums">
            {walletBalance.toLocaleString()} {s.currency}
          </span>
          <span className="text-xs font-semibold text-[#0E6E5F] dark:text-[#5AD1B8]">
            + {s.walletTopUpBtn}
          </span>
        </button>
      </div>

      {/* Pending receipt 15-min banner */}
      {hasPendingReceipt && (
        <div className="rounded-2xl bg-[#F6DFC9]/70 dark:bg-[#583316]/60 border border-[#B86B2B]/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#B86B2B] dark:text-[#E8A86D] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-[#3E1F06] dark:text-[#FFDFC2]">
                {s.topUpReceiptSentMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSupport}
            className="h-9 px-3.5 rounded-xl bg-[#B86B2B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Headphones className="w-3.5 h-3.5" />
            {s.supportTabTitle}
          </button>
        </div>
      )}

      {!isAdult && (
        <div className="rounded-2xl bg-[#ECE8DF] dark:bg-[#223033] px-4 py-3 text-xs text-[#4F5D59] dark:text-[#A5B5B2]">
          {s.homeMinorBanner}
        </div>
      )}

      {/* Hero Editorial Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 relative rounded-3xl overflow-hidden min-h-[220px] bg-[#0E6E5F] shadow-sm">
          <img
            src="/assets/aistudio/img_home_studio_hero_1797951427097_a6a458f7.jpg"
            alt={s.homeHeroTitle}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="relative h-full bg-gradient-to-r from-[#052E27]/95 via-[#052E27]/75 to-transparent p-6 sm:p-8 flex flex-col justify-between text-white">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#CBEAE2] mb-2">
                {s.homeEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight max-w-md mb-2">
                {s.homeHeroTitle}
              </h2>
              <p className="text-sm text-white/85 max-w-md leading-relaxed">
                {s.homeHeroBody}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate(AppTab.TRAINING)}
                className="h-11 px-5 rounded-xl bg-white text-[#052E27] font-semibold text-sm flex items-center gap-2 hover:bg-[#CBEAE2] transition-colors cursor-pointer"
              >
                <Dumbbell className="w-4 h-4" />
                {s.tabTraining}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(AppTab.BOOK)}
                className="h-11 px-5 rounded-xl bg-white/15 backdrop-blur text-white font-semibold text-sm hover:bg-white/25 transition-colors cursor-pointer"
              >
                {s.tabBook}
              </button>
            </div>
          </div>
        </div>

        {/* 5-Week Progress Ring Card */}
        <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
              {s.homeProgressTitle}
            </h3>
            <span className="text-sm font-bold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
              {progressPct}%
            </span>
          </div>
          <div className="flex items-center gap-4 my-2">
            <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0 -rotate-90" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                strokeWidth="8"
                className="stroke-[#ECE8DF] dark:stroke-[#223033]"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 32}
                strokeDashoffset={2 * Math.PI * 32 * (1 - progressPct / 100)}
                className="stroke-[#0E6E5F] dark:stroke-[#5AD1B8] transition-all duration-500"
              />
            </svg>
            <div>
              <p className="text-2xl font-extrabold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                {completedCount} / {TOTAL_SCHEDULED_DAYS}
              </p>
              <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1">
                {s.workoutsMarked(completedCount, TOTAL_SCHEDULED_DAYS)}
              </p>
            </div>
          </div>
          <div className="pt-3 border-t border-[#E3DED2] dark:border-[#263437] text-xs text-[#4F5D59] dark:text-[#A5B5B2] flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#B86B2B] dark:text-[#E8A86D] shrink-0 mt-0.5" />
            <span className="leading-snug">{s.homeDailyTipText}</span>
          </div>
        </div>
      </div>

      {/* Quick Hub Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate(AppTab.BOOK)}
          className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 text-left hover:border-[#0E6E5F] transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center mb-3">
            <BookOpen className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED]">{s.tabBook}</p>
          <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5 tabular-nums">
            {s.homeBooksCount(pdfs.length + 1)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(AppTab.VIDEO)}
          className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 text-left hover:border-[#0E6E5F] transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F6DFC9]/70 dark:bg-[#583316] text-[#B86B2B] dark:text-[#E8A86D] flex items-center justify-center mb-3">
            <Video className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED]">{s.tabVideo}</p>
          <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5 tabular-nums">
            {s.homeVideosCount(videos.length)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(AppTab.TRAINING)}
          className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 text-left hover:border-[#0E6E5F] transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#D5E6E8]/70 dark:bg-[#204245] text-[#3C6E71] dark:text-[#8CC0C4] flex items-center justify-center mb-3">
            <Dumbbell className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED]">{s.tabTraining}</p>
          <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5 tabular-nums">
            {s.homeCoursesCount(courses.length)}
          </p>
        </button>
      </div>

      {/* Admin Shortcut Banner */}
      {isAdmin && (
        <div className="rounded-2xl bg-[#172123] dark:bg-[#114239] text-white p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#5AD1B8]/20 text-[#5AD1B8] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display font-bold text-base">{s.homeAdminBannerTitle}</p>
              <p className="text-xs text-white/80 mt-0.5 max-w-xl">{s.homeAdminBannerSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(AppTab.ADMIN)}
            className="h-10 px-4 rounded-xl bg-[#5AD1B8] text-[#042B24] font-semibold text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {s.homeAdminBannerBtn}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Latest Admin Books */}
      {pdfs.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#17201E] dark:text-[#E7EFED]">
              {s.homeLatestBooks}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate(AppTab.BOOK)}
              className="text-xs font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] cursor-pointer"
            >
              {s.all}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pdfs.slice(0, 3).map((pdf) => {
              const locked =
                pdf.priceKgs > 0 &&
                !isAdmin &&
                !ownedKeys.has(purchaseKeyFor(UploadContentType.PDF, pdf.id));
              return (
                <button
                  key={pdf.id}
                  type="button"
                  onClick={() => onOpenPdf(pdf)}
                  className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] overflow-hidden text-left hover:border-[#0E6E5F] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="h-32 bg-[#ECE8DF] dark:bg-[#223033] relative overflow-hidden">
                    <img
                      src={pdf.coverImageUrl || '/assets/aistudio/img_book_banner_d1ce91ec.jpg'}
                      alt={pdf.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1 tabular-nums">
                        PDF · {pdf.language} · {pdf.priceKgs > 0 ? `${pdf.priceKgs} ${s.currency}` : s.freeBadge}
                      </p>
                      <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] line-clamp-2">
                        {pdf.title}
                      </p>
                    </div>
                    {locked && (
                      <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#B86B2B] dark:text-[#E8A86D]">
                        <Lock className="w-3.5 h-3.5" />
                        <span>{s.paidBadge}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Latest Videos */}
      {videos.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#17201E] dark:text-[#E7EFED]">
              {s.homeLatestVideos}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate(AppTab.VIDEO)}
              className="text-xs font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] cursor-pointer"
            >
              {s.all}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.slice(0, 3).map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => onOpenVideo(vid)}
                className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-3 text-left hover:border-[#0E6E5F] transition-colors flex items-center gap-3 cursor-pointer"
              >
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#0F1617] shrink-0 relative">
                  <img
                    src={vid.coverImageUrl || '/assets/aistudio/img_shorts_backdrop_1797951410986_92d087f8.jpg'}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white">
                    <Video className="w-5 h-5" />
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] line-clamp-2">
                    {vid.title}
                  </p>
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1 tabular-nums">
                    {vid.priceKgs > 0 ? `${vid.priceKgs} ${s.currency}` : s.freeBadge}
                    {vid.isAdultContent ? ` · ${s.adultBadge}` : ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Latest Courses */}
      {courses.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#17201E] dark:text-[#E7EFED]">
              {s.homeLatestCourses}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate(AppTab.TRAINING)}
              className="text-xs font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] cursor-pointer"
            >
              {s.all}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.slice(0, 3).map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => onOpenCourse(course)}
                className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 text-left hover:border-[#0E6E5F] transition-colors cursor-pointer"
              >
                <p className="text-[11px] font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] mb-1 tabular-nums">
                  {course.durationMinutes} {s.minShort} · {course.priceKgs > 0 ? `${course.priceKgs} ${s.currency}` : s.freeBadge}
                </p>
                <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] line-clamp-1">
                  {course.title}
                </p>
                {course.summary && (
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1 line-clamp-2">
                    {course.summary}
                  </p>
                )}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
