import React from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';

interface TaskCardProps {
    id: string;
    title: string;
    estimatedMinutes?: number;
    onSwipeLeft: (id: string) => void;
    onSwipeRight: (id: string) => void;
}

export const SwipeableTaskCard: React.FC<TaskCardProps> = ({
    id,
    title,
    estimatedMinutes,
    onSwipeLeft,
    onSwipeRight
}) => {
    const x = useMotionValue(0);

    // Transformasi warna latar belakang bergantung pada arah geseran
    // Kanan (Kerjakan): Brand Primary (Indigo) -> Cyan/Teal
    // Kiri (Nanti aja): Brand Primary -> Gray/White (Pudar)
    const background = useTransform(
        x,
        [-150, 0, 150],
        ['rgb(243, 244, 246)', 'rgb(99, 102, 241)', 'rgb(20, 184, 166)']
    );

    const color = useTransform(
        x,
        [-150, 0, 150],
        ['rgb(107, 114, 128)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)']
    );

    // Animasi rotasi slight (kecil) saat digeser
    const rotate = useTransform(x, [-200, 200], [-10, 10]);

    const handleDragEnd = (_event: any, info: any) => {
        const offset = info.offset.x;
        const velocity = info.velocity.x;

        // Syarat swipe: Geser jauh (>100px) ATAU geser sangat cepat
        if (offset > 100 || velocity > 500) {
            onSwipeRight(id);
        } else if (offset < -100 || velocity < -500) {
            onSwipeLeft(id);
        }
    };

    return (
        <div className="relative w-full h-48 flex justify-center items-center perspective-1000 my-4">
            {/* Keterangan Teks Belakang Kartu (Background Hint) */}
            <div className="absolute w-full flex justify-between px-6 z-0 mix-blend-multiply opacity-50 font-bold select-none text-gray-400">
                <span className="text-left w-1/2">⏪ Nanti Aja</span>
                <span className="text-right w-1/2 text-teal-600">Kerjakan ⏩</span>
            </div>

            <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }} // Kembali ke tengah jika dilepas
                dragElastic={0.8}
                onDragEnd={handleDragEnd}
                style={{ x, rotate, background, color }}
                className="z-10 w-full h-full rounded-3xl p-6 shadow-xl flex flex-col justify-center cursor-grab active:cursor-grabbing border border-indigo-200/50"
            >
                <h2 className="text-2xl font-bold mb-2 pointer-events-none">{title}</h2>
                {estimatedMinutes && (
                    <p className="opacity-90 font-medium pointer-events-none">
                        Estimasi: {estimatedMinutes} Menit
                    </p>
                )}

                <div className="mt-auto pointer-events-none opacity-60 text-sm flex justify-center items-center gap-2">
                    <span>👈 Geser Nanti</span>
                    <span className="w-1 h-1 bg-current rounded-full" />
                    <span>Geser Kerjakan 👉</span>
                </div>
            </motion.div>
        </div>
    );
};
