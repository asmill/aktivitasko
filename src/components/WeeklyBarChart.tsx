import React from 'react';
import type { DailyRecord } from '../store/useAppStore';

interface WeeklyBarChartProps {
    history: DailyRecord[];
}

export const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({ history }) => {
    // Ambil 7 hari terakhir
    const last7 = history.slice(-7);

    if (last7.length === 0) return null;

    const maxCigs = Math.max(...last7.map(r => r.totalCigs), 1);
    const maxStars = Math.max(...last7.map(r => r.totalStars), 1);

    const chartHeight = 120;
    const barWidth = 28;
    const gap = 12;
    const totalWidth = last7.length * (barWidth + gap) - gap;

    return (
        <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-4">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="font-bold text-gray-800">Tren 7 Hari Terakhir</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Rokok vs Bintang Energi</p>
                </div>
                <div className="flex gap-3 text-xs font-bold">
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-rose-400 inline-block" /> Rokok</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" /> Energi</span>
                </div>
            </div>

            <div className="overflow-x-auto">
                <svg width={totalWidth + 8} height={chartHeight + 40} className="overflow-visible mx-auto block">
                    {last7.map((record, i) => {
                        const x = i * (barWidth + gap);
                        const cigH = (record.totalCigs / maxCigs) * chartHeight;
                        const starH = (record.totalStars / maxStars) * chartHeight;

                        // Label hari singkat
                        const dateStr = record.date;
                        // Extract short day name (e.g. "Sen", "Sel", etc.)
                        const dayLabel = dateStr.split(',')[0]?.substring(0, 3) ?? String(i + 1);

                        return (
                            <g key={i} transform={`translate(${x}, 0)`}>
                                {/* Bar Rokok */}
                                <rect
                                    x={0}
                                    y={chartHeight - cigH}
                                    width={barWidth / 2 - 1}
                                    height={cigH}
                                    rx={4}
                                    fill="#fb7185"
                                    opacity={0.85}
                                />
                                {/* Bar Bintang */}
                                <rect
                                    x={barWidth / 2 + 1}
                                    y={chartHeight - starH}
                                    width={barWidth / 2 - 1}
                                    height={starH}
                                    rx={4}
                                    fill="#fbbf24"
                                    opacity={0.85}
                                />
                                {/* Nilai Rokok */}
                                {record.totalCigs > 0 && (
                                    <text x={barWidth / 4 - 0.5} y={chartHeight - cigH - 4} textAnchor="middle" fontSize="9" fill="#fb7185" fontWeight="bold">
                                        {record.totalCigs}
                                    </text>
                                )}
                                {/* Nilai Bintang */}
                                {record.totalStars > 0 && (
                                    <text x={barWidth * 3 / 4 + 0.5} y={chartHeight - starH - 4} textAnchor="middle" fontSize="9" fill="#d97706" fontWeight="bold">
                                        {record.totalStars}
                                    </text>
                                )}
                                {/* Label Hari */}
                                <text x={barWidth / 2} y={chartHeight + 16} textAnchor="middle" fontSize="10" fill="#9ca3af" fontWeight="600">
                                    {dayLabel}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
};
