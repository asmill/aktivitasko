import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';

// Helper: generate jadwal makan dari konfigurasi
function generateMealSchedule(mealsPerDay: number, intervalHours: number, startTime: string) {
    const [startH, startM] = startTime.split(':').map(Number);
    const schedule: Array<{ index: number; time: string; type: 'makan' | 'nyemil' }> = [];
    for (let i = 0; i < mealsPerDay; i++) {
        const totalMinutes = startH * 60 + startM + i * intervalHours * 60;
        const h = Math.floor(totalMinutes / 60) % 24;
        const m = totalMinutes % 60;
        const timeStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        const type: 'makan' | 'nyemil' = i % 2 === 0 ? 'makan' : 'nyemil';
        schedule.push({ index: i + 1, time: timeStr, type });
    }
    return schedule;
}

export const BadHabitView: React.FC = () => {
    const { cooldownMinutes, updateCooldownMinutes, maxCig, updateMaxCig, mealConfig, setMealConfig, syncMealWins } = useAppStore();
    const [localCooldown, setLocalCooldown] = useState(cooldownMinutes.toString());
    const [localMaxCig, setLocalMaxCig] = useState(maxCig.toString());
    const [saveMsg, setSaveMsg] = useState('');

    // Meal tracker local state
    const [localMeals, setLocalMeals] = useState(mealConfig.mealsPerDay);
    const [localInterval, setLocalInterval] = useState(mealConfig.intervalHours);
    const [localStart, setLocalStart] = useState(mealConfig.startTime);
    const [mealSaved, setMealSaved] = useState(false);

    const [activeSubTab, setActiveSubTab] = useState<'rokok' | 'makan'>('rokok');

    const handleSaveSettings = () => {
        const min = parseInt(localCooldown);
        const mxCig = parseInt(localMaxCig);
        if (!isNaN(min) && min >= 0 && !isNaN(mxCig) && mxCig > 0) {
            updateCooldownMinutes(min);
            updateMaxCig(mxCig);
            setSaveMsg('✅ Tersimpan!');
            setTimeout(() => setSaveMsg(''), 2000);
        }
    };

    const handleSaveMeal = () => {
        const newConfig = { mealsPerDay: localMeals, intervalHours: localInterval, startTime: localStart };
        setMealConfig(newConfig);
        // Generate jadwal dan sinkron ke Ritual Harian
        const newSchedule = generateMealSchedule(localMeals, localInterval, localStart);
        syncMealWins(newSchedule);
        setMealSaved(true);
        setTimeout(() => setMealSaved(false), 2000);
    };

    const schedule = useMemo(
        () => generateMealSchedule(localMeals, localInterval, localStart),
        [localMeals, localInterval, localStart]
    );

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-start pb-24 overflow-y-auto mt-4 px-6 no-scrollbar animate-fade-in">

            {/* Sub-Tab Navigasi */}
            <div className="w-full bg-gray-100 p-1.5 rounded-2xl flex gap-1 mb-6 shadow-inner">
                <button
                    onClick={() => setActiveSubTab('rokok')}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeSubTab === 'rokok' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    🚬 Kendali Rokok
                </button>
                <button
                    onClick={() => setActiveSubTab('makan')}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeSubTab === 'makan' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    🍱 Target Makan
                </button>
            </div>

            {/* ==================== TAB ROKOK ==================== */}
            {activeSubTab === 'rokok' && (
                <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-4 animate-fade-in">
                    <div className="flex flex-col items-center text-center">
                        <span className="text-5xl mb-4">⏳</span>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Kendali Rokok</h2>
                        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                            Atur jeda wajib antar batang dan batas maksimal kuota harian.
                        </p>

                        <div className="w-full max-w-[220px] mb-4 text-left">
                            <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                                Durasi Jeda antar Batang
                            </label>
                            <div className="relative">
                                <input type="number" value={localCooldown} onChange={e => setLocalCooldown(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-4 text-2xl font-black focus:outline-none focus:ring-4 focus:ring-red-200 text-gray-700 transition-all" placeholder="15" />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">Min</span>
                            </div>
                        </div>

                        <div className="w-full max-w-[220px] mb-6 text-left">
                            <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                                Kuota Batas Harian
                            </label>
                            <div className="relative">
                                <input type="number" value={localMaxCig} onChange={e => setLocalMaxCig(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-4 text-2xl font-black focus:outline-none focus:ring-4 focus:ring-red-200 text-gray-700 transition-all" placeholder="16" />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">Batang</span>
                            </div>
                        </div>

                        <button onClick={handleSaveSettings}
                            className="bg-brand-primary text-white font-bold py-4 rounded-2xl shadow-md hover:bg-indigo-600 active:scale-95 transition-all w-full max-w-[220px]">
                            Simpan Perubahan
                        </button>
                        <div className="h-6 mt-4">
                            {saveMsg
                                ? <p className="text-green-600 text-sm font-bold animate-fade-in">{saveMsg}</p>
                                : <p className="text-xs text-red-400 font-medium">Turunkan kuota secara berkala</p>}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== TAB MAKAN ==================== */}
            {activeSubTab === 'makan' && (
                <div className="w-full flex flex-col gap-4 animate-fade-in">

                    {/* Konfigurasi */}
                    <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800 mb-1">Target Makan Harian</h2>
                        <p className="text-xs text-gray-400 mb-5">Sistem akan generate jadwal <span className="font-bold text-emerald-600">Makan → Nyemil → Makan → Nyemil...</span> secara otomatis.</p>

                        {/* Jumlah makan */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                                Berapa kali makan+nyemil per hari?
                            </label>
                            <div className="flex items-center gap-4 justify-center">
                                <button onClick={() => setLocalMeals(m => Math.max(2, m - 1))}
                                    className="w-11 h-11 bg-gray-100 rounded-2xl text-xl font-bold text-gray-700 hover:bg-gray-200 active:scale-95 transition-all">−</button>
                                <div className="text-center">
                                    <span className="text-4xl font-black text-brand-primary">{localMeals}</span>
                                    <p className="text-xs text-gray-400 mt-1">sesi/hari</p>
                                </div>
                                <button onClick={() => setLocalMeals(m => Math.min(12, m + 1))}
                                    className="w-11 h-11 bg-gray-100 rounded-2xl text-xl font-bold text-gray-700 hover:bg-gray-200 active:scale-95 transition-all">+</button>
                            </div>
                            <p className="text-center text-xs text-gray-400 mt-2">
                                = {Math.ceil(localMeals / 2)} makan besar + {Math.floor(localMeals / 2)} nyemil
                            </p>
                        </div>

                        {/* Interval & jam mulai */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Jarak tiap sesi</label>
                                <div className="flex items-center gap-2 justify-center bg-gray-50 rounded-2xl py-2 border border-gray-200">
                                    <button onClick={() => setLocalInterval(h => Math.max(1, h - 0.5))}
                                        className="w-8 h-8 bg-white rounded-xl text-lg font-bold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all shadow-sm">−</button>
                                    <span className="text-lg font-black text-gray-800 min-w-[3rem] text-center">{localInterval}j</span>
                                    <button onClick={() => setLocalInterval(h => Math.min(6, h + 0.5))}
                                        className="w-8 h-8 bg-white rounded-xl text-lg font-bold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all shadow-sm">+</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Mulai jam</label>
                                <input type="time" value={localStart} onChange={e => setLocalStart(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-3 py-2.5 text-sm font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all text-center" />
                            </div>
                        </div>

                        <button onClick={handleSaveMeal}
                            className="w-full bg-emerald-500 text-white font-bold py-3.5 rounded-2xl hover:bg-emerald-600 active:scale-95 transition-all shadow-lg shadow-emerald-100">
                            {mealSaved ? '✅ Jadwal Tersimpan!' : '💾 Simpan & Aktifkan Reminder'}
                        </button>
                    </div>

                    {/* Preview Jadwal */}
                    <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-800 mb-1">📅 Preview Jadwal Hari Ini</h3>
                        <p className="text-xs text-gray-400 mb-4">Notifikasi reminder akan muncul di jam-jam berikut</p>
                        <div className="flex flex-col gap-2">
                            {schedule.map(item => (
                                <div key={item.index}
                                    className={`flex items-center gap-3 p-3 rounded-2xl border ${item.type === 'makan' ? 'bg-orange-50 border-orange-100' : 'bg-green-50 border-green-100'}`}>
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold ${item.type === 'makan' ? 'bg-orange-100' : 'bg-green-100'}`}>
                                        {item.type === 'makan' ? '🍽️' : '🥜'}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-sm font-bold ${item.type === 'makan' ? 'text-orange-700' : 'text-green-700'}`}>
                                            {item.type === 'makan' ? 'Makan Besar' : 'Nyemil'}
                                        </p>
                                        <p className="text-xs text-gray-400">Sesi ke-{item.index}</p>
                                    </div>
                                    <span className={`text-base font-black ${item.type === 'makan' ? 'text-orange-500' : 'text-green-500'}`}>
                                        {item.time}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};
