import { useState } from 'react';
import { Lock, Loader2, Wallet, X } from 'lucide-react';
import { AppLanguage, PaywallTarget } from '../types/app';
import { getStrings } from '../i18n/strings';

interface PurchasePaywallSheetProps {
  language: AppLanguage;
  target: PaywallTarget;
  balance: number;
  onClose: () => void;
  onOpenTopUp: () => void;
  onConfirmPurchase: (target: PaywallTarget) => Promise<void>;
}

export function PurchasePaywallSheet({
  language,
  target,
  balance,
  onClose,
  onOpenTopUp,
  onConfirmPurchase,
}: PurchasePaywallSheetProps) {
  const s = getStrings(language);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canAfford = balance >= target.priceKgs;

  const handleBuy = async () => {
    setError('');
    setBusy(true);
    try {
      await onConfirmPurchase(target);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : s.paywallPurchaseErr);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F6DFC9] dark:bg-[#583316] text-[#B86B2B] dark:text-[#E8A86D] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl hover:bg-[#ECE8DF] dark:hover:bg-[#223033] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-[#17201E] dark:text-[#E7EFED]">
            {s.paywallTitle}
          </h2>
          <p className="font-semibold text-sm text-[#0E6E5F] dark:text-[#5AD1B8] mt-1">
            {target.title}
          </p>
          {target.previewText && (
            <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-2 leading-relaxed">
              {target.previewText}
            </p>
          )}
          <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mt-3">
            {s.paywallBody(target.priceKgs)}
          </p>
        </div>

        <div className="rounded-xl bg-[#F6F4EE] dark:bg-[#0F1617] px-4 py-3 flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-[#4F5D59] dark:text-[#A5B5B2]">
            <Wallet className="w-4 h-4" />
            {s.walletBalanceLabel}
          </span>
          <span className="text-[#17201E] dark:text-[#E7EFED] tabular-nums">
            {balance.toLocaleString()} {s.currency}
          </span>
        </div>

        {!canAfford && (
          <p className="text-xs text-[#B86B2B] dark:text-[#E8A86D]">{s.paywallInsufficient}</p>
        )}
        {error && <p className="text-xs text-[#B42318] dark:text-[#FFB4AB]">{error}</p>}

        {canAfford ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleBuy}
            className="w-full h-12 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : s.paywallBuyBtn(target.priceKgs)}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTopUp();
            }}
            className="w-full h-12 rounded-xl bg-[#B86B2B] hover:bg-[#9C5A23] text-white font-semibold text-sm cursor-pointer"
          >
            {s.walletTopUpBtn}
          </button>
        )}
      </div>
    </div>
  );
}
