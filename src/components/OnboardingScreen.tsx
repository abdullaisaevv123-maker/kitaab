import { useState } from 'react';
import { ArrowRight, Check, Globe, MapPin, User } from 'lucide-react';
import { AppLanguage, UserPrefs } from '../types/app';
import { getStrings } from '../i18n/strings';

interface OnboardingScreenProps {
  initialPrefs: UserPrefs;
  googleName: string;
  onComplete: (updated: Partial<UserPrefs>) => Promise<void>;
}

const LANG_OPTIONS: { code: AppLanguage; label: string; sub: string }[] = [
  { code: AppLanguage.KY, label: 'Кыргызча', sub: 'Негизги тил' },
  { code: AppLanguage.RU, label: 'Русский', sub: 'Русская версия' },
  { code: AppLanguage.UZ, label: "O'zbekcha", sub: "O'zbek tili" },
];

export function OnboardingScreen({ initialPrefs, googleName, onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState<AppLanguage>(initialPrefs.language || AppLanguage.KY);
  const [displayName, setDisplayName] = useState(initialPrefs.displayName || googleName || '');
  const [ageStr, setAgeStr] = useState(initialPrefs.age > 0 ? String(initialPrefs.age) : '');
  const [country, setCountry] = useState(initialPrefs.country || 'Кыргызстан');
  const [region, setRegion] = useState(initialPrefs.region || '');
  const [city, setCity] = useState(initialPrefs.city || '');
  const [address, setAddress] = useState(initialPrefs.address || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const s = getStrings(language);
  const parsedAge = Number.parseInt(ageStr, 10);
  const hasValidAge = !Number.isNaN(parsedAge) && parsedAge >= 10 && parsedAge <= 120;

  const handleNext = () => {
    setError('');
    if (step === 2) {
      if (!displayName.trim()) {
        setError(s.onboardNameErr);
        return;
      }
      if (!hasValidAge) {
        setError(s.onboardAgeErr);
        return;
      }
    }
    setStep((prev) => Math.min(3, prev + 1));
  };

  const handleFinish = async (skipLocation: boolean) => {
    setSaving(true);
    try {
      await onComplete({
        language,
        displayName: displayName.trim().slice(0, 80),
        age: hasValidAge ? parsedAge : 18,
        country: skipLocation ? '' : country.trim().slice(0, 80),
        region: skipLocation ? '' : region.trim().slice(0, 80),
        city: skipLocation ? '' : city.trim().slice(0, 80),
        address: skipLocation ? '' : address.trim().slice(0, 160),
        onboardingCompleted: true,
        disclaimerAccepted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EE] dark:bg-[#0F1617] flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 sm:p-8 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
            {s.onboardStep(step, 3)}
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i <= step ? 'w-7 bg-[#0E6E5F] dark:bg-[#5AD1B8]' : 'w-3 bg-[#E3DED2] dark:bg-[#263437]'
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div>
            <div className="w-11 h-11 rounded-2xl bg-[#CBEAE2] dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#17201E] dark:text-[#E7EFED] mb-2">
              {s.onboardLangTitle}
            </h2>
            <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mb-6">{s.onboardLangSub}</p>
            <div className="space-y-3 mb-7">
              {LANG_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`w-full rounded-2xl p-4 border text-left flex items-center justify-between transition-all cursor-pointer ${
                      active
                        ? 'border-[#0E6E5F] dark:border-[#5AD1B8] bg-[#CBEAE2]/35 dark:bg-[#114239]/50'
                        : 'border-[#E3DED2] dark:border-[#263437] hover:bg-[#ECE8DF]/50 dark:hover:bg-[#223033]/50'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#17201E] dark:text-[#E7EFED]">{opt.label}</p>
                      <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{opt.sub}</p>
                    </div>
                    {active && <Check className="w-5 h-5 text-[#0E6E5F] dark:text-[#5AD1B8]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="w-11 h-11 rounded-2xl bg-[#CBEAE2] dark:bg-[#114239] text-[#0E6E5F] dark:text-[#5AD1B8] flex items-center justify-center mb-4">
              <User className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#17201E] dark:text-[#E7EFED] mb-2">
              {s.onboardIdentityTitle}
            </h2>
            <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mb-6">{s.onboardIdentitySub}</p>

            <div className="space-y-4 mb-5">
              <div>
                <label className="block text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1.5">
                  {s.onboardNameLabel}
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={80}
                  className="w-full h-12 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-4 text-sm text-[#17201E] dark:text-[#E7EFED] focus:outline-none focus:border-[#0E6E5F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] mb-1.5">
                  {s.onboardAgeLabel}
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={ageStr}
                  onChange={(e) => setAgeStr(e.target.value)}
                  className="w-full h-12 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-4 text-sm text-[#17201E] dark:text-[#E7EFED] tabular-nums focus:outline-none focus:border-[#0E6E5F]"
                />
              </div>
            </div>

            {hasValidAge && (
              <p
                className={`text-xs rounded-xl px-3.5 py-2.5 mb-4 ${
                  parsedAge >= 18
                    ? 'bg-[#CBEAE2]/50 dark:bg-[#114239] text-[#052E27] dark:text-[#B8F0E2]'
                    : 'bg-[#F6DFC9]/70 dark:bg-[#583316] text-[#3E1F06] dark:text-[#FFDFC2]'
                }`}
              >
                {parsedAge >= 18 ? s.onboardAdultNotice : s.onboardMinorNotice}
              </p>
            )}
            {error && <p className="text-xs text-[#B42318] dark:text-[#FFB4AB] mb-4">{error}</p>}
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="w-11 h-11 rounded-2xl bg-[#F6DFC9] dark:bg-[#583316] text-[#B86B2B] dark:text-[#E8A86D] flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <h2 className="font-display text-2xl font-bold text-[#17201E] dark:text-[#E7EFED]">
                {s.onboardLocationTitle}
              </h2>
              <span className="text-xs text-[#4F5D59] dark:text-[#A5B5B2]">{s.onboardOptional}</span>
            </div>
            <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mb-6">{s.onboardLocationSub}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <input
                type="text"
                placeholder={s.onboardCountryLabel}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                maxLength={80}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
              />
              <input
                type="text"
                placeholder={s.onboardRegionLabel}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                maxLength={80}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
              />
              <input
                type="text"
                placeholder={s.onboardCityLabel}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                maxLength={80}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
              />
              <input
                type="text"
                placeholder={s.onboardAddressLabel}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={160}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((prev) => prev - 1)}
              className="h-12 px-5 rounded-xl bg-[#ECE8DF] dark:bg-[#223033] text-[#17201E] dark:text-[#E7EFED] font-semibold text-sm cursor-pointer"
            >
              {s.back}
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 h-12 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{s.onboardNext}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex-1 flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleFinish(true)}
                className="h-12 px-4 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] text-sm font-semibold text-[#4F5D59] dark:text-[#A5B5B2] cursor-pointer whitespace-nowrap"
              >
                {s.onboardSkip}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleFinish(false)}
                className="flex-1 h-12 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm cursor-pointer"
              >
                {s.onboardFinish}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
