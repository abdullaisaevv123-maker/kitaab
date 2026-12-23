import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { AppLanguage, SharedPdfItem } from '../types/app';
import { getStrings } from '../i18n/strings';

interface PdfViewerModalProps {
  pdf: SharedPdfItem;
  language: AppLanguage;
  onClose: () => void;
}

export function PdfViewerModal({ pdf, language, onClose }: PdfViewerModalProps) {
  const s = getStrings(language);

  return (
    <div className="fixed inset-0 z-50 bg-[#0F1617] flex flex-col">
      <header className="h-14 px-4 bg-[#172123] border-b border-[#263437] text-white flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-sm font-semibold hover:bg-white/10 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{s.back}</span>
        </button>
        <p className="font-bold text-sm truncate">{pdf.title}</p>
        <div className="flex items-center gap-2">
          <a
            href={pdf.secureUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{s.open}</span>
          </a>
          <a
            href={pdf.secureUrl}
            download
            className="h-9 px-3 rounded-lg bg-[#0E6E5F] hover:bg-[#0B5A4D] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{s.downloadPdfBtn}</span>
          </a>
        </div>
      </header>
      <div className="flex-1 bg-[#223033]">
        <iframe
          src={pdf.secureUrl}
          title={pdf.title}
          className="w-full h-full border-0 bg-white"
        />
      </div>
    </div>
  );
}
