import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface DailyWinItem {
    id: string;
    title: string;
    icon: string;
    isCompleted: boolean;
    isRepeating: boolean;
    reminderTime?: string;       // Format "HH:MM", opsional
    isMealGenerated?: boolean;   // Ditandai jika dibuat otomatis dari Tracker Makan
}

export interface DailyRecord {
    date: string;
    totalCigs: number;
    totalStars: number;
    completedWins: string[]; // Judul ritual yang diselesaikan
}

const defaultDailyWins: DailyWinItem[] = [
    { id: 'water', title: 'Minum 1 Gelas Air', icon: '🚰', isCompleted: false, isRepeating: true },
    { id: 'wash', title: 'Mandi / Cuci Muka', icon: '🚿', isCompleted: false, isRepeating: true },
    { id: 'sun', title: 'Jemur Badan 5 Menit', icon: '☀️', isCompleted: false, isRepeating: true },
];

const dummyHistory: DailyRecord[] = [
    { date: 'Minggu, 1 Februari 2026', totalCigs: 10, totalStars: 2, completedWins: ['Mandi Pagi', 'Minum Air'] },
    { date: 'Senin, 2 Februari 2026', totalCigs: 12, totalStars: 3, completedWins: ['Mandi Pagi', 'Minum Air', 'Berjemur'] },
    { date: 'Selasa, 3 Februari 2026', totalCigs: 8, totalStars: 1, completedWins: ['Minum Air'] },
    { date: 'Rabu, 4 Februari 2026', totalCigs: 14, totalStars: 3, completedWins: ['Mandi Pagi', 'Minum Air', 'Berjemur'] },
    { date: 'Kamis, 5 Februari 2026', totalCigs: 9, totalStars: 2, completedWins: ['Mandi Pagi', 'Berjemur'] },
    { date: 'Jumat, 6 Februari 2026', totalCigs: 11, totalStars: 3, completedWins: ['Mandi Pagi', 'Minum Air', 'Berjemur'] },
    { date: 'Sabtu, 7 Februari 2026', totalCigs: 7, totalStars: 2, completedWins: ['Minum Air', 'Berjemur'] },
    { date: 'Minggu, 8 Februari 2026', totalCigs: 13, totalStars: 3, completedWins: ['Mandi Pagi', 'Minum Air', 'Berjemur'] },
    { date: 'Senin, 9 Februari 2026', totalCigs: 10, totalStars: 2, completedWins: ['Mandi Pagi', 'Minum Air'] },
];

interface AppState {
    // --- Cigarette Tracker State ---
    cigCount: number;
    maxCig: number;
    lastSmokeTime: number | null;
    cooldownMinutes: number;
    logSmoke: () => void;
    updateCooldownMinutes: (mins: number) => void;
    updateMaxCig: (max: number) => void;

    // --- Daily Wins State ---
    dailyWins: DailyWinItem[];
    totalStars: number;
    toggleWin: (id: string) => void;
    addDailyWin: (title: string, icon: string, isRepeating: boolean) => void;
    removeDailyWin: (id: string) => void;
    reorderDailyWin: (index: number, direction: 'up' | 'down') => void;
    setReminderTime: (id: string, time: string) => void;
    syncMealWins: (schedule: Array<{ time: string; type: 'makan' | 'nyemil'; index: number }>) => void;

    // --- Streak & User ---
    streak: number;
    userName: string;
    hasOnboarded: boolean;
    completeOnboarding: (name: string, maxCig: number, cooldown: number) => void;

    // --- Meal Tracker ---
    mealConfig: {
        mealsPerDay: number;      // Total makan+nyemil per hari
        intervalHours: number;    // Jarak antar waktu makan (jam)
        startTime: string;        // Jam mulai pertama (format "HH:MM")
    };
    setMealConfig: (config: { mealsPerDay: number; intervalHours: number; startTime: string }) => void;

    // --- Global & History State ---
    currentTab: 'home' | 'activity' | 'habit' | 'report' | 'profile';
    setCurrentTab: (tab: 'home' | 'activity' | 'habit' | 'report' | 'profile') => void;
    lastActiveDate: string | null;
    history: DailyRecord[];
    endDay: () => void;
    checkAndResetDaily: () => void;

    // --- Sync & Export/Import ---
    exportData: () => string;
    importData: (base64Str: string) => boolean;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            cigCount: 0,
            maxCig: 16,
            lastSmokeTime: null,
            cooldownMinutes: 15, // Default 15 menit

            dailyWins: defaultDailyWins,
            totalStars: 0,
            currentTab: 'home',
            lastActiveDate: new Date().toDateString(),
            history: dummyHistory,

            // Streak & User
            streak: 0,
            userName: '',
            hasOnboarded: false,

            completeOnboarding: (name: string, maxCig: number, cooldown: number) => set({
                userName: name,
                maxCig,
                cooldownMinutes: cooldown,
                hasOnboarded: true,
            }),

            // Meal Tracker
            mealConfig: {
                mealsPerDay: 6,
                intervalHours: 3,
                startTime: '07:00',
            },
            setMealConfig: (config) => set({ mealConfig: config }),

            setCurrentTab: (tab) => set({ currentTab: tab }),

            logSmoke: () => {
                const { cigCount, maxCig, lastSmokeTime, cooldownMinutes } = get();
                const now = Date.now();

                // Validasi pengereman
                if (lastSmokeTime) {
                    const elapsedMinutes = (now - lastSmokeTime) / (1000 * 60);
                    if (elapsedMinutes < cooldownMinutes) return; // Belum waktunya
                }

                if (cigCount < maxCig) {
                    set({
                        cigCount: cigCount + 1,
                        lastSmokeTime: now,
                    });
                }
            },

