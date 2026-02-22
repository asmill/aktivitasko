import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';

interface NotifConfig {
    hour: number;
    minute: number;
    message: string;
}

// Notifikasi tetap harian (jam 00:00 dan 12:00)
const FIXED_NOTIFS: NotifConfig[] = [
    { hour: 0, minute: 0, message: 'Belajar Jangan Tidur Terlalu Malam' },
    { hour: 12, minute: 0, message: 'Belajar Aktivitas Siang Hari' },
];

export const ScheduledNotification: React.FC = () => {
    const { dailyWins } = useAppStore();
    const [activeMessage, setActiveMessage] = useState<string | null>(null);

    const showNotif = (message: string) => {
        setActiveMessage(message);
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('AktivitasKo', {
                body: message,
                icon: '/pwa-192x192.png',
            });
        }
    };

    useEffect(() => {
        // Minta izin notifikasi browser
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

        const timers: ReturnType<typeof setTimeout>[] = [];

        const scheduleNotif = (config: NotifConfig) => {
            const now = new Date();
            const target = new Date();
            target.setHours(config.hour, config.minute, 0, 0);
            if (target <= now) target.setDate(target.getDate() + 1);
            const delay = target.getTime() - now.getTime();

            const t = setTimeout(() => {
                showNotif(config.message);
                // Jadwalkan ulang 24 jam kemudian
                const daily = setTimeout(() => showNotif(config.message), 24 * 60 * 60 * 1000);
                timers.push(daily);
            }, delay);
            timers.push(t);
        };

        // Jadwalkan notifikasi tetap
        FIXED_NOTIFS.forEach(scheduleNotif);

        // Jadwalkan notifikasi per ritual
        dailyWins.forEach(win => {
            if (!win.reminderTime) return;
            const [hourStr, minStr] = win.reminderTime.split(':');
            const hour = parseInt(hourStr);
            const minute = parseInt(minStr);
            if (isNaN(hour) || isNaN(minute)) return;

            const msg = `⏰ Waktunya: ${win.icon} ${win.title}`;
            scheduleNotif({ hour, minute, message: msg });
        });

        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(dailyWins.map(w => ({ id: w.id, reminderTime: w.reminderTime })))]);

    if (!activeMessage) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl flex flex-col items-center gap-5 text-center">
                <div className="text-5xl">
                    {activeMessage.includes('Malam') ? '🌙' : activeMessage.includes('Siang') ? '☀️' : '⏰'}
                </div>
                <p className="text-lg font-bold text-gray-800 leading-relaxed">
                    {activeMessage}
                </p>
                <button
                    onClick={() => setActiveMessage(null)}
                    className="w-full bg-brand-primary text-white font-bold py-3 rounded-2xl hover:bg-indigo-600 active:scale-95 transition-all text-base"
                >
                    Oke
                </button>
            </div>
        </div>
    );
};
