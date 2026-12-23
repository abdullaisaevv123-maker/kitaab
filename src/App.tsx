import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BookOpen,
  Dumbbell,
  Home,
  ShieldCheck,
  User,
  Video,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType, testConnection } from './lib/firebase';
import {
  AppLanguage,
  AppTab,
  BookChapter,
  DEFAULT_USER_PREFS,
  MeasurementItem,
  PaymentSettings,
  PaywallTarget,
  SharedCourseItem,
  SharedPdfItem,
  SharedVideoItem,
  SupportMessageItem,
  SupportMessageType,
  SupportThreadItem,
  SupportThreadStatus,
  ThemeMode,
  TopUpBank,
  TopUpRequestItem,
  TopUpStatus,
  UploadContentType,
  UserPrefs,
  completedDayKey,
  isAdminEmail,
  purchaseKeyFor,
} from './types/app';
import { getStrings } from './i18n/strings';
import {
  fireLoudNotification,
  requestNotificationPermission,
  unlockAudio,
} from './lib/notifications';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AlertBanner, type ActiveAlert } from './components/AlertBanner';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeScreen } from './components/HomeScreen';
import { BookLibraryScreen } from './components/BookLibraryScreen';
import { BookReaderScreen } from './components/BookReaderScreen';
import { PdfViewerModal } from './components/PdfViewerModal';
import { VideoShortsScreen } from './components/VideoShortsScreen';
import { TrainingScreen } from './components/TrainingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AdminStudioScreen } from './components/AdminStudioScreen';
import { WalletTopUpSheet } from './components/WalletTopUpSheet';
import { PurchasePaywallSheet } from './components/PurchasePaywallSheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  mbankNumber: '',
  mbankName: '',
  obankNumber: '',
  obankName: '',
  note: '',
};