            updateCooldownMinutes: (minutes: number) => {
                set({ cooldownMinutes: Math.max(0, minutes) });
            },

            updateMaxCig: (max: number) => {
                set({ maxCig: Math.max(1, max) });
            },

            toggleWin: (id) => set((state) => {
                const wins = state.dailyWins.map(w => {
                    if (w.id === id) {
                        return { ...w, isCompleted: !w.isCompleted };
                    }
                    return w;
                });

                // Kalkulasi bintang ulang (asumsi semua bernilai sama = 1 star jika selesai)
                const stars = wins.filter(w => w.isCompleted).length;

                return { dailyWins: wins, totalStars: stars };
            }),

            addDailyWin: (title, icon, isRepeating) => set((state) => ({
                dailyWins: [...state.dailyWins, { id: Date.now().toString(), title, icon, isCompleted: false, isRepeating }]
            })),

            removeDailyWin: (id: string) => {
                set((state) => ({
                    dailyWins: state.dailyWins.filter(w => w.id !== id)
                }));
            },

            reorderDailyWin: (index: number, direction: 'up' | 'down') => {
                set((state) => {
                    const wins = [...state.dailyWins];
                    const targetIndex = direction === 'up' ? index - 1 : index + 1;
                    if (targetIndex < 0 || targetIndex >= wins.length) return state;
                    [wins[index], wins[targetIndex]] = [wins[targetIndex], wins[index]];
                    return { dailyWins: wins };
                });
            },

            setReminderTime: (id: string, time: string) => {
                set((state) => ({
                    dailyWins: state.dailyWins.map(w =>
                        w.id === id ? { ...w, reminderTime: time || undefined } : w
                    )
                }));
            },

            syncMealWins: (schedule) => {
                set((state) => {
                    // Hapus semua wins yang dibuat otomatis dari Tracker Makan sebelumnya
                    const nonMealWins = state.dailyWins.filter(w => !w.isMealGenerated);
                    // Buat wins baru dari jadwal
                    const mealWins: DailyWinItem[] = schedule.map(item => ({
                        id: `meal-${item.index}-${Date.now()}`,
                        title: item.type === 'makan' ? `Makan Besar ke-${Math.ceil(item.index / 2)}` : `Nyemil ke-${Math.floor(item.index / 2)}`,
                        icon: item.type === 'makan' ? '🍽️' : '🥜',
                        isCompleted: false,
                        isRepeating: true,
                        reminderTime: item.time,
                        isMealGenerated: true,
                    }));
                    return { dailyWins: [...nonMealWins, ...mealWins] };
                });
            },

            endDay: () => set((state) => {
                const todayRecord: DailyRecord = {
                    date: new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
                    totalCigs: state.cigCount,
                    totalStars: state.totalStars,
                    completedWins: state.dailyWins.filter(w => w.isCompleted).map(w => w.title)
                };

                // Hanya pertahankan ritual yang bersifat mengulang tiap hari
                const repeatingWins = state.dailyWins
                    .filter(w => w.isRepeating)
                    .map(w => ({ ...w, isCompleted: false }));

                // Update streak: naik jika ada ritual selesai, reset ke 0 jika tidak
                const hasCompletedAny = state.dailyWins.some(w => w.isCompleted);
                const newStreak = hasCompletedAny ? state.streak + 1 : 0;

                return {
                    history: [...state.history, todayRecord],
                    cigCount: 0,
                    lastSmokeTime: null, // Reset timer biar pagi bisa langsung ngerokok
                    dailyWins: repeatingWins,
                    totalStars: 0,
                    streak: newStreak,
                    lastActiveDate: new Date().toDateString()
                }
            }),

            checkAndResetDaily: () => {
                const today = new Date().toDateString();
                const lastActive = get().lastActiveDate;

                // Jika ganti hari, panggil endDay agar data tersimpan otomatis meski orangnya ketiduran
                if (lastActive && lastActive !== today) {
                    get().endDay();
                } else if (!lastActive) {
                    set({ lastActiveDate: today });
                }
            },

            exportData: () => {
                const state = get();
                // Kita bungkus data yang krusial saja
                const backup = {
                    cigCount: state.cigCount,
                    maxCig: state.maxCig,
                    cooldownMinutes: state.cooldownMinutes,
                    dailyWins: state.dailyWins,
                    totalStars: state.totalStars,
                    history: state.history
                };
                try {
                    const jsonStr = JSON.stringify(backup);
                    // Encode ke format Text Base64 agar tidak rusak saat di-copy
                    return btoa(unescape(encodeURIComponent(jsonStr)));
                } catch (e) {
                    console.error("Gagal export data", e);
                    return "";
                }
            },

            importData: (base64Str: string) => {
                try {
                    // Coba dekode dari Base64
                    const jsonStr = decodeURIComponent(escape(atob(base64Str)));
                    const data = JSON.parse(jsonStr);

                    // Validasi primitif: minimal ada history dan dailyWins
                    if (data && Array.isArray(data.dailyWins) && Array.isArray(data.history)) {
                        set({
                            cigCount: typeof data.cigCount === 'number' ? data.cigCount : 0,
                            maxCig: typeof data.maxCig === 'number' ? data.maxCig : 16,
                            cooldownMinutes: typeof data.cooldownMinutes === 'number' ? data.cooldownMinutes : 15,
                            dailyWins: data.dailyWins,
                            totalStars: typeof data.totalStars === 'number' ? data.totalStars : 0,
                            history: data.history
                        });
                        return true;
                    }
                    return false;
                } catch (e) {
                    console.error("Gagal import data. Format string salah.", e);
                    return false;
                }
            }
        }),
        {
            name: 'laju-app-storage',
            version: 2
        }
    )
);
