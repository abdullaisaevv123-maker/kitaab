import { BellRing, CheckCircle2, AlertCircle, X, MessageSquare } from 'lucide-react';
import type { LoudAlertKind } from '../lib/notifications';

export interface ActiveAlert {
  id: string;
  title: string;
  body: string;
  kind: LoudAlertKind;
}

interface AlertBannerProps {
  alert: ActiveAlert | null;
  onDismiss: () => void;
}

export function AlertBanner({ alert, onDismiss }: AlertBannerProps) {
  if (!alert) return null;

  const isApproved = alert.kind === 'approved';
  const isRejected = alert.kind === 'rejected';
  const isMessage = alert.kind === 'message';

  const bgClass = isApproved
    ? 'bg-[#0E6E5F] text-white border-[#5AD1B8]/40'
    : isRejected
      ? 'bg-[#B42318] text-white border-[#FFB4AB]/40'
      : isMessage
        ? 'bg-[#172123] text-white border-[#5AD1B8]/40'
        : 'bg-[#B86B2B] text-white border-[#F6DFC9]/40';

  const Icon = isApproved
    ? CheckCircle2
    : isRejected
      ? AlertCircle
      : isMessage
        ? MessageSquare
        : BellRing;

  return (
    <div className="fixed top-4 left-4 right-4 z-[90] flex justify-center pointer-events-none">
      <div
        role="alert"
        className={`pointer-events-auto max-w-md w-full rounded-2xl border px-4 py-3.5 shadow-2xl flex items-start gap-3 animate-alert-pulse ${bgClass}`}
      >
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm leading-tight">{alert.title}</p>
          <p className="text-xs text-white/90 mt-1 leading-snug">{alert.body}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Жабуу"
          className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
