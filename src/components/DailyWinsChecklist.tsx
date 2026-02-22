import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';

// Helper: Buat partikel confetti
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const ConfettiBurst: React.FC<{ x: number; y: number; onDone: () => void }> = ({ x, y, onDone }) => {
    useEffect(() => {
        const timer = setTimeout(onDone, 900);
        return () => clearTimeout(timer);
    }, [onDone]);

    return (
        <div className="fixed pointer-events-none z-[999]" style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}>
            {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i / 12) * 360;
                const dist = 40 + Math.random() * 40;
                const dx = Math.cos((angle * Math.PI) / 180) * dist;
                const dy = Math.sin((angle * Math.PI) / 180) * dist;
                const color = COLORS[i % COLORS.length];
                const size = 5 + Math.random() * 5;
                return (
                    <div
                        key={i}
                        className="absolute rounded-sm"
                        style={{
                            width: size,
                            height: size,
                            backgroundColor: color,
                            animation: `confetti-fly 0.8s ease-out forwards`,
                            '--dx': `${dx}px`,
                            '--dy': `${dy}px`,
                        } as React.CSSProperties}
                    />
                );
            })}
        </div>
    );
};

export const DailyWinsChecklist: React.FC = () => {
    const { dailyWins, totalStars, streak, toggleWin, checkAndResetDaily } = useAppStore();
    const [bursts, setBursts] = useState<Array<{ id: number; x: number; y: number }>>([]);
    let burstId = 0;

    useEffect(() => {
        checkAndResetDaily();
    }, [checkAndResetDaily]);

    const handleToggle = (winId: string, e: React.MouseEvent) => {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const id = burstId++;
        setBursts(prev => [...prev, { id, x, y }]);
        toggleWin(winId);
    };

    const removeBurst = (id: number) => setBursts(prev => prev.filter(b => b.id !== id));

    return (
        <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col mb-6">
            <div className="flex justify-between items-center mb-4 px-1">
                <h3 className="font-bold text-gray-800 text-lg">Ritual Harian</h3>
                <div className="flex items-center gap-2">
                    {streak > 0 && (
                        <div className="flex items-center gap-1 bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
                            <span className="text-orange-500 font-bold text-sm">🔥 {streak}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                        <span className="text-yellow-500 font-bold">⭐ {totalStars}</span>
                    </div>
                </div>
            </div>

            <p className="text-xs text-gray-400 font-medium mb-4 px-1 leading-relaxed">
                Kumpulkan energi hari ini. Nggak usah urut, mana aja yang lagi gampang dikerjain.
            </p>

            <div className="flex flex-col gap-3 relative">
                {dailyWins.map((win) => {
                    if (win.isCompleted) return null;

                    return (
                        <button
                            key={win.id}
                            onClick={(e) => handleToggle(win.id, e)}
                            className="w-full bg-brand-bg hover:bg-indigo-50 active:scale-95 transition-all text-left p-4 rounded-2xl flex items-center justify-between group border border-transparent hover:border-indigo-100"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                                    {win.icon}
                                </div>
                                <span className="font-semibold text-gray-700">{win.title}</span>
                            </div>
                            <div className="text-xs font-bold text-brand-secondary bg-teal-50 px-2 py-1 rounded-lg">
                                +1 ⭐
                            </div>
                        </button>
                    );
                })}

                {/* State Semua Selesai */}
                {dailyWins.length > 0 && dailyWins.every(w => w.isCompleted) && (
                    <div className="py-8 flex flex-col items-center justify-center text-center animate-fade-in">
                        <span className="text-4xl mb-2">🎉</span>
                        <p className="font-bold text-gray-700">Semua Ritual Selesai!</p>
                        <p className="text-sm text-gray-400 mt-1">Baterai penuh, siap eksekusi target utama.</p>
                    </div>
                )}
            </div>

            {/* Confetti particles */}
            {bursts.map(b => (
                <ConfettiBurst key={b.id} x={b.x} y={b.y} onDone={() => removeBurst(b.id)} />
            ))}
        </div>
    );
};
