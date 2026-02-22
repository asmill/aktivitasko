import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TimeTimerProps {
    totalMinutes: number;
    onComplete?: () => void;
    isPaused?: boolean;
}

export const TimeTimerBlock: React.FC<TimeTimerProps> = ({
    totalMinutes,
    onComplete,
    isPaused = false
}) => {
    const totalSeconds = totalMinutes * 60;
    const [secondsLeft, setSecondsLeft] = useState(totalSeconds);

    useEffect(() => {
        if (isPaused || secondsLeft <= 0) return;

        const interval = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    if (onComplete) onComplete();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isPaused, secondsLeft, onComplete]);

    // Kalkulasi persentase tinggi blok yang menyisa
    const percentageLeft = (secondsLeft / totalSeconds) * 100;

    // Warna berubah halus dari biru pastel -> kuning pastel -> merah pastel (jika mau)
    // Untuk desain ADHD yang pemaaf, kita pertahankan warna biru laut/teal yang menenangkan.
    return (
        <div className="relative w-full h-32 md:h-40 bg-gray-100 rounded-3xl overflow-hidden shadow-inner my-6">

            {/* Teks waktu yang transparan agar tidak mendominasi/membuat panik */}
            <div className="absolute inset-0 flex items-center justify-center z-10 mix-blend-overlay opacity-50">
                <span className="text-4xl font-extrabold tracking-widest text-white">
                    {Math.ceil(secondsLeft / 60)} M
                </span>
            </div>

            {/* Blok warna yang menyusut ke bawah perlahan */}
            <motion.div
                initial={{ height: '100%' }}
                animate={{ height: `${percentageLeft}%` }}
                transition={{ ease: "linear", duration: 1 }}
                className="absolute bottom-0 w-full bg-brand-secondary rounded-b-3xl"
                style={{ originY: 1 }} // Skala dari bawah
            />
        </div>
    );
};
