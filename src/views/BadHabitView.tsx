import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export const BadHabitView: React.FC = () => {
    const { cooldownMinutes, updateCooldownMinutes, maxCig, updateMaxCig } = useAppStore();
    const [localCooldown, setLocalCooldown] = useState(cooldownMinutes.toString());
    const [localMaxCig, setLocalMaxCig] = useState(maxCig.toString());
    const [saveMsg, setSaveMsg] = useState('');

    // State untuk sub-tab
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

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-start pb-24 overflow-y-auto mt-4 px-6 no-scrollbar animate-fade-in">

            {/* Container Navigasi Sub-Tab */}
            <div className="w-full bg-gray-100 p-1.5 rounded-2xl flex gap-1 mb-6 shadow-inner">
                <button
                    onClick={() => setActiveSubTab('rokok')}
                    className={`flex - 1 py - 2.5 rounded - xl text - sm font - bold transition - all ${activeSubTab === 'rokok' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'} `}
                >
                    🚬 Kendali Rokok
                </button>
                <button
                    onClick={() => setActiveSubTab('makan')}
                    className={`flex - 1 py - 2.5 rounded - xl text - sm font - bold transition - all ${activeSubTab === 'makan' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'} `}
                >
                    🍱 Target Makan
                </button>
            </div>

            <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-4 min-h-[50vh]">

                {activeSubTab === 'rokok' && (
                    <div className="animate-fade-in flex flex-col h-full">
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Kendali Rokok</h2>
                        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                            Atur "Pengereman" durasi jeda yang diwajibkan antar sebat, beserta batas maksimal kuota Anda hari ini.
                        </p>

                        <div className="bg-red-50 p-6 rounded-3xl border border-red-100 flex-1 flex flex-col justify-center items-center text-center">
                            <span className="text-5xl mb-4">⏳</span>

                            <div className="w-full max-w-[220px] mb-4 text-left">
                                <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                                    Durasi Jeda antar Batang
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={localCooldown}
                                        onChange={(e) => setLocalCooldown(e.target.value)}
                                        className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-4 text-left text-2xl font-black focus:outline-none focus:ring-4 focus:ring-red-200 text-gray-700 transition-all"
                                        placeholder="15"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">Min</span>
                                </div>
                            </div>

                            <div className="w-full max-w-[220px] mb-6 text-left">
                                <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                                    Kuota Batas Harian
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={localMaxCig}
                                        onChange={(e) => setLocalMaxCig(e.target.value)}
                                        className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-4 text-left text-2xl font-black focus:outline-none focus:ring-4 focus:ring-red-200 text-gray-700 transition-all"
                                        placeholder="16"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">Batang</span>
                                </div>
                            </div>

                            <div className="w-full max-w-[220px]">
                                <button
                                    onClick={handleSaveSettings}
                                    className="bg-brand-primary text-white font-bold py-4 rounded-2xl shadow-md hover:bg-indigo-600 active:scale-95 transition-all w-full"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>

                            {/* Fixed letak notifikasi tersimpan (selalu tersedia ruangnya biar UI tak lompat) */}
                            <div className="h-6 mt-4">
                                {saveMsg ? (
                                    <p className="text-green-600 text-sm font-bold animate-fade-in">{saveMsg}</p>
                                ) : (
                                    <p className="text-xs text-red-400 font-medium">Turunkan kuota secara berkala</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeSubTab === 'makan' && (
                    <div className="animate-fade-in flex flex-col h-full items-center justify-center text-center">
                        <span className="text-6xl mb-6">🍳</span>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Pengingat Gizi Harian</h2>
                        <p className="text-sm text-gray-500 mb-8 leading-relaxed max-w-[250px]">
                            Fitur pengingat makan 6x sehari sedang kami asah agar berfungsi otomatis tanpa membebani jadwal Anda.
                        </p>

                        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-4 w-full">
                            <p className="text-sm font-bold text-gray-400">Akan Hadir di Pembaruan AktivitasKo v1.5</p>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
