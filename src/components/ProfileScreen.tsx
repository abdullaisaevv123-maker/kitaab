import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  Lock,
  LogOut,
  Send,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import {
  AppLanguage,
  SupportMessageItem,
  SupportMessageType,
  SupportThreadItem,
  SupportThreadStatus,
  ThemeMode,
  UserPrefs,
  formatLocationSummary,
} from '../types/app';
import { getStrings } from '../i18n/strings';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileScreenProps {
  userEmail: string;
  userUid: string;
  isAdmin: boolean;
  prefs: UserPrefs;
  walletBalance: number;
  completedCount: number;
  measurementCount: number;
  bookmarkCount: number;
  supportThread: SupportThreadItem | null;
  supportMessages: SupportMessageItem[];
  initialSection?: 'overview' | 'support';
  onUpdatePrefs: (patch: Partial<UserPrefs>) => Promise<void>;
  onOpenTopUp: () => void;
  onSendSupportMessage: (text: string) => Promise<void>;
  onMarkSupportRead: () => void;
  onSignOut: () => void;
}

export function ProfileScreen({
  userEmail,
  userUid,
  isAdmin,
  prefs,
  walletBalance,
  completedCount,
  measurementCount,
  bookmarkCount,
  supportThread,
  supportMessages,
  initialSection = 'overview',
  onUpdatePrefs,
  onOpenTopUp,
  onSendSupportMessage,
  onMarkSupportRead,
  onSignOut,
}: ProfileScreenProps) {
  const s = getStrings(prefs.language);
  const [section, setSection] = useState<'overview' | 'support'>(initialSection);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(prefs.displayName);
  const [draftAge, setDraftAge] = useState(prefs.age > 0 ? String(prefs.age) : '');
  const [draftCity, setDraftCity] = useState(prefs.city);
  const [chatText, setChatText] = useState('');
  const [sending, setSending] = useState(false);
  const [chatErr, setChatErr] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (section === 'support' && supportThread?.unreadForUser) {
      onMarkSupportRead();
    }
  }, [section, supportThread?.unreadForUser, onMarkSupportRead]);

  useEffect(() => {
    if (section === 'support') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [section, supportMessages.length]);

  const isChatLocked = Boolean(supportThread?.awaitingFirstReply);

  const handleSaveProfile = async () => {
    const parsedAge = Number.parseInt(draftAge, 10);
    await onUpdatePrefs({
      displayName: draftName.trim().slice(0, 80) || prefs.displayName,
      age: !Number.isNaN(parsedAge) && parsedAge >= 10 && parsedAge <= 120 ? parsedAge : prefs.age,
      city: draftCity.trim().slice(0, 80),
    });
    setEditing(false);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isChatLocked || !chatText.trim()) return;
    setChatErr('');
    setSending(true);
    try {
      await onSendSupportMessage(chatText.trim().slice(0, 1500));
      setChatText('');
    } catch (err) {
      setChatErr(err instanceof Error ? err.message : s.authError);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Section Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
          {s.profileTitle}
        </h1>
        <div className="flex items-center rounded-xl bg-[#ECE8DF] dark:bg-[#223033] p-1 gap-1">
          <button
            type="button"
            onClick={() => setSection('overview')}
            className={`px-4 h-9 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              section === 'overview'
                ? 'bg-white dark:bg-[#172123] text-[#0E6E5F] dark:text-[#5AD1B8] shadow-sm'
                : 'text-[#4F5D59] dark:text-[#A5B5B2]'
            }`}
          >
            {s.profileTitle}
          </button>
          <button
            type="button"
            onClick={() => setSection('support')}
            className={`px-4 h-9 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              section === 'support'
                ? 'bg-white dark:bg-[#172123] text-[#0E6E5F] dark:text-[#5AD1B8] shadow-sm'
                : 'text-[#4F5D59] dark:text-[#A5B5B2]'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>{s.supportTabTitle}</span>
            {supportThread?.unreadForUser && (
              <span className="w-2 h-2 rounded-full bg-[#B86B2B]" />
            )}
          </button>
        </div>
      </div>

      {/* TECH SUPPORT CHAT VIEW */}
      {section === 'support' ? (
        <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] overflow-hidden flex flex-col h-[calc(100vh-230px)] min-h-[460px] max-h-[720px]">
          <div className="px-5 py-4 border-b border-[#E3DED2] dark:border-[#263437] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#CBEAE2] dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
                  {s.supportHeading}
                </h2>
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.supportSub}</p>
              </div>
            </div>
            {supportThread && (
              <span
                className={`text-xs font-semibold whitespace-nowrap ${
                  supportThread.status === SupportThreadStatus.WAITING_OPERATOR
                    ? 'text-[#B86B2B] dark:text-[#E8A86D]'
                    : 'text-[#0E6E5F] dark:text-[#5AD1B8]'
                }`}
              >
                {supportThread.status === SupportThreadStatus.WAITING_OPERATOR
                  ? s.supportStatusWaiting
                  : s.supportStatusActive}
              </span>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F6F4EE]/60 dark:bg-[#0F1617]/60">
            {supportMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <Headphones className="w-10 h-10 text-[#0E6E5F]/40 dark:text-[#5AD1B8]/40 mb-3" />
                <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED]">
                  {s.supportEmptyTitle}
                </p>
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1 max-w-sm">
                  {s.supportEmptySub}
                </p>
              </div>
            ) : (
              supportMessages.map((msg) => {
                const isMine = msg.senderRole === 'USER' && msg.senderUid === userUid;
                const isApproved = msg.messageType === SupportMessageType.SYSTEM_APPROVED;
                const isRejected = msg.messageType === SupportMessageType.SYSTEM_REJECTED;

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm space-y-2 ${
                        isApproved
                          ? 'bg-[#0E6E5F] text-white'
                          : isRejected
                            ? 'bg-[#B42318] text-white'
                            : isMine
                              ? 'bg-[#0E6E5F] text-white'
                              : 'bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] text-[#17201E] dark:text-[#E7EFED]'
                      }`}
                    >
                      <p className="text-[10px] font-semibold opacity-75">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> {s.notifApprovedTitle}
                          </span>
                        ) : msg.senderRole === 'ADMIN' ? (
                          s.supportOperatorLabel
                        ) : (
                          msg.senderName || prefs.displayName
                        )}
                      </p>
                      <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                      {msg.attachmentUrl && (
                        <a
                          href={msg.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs underline opacity-90"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Чек</span>
                        </a>
                      )}
                      <p className="text-[10px] opacity-65 text-right tabular-nums">
                        {new Date(msg.createdAtMillis).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>

          {/* Lock Banner when waiting for operator reply */}
          {isChatLocked && (
            <div className="px-5 py-3 bg-[#F6DFC9]/80 dark:bg-[#583316]/80 border-t border-[#B86B2B]/30 flex items-center gap-3">
              <Lock className="w-4 h-4 text-[#B86B2B] dark:text-[#E8A86D] shrink-0" />
              <div className="text-xs text-[#3E1F06] dark:text-[#FFDFC2]">
                <span className="font-bold">{s.supportWaitLockedTitle}: </span>
                <span>{s.supportWaitLockedBody}</span>
              </div>
            </div>
          )}

          {chatErr && (
            <p className="px-5 py-2 text-xs text-[#B42318] dark:text-[#FFB4AB]">{chatErr}</p>
          )}

          {/* Chat Input — Disabled while awaitingFirstReply is true */}
          <form
            onSubmit={handleSendChat}
            className="p-3 sm:p-4 border-t border-[#E3DED2] dark:border-[#263437] bg-white dark:bg-[#172123] flex items-center gap-2"
          >
            <input
              type="text"
              disabled={isChatLocked || sending}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              maxLength={1500}
              placeholder={
                isChatLocked ? s.supportInputLockedPlaceholder : s.supportInputPlaceholder
              }
              className="flex-1 h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-4 text-sm disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:border-[#0E6E5F]"
            />
            <button
              type="submit"
              disabled={isChatLocked || sending || !chatText.trim()}
              className="h-11 px-4 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {isChatLocked ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">{s.supportSendBtn}</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Identity & Wallet */}
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#CBEAE2] dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center">
                    {isAdmin ? <ShieldCheck className="w-7 h-7" /> : <User className="w-7 h-7" />}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#17201E] dark:text-[#E7EFED]">
                      {prefs.displayName || s.homeDefaultName}
                    </h2>
                    <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">
                      {userEmail} · {isAdmin ? s.profileAdminBadge : s.profileMemberBadge}
                    </p>
                    <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">
                      {formatLocationSummary(prefs) || s.profileLocationEmpty}
                      {prefs.age > 0 ? ` · ${prefs.age}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className="h-9 px-3.5 rounded-xl bg-[#ECE8DF] dark:bg-[#223033] text-xs font-semibold cursor-pointer"
                >
                  {editing ? s.cancel : s.profileEditBtn}
                </button>
              </div>

              {editing && (
                <div className="pt-4 border-t border-[#E3DED2] dark:border-[#263437] grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={s.onboardNameLabel}
                    className="h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm"
                  />
                  <input
                    type="number"
                    value={draftAge}
                    onChange={(e) => setDraftAge(e.target.value)}
                    placeholder={s.onboardAgeLabel}
                    className="h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm tabular-nums"
                  />
                  <input
                    type="text"
                    value={draftCity}
                    onChange={(e) => setDraftCity(e.target.value)}
                    placeholder={s.onboardCityLabel}
                    className="h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    className="sm:col-span-3 h-10 rounded-xl bg-[#0E6E5F] text-white text-sm font-semibold cursor-pointer"
                  >
                    {s.profileSaveBtn}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E3DED2] dark:border-[#263437]">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                    {completedCount}
                  </p>
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.profileStatsWorkouts}</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                    {measurementCount}
                  </p>
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.profileStatsMeasurements}</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                    {bookmarkCount}
                  </p>
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.profileStatsBookmarks}</p>
                </div>
              </div>
            </div>

            {/* Wallet + Support Shortcuts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-3xl bg-[#0E6E5F] text-white p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/80">{s.walletBalanceLabel}</span>
                  <Wallet className="w-5 h-5 text-[#CBEAE2]" />
                </div>
                <div>
                  <p className="font-display text-3xl font-extrabold tabular-nums">
                    {walletBalance.toLocaleString()} {s.currency}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenTopUp}
                  className="h-10 rounded-xl bg-white text-[#052E27] font-semibold text-sm hover:bg-[#CBEAE2] cursor-pointer"
                >
                  {s.walletTopUpBtn}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSection('support')}
                className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 text-left flex flex-col justify-between gap-4 hover:border-[#0E6E5F] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#F6DFC9] dark:bg-[#583316] text-[#B86B2B] dark:text-[#E8A86D] flex items-center justify-center">
                    <Headphones className="w-5 h-5" />
                  </div>
                  {supportThread?.awaitingFirstReply && (
                    <span className="text-xs font-semibold text-[#B86B2B] dark:text-[#E8A86D]">
                      {s.supportWaitLockedTitle}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
                    {s.supportHeading}
                  </p>
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">{s.supportSub}</p>
                </div>
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 space-y-5">
            <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
              {s.profileSettingsSection}
            </h3>

            <div>
              <p className="text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-2">
                {s.languageSection}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {([AppLanguage.KY, AppLanguage.RU, AppLanguage.UZ] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onUpdatePrefs({ language: lang })}
                    className={`h-9 rounded-xl text-xs font-semibold cursor-pointer ${
                      prefs.language === lang
                        ? 'bg-[#0E6E5F] text-white'
                        : 'bg-[#ECE8DF] dark:bg-[#223033] text-[#17201E] dark:text-[#E7EFED]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-2">
                {s.themeSection}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {([ThemeMode.SYSTEM, ThemeMode.LIGHT, ThemeMode.DARK] as const).map((tm) => (
                  <button
                    key={tm}
                    type="button"
                    onClick={() => onUpdatePrefs({ themeMode: tm })}
                    className={`h-9 rounded-xl text-xs font-semibold cursor-pointer ${
                      prefs.themeMode === tm
                        ? 'bg-[#0E6E5F] text-white'
                        : 'bg-[#ECE8DF] dark:bg-[#223033] text-[#17201E] dark:text-[#E7EFED]'
                    }`}
                  >
                    {s.themeLabel(tm)}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#17201E] dark:text-[#E7EFED]">
                  {s.soundTitle}
                </p>
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.soundSub}</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.soundEnabled}
                onChange={(e) => onUpdatePrefs({ soundEnabled: e.target.checked })}
                className="w-5 h-5 mt-0.5 accent-[#0E6E5F]"
              />
            </label>

            <label className="flex items-start justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#17201E] dark:text-[#E7EFED]">
                  {s.vibrationTitle}
                </p>
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.vibrationSub}</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.vibrationEnabled}
                onChange={(e) => onUpdatePrefs({ vibrationEnabled: e.target.checked })}
                className="w-5 h-5 mt-0.5 accent-[#0E6E5F]"
              />
            </label>

            <div className="pt-4 border-t border-[#E3DED2] dark:border-[#263437] space-y-3">
              <PWAInstallButton language={prefs.language} variant="card" />
              <button
                type="button"
                onClick={onSignOut}
                className="w-full h-11 rounded-xl border border-[#E3DED2] dark:border-[#263437] text-[#B42318] dark:text-[#FFB4AB] hover:bg-[#FEE4E2] dark:hover:bg-[#5C1A16] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{s.signOutBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
