import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  Headphones,
  Loader2,
  Receipt,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  Video,
  XCircle,
} from 'lucide-react';
import {
  AppLanguage,
  PaymentSettings,
  SharedCourseItem,
  SharedPdfItem,
  SharedVideoItem,
  SupportMessageItem,
  SupportThreadItem,
  SupportThreadStatus,
  TopUpRequestItem,
  TopUpStatus,
  UploadContentType,
} from '../types/app';
import { getStrings } from '../i18n/strings';
import { formatBytes, uploadMediaFile } from '../lib/upload';

interface AdminStudioScreenProps {
  language: AppLanguage;
  adminName: string;
  adminUid: string;
  pdfs: SharedPdfItem[];
  videos: SharedVideoItem[];
  courses: SharedCourseItem[];
  topUpRequests: TopUpRequestItem[];
  paymentSettings: PaymentSettings;
  supportThreads: SupportThreadItem[];
  selectedThreadId: string | null;
  selectedThreadMessages: SupportMessageItem[];
  onSelectThread: (threadId: string) => void;
  onPublishPdf: (data: Omit<SharedPdfItem, 'id'>) => Promise<void>;
  onPublishVideo: (data: Omit<SharedVideoItem, 'id'>) => Promise<void>;
  onPublishCourse: (data: Omit<SharedCourseItem, 'id'>) => Promise<void>;
  onDeletePdf: (pdf: SharedPdfItem) => Promise<void>;
  onDeleteVideo: (video: SharedVideoItem) => Promise<void>;
  onDeleteCourse: (course: SharedCourseItem) => Promise<void>;
  onSavePaymentSettings: (settings: PaymentSettings) => Promise<void>;
  onApproveRequest: (req: TopUpRequestItem) => Promise<void>;
  onRejectRequest: (req: TopUpRequestItem) => Promise<void>;
  onSendAdminReply: (thread: SupportThreadItem, text: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

type StudioTab = 'upload' | 'receipts' | 'support' | 'manage';

export function AdminStudioScreen({
  language,
  adminName,
  adminUid,
  pdfs,
  videos,
  courses,
  topUpRequests,
  paymentSettings,
  supportThreads,
  selectedThreadId,
  selectedThreadMessages,
  onSelectThread,
  onPublishPdf,
  onPublishVideo,
  onPublishCourse,
  onDeletePdf,
  onDeleteVideo,
  onDeleteCourse,
  onSavePaymentSettings,
  onApproveRequest,
  onRejectRequest,
  onSendAdminReply,
  onNotify,
}: AdminStudioScreenProps) {
  const s = getStrings(language);
  const [tab, setTab] = useState<StudioTab>('upload');

  // Upload form
  const [kind, setKind] = useState<UploadContentType>(UploadContentType.VIDEO);
  const [targetLang, setTargetLang] = useState<AppLanguage>(AppLanguage.KY);
  const [isAdult, setIsAdult] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [instructions, setInstructions] = useState('');
  const [category, setCategory] = useState('');
  const [durationMin, setDurationMin] = useState('10');
  const [priceStr, setPriceStr] = useState('0');
  const [previewText, setPreviewText] = useState('');
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadErr, setUploadErr] = useState('');

  const mainInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Payment settings form
  const [mbankNumber, setMbankNumber] = useState(paymentSettings.mbankNumber);
  const [mbankName, setMbankName] = useState(paymentSettings.mbankName);
  const [obankNumber, setObankNumber] = useState(paymentSettings.obankNumber);
  const [obankName, setObankName] = useState(paymentSettings.obankName);
  const [payNote, setPayNote] = useState(paymentSettings.note);
  const [savingPay, setSavingPay] = useState(false);
  const [processingReqId, setProcessingReqId] = useState<string | null>(null);

  // Admin support reply
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMbankNumber(paymentSettings.mbankNumber);
    setMbankName(paymentSettings.mbankName);
    setObankNumber(paymentSettings.obankNumber);
    setObankName(paymentSettings.obankName);
    setPayNote(paymentSettings.note);
  }, [paymentSettings]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedThreadMessages.length]);

  const pendingCount = topUpRequests.filter((r) => r.status === TopUpStatus.PENDING).length;
  const unreadThreadsCount = supportThreads.filter((t) => t.unreadForAdmin || t.awaitingFirstReply).length;
  const activeThread = supportThreads.find((t) => t.id === selectedThreadId) || null;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadErr('');
    if (!title.trim()) {
      setUploadErr(s.adminFileRequired);
      return;
    }
    if ((kind === UploadContentType.VIDEO || kind === UploadContentType.PDF) && !mainFile) {
      setUploadErr(s.adminFileRequired);
      return;
    }

    const priceKgs = Math.max(0, Number.parseInt(priceStr, 10) || 0);
    setUploading(true);
    setUploadPct(5);
    try {
      let coverUrl = '';
      let coverPublicId = '';
      if (coverFile) {
        const covRes = await uploadMediaFile(coverFile, 'course', (p) =>
          setUploadPct(Math.round(p * 0.25))
        );
        coverUrl = covRes.url;
        coverPublicId = covRes.publicId;
      }

      if (kind === UploadContentType.VIDEO && mainFile) {
        const res = await uploadMediaFile(mainFile, 'video', (p) =>
          setUploadPct(25 + Math.round(p * 0.72))
        );
        await onPublishVideo({
          title: title.trim().slice(0, 180),
          description: desc.trim().slice(0, 600),
          previewText: previewText.trim().slice(0, 600),
          priceKgs,
          videoUrl: res.url,
          videoPublicId: res.publicId,
          coverImageUrl: coverUrl,
          fileSizeBytes: res.sizeBytes,
          durationSec: res.durationSec || 0,
          language: targetLang,
          isAdultContent: isAdult,
          uploadedByUid: adminUid,
          uploadedByName: adminName,
          createdAtMillis: Date.now(),
        });
      } else if (kind === UploadContentType.PDF && mainFile) {
        const res = await uploadMediaFile(mainFile, 'pdf', (p) =>
          setUploadPct(25 + Math.round(p * 0.72))
        );
        await onPublishPdf({
          title: title.trim().slice(0, 180),
          description: desc.trim().slice(0, 600),
          previewText: previewText.trim().slice(0, 600),
          priceKgs,
          secureUrl: res.url,
          publicId: res.publicId,
          coverImageUrl: coverUrl,
          pageCount: 0,
          fileSizeBytes: res.sizeBytes,
          language: targetLang,
          isAdultContent: isAdult,
          uploadedByUid: adminUid,
          uploadedByName: adminName,
          createdAtMillis: Date.now(),
        });
      } else {
        let imgUrl = coverUrl;
        let imgId = coverPublicId;
        if (!imgUrl && mainFile) {
          const res = await uploadMediaFile(mainFile, 'course', (p) =>
            setUploadPct(25 + Math.round(p * 0.72))
          );
          imgUrl = res.url;
          imgId = res.publicId;
        }
        await onPublishCourse({
          title: title.trim().slice(0, 180),
          summary: desc.trim().slice(0, 600),
          previewText: previewText.trim().slice(0, 600),
          priceKgs,
          instructions: instructions.trim().slice(0, 2000),
          durationMinutes: Math.max(1, Number.parseInt(durationMin, 10) || 10),
          category: category.trim().slice(0, 100),
          imageUrl: imgUrl,
          imagePublicId: imgId,
          language: targetLang,
          isAdultContent: isAdult,
          uploadedByUid: adminUid,
          uploadedByName: adminName,
          createdAtMillis: Date.now(),
        });
      }

      setTitle('');
      setDesc('');
      setInstructions('');
      setCategory('');
      setPriceStr('0');
      setPreviewText('');
      setMainFile(null);
      setCoverFile(null);
      setUploadPct(0);
      onNotify(s.adminPublished);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : s.adminUploadError);
    } finally {
      setUploading(false);
    }
  };

  const handleSavePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPay(true);
    try {
      await onSavePaymentSettings({
        mbankNumber: mbankNumber.trim().slice(0, 60),
        mbankName: mbankName.trim().slice(0, 100),
        obankNumber: obankNumber.trim().slice(0, 60),
        obankName: obankName.trim().slice(0, 100),
        note: payNote.trim().slice(0, 400),
      });
      onNotify(s.adminRequisitesSaved);
    } finally {
      setSavingPay(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    setSendingReply(true);
    try {
      await onSendAdminReply(activeThread, replyText.trim().slice(0, 1500));
      setReplyText('');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#172123] dark:bg-[#114239] text-[#5AD1B8] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
              {s.adminTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#4F5D59] dark:text-[#A5B5B2]">{s.adminSub}</p>
          </div>
        </div>
      </div>

      {/* 4 Sub-tabs */}
      <div className="grid grid-cols-4 rounded-2xl bg-[#ECE8DF] dark:bg-[#223033] p-1 gap-1">
        {(
          [
            ['upload', s.adminTabUpload, 0],
            ['receipts', s.adminTabReceipts, pendingCount],
            ['support', s.adminTabSupport, unreadThreadsCount],
            ['manage', s.adminTabManage, 0],
          ] as [StudioTab, string, number][]
        ).map(([key, label, badge]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`h-10 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              tab === key
                ? 'bg-white dark:bg-[#172123] text-[#0E6E5F] dark:text-[#5AD1B8] shadow-sm'
                : 'text-[#4F5D59] dark:text-[#A5B5B2]'
            }`}
          >
            <span>{label}</span>
            {badge > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#B86B2B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 1. UPLOAD TAB (No API Key prompts ever!) */}
      {tab === 'upload' && (
        <form
          onSubmit={handlePublish}
          className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 space-y-5 max-w-3xl"
        >
          {/* Content Type */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                [UploadContentType.VIDEO, s.adminTypeVideo, Video],
                [UploadContentType.PDF, s.adminTypePdf, BookOpen],
                [UploadContentType.COURSE, s.adminTypeCourse, Dumbbell],
              ] as const
            ).map(([t, label, Icon]) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setKind(t);
                  setMainFile(null);
                  setUploadErr('');
                }}
                className={`h-12 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  kind === t
                    ? 'bg-[#0E6E5F] text-white border-[#0E6E5F]'
                    : 'bg-[#F6F4EE] dark:bg-[#0F1617] border-[#E3DED2] dark:border-[#263437] text-[#17201E] dark:text-[#E7EFED]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1.5">
                {s.adminTargetLang}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {([AppLanguage.KY, AppLanguage.RU, AppLanguage.UZ] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setTargetLang(l)}
                    className={`h-10 rounded-xl text-xs font-bold cursor-pointer ${
                      targetLang === l
                        ? 'bg-[#0E6E5F] text-white'
                        : 'bg-[#ECE8DF] dark:bg-[#223033] text-[#17201E] dark:text-[#E7EFED]'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1.5">
                {s.adminPriceLabel}
              </label>
              <input
                type="number"
                min={0}
                max={1000000}
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder={s.adminTitleLabel}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={180}
              className="w-full h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-4 text-sm"
            />
            <textarea
              rows={2}
              placeholder={s.adminDescLabel}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              maxLength={600}
              className="w-full rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] p-3 text-sm"
            />
            {kind === UploadContentType.COURSE && (
              <>
                <textarea
                  rows={3}
                  placeholder={s.adminInstructionsLabel}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  maxLength={2000}
                  className="w-full rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] p-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={s.adminCategoryLabel}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder={s.adminDurationLabel}
                    value={durationMin}
                    onChange={(e) => setDurationMin(e.target.value)}
                    className="h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm tabular-nums"
                  />
                </div>
              </>
            )}
            <input
              type="text"
              placeholder={s.adminPreviewLabel}
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              maxLength={600}
              className="w-full h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm"
            />
          </div>

          {/* File Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              ref={mainInputRef}
              type="file"
              accept={
                kind === UploadContentType.VIDEO
                  ? 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov'
                  : kind === UploadContentType.PDF
                    ? 'application/pdf,.pdf'
                    : 'image/*'
              }
              onChange={(e) => setMainFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => mainInputRef.current?.click()}
              className={`h-12 rounded-xl border border-dashed text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 px-3 cursor-pointer ${
                mainFile
                  ? 'border-[#0E6E5F] bg-[#CBEAE2]/30 dark:bg-[#114239] text-[#052E27] dark:text-[#B8F0E2]'
                  : 'border-[#CAC4B6] dark:border-[#3B4B4E] text-[#4F5D59] dark:text-[#A5B5B2]'
              }`}
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {mainFile
                  ? `${mainFile.name} (${formatBytes(mainFile.size)})`
                  : kind === UploadContentType.VIDEO
                    ? s.adminPickVideo
                    : kind === UploadContentType.PDF
                      ? s.adminPickPdf
                      : s.adminPickImage}
              </span>
            </button>

            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className={`h-12 rounded-xl border border-dashed text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 px-3 cursor-pointer ${
                coverFile
                  ? 'border-[#0E6E5F] bg-[#CBEAE2]/30 dark:bg-[#114239] text-[#052E27] dark:text-[#B8F0E2]'
                  : 'border-[#CAC4B6] dark:border-[#3B4B4E] text-[#4F5D59] dark:text-[#A5B5B2]'
              }`}
            >
              <span className="truncate">{coverFile ? coverFile.name : s.adminPickImage}</span>
            </button>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#17201E] dark:text-[#E7EFED] cursor-pointer">
            <input
              type="checkbox"
              checked={isAdult}
              onChange={(e) => setIsAdult(e.target.checked)}
              className="w-4 h-4 accent-[#B86B2B]"
            />
            {s.adminAdultSwitch}
          </label>

          {uploadErr && (
            <p className="text-xs text-[#B42318] dark:text-[#FFB4AB]">{uploadErr}</p>
          )}

          {uploading && (
            <div className="w-full h-2.5 rounded-full bg-[#ECE8DF] dark:bg-[#223033] overflow-hidden">
              <div
                className="h-full bg-[#0E6E5F] dark:bg-[#5AD1B8] transition-all duration-200"
                style={{ width: `${uploadPct}%` }}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="w-full h-12 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{s.adminPublishing(uploadPct)}</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>{s.adminPublishBtn}</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* 2. RECEIPTS & PAYMENT REQUISITES TAB */}
      {tab === 'receipts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#17201E] dark:text-[#E7EFED]">
              {s.adminPendingReceiptsTitle}
            </h2>
            {topUpRequests.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-10 text-center">
                <Receipt className="w-8 h-8 text-[#4F5D59]/50 mx-auto mb-2" />
                <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2]">{s.adminNoReceipts}</p>
              </div>
            ) : (
              topUpRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-base text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                        {req.amountKgs.toLocaleString()} {s.currency} · {req.bank}
                      </p>
                      <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">
                        {req.userName || req.userEmail} · {req.senderPhone || '—'}
                      </p>
                      {req.note && (
                        <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1">
                          {req.note}
                        </p>
                      )}
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        req.status === TopUpStatus.APPROVED
                          ? 'text-[#0E6E5F] dark:text-[#5AD1B8]'
                          : req.status === TopUpStatus.REJECTED
                            ? 'text-[#B42318] dark:text-[#FFB4AB]'
                            : 'text-[#B86B2B] dark:text-[#E8A86D]'
                      }`}
                    >
                      {req.status === TopUpStatus.APPROVED
                        ? s.topUpStatusApproved
                        : req.status === TopUpStatus.REJECTED
                          ? s.topUpStatusRejected
                          : s.topUpStatusPending}
                    </span>
                  </div>

                  {req.receiptUrl && (
                    <a
                      href={req.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-2xl overflow-hidden border border-[#E3DED2] dark:border-[#263437] bg-[#F6F4EE] dark:bg-[#0F1617]"
                    >
                      {req.receiptUrl.toLowerCase().endsWith('.pdf') ? (
                        <div className="p-4 flex items-center gap-2 text-sm font-semibold text-[#0E6E5F] dark:text-[#5AD1B8]">
                          <ExternalLink className="w-4 h-4" />
                          <span>PDF чекти ачуу</span>
                        </div>
                      ) : (
                        <img
                          src={req.receiptUrl}
                          alt="Чек"
                          className="w-full max-h-72 object-contain"
                        />
                      )}
                    </a>
                  )}

                  {req.status === TopUpStatus.PENDING && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={processingReqId === req.id}
                        onClick={async () => {
                          setProcessingReqId(req.id);
                          try {
                            await onApproveRequest(req);
                            onNotify(s.adminApprovedToast(req.amountKgs));
                          } finally {
                            setProcessingReqId(null);
                          }
                        }}
                        className="flex-1 h-11 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{s.adminApproveBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={processingReqId === req.id}
                        onClick={async () => {
                          setProcessingReqId(req.id);
                          try {
                            await onRejectRequest(req);
                            onNotify(s.adminRejectedToast);
                          } finally {
                            setProcessingReqId(null);
                          }
                        }}
                        className="flex-1 h-11 rounded-xl bg-[#FEE4E2] dark:bg-[#5C1A16] text-[#B42318] dark:text-[#FFB4AB] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>{s.adminRejectBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSavePay}
            className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 space-y-3 h-fit"
          >
            <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
              {s.adminPaymentConfigTitle}
            </h3>
            <input
              type="text"
              placeholder={s.adminMbankNumber}
              value={mbankNumber}
              onChange={(e) => setMbankNumber(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm tabular-nums"
            />
            <input
              type="text"
              placeholder={s.adminMbankName}
              value={mbankName}
              onChange={(e) => setMbankName(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm"
            />
            <input
              type="text"
              placeholder={s.adminObankNumber}
              value={obankNumber}
              onChange={(e) => setObankNumber(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm tabular-nums"
            />
            <input
              type="text"
              placeholder={s.adminObankName}
              value={obankName}
              onChange={(e) => setObankName(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3 text-sm"
            />
            <textarea
              rows={2}
              placeholder={s.adminPaymentNote}
              value={payNote}
              onChange={(e) => setPayNote(e.target.value)}
              className="w-full rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] p-3 text-sm"
            />
            <button
              type="submit"
              disabled={savingPay}
              className="w-full h-11 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm cursor-pointer"
            >
              {s.adminSaveRequisites}
            </button>
          </form>
        </div>
      )}

      {/* 3. SUPPORT INBOX TAB */}
      {tab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-[520px]">
          <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-3 space-y-2 overflow-y-auto max-h-[640px]">
            {supportThreads.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#4F5D59] dark:text-[#A5B5B2]">
                {s.adminSupportEmpty}
              </div>
            ) : (
              supportThreads.map((th) => {
                const selected = th.id === selectedThreadId;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => onSelectThread(th.id)}
                    className={`w-full rounded-2xl p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#CBEAE2]/55 dark:bg-[#114239]'
                        : 'hover:bg-[#F6F4EE] dark:hover:bg-[#223033]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] truncate">
                        {th.userName || th.userEmail}
                      </p>
                      {(th.unreadForAdmin || th.awaitingFirstReply) && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#B86B2B] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] truncate mt-0.5">
                      {th.lastMessage}
                    </p>
                    <p className="text-[10px] font-semibold mt-1 text-[#B86B2B] dark:text-[#E8A86D]">
                      {th.status === SupportThreadStatus.WAITING_OPERATOR
                        ? s.supportStatusWaiting
                        : s.supportStatusActive}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] flex flex-col overflow-hidden h-[560px]">
            {!activeThread ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-[#4F5D59] dark:text-[#A5B5B2]">
                <Headphones className="w-10 h-10 opacity-40 mb-3" />
                <p className="text-sm">{s.adminSupportSelectHint}</p>
              </div>
            ) : (
              <>
                <div className="px-5 py-3.5 border-b border-[#E3DED2] dark:border-[#263437] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED]">
                      {activeThread.userName || activeThread.userEmail}
                    </p>
                    <p className="text-[11px] text-[#4F5D59] dark:text-[#A5B5B2]">
                      {activeThread.userEmail}
                    </p>
                  </div>
                </div>

                {activeThread.awaitingFirstReply && (
                  <div className="px-5 py-2.5 bg-[#F6DFC9]/60 dark:bg-[#583316]/60 text-xs text-[#3E1F06] dark:text-[#FFDFC2]">
                    {s.adminSupportUnlockHint}
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F4EE]/50 dark:bg-[#0F1617]/50">
                  {selectedThreadMessages.map((msg) => {
                    const isAdminMsg = msg.senderRole === 'ADMIN';
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isAdminMsg ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm space-y-1.5 ${
                            isAdminMsg
                              ? 'bg-[#0E6E5F] text-white'
                              : 'bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] text-[#17201E] dark:text-[#E7EFED]'
                          }`}
                        >
                          <p className="whitespace-pre-line">{msg.text}</p>
                          {msg.attachmentUrl && (
                            <a
                              href={msg.attachmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs underline opacity-90"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Чек</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={handleReply}
                  className="p-3 border-t border-[#E3DED2] dark:border-[#263437] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={s.adminSupportReplyPlaceholder}
                    className="flex-1 h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-4 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="h-11 px-4 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">{s.supportSendBtn}</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* 4. MANAGE CONTENT TAB */}
      {tab === 'manage' && (
        <div className="space-y-4">
          {videos.length === 0 && pdfs.length === 0 && courses.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-10 text-center text-sm text-[#4F5D59]">
              {s.adminManageEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {videos.map((v) => (
                <div
                  key={`v_${v.id}`}
                  className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#B86B2B]">
                      Видео · {v.language} · {v.priceKgs > 0 ? `${v.priceKgs} ${s.currency}` : s.freeBadge}
                    </p>
                    <p className="font-bold text-sm truncate">{v.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteVideo(v)}
                    className="w-9 h-9 rounded-lg text-[#B42318] hover:bg-[#FEE4E2] dark:hover:bg-[#5C1A16] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {pdfs.map((p) => (
                <div
                  key={`p_${p.id}`}
                  className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#0E6E5F]">
                      PDF · {p.language} · {p.priceKgs > 0 ? `${p.priceKgs} ${s.currency}` : s.freeBadge}
                    </p>
                    <p className="font-bold text-sm truncate">{p.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePdf(p)}
                    className="w-9 h-9 rounded-lg text-[#B42318] hover:bg-[#FEE4E2] dark:hover:bg-[#5C1A16] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {courses.map((c) => (
                <div
                  key={`c_${c.id}`}
                  className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#3C6E71]">
                      Курс · {c.language} · {c.priceKgs > 0 ? `${c.priceKgs} ${s.currency}` : s.freeBadge}
                    </p>
                    <p className="font-bold text-sm truncate">{c.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCourse(c)}
                    className="w-9 h-9 rounded-lg text-[#B42318] hover:bg-[#FEE4E2] dark:hover:bg-[#5C1A16] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
