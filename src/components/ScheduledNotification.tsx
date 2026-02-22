import React, { useEffect, useState } from 'react';

interface NotifConfig {
    hour: number;
    minute: number;
    message: string;
}

const SCHEDULED_NOTIFS: NotifConfig[] = [
    { hour: 0, minute: 0, message: 'Belajar Jangan Tidur Terlalu Malam' },
    { hour: 12, minute: 0, message: 'Belajar Aktivitas Siang Hari' },
];

export const ScheduledNotification: React.FC = () => {
    const [activeMessage, setActiveMessage] = useState<string | null>(null);

    useEffect(() => {
        // Minta izin notifikasi browser (untuk background)
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

        // Fungsi helper: jadwalkan notifikasi browser sesuai jam
        const scheduleSystemNotif = (config: NotifConfig) => {
            const now = new Date();
            const target = new Date();
            target.setHours(config.hour, config.minute, 0, 0);

            // Jika waktu target sudah lewat hari ini, jadwalkan ke besok
            if (target <= now) target.setDate(target.getDate() + 1);

            const delay = target.getTime() - now.getTime();

            return setTimeout(() => {
                // Tampilkan in-app notification
                setActiveMessage(config.message);

                // Tampilkan system notification jika izin sudah diberikan
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('AktivitasKo', {
                        body: config.message,
                        icon: '/pwa-192x192.png',
                    });
                }

                // Jadwalkan ulang untuk besok (24 jam kemudian)
                setTimeout(() => {
                    setActiveMessage(config.message);
                    if ('Notification' in window && Notification.permission === 'granted') {
                        new Notification('AktivitasKo', { body: config.message, icon: '/pwa-192x192.png' });
                    }
                }, 24 * 60 * 60 * 1000);

            }, delay);
        };

        const timers = SCHEDULED_NOTIFS.map(scheduleSystemNotif);

        return () => timers.forEach(clearTimeout);
    }, []);

    if (!activeMessage) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl flex flex-col items-center gap-5 text-center">
                <div className="text-5xl">
                    {activeMessage.includes('Malam') ? '🌙' : '☀️'}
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
