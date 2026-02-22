import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

type TaskItem = { id: string; title: string; estimatedMinutes: number; };

export const ActivityView: React.FC = () => {
    const { dailyWins, addDailyWin, removeDailyWin, reorderDailyWin, setReminderTime, cigCount, totalStars } = useAppStore();

    // State Sub-Tab
    const [activeSubTab, setActiveSubTab] = useState<'tugas' | 'ritual'>('tugas');

    // Emoji Picker Internal (Banyak varian untuk Dopamine Menu)
    const EMOJI_LIST = [
        '🍵', '💧', '🏃', '🚿', '☀️', '📚', '🧘', '🧹', '🥗', '💊', '🍎', '💪', '🎮', '🎨', '📝', '🎧', '🐕', '🌿', '🌱', '🛏️', '🚲', '🏋️', '🛁', '🌻',
        '🍳', '🍔', '🍕', '🍰', '☕', '🥤', '🍼', '🎸', '🎹', '🎬', '🍿', '💻', '📱', '💡', '💰', '💸', '🛒', '🛍️', '📦', '🎁', '🎂', '🎈', '🎉', '🎊',
        '🚗', '🛵', '🚌', '✈️', '⛵', '🗺️', '🧭', '📱', '📞', '🔋', '🔌', '🚿', '🧴', '🧻', '🧽', '🗑️', '🔨', '🔧', '🪛', '🧹', '🪣', '🧺', '👕', '👗'
    ];
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    // State untuk Ritual
    const [newRitualTitle, setNewRitualTitle] = useState('');
    const [newRitualIcon, setNewRitualIcon] = useState('🍵');
    const [isRepeating, setIsRepeating] = useState(true);

    // State (Mock) untuk Tugas (Nanti diangkat ke Store jika butuh sinkron global)
    // Untuk saat ini kita mainkan dalam state lokal ActivityView layaknya HomeView sebelumnya
    const [tasks, setTasks] = useState<TaskItem[]>([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskMinutes, setNewTaskMinutes] = useState('15');

    const handleAddRitual = () => {
        if (!newRitualTitle.trim()) return;
        addDailyWin(newRitualTitle, newRitualIcon, isRepeating);
        setNewRitualTitle('');
        setNewRitualIcon('🍵');
        setIsRepeating(true);
        setShowEmojiPicker(false);
    };

    const handleAddTask = () => {
        if (!newTaskTitle.trim()) return;
        const mins = parseInt(newTaskMinutes) || 15;
        const newTask: TaskItem = {
            id: Date.now().toString(),
            title: newTaskTitle,
            estimatedMinutes: mins,
        };
        setTasks(prev => [...prev, newTask]);
        setNewTaskTitle('');
        setNewTaskMinutes('15');

        // Simpan tasks ke localStorage secara sederhana (jika diinginkan menetap)
        localStorage.setItem('laju-tasks', JSON.stringify([...tasks, newTask]));
    };

    const handleDeleteTask = (id: string) => {
        const updated = tasks.filter(t => t.id !== id);
        setTasks(updated);
        localStorage.setItem('laju-tasks', JSON.stringify(updated));
    };

    // Muat tugas awal
    React.useEffect(() => {
        const saved = localStorage.getItem('laju-tasks');
        if (saved) setTasks(JSON.parse(saved));
    }, []);

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-start pb-24 overflow-y-auto mt-4 px-6 no-scrollbar animate-fade-in">

            {/* Indikator Poin Live Hari Ini (Global untuk Activity) */}
            <div className="w-full flex gap-4 mb-4">
                <div className="flex-1 bg-yellow-50 rounded-xl p-3 border border-yellow-100 flex items-center justify-center gap-2 shadow-sm">
                    <span className="text-xl">⭐</span>
                    <div className="flex flex-col">
                        <span className="text-lg font-black text-yellow-600 leading-none">{totalStars}</span>
                        <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider">Energi Hari Ini</span>
                    </div>
                </div>
                <div className="flex-1 bg-red-50 rounded-xl p-3 border border-red-100 flex items-center justify-center gap-2 shadow-sm">
                    <span className="text-xl">🚬</span>
                    <div className="flex flex-col">
                        <span className="text-lg font-black text-red-500 leading-none">{cigCount}</span>
                        <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Sebats Harian</span>
                    </div>
                </div>
            </div>

            {/* Container Navigasi Sub-Tab */}
            <div className="w-full bg-gray-100 p-1.5 rounded-2xl flex gap-1 mb-6 shadow-inner">
                <button
                    onClick={() => setActiveSubTab('tugas')}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeSubTab === 'tugas' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    🎯 Antrean Tugas
                </button>
                <button
                    onClick={() => setActiveSubTab('ritual')}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeSubTab === 'ritual' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    🍵 Menu Dopamin (Ritual)
                </button>
            </div>

            {/* SUB-TAB TUGAS UTAMA */}
            {activeSubTab === 'tugas' && (
                <div className="w-full animate-fade-in flex flex-col gap-4">

                    {/* Area Tambah Tugas Baru */}
                    <div className="bg-white rounded-3xl p-5 shadow-sm border border-brand-primary/20 flex flex-col gap-3">
                        <h3 className="font-bold text-gray-800 text-sm border-b border-gray-100 pb-2">Buat Tugas Utama</h3>
                        <div className="flex flex-col gap-2">
                            <input
                                type="text"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="Apa fokus besar Anda sekarang?"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                            />
                            <div className="flex gap-2">
                                <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                                    <span className="text-gray-400 text-sm mr-2">⏱️</span>
                                    <input
                                        type="number"
                                        value={newTaskMinutes}
                                        onChange={(e) => setNewTaskMinutes(e.target.value)}
                                        className="w-full bg-transparent py-3 text-sm focus:outline-none"
                                        placeholder="Menit"
                                    />
                                    <span className="text-gray-400 text-xs ml-2">Menit</span>
                                </div>
                                <button
                                    onClick={handleAddTask}
                                    className="bg-brand-primary text-white font-bold px-6 rounded-xl shadow-md hover:bg-indigo-600 active:scale-95 transition-all"
                                >
                                    Tambah
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* List Tugas Draft */}
                    <div className="flex flex-col gap-3">
                        <h3 className="font-bold text-gray-800 text-sm pl-2">Antrean Tugas Saat Ini</h3>
                        {tasks.length > 0 ? tasks.map((t, idx) => (
                            <div key={t.id} className="bg-white p-4 rounded-2xl flex justify-between items-center shadow-sm border border-gray-100">
                                <div className="flex flex-col">
                                    <span className="font-bold text-gray-700">{t.title}</span>
                                    <span className="text-xs text-brand-primary font-medium">{t.estimatedMinutes} Menit (Urutan #{idx + 1})</span>
                                </div>
                                <button
                                    onClick={() => handleDeleteTask(t.id)}
                                    className="w-8 h-8 rounded-full bg-red-50 text-red-400 flex items-center justify-center font-bold hover:bg-red-100 hover:text-red-600 transition-all"
                                >✕</button>
                            </div>
                        )) : (
                            <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 bg-white">
                                <span className="text-2xl mb-2 block">🪽</span>
                                Kosong. Tambahkan tugas di atas!
                            </div>
                        )}
                    </div>
                    <p className="text-center text-[10px] text-gray-400 mt-2">Daftar ini akan dieksekusi satu per satu melalui halaman Dashboard (Home).</p>
                </div>
            )}

            {/* SUB-TAB RITUAL HARIAN */}
            {activeSubTab === 'ritual' && (
                <div className="w-full animate-fade-in flex flex-col gap-4">

                    <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-800 mb-4 border-b border-gray-100 pb-3">Buat Ritual Baru</h3>
                        <div className="flex flex-col gap-3">
                            <div className="flex gap-2 relative">
                                <button
                                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                    className="w-16 h-12 flex items-center justify-center bg-gray-50 border border-gray-200 rounded-xl text-xl hover:bg-gray-100 transition-all"
                                    title="Pilih Ikon"
                                >
                                    {newRitualIcon}
                                </button>

                                <input
                                    type="text"
                                    value={newRitualTitle}
                                    onChange={(e) => setNewRitualTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddRitual()}
                                    className="flex-1 min-w-0 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-primary text-gray-700 font-medium transition-all text-sm"
                                    placeholder="Nama Aktivitas..."
                                />
                            </div>

                            {/* Dropdown/Grid Mini Emoji Picker Berjalan diatas Input Mencegah layout meloncat terlalu jauh */}
                            {showEmojiPicker && (
                                <div className="w-full bg-white p-3 rounded-xl border border-gray-200 shadow-md animate-fade-in my-1 absolute z-20 top-16 left-0">
                                    <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-100">
                                        <span className="text-xs font-bold text-gray-400">Pilih Ikon ({EMOJI_LIST.length} Tersedia)</span>
                                        <button onClick={() => setShowEmojiPicker(false)} className="text-xs font-bold text-red-400 px-2 py-1 rounded bg-red-50 hover:bg-red-100">Tutup</button>
                                    </div>
                                    <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-48 overflow-y-auto pr-1 no-scrollbar pb-2">
                                        {EMOJI_LIST.map((emoji, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => { setNewRitualIcon(emoji); setShowEmojiPicker(false); }}
                                                className="text-xl hover:bg-indigo-50 hover:scale-110 aspect-square rounded-lg flex items-center justify-center transition-all bg-gray-50 border border-gray-100"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Opsi Berulang vs Sekali */}
                            <label className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-all">
                                <input
                                    type="checkbox"
                                    checked={isRepeating}
                                    onChange={(e) => setIsRepeating(e.target.checked)}
                                    className="w-5 h-5 accent-brand-primary rounded-md"
                                />
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold text-gray-700">Ulangi Tiap Hari</span>
                                    <span className="text-[10px] text-gray-400">Jika ditutup, tugas akan hilang besok.</span>
                                </div>
                            </label>

                            <button
                                onClick={handleAddRitual}
                                className="w-full py-3 bg-brand-bg text-brand-primary font-bold rounded-xl mt-2 hover:bg-indigo-50 active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
                            >
                                <span className="text-lg">+</span> Tambah Ritual
                            </button>
                        </div>
                    </div>

                    <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Daftar Aktif</h2>

                        {/* Daftar Ritual Aktif */}
                        <div className="flex flex-col gap-3 justify-start items-stretch mt-4">
                            {dailyWins.map(w => (
                                <div key={w.id} className="flex justify-between items-center bg-brand-bg p-4 rounded-2xl border border-gray-100 hover:border-indigo-100 transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-white shadow-sm flex items-center justify-center rounded-xl text-xl relative">
                                            {w.icon}
                                            {w.isRepeating && (
                                                <span className="absolute -bottom-1 -right-1 text-[10px] bg-brand-primary text-white rounded-full p-0.5" title="Diulang Setiap Hari">
                                                    🔁
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-gray-700 leading-tight">{w.title}</span>
                                            <span className="text-[10px] text-gray-400 font-medium">
                                                {w.isRepeating ? 'Rutinitas Harian' : 'Hanya Hari Ini'}
                                            </span>
                                            {/* Input jam reminder */}
                                            <div className="flex items-center gap-1 mt-1">
                                                <span className="text-[10px] text-gray-400">⏰</span>
                                                <input
                                                    type="time"
                                                    value={w.reminderTime || ''}
                                                    onChange={e => setReminderTime(w.id, e.target.value)}
                                                    className="text-[10px] font-medium text-brand-primary bg-indigo-50 border border-indigo-100 rounded-lg px-1.5 py-0.5 outline-none cursor-pointer hover:bg-indigo-100 transition-all"
                                                    title="Set jam reminder untuk ritual ini"
                                                />
                                                {w.reminderTime && (
                                                    <button
                                                        onClick={() => setReminderTime(w.id, '')}
                                                        className="text-[10px] text-red-300 hover:text-red-500 transition-all"
                                                        title="Hapus reminder"
                                                    >✕</button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="flex flex-col gap-0.5">
                                            <button
                                                onClick={() => reorderDailyWin(dailyWins.indexOf(w), 'up')}
                                                disabled={dailyWins.indexOf(w) === 0}
                                                className="w-6 h-6 bg-white border border-gray-200 rounded-md text-gray-400 hover:text-brand-primary hover:border-brand-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs flex items-center justify-center"
                                                title="Pindah ke atas"
                                            >▲</button>
                                            <button
                                                onClick={() => reorderDailyWin(dailyWins.indexOf(w), 'down')}
                                                disabled={dailyWins.indexOf(w) === dailyWins.length - 1}
                                                className="w-6 h-6 bg-white border border-gray-200 rounded-md text-gray-400 hover:text-brand-primary hover:border-brand-primary disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs flex items-center justify-center"
                                                title="Pindah ke bawah"
                                            >▼</button>
                                        </div>
                                        <button
                                            onClick={() => removeDailyWin(w.id)}
                                            className="text-red-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg font-medium transition-all"
                                            title="Hapus Ritual"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {dailyWins.length === 0 && (
                                <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
                                    <span className="text-2xl mb-2 block">👻</span>
                                    Kosong.
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            )}

        </div>
    );
};
