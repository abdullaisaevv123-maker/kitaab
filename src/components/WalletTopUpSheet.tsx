import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Headphones,
  Image as ImageIcon,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  PaymentSettings,
  TopUpBank,
  TopUpRequestItem,
  TopUpStatus,
} from '../types/app';
import { getStrings } from '../i18n/strings';
import { uploadMediaFile } from '../lib/upload';

interface WalletTopUpSheetProps {
  language: AppLanguage;
  balance: number;
  paymentSettings: PaymentSettings;
  userRequests: TopUpRequestItem[];
  onClose: () => void;
  onGoSupport: () => void;
  onSubmitReceipt: (payload: {
    bank: TopUpBank;
    amountKgs: number;
    senderPhone: string;
    note: string;
    receiptUrl: string;
  }) => Promise<void>;
}

export function WalletTopUpSheet({
  language,
  balance,
  paymentSettings,
  userRequests,
  onClose,
  onGoSupport,
  onSubmitReceipt,
}: WalletTopUpSheetProps) {
  const s = getStrings(language);
  const fileRef = useRef<HTMLInputElement>(null);

  const hasPending = userRequests.some((r) => r.status === TopUpStatus.PENDING);

  const [bank, setBank] = useState<TopUpBank>(TopUpBank.MBANK);
  const [amountStr, setAmountStr] = useState('250');
  const [senderPhone, setSenderPhone] = useState('');
  const [note, setNote] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const targetNumber =
    bank === TopUpBank.MBANK ? paymentSettings.mbankNumber : paymentSettings.obankNumber;
  const targetName =
    bank === TopUpBank.MBANK ? paymentSettings.mbankName : paymentSettings.obankName;

  const handleCopy = async () => {
    if (!targetNumber) return;
    try {
      await navigator.clipboard.writeText(targetNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasPending || justSubmitted) return;
    setError('');
    const amount = Number.parseInt(amountStr, 10);
    if (Number.isNaN(amount) || amount < 10 || amount > 500000) {
      setError(s.topUpInvalidAmount);
      return;
    }
    if (!receiptFile) {
      setError(s.topUpAttachReceiptBtn);
      return;
    }

    setSubmitting(true);
    try {
      const uploaded = await uploadMediaFile(receiptFile, 'receipt', (p) => setUploadPct(p));
      await onSubmitReceipt({
        bank,
        amountKgs: amount,
        senderPhone: senderPhone.trim().slice(0, 80),
        note: note.trim().slice(0, 500),
        receiptUrl: uploaded.url,
      });
      setJustSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : s.adminUploadError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#17201E] dark:text-[#E7EFED]">
              {s.topUpTitle}
            </h2>
            <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5 tabular-nums">
              {s.walletBalanceLabel}: {balance.toLocaleString()} {s.currency}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="w-9 h-9 rounded-xl hover:bg-[#ECE8DF] dark:hover:bg-[#223033] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Anti-spam pending receipt lock */}
        {hasPending || justSubmitted ? (
          <div className="rounded-2xl bg-[#F6DFC9]/70 dark:bg-[#583316]/60 border border-[#B86B2B]/40 p-5 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#B86B2B] text-white flex items-center justify-center mx-auto">
              {justSubmitted ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <h3 className="font-display font-bold text-base text-[#3E1F06] dark:text-[#FFDFC2]">
              {justSubmitted ? s.topUpReceiptSentTitle : s.topUpPendingLockTitle}
            </h3>
            <p className="text-sm text-[#3E1F06]/90 dark:text-[#FFDFC2]/90 leading-relaxed">
              {s.topUpPendingLockBody}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoSupport();
              }}
              className="w-full h-11 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
              <span>{s.topUpGoSupportBtn}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Bank selector */}
            <div className="grid grid-cols-2 gap-2">
              {([TopUpBank.MBANK, TopUpBank.OBANK] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBank(b)}
                  className={`h-11 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                    bank === b
                      ? 'bg-[#0E6E5F] text-white border-[#0E6E5F]'
                      : 'bg-[#F6F4EE] dark:bg-[#0F1617] border-[#E3DED2] dark:border-[#263437] text-[#17201E] dark:text-[#E7EFED]'
                  }`}
                >
                  {b === TopUpBank.MBANK ? 'MBank' : 'O!Bank'}
                </button>
              ))}
            </div>

            {/* Requisites box */}
            <div className="rounded-2xl bg-[#F6F4EE] dark:bg-[#0F1617] border border-[#E3DED2] dark:border-[#263437] p-4">
              <p className="text-[11px] font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1">
                {s.topUpRequisitesTitle}
              </p>
              {targetNumber ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-extrabold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                      {targetNumber}
                    </p>
                    {targetName && (
                      <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{targetName}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="h-9 px-3 rounded-lg bg-[#CBEAE2] dark:bg-[#114239] text-[#052E27] dark:text-[#B8F0E2] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? s.topUpCopied : s.topUpCopyBtn}</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">
                  {s.topUpRequisitesEmpty}
                </p>
              )}
              {paymentSettings.note && (
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-2 pt-2 border-t border-[#E3DED2] dark:border-[#263437]">
                  {paymentSettings.note}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="number"
                min={10}
                max={500000}
                placeholder={s.topUpAmountLabel}
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm tabular-nums focus:outline-none focus:border-[#0E6E5F]"
              />
              <input
                type="text"
                placeholder={s.topUpSenderPhoneLabel}
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                maxLength={80}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
              />
            </div>

            <input
              type="text"
              placeholder={s.topUpNoteLabel}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              className="w-full h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
            />

            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={`w-full h-12 rounded-xl border border-dashed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                receiptFile
                  ? 'border-[#0E6E5F] bg-[#CBEAE2]/30 dark:bg-[#114239]/50 text-[#052E27] dark:text-[#B8F0E2]'
                  : 'border-[#CAC4B6] dark:border-[#3B4B4E] text-[#4F5D59] dark:text-[#A5B5B2]'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span className="truncate max-w-[260px]">
                {receiptFile ? `${s.topUpReceiptAttached}: ${receiptFile.name}` : s.topUpAttachReceiptBtn}
              </span>
            </button>

            {error && <p className="text-xs text-[#B42318] dark:text-[#FFB4AB]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{uploadPct}%</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{s.topUpSubmitBtn}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* History */}
        {userRequests.length > 0 && (
          <div className="pt-3 border-t border-[#E3DED2] dark:border-[#263437] space-y-2">
            <p className="text-xs font-bold text-[#4F5D59] dark:text-[#A5B5B2]">
              {s.topUpHistoryTitle}
            </p>
            {userRequests.slice(0, 5).map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 text-xs py-2 border-b last:border-b-0 border-[#E3DED2]/60 dark:border-[#263437]/60"
              >
                <div>
                  <span className="font-bold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                    {r.amountKgs} {s.currency}
                  </span>
                  <span className="text-[#4F5D59] dark:text-[#A5B5B2]"> · {r.bank}</span>
                </div>
                <span
                  className={`font-semibold ${
                    r.status === TopUpStatus.APPROVED
                      ? 'text-[#0E6E5F] dark:text-[#5AD1B8]'
                      : r.status === TopUpStatus.REJECTED
                        ? 'text-[#B42318] dark:text-[#FFB4AB]'
                        : 'text-[#B86B2B] dark:text-[#E8A86D]'
                  }`}
                >
                  {r.status === TopUpStatus.APPROVED
                    ? s.topUpStatusApproved
                    : r.status === TopUpStatus.REJECTED
                      ? s.topUpStatusRejected
                      : s.topUpStatusPending}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
