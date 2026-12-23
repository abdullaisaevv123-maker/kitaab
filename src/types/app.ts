export const ADMIN_EMAILS = [
  'kitepsatuu@gmail.com',
  'abdullaisaevv123@gmail.com',
] as const;

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export enum AppLanguage {
  KY = 'KY',
  RU = 'RU',
  UZ = 'UZ',
}

export enum ThemeMode {
  SYSTEM = 'SYSTEM',
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export enum ReaderThemeMode {
  LIGHT = 'LIGHT',
  SEPIA = 'SEPIA',
  DARK = 'DARK',
}

export enum ReaderLineSpacing {
  COMPACT = 'COMPACT',
  COMFORT = 'COMFORT',
  WIDE = 'WIDE',
}

export enum AppTab {
  HOME = 'HOME',
  BOOK = 'BOOK',
  VIDEO = 'VIDEO',
  TRAINING = 'TRAINING',
  PROFILE = 'PROFILE',
  ADMIN = 'ADMIN',
}

export enum UploadContentType {
  PDF = 'PDF',
  VIDEO = 'VIDEO',
  COURSE = 'COURSE',
}

export enum TopUpBank {
  MBANK = 'MBANK',
  OBANK = 'OBANK',
}

export enum TopUpStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum SupportThreadStatus {
  WAITING_OPERATOR = 'WAITING_OPERATOR',
  ACTIVE = 'ACTIVE',
  RESOLVED = 'RESOLVED',
}

export enum SupportMessageType {
  TEXT = 'TEXT',
  RECEIPT = 'RECEIPT',
  SYSTEM_APPROVED = 'SYSTEM_APPROVED',
  SYSTEM_REJECTED = 'SYSTEM_REJECTED',
}

export enum ExerciseId {
  WARMUP = 'WARMUP',
  STRETCH = 'STRETCH',
  JELQ = 'JELQ',
  KEGEL = 'KEGEL',
}

export enum GuideTopicId {
  IDEA = 'IDEA',
  LEVEL = 'LEVEL',
  SAFETY = 'SAFETY',
}

export enum BreathingPhase {
  INHALE = 'INHALE',
  HOLD = 'HOLD',
  EXHALE = 'EXHALE',
}

export interface UserPrefs {
  language: AppLanguage;
  themeMode: ThemeMode;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  readerFontSizeSp: number;
  readerTheme: ReaderThemeMode;
  readerUseSerif: boolean;
  readerLineSpacing: ReaderLineSpacing;
  lastReadChapterId: string;
  disclaimerAccepted: boolean;
  onboardingCompleted: boolean;
  displayName: string;
  age: number;
  country: string;
  region: string;
  city: string;
  address: string;
}

export const DEFAULT_USER_PREFS: UserPrefs = {
  language: AppLanguage.KY,
  themeMode: ThemeMode.SYSTEM,
  soundEnabled: true,
  vibrationEnabled: true,
  readerFontSizeSp: 16,
  readerTheme: ReaderThemeMode.LIGHT,
  readerUseSerif: true,
  readerLineSpacing: ReaderLineSpacing.COMFORT,
  lastReadChapterId: 'intro',
  disclaimerAccepted: false,
  onboardingCompleted: false,
  displayName: '',
  age: 0,
  country: '',
  region: '',
  city: '',
  address: '',
};

export interface CompletedDayItem {
  dayKey: string;
  weekNumber: number;
  dayIndex: number;
  completedAtMillis: number;
}

export interface MeasurementItem {
  id: string;
  recordedAtMillis: number;
  lengthCm: number;
  girthCm: number;
  note: string;
}

export interface BookmarkItem {
  chapterId: string;
  createdAtMillis: number;
}

export interface ReadingProgressItem {
  chapterId: string;
  lastBlockIndex: number;
  totalBlocks: number;
}

export interface WalletAccount {
  userId: string;
  balanceKgs: number;
  lastPurchaseId?: string;
}

export interface PurchaseItem {
  id: string;
  itemType: UploadContentType;
  itemId: string;
  title: string;
  priceKgs: number;
  purchasedAtMillis: number;
}

export interface PaymentSettings {
  mbankNumber: string;
  mbankName: string;
  obankNumber: string;
  obankName: string;
  note: string;
}

export interface SharedPdfItem {
  id: string;
  title: string;
  description: string;
  previewText: string;
  priceKgs: number;
  secureUrl: string;
  publicId: string;
  coverImageUrl: string;
  pageCount: number;
  fileSizeBytes: number;
  language: AppLanguage;
  isAdultContent: boolean;
  uploadedByUid: string;
  uploadedByName: string;
  createdAtMillis: number;
}

export interface SharedVideoItem {
  id: string;
  title: string;
  description: string;
  previewText: string;
  priceKgs: number;
  videoUrl: string;
  videoPublicId: string;
  coverImageUrl: string;
  fileSizeBytes: number;
  durationSec: number;
  language: AppLanguage;
  isAdultContent: boolean;
  uploadedByUid: string;
  uploadedByName: string;
  createdAtMillis: number;
}

export interface SharedCourseItem {
  id: string;
  title: string;
  summary: string;
  previewText: string;
  priceKgs: number;
  instructions: string;
  durationMinutes: number;
  category: string;
  imageUrl: string;
  imagePublicId: string;
  language: AppLanguage;
  isAdultContent: boolean;
  uploadedByUid: string;
  uploadedByName: string;
  createdAtMillis: number;
}

export interface TopUpRequestItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  bank: TopUpBank;
  amountKgs: number;
  senderPhone: string;
  receiptUrl: string;
  note: string;
  status: TopUpStatus;
  createdAtMillis: number;
  reviewedAtMillis?: number;
}

export interface SupportThreadItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: SupportThreadStatus;
  awaitingFirstReply: boolean;
  lastMessage: string;
  lastSenderRole: 'USER' | 'ADMIN';
  unreadForUser: boolean;
  unreadForAdmin: boolean;
  relatedRequestId: string;
  updatedAtMillis: number;
  createdAtMillis: number;
}

export interface SupportMessageItem {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: 'USER' | 'ADMIN';
  text: string;
  attachmentUrl: string;
  messageType: SupportMessageType;
  createdAtMillis: number;
}

export interface PaywallTarget {
  itemType: UploadContentType;
  itemId: string;
  title: string;
  previewText: string;
  priceKgs: number;
  coverImageUrl: string;
  language: AppLanguage;
  isAdultContent: boolean;
}

export interface ExerciseInfo {
  id: ExerciseId;
  title: string;
  shortTitle: string;
  durationMinutes: number;
  levelRange: string;
  summary: string;
  steps: string[];
  tip: string;
  isOptional?: boolean;
}

export interface GuideItem {
  id: GuideTopicId;
  title: string;
  subtitle: string;
  badge: string;
  bullets: string[];
  warningText?: string;
}

export interface WeekSchedule {
  weekNumber: number;
  title: string;
  jelqRange: string;
  guidance: string;
  workoutDayIndices: number[];
}

export interface BookBlockJson {
  type: 'heading' | 'page' | 'paragraph';
  text: string;
}

export interface BookChapter {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  pageRange: string;
  readMinutes: number;
  blocks: BookBlockJson[];
}

export function purchaseKeyFor(type: UploadContentType, itemId: string): string {
  return `${type.toLowerCase()}_${itemId}`;
}

export function completedDayKey(weekNumber: number, dayIndex: number): string {
  return `w${weekNumber}_d${dayIndex}`;
}

export function formatLocationSummary(prefs: UserPrefs): string {
  return [prefs.country, prefs.region, prefs.city]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
}
