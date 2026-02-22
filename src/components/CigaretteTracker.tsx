import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export const CigaretteTracker: React.FC = () => {
    const { cigCount, maxCig, lastSmokeTime, cooldownMinutes, logSmoke } = useAppStore();
    const [timeLeft, setTimeLeft] = useState<number | null>(null);

    const remaining = Math.max(0, maxCig - cigCount);
    const percentage = (remaining / maxCig) * 100;

    useEffect(() => {
        // Timer interval untuk menghitung cooldown mundur
        const interval = setInterval(() => {
            if (!lastSmokeTime) {
                setTimeLeft(null);
                return;
            }

            const now = Date.now();
            const diffMs = now - lastSmokeTime;
            const cooldownMs = cooldownMinutes * 60 * 1000;

            if (diffMs < cooldownMs) {
                setTimeLeft(cooldownMs - diffMs);
            } else {
                setTimeLeft(null);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [lastSmokeTime, cooldownMinutes]);

    const isOnCooldown = timeLeft !== null && timeLeft > 0;
    const minutes = isOnCooldown ? Math.floor(timeLeft / 60000) : 0;
    const seconds = isOnCooldown ? Math.floor((timeLeft % 60000) / 1000) : 0;

    // Warna bar sisa rokok (Pastel green -> pastel orange -> gray)
    let barColor = 'bg-teal-400';
    if (remaining <= maxCig * 0.4) barColor = 'bg-orange-300';
    if (remaining <= maxCig * 0.1) barColor = 'bg-gray-300';

    return (
        <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center">

            {/* Visualisasi Baterai Sosial / Sisa Kuota */}
            <div className="w-full flex justify-between items-center mb-2 px-1">
                <span className="text-sm font-semibold text-gray-500">Kuota Hari Ini</span>
                <span className="text-sm font-bold text-gray-700">{remaining} Batang</span>
            </div>

            <div className="w-full h-4 bg-gray-100 rounded-full mb-6 overflow-hidden flex">
                <div
                    className={`h-full ${barColor} transition-all duration-1000 ease-out`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Pesan Reframing Positif */}
            <p className="text-gray-500 text-sm mb-6 text-center">
                {remaining > 10 ? "Masih santai bosku. Sisa banyak." :
                    remaining > 3 ? "Pelan-pelan, nikmatin sisa hari." :
                        remaining > 0 ? "Tinggal dikit, hemat-hemat ya." :
                            "Batas tercapai. Hebat udah nahan seharian!"}
            </p>

            {/* Tombol Raksasa */}
            <button
                onClick={logSmoke}
                disabled={isOnCooldown || remaining === 0}
                className={`relative w-full py-8 rounded-3xl font-bold flex flex-col items-center justify-center transition-all shadow-sm
          ${isOnCooldown
                        ? 'bg-gray-100 text-gray-400 border-2 border-dashed border-gray-200 cursor-not-allowed opacity-70'
                        : remaining === 0
                            ? 'bg-gray-50 text-gray-400 border-2 border-dashed border-gray-200 cursor-not-allowed'
                            : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600 active:scale-95 border-2 border-emerald-300 shadow-emerald-200 shadow-lg'
                    }
        `}
            >
                {isOnCooldown ? (
                    <>
                        <span className="text-3xl mb-2">⏳</span>
                        <span className="text-lg">Tahan dulu...</span>
                        <span className="text-sm font-medium mt-1 text-gray-400">
                            Jeda sisa: {minutes}:{seconds.toString().padStart(2, '0')}
                        </span>
                        {/* Animasi progres timer latar belakang */}
                        <div
                            className="absolute bottom-0 left-0 h-1 bg-gray-300 rounded-b-3xl transition-all"
                            style={{ width: `${(timeLeft! / (cooldownMinutes * 60000)) * 100}%` }}
                        />
                    </>
                ) : remaining === 0 ? (
                    <>
                        <span className="text-3xl mb-2">🛑</span>
                        <span className="text-lg">Batas Harian Selesai</span>
                    </>
                ) : (
                    <>
                        <span className="text-4xl mb-2 drop-shadow-sm">🚬</span>
                        <span className="text-xl">Sebats</span>
                        <span className="text-xs font-medium mt-2 text-emerald-100 opacity-90 uppercase tracking-widest">
                            ✓ Aman • Tap untuk catat
                        </span>
                    </>
                )}
            </button>

        </div>
    );
};
