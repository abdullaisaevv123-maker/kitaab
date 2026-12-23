import { useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { AppLanguage } from '../types/app';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  language: AppLanguage;
  variant?: 'sidebar' | 'card' | 'subtle';
}

const COPY: Record<
  AppLanguage,
  {
    button: string;
    subtitle: string;
    modalTitle: string;
    iosIntro: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    androidIntro: string;
    androidStep1: string;
    androidStep2: string;
    androidStep3: string;
    close: string;
  }
> = {
  [AppLanguage.KY]: {
    button: 'Телефонго орнотуу',
    subtitle: 'Башкы экранга тиркеме катары кошуңуз',
    modalTitle: '«Машыгуу» тиркемесин орнотуу',
    iosIntro: 'iPhone / iPad (Safari):',
    iosStep1: 'Төмөндөгү «Поделиться» (Share) белгисин басыңыз.',
    iosStep2: 'Ылдый жылдырып «На экран «Домой»» (Add to Home Screen) тандаңыз.',
    iosStep3: 'Жогору жактагы «Добавить» баскычын басыңыз.',
    androidIntro: 'Android / Chrome:',
    androidStep1: 'Оң жогору бурчтагы ⋮ (меню) белгисин басыңыз.',
    androidStep2: '«Установить приложение» же «Башкы экранга кошуу» тандаңыз.',
    androidStep3: '«Орнотуу» баскычын басып ырастаңыз.',
    close: 'Түшүндүм',
  },
  [AppLanguage.RU]: {
    button: 'Установить на телефон',
    subtitle: 'Добавить на главный экран как приложение',
    modalTitle: 'Установка приложения «Машыгуу»',
    iosIntro: 'iPhone / iPad (Safari):',
    iosStep1: 'Нажмите кнопку «Поделиться» (Share) в панели Safari.',
    iosStep2: 'Прокрутите вниз и выберите «На экран «Домой»».',
    iosStep3: 'Нажмите «Добавить» в правом верхнем углу.',
    androidIntro: 'Android / Chrome:',
    androidStep1: 'Нажмите ⋮ (меню) в правом верхнем углу браузера.',
    androidStep2: 'Выберите «Установить приложение» или «Добавить на главный экран».',
    androidStep3: 'Подтвердите нажатием «Установить».',
    close: 'Понятно',
  },
  [AppLanguage.UZ]: {
    button: 'Telefonga o‘rnatish',
    subtitle: 'Bosh ekranga ilova sifatida qo‘shish',
    modalTitle: '«Mashyguu» ilovasini o‘rnatish',
    iosIntro: 'iPhone / iPad (Safari):',
    iosStep1: 'Safari panelidagi «Ulashish» (Share) tugmasini bosing.',
    iosStep2: 'Pastga tushib «Bosh ekranga qo‘shish» ni tanlang.',
    iosStep3: 'Yuqori o‘ng burchakdagi «Qo‘shish» ni bosing.',
    androidIntro: 'Android / Chrome:',
    androidStep1: 'Brauzer yuqorisidagi ⋮ (menyu) tugmasini bosing.',
    androidStep2: '«Ilovani o‘rnatish» yoki «Bosh ekranga qo‘shish» ni tanlang.',
    androidStep3: '«O‘rnatish» tugmasini bosib tasdiqlang.',
    close: 'Tushundim',
  },
};

export function PWAInstallButton({ language, variant = 'card' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const t = COPY[language] ?? COPY[AppLanguage.KY];

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'sidebar' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full h-11 px-3.5 rounded-xl border border-[#0E6E5F]/25 dark:border-[#5AD1B8]/30 bg-[#CBEAE2]/35 dark:bg-[#114239]/50 text-[#052E27] dark:text-[#CBEAE2] hover:bg-[#CBEAE2]/60 dark:hover:bg-[#114239] text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0 text-[#0E6E5F] dark:text-[#5AD1B8]" />
          <span className="truncate">{t.button}</span>
        </button>
      )}

      {variant === 'card' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full rounded-xl bg-[#CBEAE2]/45 dark:bg-[#114239]/60 border border-[#0E6E5F]/25 dark:border-[#5AD1B8]/25 hover:border-[#0E6E5F] px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-[#0E6E5F] text-white flex items-center justify-center shrink-0">
            <Download className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#17201E] dark:text-[#E7EFED] truncate">
              {t.button}
            </p>
            <p className="text-[11px] text-[#4F5D59] dark:text-[#A5B5B2] truncate">{t.subtitle}</p>
          </div>
        </button>
      )}

      {variant === 'subtle' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full h-11 rounded-2xl border border-[#E3DED2] dark:border-[#263437] bg-[#F6F4EE] dark:bg-[#0F1617] hover:border-[#0E6E5F] text-[#17201E] dark:text-[#E7EFED] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4 text-[#0E6E5F] dark:text-[#5AD1B8] shrink-0" />
          <span>{t.button}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Машыгуу"
                  className="w-11 h-11 rounded-2xl shrink-0"
                />
                <div>
                  <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
                    {t.modalTitle}
                  </h3>
                  <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5">
                    {isIOS ? t.iosIntro : t.androidIntro}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4F5D59] hover:bg-[#ECE8DF] dark:hover:bg-[#223033] cursor-pointer shrink-0"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm text-[#17201E] dark:text-[#E7EFED]">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0">
                    <Share className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5 leading-snug">{t.iosStep1}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5 leading-snug">{t.iosStep2}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0 font-bold text-xs">
                    3
                  </span>
                  <span className="pt-0.5 leading-snug">{t.iosStep3}</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-[#17201E] dark:text-[#E7EFED]">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0">
                    <MoreVertical className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5 leading-snug">{t.androidStep1}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5 leading-snug">{t.androidStep2}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#CBEAE2]/60 dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center shrink-0 font-bold text-xs">
                    3
                  </span>
                  <span className="pt-0.5 leading-snug">{t.androidStep3}</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-11 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
