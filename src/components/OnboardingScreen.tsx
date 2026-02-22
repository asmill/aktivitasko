import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export const OnboardingScreen: React.FC = () => {
    const { completeOnboarding } = useAppStore();
    const [step, setStep] = useState(0);
    const [name, setName] = useState('');
    const [maxCig, setMaxCig] = useState(16);
    const [cooldown, setCooldown] = useState(15);

    const handleFinish = () => {
        const finalName = name.trim() || 'Pejuang Fokus';
        completeOnboarding(finalName, maxCig, cooldown);
    };

    const steps = [
        // Step 0: Selamat Datang
        <div key="welcome" className="flex flex-col items-center text-center gap-6 animate-fade-in">
            <div className="text-6xl">🚀</div>
            <div>
                <h1 className="text-3xl font-black text-gray-800 leading-tight">Selamat Datang di<br /><span className="text-brand-primary">AktivitasKo</span></h1>
                <p className="text-gray-500 mt-3 text-sm leading-relaxed">Asisten harian untuk membantu otak ADHD mu tetap fokus, terukur, dan bahagia.</p>
            </div>
            <div className="w-full bg-brand-bg rounded-2xl p-4 text-left space-y-2">
                {['✅ Tracker ritual harian', '🚬 Kontrol kebiasaan merokok', '⭐ Sistem poin & streak', '📊 Laporan PDF kemajuan'].map(f => (
                    <p key={f} className="text-sm font-medium text-gray-700">{f}</p>
                ))}
            </div>
            <button onClick={() => setStep(1)} className="w-full bg-brand-primary text-white font-bold py-4 rounded-2xl hover:bg-indigo-600 active:scale-95 transition-all text-base shadow-lg shadow-indigo-200">
                Mulai Sekarang →
            </button>
        </div>,

        // Step 1: Nama
        <div key="name" className="flex flex-col items-center text-center gap-6 animate-fade-in">
            <div className="text-5xl">👤</div>
            <div>
                <h2 className="text-2xl font-black text-gray-800">Siapa nama kamu?</h2>
                <p className="text-gray-500 mt-2 text-sm">Opsional, bisa dikosongkan.</p>
            </div>
            <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Nama / Panggilan kamu..."
                className="w-full bg-gray-50 border-2 border-gray-200 focus:border-brand-primary rounded-2xl px-5 py-4 text-lg font-medium text-gray-800 outline-none transition-all text-center"
                maxLength={30}
                autoFocus
            />
            <button onClick={() => setStep(2)} className="w-full bg-brand-primary text-white font-bold py-4 rounded-2xl hover:bg-indigo-600 active:scale-95 transition-all text-base shadow-lg shadow-indigo-200">
                Lanjut →
            </button>
        </div>,

        // Step 2: Target Rokok
        <div key="cig" className="flex flex-col items-center text-center gap-6 animate-fade-in">
            <div className="text-5xl">🚬</div>
            <div>
                <h2 className="text-2xl font-black text-gray-800">Target batas rokok hari ini?</h2>
                <p className="text-gray-500 mt-2 text-sm">Jumlah maksimal batang rokok yang boleh kamu isap per hari.</p>
            </div>
            <div className="flex items-center gap-4 w-full justify-center">
                <button onClick={() => setMaxCig(m => Math.max(1, m - 1))}
                    className="w-14 h-14 bg-gray-100 rounded-2xl text-2xl font-bold text-gray-700 hover:bg-gray-200 active:scale-95 transition-all">−</button>
                <span className="text-5xl font-black text-brand-primary w-20 text-center">{maxCig}</span>
                <button onClick={() => setMaxCig(m => Math.min(60, m + 1))}
                    className="w-14 h-14 bg-gray-100 rounded-2xl text-2xl font-bold text-gray-700 hover:bg-gray-200 active:scale-95 transition-all">+</button>
            </div>
            <p className="text-xs text-gray-400">Rata-rata perokok: 12–20 batang/hari. Mulai realistis, turunkan pelan-pelan.</p>
            <button onClick={() => setStep(3)} className="w-full bg-brand-primary text-white font-bold py-4 rounded-2xl hover:bg-indigo-600 active:scale-95 transition-all text-base shadow-lg shadow-indigo-200">
                Lanjut →
            </button>
        </div>,

        // Step 3: Cooldown
        <div key="cooldown" className="flex flex-col items-center text-center gap-6 animate-fade-in">
            <div className="text-5xl">⏱️</div>
            <div>
                <h2 className="text-2xl font-black text-gray-800">Jeda antar rokok?</h2>
                <p className="text-gray-500 mt-2 text-sm">Jarak waktu minimum antara satu batang ke batang berikutnya (menit).</p>
            </div>
            <div className="flex items-center gap-4 w-full justify-center">
                <button onClick={() => setCooldown(c => Math.max(5, c - 5))}
                    className="w-14 h-14 bg-gray-100 rounded-2xl text-2xl font-bold text-gray-700 hover:bg-gray-200 active:scale-95 transition-all">−</button>
                <span className="text-5xl font-black text-brand-primary w-20 text-center">{cooldown}</span>
                <button onClick={() => setCooldown(c => Math.min(120, c + 5))}
                    className="w-14 h-14 bg-gray-100 rounded-2xl text-2xl font-bold text-gray-700 hover:bg-gray-200 active:scale-95 transition-all">+</button>
            </div>
            <p className="text-xs text-gray-400">Disarankan: 15–30 menit. Ini bisa kamu ubah kapan saja di Pengaturan.</p>
            <button onClick={handleFinish} className="w-full bg-gradient-to-r from-brand-primary to-indigo-600 text-white font-bold py-4 rounded-2xl hover:opacity-90 active:scale-95 transition-all text-base shadow-lg shadow-indigo-200">
                🚀 Mulai Perjalanan!
            </button>
        </div>,
    ];

    return (
        <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center p-8 max-w-md mx-auto">
            {/* Progress dots */}
            <div className="flex gap-2 mb-8">
                {[0, 1, 2, 3].map(i => (
                    <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-brand-primary' : i < step ? 'w-2 bg-brand-primary opacity-40' : 'w-2 bg-gray-200'}`} />
                ))}
            </div>

            <div className="w-full">
                {steps[step]}
            </div>

            {step > 0 && (
                <button onClick={() => setStep(s => s - 1)} className="mt-6 text-sm text-gray-400 hover:text-gray-600 font-medium transition-all">
                    ← Kembali
                </button>
            )}
        </div>
    );
};