function MashyguuAppInner() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_USER_PREFS);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.HOME);
  const [profileSection, setProfileSection] = useState<'overview' | 'support'>('overview');

  const [chapters, setChapters] = useState<BookChapter[]>([]);
  const [readingChapter, setReadingChapter] = useState<BookChapter | null>(null);
  const [viewingPdf, setViewingPdf] = useState<SharedPdfItem | null>(null);

  const [completedDays, setCompletedDays] = useState<Set<string>>(new Set());
  const [measurements, setMeasurements] = useState<MeasurementItem[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [walletBalance, setWalletBalance] = useState(0);
  const [ownedKeys, setOwnedKeys] = useState<Set<string>>(new Set());
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(DEFAULT_PAYMENT_SETTINGS);

  const [sharedPdfs, setSharedPdfs] = useState<SharedPdfItem[]>([]);
  const [sharedVideos, setSharedVideos] = useState<SharedVideoItem[]>([]);
  const [sharedCourses, setSharedCourses] = useState<SharedCourseItem[]>([]);
  const [topUpRequests, setTopUpRequests] = useState<TopUpRequestItem[]>([]);

  // Support state
  const [mySupportThread, setMySupportThread] = useState<SupportThreadItem | null>(null);
  const [mySupportMessages, setMySupportMessages] = useState<SupportMessageItem[]>([]);
  const [allSupportThreads, setAllSupportThreads] = useState<SupportThreadItem[]>([]);
  const [selectedAdminThreadId, setSelectedAdminThreadId] = useState<string | null>(null);
  const [selectedAdminMessages, setSelectedAdminMessages] = useState<SupportMessageItem[]>([]);

  // Modals & Alerts
  const [showTopUp, setShowTopUp] = useState(false);
  const [paywallTarget, setPaywallTarget] = useState<PaywallTarget | null>(null);
  const [alertBanner, setAlertBanner] = useState<ActiveAlert | null>(null);

  // Refs for detecting real-time transitions without firing on initial load
  const reqStatusMapRef = useRef<Map<string, TopUpStatus> | null>(null);
  const knownPendingIdsRef = useRef<Set<string> | null>(null);
  const prevSupportUpdatedRef = useRef<number | null>(null);

  const isAdmin = Boolean(user?.emailVerified && isAdminEmail(user.email));
  const uid = user?.uid || '';
  const s = getStrings(prefs.language);

  const showAlert = useCallback(
    (title: string, body: string, kind: ActiveAlert['kind'], playSound = true) => {
      const id = String(Date.now());
      setAlertBanner({ id, title, body, kind });
      if (playSound) {
        fireLoudNotification({
          title,
          body,
          kind,
          soundEnabled: prefs.soundEnabled,
          vibrationEnabled: prefs.vibrationEnabled,
        });
      }
      window.setTimeout(() => {
        setAlertBanner((curr) => (curr?.id === id ? null : curr));
      }, 6500);
    },
    [prefs.soundEnabled, prefs.vibrationEnabled]
  );

  // Unlock browser audio on first gesture
  useEffect(() => {
    const onInteract = () => unlockAudio();
    window.addEventListener('pointerdown', onInteract, { once: true });
    window.addEventListener('keydown', onInteract, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onInteract);
      window.removeEventListener('keydown', onInteract);
    };
  }, []);

  // Theme application
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      const shouldDark =
        prefs.themeMode === ThemeMode.DARK || (prefs.themeMode === ThemeMode.SYSTEM && prefersDark);
      root.classList.toggle('dark', shouldDark);
    };
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [prefs.themeMode]);

  // Load built-in book chapters JSON once
  useEffect(() => {
    fetch('/assets/aistudio/book_chapters_d043507d.json')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setChapters(data as BookChapter[]);
      })
      .catch(() => {});
  }, []);

  // Auth listener + startup connection test
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      if (!fbUser) {
        setPrefsLoaded(false);
        setPrefs(DEFAULT_USER_PREFS);
        setCompletedDays(new Set());
        setMeasurements([]);
        setBookmarkedIds(new Set());
        setWalletBalance(0);
        setOwnedKeys(new Set());
        setTopUpRequests([]);
        setMySupportThread(null);
        setMySupportMessages([]);
        setAllSupportThreads([]);
        reqStatusMapRef.current = null;
        knownPendingIdsRef.current = null;
        prevSupportUpdatedRef.current = null;
      }
    });
    return unsub;
  }, []);

  // Load user profile, progress, wallet, purchases
  useEffect(() => {
    if (!authReady || !uid) return;

    const profileRef = doc(db, 'users', uid, 'profile', 'settings');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          setPrefs({ ...DEFAULT_USER_PREFS, ...(snap.data() as Partial<UserPrefs>) });
        }
        setPrefsLoaded(true);
      },
      (err) => {
        setPrefsLoaded(true);
        handleFirestoreError(err, OperationType.GET, `users/${uid}/profile/settings`);
      }
    );

    const unsubDays = onSnapshot(
      query(collection(db, 'users', uid, 'completedDays'), limit(100)),
      (snap) => {
        const next = new Set<string>();
        snap.docs.forEach((d) => next.add(d.id));
        setCompletedDays(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/completedDays`)
    );

    const unsubMeasures = onSnapshot(
      query(collection(db, 'users', uid, 'measurements'), orderBy('recordedAtMillis', 'desc'), limit(60)),
      (snap) => {
        setMeasurements(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MeasurementItem, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/measurements`)
    );

    const unsubBookmarks = onSnapshot(
      query(collection(db, 'users', uid, 'bookmarks'), limit(100)),
      (snap) => {
        const next = new Set<string>();
        snap.docs.forEach((d) => next.add(d.id));
        setBookmarkedIds(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/bookmarks`)
    );

    const unsubWallet = onSnapshot(
      doc(db, 'users', uid, 'wallet', 'account'),
      (snap) => {
        if (snap.exists()) {
          setWalletBalance(Number(snap.data().balanceKgs || 0));
        } else {
          setWalletBalance(0);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/wallet/account`)
    );

    const unsubPurchases = onSnapshot(
      query(collection(db, 'users', uid, 'purchases'), limit(200)),
      (snap) => {
        const next = new Set<string>();
        snap.docs.forEach((d) => next.add(d.id));
        setOwnedKeys(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/purchases`)
    );

    const unsubPayCfg = onSnapshot(
      doc(db, 'appConfig', 'paymentSettings'),
      (snap) => {
        if (snap.exists()) {
          setPaymentSettings({
            ...DEFAULT_PAYMENT_SETTINGS,
            ...(snap.data() as Partial<PaymentSettings>),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'appConfig/paymentSettings')
    );

    return () => {
      unsubProfile();
      unsubDays();
      unsubMeasures();
      unsubBookmarks();
      unsubWallet();
      unsubPurchases();
      unsubPayCfg();
    };
  }, [authReady, uid]);

  // Shared content listeners (PDFs, Videos, Courses)
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubPdfs = onSnapshot(
      query(collection(db, 'sharedPdfs'), orderBy('createdAtMillis', 'desc'), limit(80)),
      (snap) =>
        setSharedPdfs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SharedPdfItem, 'id'>) }))
        ),
      (err) => handleFirestoreError(err, OperationType.LIST, 'sharedPdfs')
    );

    const unsubVideos = onSnapshot(
      query(collection(db, 'sharedVideos'), orderBy('createdAtMillis', 'desc'), limit(80)),
      (snap) =>
        setSharedVideos(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SharedVideoItem, 'id'>) }))
        ),
      (err) => handleFirestoreError(err, OperationType.LIST, 'sharedVideos')
    );

    const unsubCourses = onSnapshot(
      query(collection(db, 'sharedCourses'), orderBy('createdAtMillis', 'desc'), limit(80)),
      (snap) =>
        setSharedCourses(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SharedCourseItem, 'id'>) }))
        ),
      (err) => handleFirestoreError(err, OperationType.LIST, 'sharedCourses')
    );

    return () => {
      unsubPdfs();
      unsubVideos();
      unsubCourses();
    };
  }, [authReady, uid]);

  // Top-up receipts listener + loud notifications on approval / new incoming receipt
  useEffect(() => {
    if (!authReady || !uid) return;

    const reqQuery = isAdmin
      ? query(collection(db, 'topUpRequests'), orderBy('createdAtMillis', 'desc'), limit(100))
      : query(
          collection(db, 'topUpRequests'),
          where('userId', '==', uid),
          orderBy('createdAtMillis', 'desc'),
          limit(30)
        );

    const unsub = onSnapshot(
      reqQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TopUpRequestItem, 'id'>),
        }));
        setTopUpRequests(items);

        // User notification when PENDING -> APPROVED / REJECTED
        if (!isAdmin) {
          const prevMap = reqStatusMapRef.current;
          const nextMap = new Map<string, TopUpStatus>();
          for (const item of items) {
            nextMap.set(item.id, item.status);
            if (prevMap && prevMap.get(item.id) === TopUpStatus.PENDING) {
              if (item.status === TopUpStatus.APPROVED) {
                showAlert(
                  s.notifApprovedTitle,
                  s.notifApprovedBody(item.amountKgs),
                  'approved',
                  true
                );
              } else if (item.status === TopUpStatus.REJECTED) {
                showAlert(s.notifRejectedTitle, s.notifRejectedBody, 'rejected', true);
              }
            }
          }
          reqStatusMapRef.current = nextMap;
        } else {
          // Admin loud alert when a brand-new PENDING receipt arrives
          const prevPending = knownPendingIdsRef.current;
          const nextPending = new Set<string>();
          for (const item of items) {
            if (item.status === TopUpStatus.PENDING) {
              nextPending.add(item.id);
              if (prevPending && !prevPending.has(item.id)) {
                showAlert(
                  s.notifSupportSentTitle,
                  s.notifNewReceiptAdmin(item.userName || item.userEmail, item.amountKgs),
                  'sent',
                  true
                );
              }
            }
          }
          knownPendingIdsRef.current = nextPending;
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'topUpRequests')
    );

    return unsub;
  }, [authReady, uid, isAdmin, s, showAlert]);

  // User support thread & messages
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubThread = onSnapshot(
      doc(db, 'supportThreads', uid),
      (snap) => {
        if (snap.exists()) {
          const th = { id: snap.id, ...(snap.data() as Omit<SupportThreadItem, 'id'>) };
          if (
            prevSupportUpdatedRef.current !== null &&
            th.updatedAtMillis > prevSupportUpdatedRef.current &&
            th.lastSenderRole === 'ADMIN'
          ) {
            showAlert(s.notifAdminReplyTitle, th.lastMessage || s.supportHeading, 'message', true);
          }
          prevSupportUpdatedRef.current = th.updatedAtMillis;
          setMySupportThread(th);
        } else {
          setMySupportThread(null);
          prevSupportUpdatedRef.current = 0;
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `supportThreads/${uid}`)
    );

    const unsubMsgs = onSnapshot(
      query(
        collection(db, 'supportThreads', uid, 'messages'),
        orderBy('createdAtMillis', 'asc'),
        limit(120)
      ),
      (snap) => {
        setMySupportMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SupportMessageItem, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `supportThreads/${uid}/messages`)
    );

    return () => {
      unsubThread();
      unsubMsgs();
    };
  }, [authReady, uid, s.notifAdminReplyTitle, s.supportHeading, showAlert]);

  // Admin: all support threads + selected thread messages
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) return;
    const unsub = onSnapshot(
      query(collection(db, 'supportThreads'), orderBy('updatedAtMillis', 'desc'), limit(80)),
      (snap) => {
        setAllSupportThreads(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SupportThreadItem, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'supportThreads')
    );
    return unsub;
  }, [authReady, uid, isAdmin]);

  useEffect(() => {
    if (!authReady || !uid || !isAdmin || !selectedAdminThreadId) {
      setSelectedAdminMessages([]);
      return;
    }
    const unsub = onSnapshot(
      query(
        collection(db, 'supportThreads', selectedAdminThreadId, 'messages'),
        orderBy('createdAtMillis', 'asc'),
        limit(150)
      ),
      (snap) => {
        setSelectedAdminMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SupportMessageItem, 'id'>),
          }))
        );
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `supportThreads/${selectedAdminThreadId}/messages`
        )
    );
    return unsub;
  }, [authReady, uid, isAdmin, selectedAdminThreadId]);

  // Filtered content by language and 18+ age gate (Admin sees everything)
  const visiblePdfs = useMemo(
    () =>
      sharedPdfs.filter(
        (p) =>
          (isAdmin || p.language === prefs.language) && (isAdmin || prefs.age >= 18 || !p.isAdultContent)
      ),
    [sharedPdfs, prefs.language, prefs.age, isAdmin]
  );

  const visibleVideos = useMemo(
    () =>
      sharedVideos.filter(
        (v) =>
          (isAdmin || v.language === prefs.language) && (isAdmin || prefs.age >= 18 || !v.isAdultContent)
      ),
    [sharedVideos, prefs.language, prefs.age, isAdmin]
  );

  const visibleCourses = useMemo(
    () =>
      sharedCourses.filter(
        (c) =>
          (isAdmin || c.language === prefs.language) && (isAdmin || prefs.age >= 18 || !c.isAdultContent)
      ),
    [sharedCourses, prefs.language, prefs.age, isAdmin]
  );

  const userPendingReceipt = useMemo(
    () => topUpRequests.some((r) => r.userId === uid && r.status === TopUpStatus.PENDING),
    [topUpRequests, uid]
  );

  // Actions
  const handleUpdatePrefs = useCallback(
    async (patch: Partial<UserPrefs>) => {
      const next = { ...prefs, ...patch };
      setPrefs(next);
      if (!uid) return;
      try {
        await setDoc(doc(db, 'users', uid, 'profile', 'settings'), next, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/profile/settings`);
      }
    },
    [prefs, uid]
  );

  const handleToggleDay = async (weekNumber: number, dayIndex: number) => {
    if (!uid) return;
    const key = completedDayKey(weekNumber, dayIndex);
    const ref = doc(db, 'users', uid, 'completedDays', key);
    try {
      if (completedDays.has(key)) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, { weekNumber, dayIndex, completedAtMillis: Date.now() });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/completedDays/${key}`);
    }
  };

  const handleAddMeasurement = async (lengthCm: number, girthCm: number, note: string) => {
    if (!uid) return;
    try {
      await addDoc(collection(db, 'users', uid, 'measurements'), {
        recordedAtMillis: Date.now(),
        lengthCm,
        girthCm,
        note,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}/measurements`);
    }
  };

  const handleDeleteMeasurement = async (id: string) => {
    if (!uid) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'measurements', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/measurements/${id}`);
    }
  };

  const handleToggleBookmark = async (chapterId: string) => {
    if (!uid) return;
    const ref = doc(db, 'users', uid, 'bookmarks', chapterId);
    try {
      if (bookmarkedIds.has(chapterId)) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, { chapterId, createdAtMillis: Date.now() });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/bookmarks/${chapterId}`);
    }
  };

  const handleSubmitReceipt = async (payload: {
    bank: TopUpBank;
    amountKgs: number;
    senderPhone: string;
    note: string;
    receiptUrl: string;
  }) => {
    if (!uid || !user) return;
    unlockAudio();
    requestNotificationPermission().catch(() => {});

    const now = Date.now();
    const reqRef = doc(collection(db, 'topUpRequests'));
    const threadRef = doc(db, 'supportThreads', uid);
    const msgRef = doc(collection(db, 'supportThreads', uid, 'messages'));
    const summaryText = `Чек жөнөтүлдү: ${payload.amountKgs} сом (${payload.bank})${
      payload.senderPhone ? ` · ${payload.senderPhone}` : ''
    }${payload.note ? `\n${payload.note}` : ''}`;

    try {
      const existingThread = await getDoc(threadRef);
      const batch = writeBatch(db);
      batch.set(reqRef, {
        userId: uid,
        userName: prefs.displayName || user.displayName || '',
        userEmail: user.email || '',
        bank: payload.bank,
        amountKgs: payload.amountKgs,
        senderPhone: payload.senderPhone,
        receiptUrl: payload.receiptUrl,
        note: payload.note,
        status: TopUpStatus.PENDING,
        createdAtMillis: now,
      });

      const threadData = {
        userId: uid,
        userName: prefs.displayName || user.displayName || '',
        userEmail: user.email || '',
        status: SupportThreadStatus.WAITING_OPERATOR,
        awaitingFirstReply: true,
        lastMessage: summaryText.slice(0, 500),
        lastSenderRole: 'USER',
        unreadForAdmin: true,
        unreadForUser: false,
        relatedRequestId: reqRef.id,
        updatedAtMillis: now,
        createdAtMillis: existingThread.exists()
          ? Number(existingThread.data().createdAtMillis || now)
          : now,
      };
      batch.set(threadRef, threadData);

      batch.set(msgRef, {
        senderUid: uid,
        senderName: prefs.displayName || user.displayName || '',
        senderRole: 'USER',
        text: summaryText,
        attachmentUrl: payload.receiptUrl,
        messageType: SupportMessageType.RECEIPT,
        createdAtMillis: now,
      });

      await batch.commit();

      // Loud notification & 15-min message!
      showAlert(s.notifSupportSentTitle, s.topUpReceiptSentMessage, 'sent', true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'topUpRequests');
    }
  };

  const handleSendUserSupportMessage = async (text: string) => {
    if (!uid || !user || mySupportThread?.awaitingFirstReply) return;
    const now = Date.now();
    const threadRef = doc(db, 'supportThreads', uid);
    const msgRef = doc(collection(db, 'supportThreads', uid, 'messages'));
    try {
      const batch = writeBatch(db);
      if (!mySupportThread) {
        batch.set(threadRef, {
          userId: uid,
          userName: prefs.displayName || user.displayName || '',
          userEmail: user.email || '',
          status: SupportThreadStatus.ACTIVE,
          awaitingFirstReply: false,
          lastMessage: text.slice(0, 500),
          lastSenderRole: 'USER',
          unreadForAdmin: true,
          unreadForUser: false,
          relatedRequestId: '',
          updatedAtMillis: now,
          createdAtMillis: now,
        });
      } else {
        batch.update(threadRef, {
          lastMessage: text.slice(0, 500),
          lastSenderRole: 'USER',
          unreadForAdmin: true,
          unreadForUser: false,
          updatedAtMillis: now,
          userName: prefs.displayName || user.displayName || '',
          userEmail: user.email || '',
        });
      }
      batch.set(msgRef, {
        senderUid: uid,
        senderName: prefs.displayName || user.displayName || '',
        senderRole: 'USER',
        text,
        attachmentUrl: '',
        messageType: SupportMessageType.TEXT,
        createdAtMillis: now,
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `supportThreads/${uid}/messages`);
    }
  };

  const handleMarkSupportRead = useCallback(async () => {
    if (!uid || !mySupportThread?.unreadForUser) return;
    try {
      await updateDoc(doc(db, 'supportThreads', uid), { unreadForUser: false });
    } catch {
      // ignore non-critical read marker error
    }
  }, [uid, mySupportThread?.unreadForUser]);

  const handleConfirmPurchase = async (target: PaywallTarget) => {
    if (!uid) return;
    const pKey = purchaseKeyFor(target.itemType, target.itemId);
    const walletRef = doc(db, 'users', uid, 'wallet', 'account');
    const purchaseRef = doc(db, 'users', uid, 'purchases', pKey);
    const nextBalance = walletBalance - target.priceKgs;
    if (nextBalance < 0) throw new Error(s.paywallInsufficient);

    try {
      const batch = writeBatch(db);
      batch.update(walletRef, {
        balanceKgs: nextBalance,
        lastPurchaseId: pKey,
      });
      batch.set(purchaseRef, {
        itemType: target.itemType,
        itemId: target.itemId,
        title: target.title,
        priceKgs: target.priceKgs,
        purchasedAtMillis: Date.now(),
      });
      await batch.commit();
      showAlert(s.paywallPurchased(target.title), s.unlockedBadge, 'approved', true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/purchases/${pKey}`);
    }
  };

  // Admin Actions
  const handlePublishPdf = async (data: Omit<SharedPdfItem, 'id'>) => {
    try {
      await addDoc(collection(db, 'sharedPdfs'), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'sharedPdfs');
    }
  };

  const handlePublishVideo = async (data: Omit<SharedVideoItem, 'id'>) => {
    try {
      await addDoc(collection(db, 'sharedVideos'), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'sharedVideos');
    }
  };

  const handlePublishCourse = async (data: Omit<SharedCourseItem, 'id'>) => {
    try {
      await addDoc(collection(db, 'sharedCourses'), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'sharedCourses');
    }
  };

  const handleDeletePdf = async (pdf: SharedPdfItem) => {
    try {
      await deleteDoc(doc(db, 'sharedPdfs', pdf.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `sharedPdfs/${pdf.id}`);
    }
  };

  const handleDeleteVideo = async (video: SharedVideoItem) => {
    try {
      await deleteDoc(doc(db, 'sharedVideos', video.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `sharedVideos/${video.id}`);
    }
  };

  const handleDeleteCourse = async (course: SharedCourseItem) => {
    try {
      await deleteDoc(doc(db, 'sharedCourses', course.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `sharedCourses/${course.id}`);
    }
  };

  const handleSavePaymentSettings = async (settings: PaymentSettings) => {
    try {
      await setDoc(doc(db, 'appConfig', 'paymentSettings'), settings);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'appConfig/paymentSettings');
    }
  };

  const handleApproveRequest = async (req: TopUpRequestItem) => {
    if (!uid) return;
    const now = Date.now();
    const reqRef = doc(db, 'topUpRequests', req.id);
    const walletRef = doc(db, 'users', req.userId, 'wallet', 'account');
    const threadRef = doc(db, 'supportThreads', req.userId);
    const msgRef = doc(collection(db, 'supportThreads', req.userId, 'messages'));
    const approvedText = `Кабыл кылынды! Балансыңызга +${req.amountKgs} сом кошулду.`;

    try {
      const walletSnap = await getDoc(walletRef);
      const threadSnap = await getDoc(threadRef);
      const batch = writeBatch(db);
      batch.update(reqRef, {
        status: TopUpStatus.APPROVED,
        reviewedAtMillis: now,
      });
      if (walletSnap.exists()) {
        batch.update(walletRef, {
          balanceKgs: increment(req.amountKgs),
        });
      } else {
        batch.set(walletRef, {
          userId: req.userId,
          balanceKgs: req.amountKgs,
        });
      }
      if (threadSnap.exists()) {
        batch.update(threadRef, {
          status: SupportThreadStatus.ACTIVE,
          awaitingFirstReply: false,
          lastMessage: approvedText,
          lastSenderRole: 'ADMIN',
          unreadForUser: true,
          unreadForAdmin: false,
          updatedAtMillis: now,
        });
      } else {
        batch.set(threadRef, {
          userId: req.userId,
          userName: req.userName,
          userEmail: req.userEmail,
          status: SupportThreadStatus.ACTIVE,
          awaitingFirstReply: false,
          lastMessage: approvedText,
          lastSenderRole: 'ADMIN',
          unreadForUser: true,
          unreadForAdmin: false,
          relatedRequestId: req.id,
          updatedAtMillis: now,
          createdAtMillis: now,
        });
      }
      batch.set(msgRef, {
        senderUid: uid,
        senderName: prefs.displayName || 'Админ',
        senderRole: 'ADMIN',
        text: approvedText,
        attachmentUrl: '',
        messageType: SupportMessageType.SYSTEM_APPROVED,
        createdAtMillis: now,
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `topUpRequests/${req.id}`);
    }
  };

  const handleRejectRequest = async (req: TopUpRequestItem) => {
    if (!uid) return;
    const now = Date.now();
    const reqRef = doc(db, 'topUpRequests', req.id);
    const threadRef = doc(db, 'supportThreads', req.userId);
    const msgRef = doc(collection(db, 'supportThreads', req.userId, 'messages'));
    const rejectedText = 'Чек четке кагылды. Сурооңуз болсо ушул чатта жазыңыз.';

    try {
      const threadSnap = await getDoc(threadRef);
      const batch = writeBatch(db);
      batch.update(reqRef, {
        status: TopUpStatus.REJECTED,
        reviewedAtMillis: now,
      });
      if (threadSnap.exists()) {
        batch.update(threadRef, {
          status: SupportThreadStatus.ACTIVE,
          awaitingFirstReply: false,
          lastMessage: rejectedText,
          lastSenderRole: 'ADMIN',
          unreadForUser: true,
          unreadForAdmin: false,
          updatedAtMillis: now,
        });
        batch.set(msgRef, {
          senderUid: uid,
          senderName: prefs.displayName || 'Админ',
          senderRole: 'ADMIN',
          text: rejectedText,
          attachmentUrl: '',
          messageType: SupportMessageType.SYSTEM_REJECTED,
          createdAtMillis: now,
        });
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `topUpRequests/${req.id}`);
    }
  };

  const handleSendAdminReply = async (thread: SupportThreadItem, text: string) => {
    if (!uid) return;
    const now = Date.now();
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'supportThreads', thread.id), {
        status: SupportThreadStatus.ACTIVE,
        awaitingFirstReply: false,
        lastMessage: text.slice(0, 500),
        lastSenderRole: 'ADMIN',
        unreadForUser: true,
        unreadForAdmin: false,
        updatedAtMillis: now,
      });
      batch.set(doc(collection(db, 'supportThreads', thread.id, 'messages')), {
        senderUid: uid,
        senderName: prefs.displayName || 'Тех колдоо',
        senderRole: 'ADMIN',
        text,
        attachmentUrl: '',
        messageType: SupportMessageType.TEXT,
        createdAtMillis: now,
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `supportThreads/${thread.id}/messages`);
    }
  };

  const openPdfWithGate = (pdf: SharedPdfItem) => {
    const owned =
      pdf.priceKgs <= 0 || isAdmin || ownedKeys.has(purchaseKeyFor(UploadContentType.PDF, pdf.id));
    if (owned) {
      setViewingPdf(pdf);
    } else {
      setPaywallTarget({
        itemType: UploadContentType.PDF,
        itemId: pdf.id,
        title: pdf.title,
        previewText: pdf.previewText || pdf.description,
        priceKgs: pdf.priceKgs,
        coverImageUrl: pdf.coverImageUrl,
        language: pdf.language,
        isAdultContent: pdf.isAdultContent,
      });
    }
  };

  const openVideoWithGate = (video: SharedVideoItem) => {
    const owned =
      video.priceKgs <= 0 ||
      isAdmin ||
      ownedKeys.has(purchaseKeyFor(UploadContentType.VIDEO, video.id));
    if (owned) {
      setActiveTab(AppTab.VIDEO);
    } else {
      setPaywallTarget({
        itemType: UploadContentType.VIDEO,
        itemId: video.id,
        title: video.title,
        previewText: video.previewText || video.description,
        priceKgs: video.priceKgs,
        coverImageUrl: video.coverImageUrl,
        language: video.language,
        isAdultContent: video.isAdultContent,
      });
    }
  };

  const openCourseWithGate = (course: SharedCourseItem) => {
    const owned =
      course.priceKgs <= 0 ||
      isAdmin ||
      ownedKeys.has(purchaseKeyFor(UploadContentType.COURSE, course.id));
    if (owned) {
      setActiveTab(AppTab.TRAINING);
    } else {
      setPaywallTarget({
        itemType: UploadContentType.COURSE,
        itemId: course.id,
        title: course.title,
        previewText: course.previewText || course.summary,
        priceKgs: course.priceKgs,
        coverImageUrl: course.imageUrl,
        language: course.language,
        isAdultContent: course.isAdultContent,
      });
    }
  };

  const navItems = useMemo(() => {
    const base = [
      { id: AppTab.HOME, label: s.tabHome, Icon: Home, badge: 0 },
      { id: AppTab.BOOK, label: s.tabBook, Icon: BookOpen, badge: 0 },
      { id: AppTab.VIDEO, label: s.tabVideo, Icon: Video, badge: 0 },
      { id: AppTab.TRAINING, label: s.tabTraining, Icon: Dumbbell, badge: 0 },
      {
        id: AppTab.PROFILE,
        label: s.tabProfile,
        Icon: User,
        badge: mySupportThread?.unreadForUser ? 1 : 0,
      },
    ];
    if (isAdmin) {
      const adminAlerts =
        topUpRequests.filter((r) => r.status === TopUpStatus.PENDING).length +
        allSupportThreads.filter((t) => t.unreadForAdmin || t.awaitingFirstReply).length;
      base.push({
        id: AppTab.ADMIN,
        label: s.tabAdmin,
        Icon: ShieldCheck,
        badge: adminAlerts,
      });
    }
    return base;
  }, [s, isAdmin, mySupportThread?.unreadForUser, topUpRequests, allSupportThreads]);

  if (!authReady || (user && !prefsLoaded)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F4EE] dark:bg-[#0F1617]">
        <div className="text-center space-y-3">
          <img
            src="/assets/aistudio/ic_launcher_art_c67a343f.jpg"
            alt="Машыгуу"
            className="w-14 h-14 rounded-2xl mx-auto shadow-md"
          />
          <p className="text-sm font-semibold text-[#4F5D59] dark:text-[#A5B5B2]">
            {s.authLoading}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <OfflineIndicator language={prefs.language} />
        <AuthScreen
          language={prefs.language}
          onChangeLanguage={(lang) => setPrefs((p) => ({ ...p, language: lang }))}
        />
      </>
    );
  }

  if (!prefs.onboardingCompleted) {
    return (
      <OnboardingScreen
        initialPrefs={prefs}
        googleName={user.displayName || ''}
        onComplete={handleUpdatePrefs}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F4EE] dark:bg-[#0F1617] text-[#17201E] dark:text-[#E7EFED] flex flex-col lg:flex-row">
      <OfflineIndicator language={prefs.language} />
      <AlertBanner alert={alertBanner} onDismiss={() => setAlertBanner(null)} />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#172123] border-r border-[#E3DED2] dark:border-[#263437] p-5">
        <div className="flex items-center gap-3 mb-8 px-1">
          <img
            src="/assets/aistudio/ic_launcher_art_c67a343f.jpg"
            alt={s.appName}
            className="w-10 h-10 rounded-2xl object-cover"
          />
          <div className="min-w-0">
            <p className="font-display font-bold text-base leading-tight truncate">{s.appName}</p>
            <p className="text-[11px] text-[#4F5D59] dark:text-[#A5B5B2] truncate">
              {isAdmin ? s.profileAdminBadge : s.profileMemberBadge}
            </p>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map(({ id, label, Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  if (id === AppTab.PROFILE) setProfileSection('overview');
                }}
                className={`w-full h-11 px-3.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0E6E5F] text-white shadow-sm'
                    : 'text-[#4F5D59] dark:text-[#A5B5B2] hover:bg-[#ECE8DF]/70 dark:hover:bg-[#223033]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {badge > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#B86B2B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-[#E3DED2] dark:border-[#263437]">
          <PWAInstallButton language={prefs.language} variant="sidebar" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8">
          {activeTab === AppTab.HOME && (
            <HomeScreen
              prefs={prefs}
              isAdmin={isAdmin}
              walletBalance={walletBalance}
              completedCount={completedDays.size}
              hasPendingReceipt={userPendingReceipt}
              pdfs={visiblePdfs}
              videos={visibleVideos}
              courses={visibleCourses}
              ownedKeys={ownedKeys}
              onNavigate={(t) => setActiveTab(t)}
              onOpenTopUp={() => setShowTopUp(true)}
              onOpenSupport={() => {
                setProfileSection('support');
                setActiveTab(AppTab.PROFILE);
              }}
              onOpenPdf={openPdfWithGate}
              onOpenVideo={openVideoWithGate}
              onOpenCourse={openCourseWithGate}
            />
          )}

          {activeTab === AppTab.BOOK && (
            <BookLibraryScreen
              prefs={prefs}
              isAdmin={isAdmin}
              pdfs={visiblePdfs}
              chapters={chapters}
              bookmarkedIds={bookmarkedIds}
              ownedKeys={ownedKeys}
              onOpenChapter={(ch) => setReadingChapter(ch)}
              onToggleBookmark={handleToggleBookmark}
              onOpenPdf={openPdfWithGate}
              onDeletePdf={isAdmin ? handleDeletePdf : undefined}
            />
          )}

          {activeTab === AppTab.VIDEO && (
            <VideoShortsScreen
              prefs={prefs}
              isAdmin={isAdmin}
              videos={visibleVideos}
              ownedKeys={ownedKeys}
              onUnlockVideo={openVideoWithGate}
              onDeleteVideo={isAdmin ? handleDeleteVideo : undefined}
            />
          )}

          {activeTab === AppTab.TRAINING && (
            <TrainingScreen
              prefs={prefs}
              isAdmin={isAdmin}
              courses={visibleCourses}
              ownedKeys={ownedKeys}
              completedDays={completedDays}
              measurements={measurements}
              onToggleDay={handleToggleDay}
              onAddMeasurement={handleAddMeasurement}
              onDeleteMeasurement={handleDeleteMeasurement}
              onUnlockCourse={openCourseWithGate}
              onDeleteCourse={isAdmin ? handleDeleteCourse : undefined}
            />
          )}

          {activeTab === AppTab.PROFILE && (
            <ProfileScreen
              userEmail={user.email || ''}
              userUid={uid}
              isAdmin={isAdmin}
              prefs={prefs}
              walletBalance={walletBalance}
              completedCount={completedDays.size}
              measurementCount={measurements.length}
              bookmarkCount={bookmarkedIds.size}
              supportThread={mySupportThread}
              supportMessages={mySupportMessages}
              initialSection={profileSection}
              onUpdatePrefs={handleUpdatePrefs}
              onOpenTopUp={() => setShowTopUp(true)}
              onSendSupportMessage={handleSendUserSupportMessage}
              onMarkSupportRead={handleMarkSupportRead}
              onSignOut={() => signOut(auth)}
            />
          )}

          {activeTab === AppTab.ADMIN && isAdmin && (
            <AdminStudioScreen
              language={prefs.language}
              adminName={prefs.displayName || user.displayName || 'Админ'}
              adminUid={uid}
              pdfs={sharedPdfs}
              videos={sharedVideos}
              courses={sharedCourses}
              topUpRequests={topUpRequests}
              paymentSettings={paymentSettings}
              supportThreads={allSupportThreads}
              selectedThreadId={selectedAdminThreadId}
              selectedThreadMessages={selectedAdminMessages}
              onSelectThread={(tid) => setSelectedAdminThreadId(tid)}
              onPublishPdf={handlePublishPdf}
              onPublishVideo={handlePublishVideo}
              onPublishCourse={handlePublishCourse}
              onDeletePdf={handleDeletePdf}
              onDeleteVideo={handleDeleteVideo}
              onDeleteCourse={handleDeleteCourse}
              onSavePaymentSettings={handleSavePaymentSettings}
              onApproveRequest={handleApproveRequest}
              onRejectRequest={handleRejectRequest}
              onSendAdminReply={handleSendAdminReply}
              onNotify={(msg) => showAlert(s.adminTitle, msg, 'approved', true)}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation (5 tabs, or 6 tabs for Admin Studio) */}
      <nav
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#172123]/95 backdrop-blur-md border-t border-[#E3DED2] dark:border-[#263437] pb-safe grid ${
          isAdmin ? 'grid-cols-6' : 'grid-cols-5'
        }`}
      >
        {navItems.map(({ id, label, Icon, badge }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                if (id === AppTab.PROFILE) setProfileSection('overview');
              }}
              className={`h-16 flex flex-col items-center justify-center relative px-0.5 cursor-pointer ${
                active
                  ? 'text-[#0E6E5F] dark:text-[#5AD1B8]'
                  : 'text-[#4F5D59] dark:text-[#A5B5B2]'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#B86B2B] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold mt-1 truncate max-w-full leading-none">
                {id === AppTab.ADMIN ? 'Админ' : label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {readingChapter && (
        <BookReaderScreen
          chapter={readingChapter}
          prefs={prefs}
          isBookmarked={bookmarkedIds.has(readingChapter.id)}
          onToggleBookmark={() => handleToggleBookmark(readingChapter.id)}
          onUpdatePrefs={handleUpdatePrefs}
          onBack={() => setReadingChapter(null)}
        />
      )}

      {viewingPdf && (
        <PdfViewerModal
          pdf={viewingPdf}
          language={prefs.language}
          onClose={() => setViewingPdf(null)}
        />
      )}

      {showTopUp && (
        <WalletTopUpSheet
          language={prefs.language}
          balance={walletBalance}
          paymentSettings={paymentSettings}
          userRequests={topUpRequests.filter((r) => r.userId === uid)}
          onClose={() => setShowTopUp(false)}
          onGoSupport={() => {
            setProfileSection('support');
            setActiveTab(AppTab.PROFILE);
          }}
          onSubmitReceipt={handleSubmitReceipt}
        />
      )}

      {paywallTarget && (
        <PurchasePaywallSheet
          language={prefs.language}
          target={paywallTarget}
          balance={walletBalance}
          onClose={() => setPaywallTarget(null)}
          onOpenTopUp={() => setShowTopUp(true)}
          onConfirmPurchase={handleConfirmPurchase}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MashyguuAppInner />
    </ErrorBoundary>
  );
}
