import React, { useEffect, useState } from 'react';

// Durasi Pomodoro dalam detik
const POMODORO_WORK = 25 * 60;
const POMODORO_BREAK = 5 * 60;

interface TimeTimerProps {
    totalMinutes: number;
    onComplete?: () => void;
}

export const TimeTimerBlock: React.FC<TimeTimerProps> = ({ totalMinutes, onComplete }) => {
    const [mode, setMode] = useState<'normal' | 'pomodoro'>('normal');

    // --- Normal mode state ---
    const totalNormalSeconds = totalMinutes * 60;
    const [normalSeconds, setNormalSeconds] = useState(totalNormalSeconds);
    const [normalRunning, setNormalRunning] = useState(true);

    // --- Pomodoro mode state ---
    const [pomodoroPhase, setPomodoroPhase] = useState<'work' | 'break'>('work');
    const [pomodoroSeconds, setPomodoroSeconds] = useState(POMODORO_WORK);
    const [pomodoroRunning, setPomodoroRunning] = useState(false);
    const [pomodoroRound, setPomodoroRound] = useState(1);

    // ---- Normal Timer ----
    useEffect(() => {
        if (mode !== 'normal' || !normalRunning || normalSeconds <= 0) return;
        const interval = setInterval(() => {
            setNormalSeconds(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    if (onComplete) onComplete();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [mode, normalRunning, normalSeconds, onComplete]);

    // ---- Pomodoro Timer ----
    useEffect(() => {
        if (mode !== 'pomodoro' || !pomodoroRunning || pomodoroSeconds <= 0) return;
        const interval = setInterval(() => {
            setPomodoroSeconds(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    // Switch phase
                    setPomodoroPhase(ph => {
                        if (ph === 'work') {
                            setPomodoroSeconds(POMODORO_BREAK);
                            return 'break';
                        } else {
                            setPomodoroRound(r => r + 1);
                            setPomodoroSeconds(POMODORO_WORK);
                            return 'work';
                        }
                    });
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [mode, pomodoroRunning, pomodoroSeconds]);

    const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // ---- Normal Mode UI ----
    if (mode === 'normal') {
        const pct = (normalSeconds / totalNormalSeconds) * 100;
        return (
            <div className="w-full flex flex-col gap-2 my-4">
                {/* Mode Toggle */}
                <div className="flex justify-end">
                    <button
                        onClick={() => { setMode('pomodoro'); setPomodoroRunning(false); setPomodoroSeconds(POMODORO_WORK); setPomodoroPhase('work'); setPomodoroRound(1); }}
                        className="text-xs font-bold text-gray-400 hover:text-brand-primary bg-gray-100 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-all"
                    >
                        🍅 Mode Pomodoro
                    </button>
                </div>

                <div className="relative w-full h-28 bg-gray-100 rounded-3xl overflow-hidden shadow-inner">
                    <div className="absolute inset-0 flex items-center justify-center z-10 mix-blend-overlay opacity-60">
                        <span className="text-4xl font-extrabold tracking-widest text-white">
                            {formatTime(normalSeconds)}
                        </span>
                    </div>
                    <div
                        className="absolute bottom-0 w-full bg-brand-secondary rounded-b-3xl transition-all duration-1000"
                        style={{ height: `${pct}%` }}
                    />
                </div>

                <button
                    onClick={() => setNormalRunning(r => !r)}
                    className={`w-full py-2 rounded-2xl text-xs font-bold transition-all ${normalRunning ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' : 'bg-brand-secondary text-white hover:bg-teal-600'}`}
                >
                    {normalRunning ? '⏸ Jeda' : '▶ Lanjut'}
                </button>
            </div>
        );
    }

    // ---- Pomodoro Mode UI ----
    const pomTotal = pomodoroPhase === 'work' ? POMODORO_WORK : POMODORO_BREAK;
    const pomPct = (pomodoroSeconds / pomTotal) * 100;
    const isWork = pomodoroPhase === 'work';

    return (
        <div className="w-full flex flex-col gap-2 my-4">
            {/* Mode Toggle */}
            <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-400">Sesi {pomodoroRound} • {isWork ? '🍅 Fokus' : '☕ Istirahat'}</span>
                <button
                    onClick={() => { setMode('normal'); setNormalRunning(true); setNormalSeconds(totalNormalSeconds); }}
                    className="text-xs font-bold text-gray-400 hover:text-brand-primary bg-gray-100 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-all"
                >
                    ⏱ Timer Biasa
                </button>
            </div>

            <div className={`relative w-full h-28 rounded-3xl overflow-hidden shadow-inner ${isWork ? 'bg-red-50' : 'bg-green-50'}`}>
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    <span className={`text-4xl font-extrabold tracking-widest ${isWork ? 'text-red-500' : 'text-green-600'}`}>
                        {formatTime(pomodoroSeconds)}
                    </span>
                    <span className={`text-xs font-semibold mt-1 ${isWork ? 'text-red-400' : 'text-green-500'}`}>
                        {isWork ? 'FOKUS PENUH' : 'ISTIRAHAT'}
                    </span>
                </div>
                <div
                    className={`absolute bottom-0 w-full rounded-b-3xl transition-all duration-1000 ${isWork ? 'bg-red-300' : 'bg-green-300'}`}
                    style={{ height: `${pomPct}%`, opacity: 0.5 }}
                />
            </div>

            <div className="flex gap-2">
                <button
                    onClick={() => setPomodoroRunning(r => !r)}
                    className={`flex-1 py-2 rounded-2xl text-xs font-bold transition-all ${pomodoroRunning ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' : `${isWork ? 'bg-red-400 text-white hover:bg-red-500' : 'bg-green-400 text-white hover:bg-green-500'}`}`}
                >
                    {pomodoroRunning ? '⏸ Jeda' : (isWork ? '🍅 Mulai Fokus' : '☕ Mulai Istirahat')}
                </button>
                <button
                    onClick={() => { setPomodoroPhase('work'); setPomodoroSeconds(POMODORO_WORK); setPomodoroRunning(false); }}
                    className="px-3 py-2 rounded-2xl text-xs font-bold bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all"
                    title="Reset"
                >
                    ↺
                </button>
            </div>
        </div>
    );
};
