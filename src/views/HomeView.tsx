import React, { useState, useEffect } from 'react';
import { CigaretteTracker } from '../components/CigaretteTracker';
import { SwipeableTaskCard } from '../components/SwipeableTaskCard';
import { TimeTimerBlock } from '../components/TimeTimerBlock';
import { DailyWinsChecklist } from '../components/DailyWinsChecklist';

interface TaskItem {
    id: string;
    title: string;
    estimatedMinutes: number;
}

export const HomeView: React.FC = () => {
    const [tasks, setTasks] = useState<TaskItem[]>([]);
    const [activeTask, setActiveTask] = useState<TaskItem | null>(null);

    // Sinkronisasi dengan localStorage yang di-set dari ActivityView
    useEffect(() => {
        const saved = localStorage.getItem('laju-tasks');
        if (saved) setTasks(JSON.parse(saved));
    }, []);

    const currentTask = tasks.length > 0 ? tasks[0] : null;

    const handleSwipeLeft = () => {
        setTasks((prev) => {
            if (prev.length === 0) return prev;
            const newTasks = [...prev];
            const skippedTask = newTasks.shift();
            if (skippedTask) newTasks.push(skippedTask);
            localStorage.setItem('laju-tasks', JSON.stringify(newTasks));
            return newTasks;
        });
    };

    const handleSwipeRight = () => {
        if (currentTask) setActiveTask(currentTask);
    };

    const handleTaskComplete = () => {
        if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate([100, 50, 100]);
        }
        setActiveTask(null);
        setTasks((prev) => {
            const next = prev.slice(1);
            localStorage.setItem('laju-tasks', JSON.stringify(next));
            return next;
        });
    };

    const handleDeleteCurrentTask = () => {
        setTasks(prev => {
            const next = prev.slice(1);
            localStorage.setItem('laju-tasks', JSON.stringify(next));
            return next;
        });
    };

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-start pb-24 overflow-y-auto mt-4 px-6 no-scrollbar">

            {/* STATE 1: Sedang Menjalankan Tugas (Mode Lorong) */}
            {activeTask && (
                <div className="flex flex-col w-full items-center justify-center animate-fade-in relative z-10 my-auto h-[60vh]">
                    <div className="bg-white p-8 rounded-3xl shadow-lg w-full text-center relative overflow-hidden border border-gray-100 flex flex-col h-full justify-between">
                        <div className="z-10 mt-8">
                            <p className="text-brand-primary font-bold tracking-widest uppercase text-xs mb-2">Fokus Tunggal</p>
                            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-600 leading-snug">
                                {activeTask.title}
                            </h2>
                        </div>
                        <div className="z-10 flex flex-col items-center mb-6">
                            <button
                                onClick={handleTaskComplete}
                                className="bg-brand-secondary text-white font-bold py-4 px-10 rounded-2xl shadow-md hover:bg-teal-600 hover:shadow-lg active:scale-95 transition-all w-full max-w-[200px]"
                            >
                                Selesai
                            </button>
                        </div>
                        <TimeTimerBlock totalMinutes={activeTask.estimatedMinutes} />
                    </div>
                </div>
            )}

            {/* STATE 2: Menampilkan Daftar Tugas */}
            {!activeTask && (
                <div className="w-full relative z-10 flex flex-col gap-4 animate-fade-in">

                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
                        <div className="flex justify-between items-center mb-4 px-1">
                            <h3 className="font-bold text-gray-800 text-lg">Reminder Tracker</h3>
                        </div>
                        <CigaretteTracker />
                    </div>

                    <DailyWinsChecklist />

                    {currentTask ? (
                        <div className="relative">
                            <div className="absolute right-4 top-4 z-20">
                                <button
                                    onClick={handleDeleteCurrentTask}
                                    className="w-8 h-8 bg-white/50 backdrop-blur-sm shadow-sm rounded-full flex items-center justify-center text-red-400 hover:text-red-500 hover:bg-red-50 transition-all font-bold"
                                    title="Hapus tugas ini dari antrean"
                                >
                                    ✕
                                </button>
                            </div>
                            <SwipeableTaskCard
                                key={currentTask.id}
                                id={currentTask.id}
                                title={currentTask.title}
                                estimatedMinutes={currentTask.estimatedMinutes}
                                onSwipeLeft={handleSwipeLeft}
                                onSwipeRight={handleSwipeRight}
                            />
                        </div>
                    ) : (
                        // Sesuai Request Halaman Home bersih: Kosong karena tidak ada tugas saja
                        <div className="flex flex-col items-center justify-center text-gray-400 mt-2 bg-white rounded-3xl py-12 border border-gray-100 shadow-sm animate-fade-in">
                            <span className="text-4xl mb-3">🪽</span>
                            <p className="font-bold text-gray-600">Terbang Bebas</p>
                            <p className="text-xs text-center mt-2 px-6">Tidak ada antrean tugas utama.</p>
                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('nav-activity'))}
                                className="mt-6 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs font-bold text-gray-500 hover:bg-gray-100 transition-all"
                            >
                                Tambah via Tab Aktivitas &rarr;
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
