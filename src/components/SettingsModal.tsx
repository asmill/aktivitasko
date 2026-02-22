import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

interface SettingsModalProps {
    onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
    const {
        dailyWins, addDailyWin, removeDailyWin,
        cooldownMinutes, updateCooldownMinutes,
        history, endDay
    } = useAppStore();

    const [newRitualTitle, setNewRitualTitle] = useState('');
    const [newRitualIcon, setNewRitualIcon] = useState('🍵');

    const [localCooldown, setLocalCooldown] = useState(cooldownMinutes.toString());

    const handleAddRitual = () => {
        if (!newRitualTitle.trim()) return;
        addDailyWin(newRitualTitle, newRitualIcon, true);
        setNewRitualTitle('');
    };

    const handleSaveCooldown = () => {
        const min = parseInt(localCooldown);
        if (!isNaN(min) && min >= 0) {
            updateCooldownMinutes(min);
        }
    };

    const handleEndDay = () => {
        if (confirm("Yakin ingin mengakhiri hari dan mereset penghitung sekarang?")) {
            endDay();
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center animate-fade-in p-4">
            <div className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl relative">

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500 hover:bg-gray-200"
                >
                    ✕
                </button>

                <h2 className="text-2xl font-bold mb-6 text-gray-800">Pengaturan</h2>

                {/* --- Section 1: Kustomisasi Ritual --- */}
                <section className="mb-8">
                    <h3 className="font-bold text-gray-700 mb-3 border-b pb-2">Kustomisasi Ritual</h3>

                    <div className="flex flex-col gap-2 mb-4">
                        {dailyWins.map(w => (
                            <div key={w.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <span className="text-gray-600">{w.icon} {w.title}</span>
                                <button
                                    onClick={() => removeDailyWin(w.id)}
                                    className="text-red-400 hover:text-red-500 font-medium px-2"
                                >Hapus</button>
                            </div>
                        ))}
                    </div>

                    <div className="flex gap-2 mb-2">
                        <input
                            type="text"
                            maxLength={2}
                            value={newRitualIcon}
                            onChange={(e) => setNewRitualIcon(e.target.value)}
                            className="w-16 bg-gray-100 rounded-xl text-center text-xl focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="Ikon"
                        />
                        <input
                            type="text"
                            value={newRitualTitle}
                            onChange={(e) => setNewRitualTitle(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddRitual()}
                            className="flex-1 bg-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="Nama Ritual Baru..."
                        />
                    </div>
                    <button
                        onClick={handleAddRitual}
                        className="w-full py-3 bg-brand-bg text-brand-primary font-bold rounded-xl mt-2 hover:bg-indigo-50"
                    >
                        + Tambah Ritual
                    </button>
                </section>

                {/* --- Section 2: Jeda Rokok (Timer Fleksibel) --- */}
                <section className="mb-8">
                    <h3 className="font-bold text-gray-700 mb-3 border-b pb-2">Jeda Merokok (Menit)</h3>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            value={localCooldown}
                            onChange={(e) => setLocalCooldown(e.target.value)}
                            className="flex-1 bg-gray-100 rounded-xl px-4 py-3 text-center font-bold focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="Contoh: 15"
                        />
                        <button
                            onClick={handleSaveCooldown}
                            className="bg-brand-primary text-white font-bold px-6 rounded-xl shadow-md hover:bg-indigo-600"
                        >
                            Simpan
                        </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Durasi ini bisa Anda tingkatkan bulan depan secara bertahap.</p>
                </section>


                {/* --- Section 3: Rekap Historis & Akhiri Hari --- */}
                <section>
                    <h3 className="font-bold text-gray-700 mb-3 border-b pb-2">Riwayat Pencapaian</h3>

                    <div className="flex flex-col gap-2 max-h-40 overflow-y-auto mb-4 bg-gray-50 rounded-xl p-3 border border-gray-100 no-scrollbar">
                        {history.length === 0 ? (
                            <p className="text-gray-400 text-sm text-center py-4">Belum ada riwayat hari yang diakhiri.</p>
                        ) : (
                            history.slice().reverse().map((h, i) => (
                                <div key={i} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                                    <span className="font-medium text-gray-600 text-sm">{h.date}</span>
                                    <div className="flex gap-3 text-xs font-bold">
                                        <span className="text-yellow-500">⭐ {h.totalStars}</span>
                                        <span className="text-gray-500">🚬 {h.totalCigs}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <button
                        onClick={handleEndDay}
                        className="w-full py-4 mt-2 bg-gray-800 text-white font-bold rounded-2xl hover:bg-gray-900 shadow-md"
                    >
                        🌙 Akhiri Hari Ini (Simpan & Reset)
                    </button>
                    <p className="text-xs text-center text-gray-400 mt-3 px-2">
                        Mereset seluruh *tracker* dan menyimpan performa hari ini ke riwayat. Jangan khawatir jika terlewat, esok pagi otomatis ter-reset.
                    </p>
                </section>

            </div>
        </div>
    );
};
