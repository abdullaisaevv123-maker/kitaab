import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  Wind,
} from 'lucide-react';
import {
  BreathingPhase,
  MeasurementItem,
  SharedCourseItem,
  UploadContentType,
  UserPrefs,
  completedDayKey,
  purchaseKeyFor,
} from '../types/app';
import { getStrings } from '../i18n/strings';
import {
  FULL_SESSION_MINUTES,
  TOTAL_SCHEDULED_DAYS,
  breathingLabel,
  dayShortNames,
  getExercises,
  getWeeks,
} from '../data/programContent';
import { ExerciseDiagram } from './ExerciseDiagram';
import { playLoudAlertSound, triggerVibration } from '../lib/notifications';

interface TrainingScreenProps {
  prefs: UserPrefs;
  isAdmin: boolean;
  courses: SharedCourseItem[];
  ownedKeys: Set<string>;
  completedDays: Set<string>;
  measurements: MeasurementItem[];
  onToggleDay: (weekNumber: number, dayIndex: number) => void;
  onAddMeasurement: (lengthCm: number, girthCm: number, note: string) => Promise<void>;
  onDeleteMeasurement: (id: string) => Promise<void>;
  onUnlockCourse: (course: SharedCourseItem) => void;
  onDeleteCourse?: (course: SharedCourseItem) => void;
}

