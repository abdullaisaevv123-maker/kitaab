import { ExerciseId } from '../types/app';

export function ExerciseDiagram({ id }: { id: ExerciseId }) {
  if (id === ExerciseId.WARMUP) {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-16" aria-hidden="true">
        <rect x="8" y="8" width="104" height="56" rx="14" className="fill-[#CBEAE2]/60 dark:fill-[#114239]" />
        <path
          d="M28 46 Q40 28 52 46 T76 46 T96 46"
          fill="none"
          stroke="#B86B2B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M36 28 Q42 18 48 28 M58 24 Q64 14 70 24 M78 28 Q84 18 90 28"
          fill="none"
          stroke="#0E6E5F"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === ExerciseId.STRETCH) {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-16" aria-hidden="true">
        <rect x="8" y="8" width="104" height="56" rx="14" className="fill-[#D5E6E8]/70 dark:fill-[#204245]" />
        <line x1="28" y1="36" x2="92" y2="36" stroke="#0E6E5F" strokeWidth="3.5" strokeLinecap="round" />
        <polyline points="38,26 26,36 38,46" fill="none" stroke="#0E6E5F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="82,26 94,36 82,46" fill="none" stroke="#B86B2B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="60" cy="36" r="6" fill="#0E6E5F" />
      </svg>
    );
  }
  if (id === ExerciseId.JELQ) {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-16" aria-hidden="true">
        <rect x="8" y="8" width="104" height="56" rx="14" className="fill-[#F6DFC9]/65 dark:fill-[#583316]/70" />
        <circle cx="44" cy="36" r="14" fill="none" stroke="#B86B2B" strokeWidth="4" />
        <path d="M62 36 H92" stroke="#0E6E5F" strokeWidth="3.5" strokeLinecap="round" />
        <polyline points="82,26 94,36 82,46" fill="none" stroke="#0E6E5F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-full h-16" aria-hidden="true">
      <rect x="8" y="8" width="104" height="56" rx="14" className="fill-[#CBEAE2]/60 dark:fill-[#114239]" />
      <circle cx="60" cy="36" r="20" fill="none" stroke="#0E6E5F" strokeWidth="2.5" strokeDasharray="5 4" />
      <circle cx="60" cy="36" r="11" fill="#0E6E5F" opacity="0.2" />
      <circle cx="60" cy="36" r="6" fill="#B86B2B" />
    </svg>
  );
}
