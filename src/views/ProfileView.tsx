import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export const ProfileView: React.FC = () => {
    const { endDay, exportData, importData } = useAppStore();
    const [importText, setImportText] = useState('');

    const handleExport = async () => {
        const text = exportData();
        if (!text) {
            alert('Gagal membuat backup data.');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            alert('Berhasil disalin! Silakan paste kode tersebut di HP/Laptop Anda.');
        } catch (err) {
            // Fallback untuk browser tua
            prompt('Copy kode panjang ini secara manual:', text);
        }
    };

    const handleImport = () => {
        if (!importText.trim()) return;

        if (confirm("Perhatian! Melakukan impor akan MENUBUK/MENGHAPUS data yang ada di alat ini dan menggantinya dengan data dari kode backup. Lanjutkan?")) {
            const success = importData(importText.trim());
            if (success) {
                alert('Impor Data Berhasil! Aplikasi akan melakukan sinkronisasi instan.');
                setImportText('');
                // Opsional: Reload paksa kalau state-nya nyangkut di layer lain
                // window.location.reload(); 
            } else {
                alert('Gagal! Kode backup tidak valid atau rusak.');
            }
        }
    };

    const handleEndDay = () => {
        if (confirm("Yakin ingin menyelesaikan rekap hari ini dan mereset ke angka 0?")) {
            endDay();
            if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([100, 50, 100, 50, 200]);
            }
            alert('Selamat istirahat! Sampai jumpa esok hari.');
        }
    };

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-start pb-24 overflow-y-auto mt-4 px-6 no-scrollbar animate-fade-in">

            <div className="w-full bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col items-center mb-6">
                <div className="w-24 h-24 bg-brand-primary text-white rounded-full flex items-center justify-center text-4xl shadow-lg mb-4">
                    👤
                </div>
                <h2 className="text-2xl font-black text-gray-800">Profil Saya</h2>
                <p className="text-sm font-medium text-gray-400 mt-1">Pejuang Fokus level 1</p>
            </div>

            <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6">
                <h3 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
                    <span className="text-xl">🌙</span> Ritual Malam Akhir Hari
                </h3>
                <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                    Mereset seluruh target dan rokok kembali ke nol. Seluruh perolehan bintang dan rokok Anda hari ini akan diamankan ke dalam Riwayat Laporan (Report) agar Anda bisa mengevaluasinya nanti.
                </p>

                <button
                    onClick={handleEndDay}
                    className="w-full py-4 bg-gray-900 text-white font-black rounded-2xl hover:bg-black active:scale-95 transition-all shadow-xl shadow-gray-200"
                >
                    Tidur / Akhiri Hari Ini
                </button>
            </div>

            <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6">
                <h3 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
                    <span className="text-xl">🔌</span> Sinkronisasi (Offline)
                </h3>
                <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                    Pindahkan semua pencapaian Anda ke HP/Laptop lain tanpa harus login.
                </p>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={handleExport}
                        className="w-full py-3 bg-brand-bg text-brand-primary font-bold rounded-2xl border border-indigo-100 hover:bg-indigo-50 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
                    >
                        <span>📤</span> Salin Kode Backup Saya
                    </button>

                    <div className="flex gap-2 relative mt-2">
                        <input
                            type="text"
                            value={importText}
                            onChange={(e) => setImportText(e.target.value)}
                            placeholder="Tempel kode dari perangkat lain..."
                            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-primary text-gray-700 font-medium transition-all text-sm"
                        />
                        <button
                            onClick={handleImport}
                            className="bg-gray-800 text-white font-bold px-4 rounded-xl shadow-md hover:bg-black active:scale-95 transition-all text-sm"
                        >
                            Impor
                        </button>
                    </div>
                </div>
            </div>

            <p className="text-xs text-center text-gray-300 font-medium">AktivitasKo v1.0 - Anti-Overwhelm PWA</p>
        </div>
    );
};
