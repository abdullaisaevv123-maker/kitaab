import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { BookOpen, ShieldCheck, Loader2 } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { AppLanguage } from '../types/app';
import { getStrings } from '../i18n/strings';
import { unlockAudio, requestNotificationPermission } from '../lib/notifications';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthScreenProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
}

export function AuthScreen({ language, onChangeLanguage }: AuthScreenProps) {
  const s = getStrings(language);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleSignIn = async () => {
    unlockAudio();
    requestNotificationPermission().catch(() => {});
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setErrorMsg(s.authError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EE] dark:bg-[#0F1617] flex items-center justify-center p-4 lg:p-10">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] shadow-xl">
        {/* Visual Editorial Side */}
        <div className="relative min-h-[260px] lg:min-h-[560px] overflow-hidden bg-[#0E6E5F]">
          <img
            src="/assets/aistudio/img_home_studio_hero_1797951427097_a6a458f7.jpg"
            alt={s.appName}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#052E27]/95 via-[#052E27]/50 to-[#052E27]/25 flex flex-col justify-between p-6 lg:p-10 text-white">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/ic_launcher_art_c67a343f.jpg"
                alt=""
                className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/25"
              />
              <div>
                <p className="font-display font-bold text-lg leading-tight">{s.appName}</p>
                <p className="text-xs text-white/80">{s.homeEyebrow}</p>
              </div>
            </div>
            <div>
              <h1 className="font-display text-2xl lg:text-4xl font-extrabold leading-tight mb-3">
                {s.homeHeroTitle}
              </h1>
              <p className="text-sm lg:text-base text-white/85 leading-relaxed max-w-md">
                {s.homeHeroBody}
              </p>
            </div>
          </div>
        </div>

        {/* Sign-In Side */}
        <div className="p-6 sm:p-8 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-8">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4F5D59] dark:text-[#A5B5B2]">
                <BookOpen className="w-4 h-4 text-[#0E6E5F] dark:text-[#5AD1B8]" />
                <span>{s.builtInBannerMeta}</span>
              </div>
              <div className="flex items-center rounded-xl bg-[#ECE8DF] dark:bg-[#223033] p-1">
                {([AppLanguage.KY, AppLanguage.RU, AppLanguage.UZ] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLanguage(code)}
                    className={`px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === code
                        ? 'bg-white dark:bg-[#172123] text-[#0E6E5F] dark:text-[#5AD1B8] shadow-sm'
                        : 'text-[#4F5D59] dark:text-[#A5B5B2]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <h2 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED] mb-3">
              {s.authWelcomeTitle}
            </h2>
            <p className="text-sm lg:text-base text-[#4F5D59] dark:text-[#A5B5B2] leading-relaxed mb-8">
              {s.authWelcomeBody}
            </p>

            {errorMsg && (
              <div className="mb-5 rounded-2xl bg-[#FEE4E2] dark:bg-[#5C1A16] px-4 py-3 text-sm text-[#B42318] dark:text-[#FFB4AB]">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full h-13 rounded-2xl bg-[#0E6E5F] hover:bg-[#0B5A4D] disabled:opacity-70 text-white font-semibold text-sm lg:text-base flex items-center justify-center gap-3 shadow-md shadow-[#0E6E5F]/20 transition-all active:scale-[0.99] cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{s.authLoading}</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>{s.authGoogleButton}</span>
                </>
              )}
            </button>

            <div className="mt-3">
              <PWAInstallButton language={language} variant="subtle" />
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E3DED2] dark:border-[#263437] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0E6E5F] dark:text-[#5AD1B8] shrink-0 mt-0.5" />
            <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] leading-relaxed">
              {s.authNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