type SegTab = 'exercises' | 'courses' | 'schedule' | 'journal';

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TrainingScreen({
  prefs,
  isAdmin,
  courses,
  ownedKeys,
  completedDays,
  measurements,
  onToggleDay,
  onAddMeasurement,
  onDeleteMeasurement,
  onUnlockCourse,
  onDeleteCourse,
}: TrainingScreenProps) {
  const s = getStrings(prefs.language);
  const exercises = getExercises(prefs.language);
  const weeks = getWeeks(prefs.language);
  const days = dayShortNames(prefs.language);

  const [seg, setSeg] = useState<SegTab>('exercises');
  const [expandedEx, setExpandedEx] = useState<string | null>(exercises[0]?.id || null);

  // Timer state
  const [timerOpen, setTimerOpen] = useState(false);
  const [isBreathing, setIsBreathing] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(exercises[0].durationMinutes * 60);
  const [running, setRunning] = useState(false);
  const [autoChain, setAutoChain] = useState(true);
  const [breathPhase, setBreathPhase] = useState<BreathingPhase>(BreathingPhase.INHALE);
  const [breathSec, setBreathSec] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);

  // Measurement form
  const [lenInput, setLenInput] = useState('');
  const [girthInput, setGirthInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [formErr, setFormErr] = useState('');
  const [savingMeasure, setSavingMeasure] = useState(false);

  useEffect(() => {
    if (!timerOpen || !running) return;
    const id = window.setInterval(() => {
      if (isBreathing) {
        setBreathSec((prev) => {
          if (prev > 1) return prev - 1;
          setBreathPhase((p) => {
            if (p === BreathingPhase.INHALE) {
              setBreathSec(7);
              return BreathingPhase.HOLD;
            }
            if (p === BreathingPhase.HOLD) {
              setBreathSec(8);
              return BreathingPhase.EXHALE;
            }
            setBreathCycles((c) => c + 1);
            setBreathSec(4);
            return BreathingPhase.INHALE;
          });
          return prev;
        });
      } else {
        setSecondsLeft((prev) => {
          if (prev > 1) return prev - 1;
          playLoudAlertSound('timer', prefs.soundEnabled);
          triggerVibration('timer', prefs.vibrationEnabled);
          if (autoChain && stepIdx < exercises.length - 1) {
            const next = stepIdx + 1;
            setStepIdx(next);
            return exercises[next].durationMinutes * 60;
          }
          setRunning(false);
          return 0;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerOpen, running, isBreathing, autoChain, stepIdx, exercises, prefs.soundEnabled, prefs.vibrationEnabled]);

  const openStepTimer = (idx: number, breathing = false) => {
    setIsBreathing(breathing);
    setStepIdx(idx);
    setSecondsLeft(exercises[idx].durationMinutes * 60);
    setBreathPhase(BreathingPhase.INHALE);
    setBreathSec(4);
    setBreathCycles(0);
    setRunning(false);
    setTimerOpen(true);
  };

  const handleSaveMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr('');
    const len = Number.parseFloat(lenInput.replace(',', '.'));
    const girth = Number.parseFloat(girthInput.replace(',', '.'));
    if (Number.isNaN(len) || Number.isNaN(girth) || len <= 0 || len > 50 || girth <= 0 || girth > 40) {
      setFormErr(s.invalidNumber);
      return;
    }
    setSavingMeasure(true);
    try {
      await onAddMeasurement(len, girth, noteInput.trim().slice(0, 400));
      setLenInput('');
      setGirthInput('');
      setNoteInput('');
    } finally {
      setSavingMeasure(false);
    }
  };

  const currentBreath = breathingLabel(breathPhase, prefs.language);
  const progressPct = Math.min(100, Math.round((completedDays.size / TOTAL_SCHEDULED_DAYS) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#17201E] dark:text-[#E7EFED]">
          {s.trainingTitle}
        </h1>
        <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{s.trainingSub}</p>
      </div>

      {/* Segmented Navigation */}
      <div className="grid grid-cols-4 rounded-2xl bg-[#ECE8DF] dark:bg-[#223033] p-1 gap-1">
        {(
          [
            ['exercises', s.segExercises],
            ['courses', s.segCourses],
            ['schedule', s.segSchedule],
            ['journal', s.segJournal],
          ] as [SegTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSeg(key)}
            className={`h-10 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              seg === key
                ? 'bg-white dark:bg-[#172123] text-[#0E6E5F] dark:text-[#5AD1B8] shadow-sm'
                : 'text-[#4F5D59] dark:text-[#A5B5B2]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Exercises */}
      {seg === 'exercises' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => openStepTimer(0, false)}
              className="rounded-3xl bg-[#0E6E5F] text-white p-5 text-left flex items-center justify-between gap-4 hover:bg-[#0B5A4D] transition-colors cursor-pointer"
            >
              <div>
                <p className="font-display font-bold text-lg">{s.fullSessionTitle}</p>
                <p className="text-xs text-white/85 mt-1 tabular-nums">{s.fullSessionSub}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Timer className="w-6 h-6" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => openStepTimer(0, true)}
              className="rounded-3xl bg-[#B86B2B] text-white p-5 text-left flex items-center justify-between gap-4 hover:bg-[#9C5A23] transition-colors cursor-pointer"
            >
              <div>
                <p className="font-display font-bold text-lg">{s.breathingTitle}</p>
                <p className="text-xs text-white/85 mt-1">{s.breathingSub}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Wind className="w-6 h-6" />
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exercises.map((ex, idx) => {
              const isOpen = expandedEx === ex.id;
              return (
                <div
                  key={ex.id}
                  className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 flex flex-col justify-between"
                >
                  <div>
                    <ExerciseDiagram id={ex.id} />
                    <button
                      type="button"
                      onClick={() => setExpandedEx(isOpen ? null : ex.id)}
                      className="w-full mt-4 flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
                          {ex.durationMinutes} {s.minShort} · {ex.levelRange}
                        </p>
                        <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
                          {ex.title}
                        </h3>
                      </div>
                      {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{ex.summary}</p>
                    {isOpen && (
                      <div className="mt-3 pt-3 border-t border-[#E3DED2] dark:border-[#263437] space-y-2">
                        <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#17201E] dark:text-[#E7EFED]">
                          {ex.steps.map((st, i) => (
                            <li key={i} className="leading-relaxed">{st}</li>
                          ))}
                        </ol>
                        <p className="text-xs text-[#B86B2B] dark:text-[#E8A86D] pt-1">{ex.tip}</p>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openStepTimer(idx, false)}
                    className="mt-4 h-10 rounded-xl bg-[#ECE8DF] dark:bg-[#223033] hover:bg-[#0E6E5F] hover:text-white text-[#17201E] dark:text-[#E7EFED] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {s.openTimerBtn(ex.durationMinutes)}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Courses */}
      {seg === 'courses' && (
        <div className="space-y-4">
          {courses.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-10 text-center">
              <p className="font-bold text-base text-[#17201E] dark:text-[#E7EFED]">{s.coursesEmptyTitle}</p>
              <p className="text-sm text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{s.coursesEmptySub}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => {
                const owned =
                  course.priceKgs <= 0 ||
                  isAdmin ||
                  ownedKeys.has(purchaseKeyFor(UploadContentType.COURSE, course.id));
                return (
                  <div
                    key={course.id}
                    className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] overflow-hidden flex flex-col"
                  >
                    {course.imageUrl && (
                      <img src={course.imageUrl} alt={course.title} className="w-full h-40 object-cover" />
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
                          {course.durationMinutes} {s.minShort} · {course.priceKgs > 0 ? `${course.priceKgs} ${s.currency}` : s.freeBadge}
                          {course.category ? ` · ${course.category}` : ''}
                        </p>
                        <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED] mt-1">
                          {course.title}
                        </h3>
                        {course.summary && (
                          <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{course.summary}</p>
                        )}
                        {owned && course.instructions && (
                          <div className="mt-3 pt-3 border-t border-[#E3DED2] dark:border-[#263437]">
                            <p className="text-[11px] font-bold text-[#17201E] dark:text-[#E7EFED] mb-1">
                              {s.courseInstructions}
                            </p>
                            <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] whitespace-pre-line leading-relaxed">
                              {course.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        {!owned && (
                          <button
                            type="button"
                            onClick={() => onUnlockCourse(course)}
                            className="flex-1 h-10 rounded-xl bg-[#B86B2B] hover:bg-[#9C5A23] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>{course.priceKgs} {s.currency}</span>
                          </button>
                        )}
                        {isAdmin && onDeleteCourse && (
                          <button
                            type="button"
                            onClick={() => onDeleteCourse(course)}
                            aria-label={s.delete}
                            className="w-10 h-10 rounded-xl border border-[#E3DED2] dark:border-[#263437] text-[#B42318] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5-Week Schedule */}
      {seg === 'schedule' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2]">
                {s.homeProgressTitle}
              </p>
              <p className="font-display text-xl font-bold text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                {s.workoutsMarked(completedDays.size, TOTAL_SCHEDULED_DAYS)}
              </p>
            </div>
            <span className="font-display text-2xl font-extrabold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
              {progressPct}%
            </span>
          </div>

          <div className="space-y-3">
            {weeks.map((wk) => (
              <div
                key={wk.weekNumber}
                className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
                    {wk.title}
                  </h3>
                  <span className="text-xs font-semibold text-[#B86B2B] dark:text-[#E8A86D] tabular-nums">
                    {wk.jelqRange}
                  </span>
                </div>
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mb-4">{wk.guidance}</p>
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {days.map((dayName, dayIdx) => {
                    const isWorkout = wk.workoutDayIndices.includes(dayIdx);
                    const done = completedDays.has(completedDayKey(wk.weekNumber, dayIdx));
                    return (
                      <button
                        key={dayIdx}
                        type="button"
                        disabled={!isWorkout}
                        onClick={() => isWorkout && onToggleDay(wk.weekNumber, dayIdx)}
                        className={`h-12 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center transition-colors ${
                          !isWorkout
                            ? 'bg-[#F6F4EE] dark:bg-[#0F1617] text-[#4F5D59]/40 cursor-default'
                            : done
                              ? 'bg-[#0E6E5F] text-white cursor-pointer'
                              : 'bg-[#ECE8DF] dark:bg-[#223033] text-[#17201E] dark:text-[#E7EFED] hover:border hover:border-[#0E6E5F] cursor-pointer'
                        }`}
                      >
                        <span>{dayName}</span>
                        {done && <Check className="w-3.5 h-3.5 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Measurement Journal */}
      {seg === 'journal' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveMeasurement}
            className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-5 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
              {s.newMeasurement}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                inputMode="decimal"
                placeholder={s.lengthLabel}
                value={lenInput}
                onChange={(e) => setLenInput(e.target.value)}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm tabular-nums focus:outline-none focus:border-[#0E6E5F]"
              />
              <input
                type="text"
                inputMode="decimal"
                placeholder={s.girthLabel}
                value={girthInput}
                onChange={(e) => setGirthInput(e.target.value)}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm tabular-nums focus:outline-none focus:border-[#0E6E5F]"
              />
              <input
                type="text"
                placeholder={s.noteLabel}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                maxLength={400}
                className="h-11 rounded-xl border border-[#CAC4B6] dark:border-[#3B4B4E] bg-[#F6F4EE] dark:bg-[#0F1617] px-3.5 text-sm focus:outline-none focus:border-[#0E6E5F]"
              />
            </div>
            {formErr && <p className="text-xs text-[#B42318] dark:text-[#FFB4AB]">{formErr}</p>}
            <button
              type="submit"
              disabled={savingMeasure}
              className="h-11 px-5 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{s.add}</span>
            </button>
          </form>

          {measurements.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-8 text-center">
              <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED]">{s.noMeasurementsTitle}</p>
              <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-1">{s.noMeasurementsSub}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {measurements.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#17201E] dark:text-[#E7EFED] tabular-nums">
                      {m.lengthCm.toFixed(1)} {s.cmShort} · {m.girthCm.toFixed(1)} {s.cmShort}
                    </p>
                    <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-0.5 tabular-nums">
                      {new Date(m.recordedAtMillis).toLocaleDateString()}
                      {m.note ? ` · ${m.note}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMeasurement(m.id)}
                    aria-label={s.delete}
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

      {/* Timer Modal */}
      {timerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#172123] border border-[#E3DED2] dark:border-[#263437] p-6 text-center space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="font-display font-bold text-base text-[#17201E] dark:text-[#E7EFED]">
                {isBreathing ? s.breathingTitle : `${exercises[stepIdx].title} (${FULL_SESSION_MINUTES} ${s.minShort})`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setTimerOpen(false);
                }}
                className="text-xs font-semibold text-[#4F5D59] dark:text-[#A5B5B2] cursor-pointer"
              >
                {s.close}
              </button>
            </div>

            {isBreathing ? (
              <div className="py-4">
                <div className="w-40 h-40 mx-auto rounded-full bg-[#CBEAE2]/60 dark:bg-[#114239] flex flex-col items-center justify-center animate-breath-glow">
                  <span className="font-display text-4xl font-extrabold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
                    {breathSec}
                  </span>
                  <span className="text-xs font-bold text-[#17201E] dark:text-[#E7EFED] mt-1">
                    {currentBreath.label}
                  </span>
                </div>
                <p className="text-xs text-[#4F5D59] dark:text-[#A5B5B2] mt-4">
                  {currentBreath.hint} · {breathCycles}
                </p>
              </div>
            ) : (
              <div className="py-4">
                <p className="font-display text-5xl font-extrabold text-[#0E6E5F] dark:text-[#5AD1B8] tabular-nums">
                  {formatClock(secondsLeft)}
                </p>
                <label className="mt-4 inline-flex items-center gap-2 text-xs text-[#4F5D59] dark:text-[#A5B5B2] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoChain}
                    onChange={(e) => setAutoChain(e.target.checked)}
                    className="accent-[#0E6E5F]"
                  />
                  {s.timerAutoChain}
                </label>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex-1 h-12 rounded-xl bg-[#0E6E5F] hover:bg-[#0B5A4D] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{running ? s.pause : s.start}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  if (isBreathing) {
                    setBreathPhase(BreathingPhase.INHALE);
                    setBreathSec(4);
                    setBreathCycles(0);
                  } else {
                    setSecondsLeft(exercises[stepIdx].durationMinutes * 60);
                  }
                }}
                aria-label={s.reset}
                className="w-12 h-12 rounded-xl bg-[#ECE8DF] dark:bg-[#223033] flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
