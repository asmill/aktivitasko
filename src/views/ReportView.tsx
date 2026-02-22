import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { DailyRecord } from '../store/useAppStore';
// Import library pencetak PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { WeeklyBarChart } from '../components/WeeklyBarChart';

export const ReportView: React.FC = () => {
    const { history } = useAppStore();

    // State Modal PDF
    const [showPrintModal, setShowPrintModal] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const getWeekOfMonth = (d: Date) => {
        const firstDayOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
        const pastDaysOfMonth = d.getDate();
        return Math.ceil((pastDaysOfMonth + firstDayOfMonth.getDay()) / 7);
    };

    const groupedHistory = history.reduce((acc, record) => {
        const dateObj = new Date(record.date);
        if (isNaN(dateObj.getTime())) return acc;

        const weekNum = getWeekOfMonth(dateObj);
        const monthName = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        const groupKey = `Minggu ke-${weekNum}, ${monthName}`;

        if (!acc[groupKey]) acc[groupKey] = [];
        acc[groupKey].push(record);
        return acc;
    }, {} as Record<string, DailyRecord[]>);

    const recentWeeksOnly = Object.entries(groupedHistory).reverse().slice(0, 2);

    // Helper Parsing Tanggal Indonesia
    const parseIndonesianDate = (dateStr: string) => {
        const months: Record<string, number> = {
            'januari': 0, 'februari': 1, 'maret': 2, 'april': 3, 'mei': 4, 'juni': 5,
            'juli': 6, 'agustus': 7, 'september': 8, 'oktober': 9, 'november': 10, 'desember': 11
        };
        try {
            const parts = dateStr.split(', ')[1]; // "Senin, 10 Februari 2026" -> "10 Februari 2026"
            if (!parts) return new Date(dateStr);

            const [day, monthStr, year] = parts.split(' ');
            const month = months[monthStr.toLowerCase()];

            if (month !== undefined) {
                return new Date(parseInt(year), month, parseInt(day));
            }
            return new Date(dateStr);
        } catch {
            return new Date(dateStr);
        }
    };

    // Fungsi Pembuat PDF dengan jsPDF-AutoTable
    const generatePDF = (records: DailyRecord[], filename: string, subtitle: string) => {
        if (records.length === 0) {
            alert("Tidak ada data dalam direntang waktu ini.");
            return;
        }

        try {
            const doc = new jsPDF('p', 'pt', 'a4'); // Gunakan satuan points ('pt') agar sesuai dengan AutoTable

            // Judul Utama (Di Tengah)
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('Laporan AktivitasKo', doc.internal.pageSize.getWidth() / 2, 40, { align: 'center' });

            // Subjudul (Date Range atau Bulan Ini)
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text(subtitle, doc.internal.pageSize.getWidth() / 2, 60, { align: 'center' });

            // Konfigurasi Kolom & Baris Data
            const tableColumn = ["Tanggal", "Bintang Energi", "Rokok", "Pencapaian"];
            const tableRows = records.map(record => [
                record.date,
                record.totalStars.toString(),
                record.totalCigs.toString(),
                record.completedWins && record.completedWins.length > 0
                    ? record.completedWins.join('\n')
                    : '-'
            ]);

            // Eksekusi AutoTable menggambar Tabel di halaman
            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 80, // Mulai di bawah judul
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold' },
                styles: { fontSize: 11, cellPadding: 6 },
                columnStyles: {
                    0: { cellWidth: 100 },
                    1: { cellWidth: 80, halign: 'center' },
                    2: { cellWidth: 60, halign: 'center' },
                }
            });

            doc.save(`${filename}.pdf`);
        } catch (err) {
            console.error("Gagal cetak PDF", err);
            alert("Gagal memproses PDF.");
        } finally {
            setShowPrintModal(false);
        }
    };

    const handleDownloadPDF = () => {
        if (!startDate || !endDate) {
            alert("Mohon lengkapi tanggal mulai dan selesai.");
            return;
        }

        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        // Filter history global
        const filtered = history.filter(record => {
            const d = parseIndonesianDate(record.date);
            return !isNaN(d.getTime()) && d >= start && d <= end;
        });

        // Format tanggal: YYYY-MM-DD -> "DD Bulan YYYY"
        const formatLabel = (isoStr: string) => {
            const d = new Date(isoStr);
            return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
        };
        generatePDF(filtered, `AktivitasKo_${startDate}_to_${endDate}`, `${formatLabel(startDate)} - ${formatLabel(endDate)}`);
    };

    const handleDownloadMonthlyPDF = () => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        startOfMonth.setHours(0, 0, 0, 0);

        const filtered = history.filter(record => {
            const d = parseIndonesianDate(record.date);
            return !isNaN(d.getTime()) && d >= startOfMonth && d <= now;
        });

        const monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        generatePDF(filtered, `AktivitasKo_Bulan_Ini`, monthName);
    };

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-start pb-24 overflow-y-auto mt-4 px-6 no-scrollbar animate-fade-in print:pb-0 print:px-0 print:mt-0 relative">

            {/* Grafik Bar 7 Hari Terakhir */}
            <WeeklyBarChart history={history} />

            <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6 print:shadow-none print:border-none">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex flex-col">
                        <h2 className="text-xl font-bold text-gray-800">Evaluasi Diri</h2>
                        <p className="text-sm text-gray-400">Pencapaian Dopamin Positif</p>
                    </div>
                    <button
                        onClick={() => setShowPrintModal(true)}
                        className="bg-brand-bg text-brand-primary p-3 rounded-xl font-bold hover:bg-indigo-50 active:scale-95 transition-all flex items-center gap-2 print:hidden"
                        title="Ekspor PDF Kustom"
                    >
                        <span>🖨️</span> Cetak PDF
                    </button>
                </div>

                {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-gray-400 mt-10 py-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200 print:hidden">
                        <span className="text-4xl mb-3">👻</span>
                        <p className="font-bold text-gray-500">Belum Ada Riwayat Lengkap</p>
                        <p className="text-xs text-center mt-2 px-6">Gunakan aplikasi seharian, dan tekan "Akhiri Hari Ini" di layar Profil esok pagi.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-8 w-full">
                        {recentWeeksOnly.map(([weekLabel, records]) => (
                            <div key={weekLabel} className="flex flex-col gap-3">

                                <div className="flex items-center gap-3">
                                    <div className="h-px bg-gray-200 flex-1"></div>
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">{weekLabel}</h3>
                                    <div className="h-px bg-gray-200 flex-1"></div>
                                </div>

                                <div className="grid grid-cols-1 gap-3">
                                    {records.reverse().map((record, idx) => (
                                        <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-3 print:border-gray-300 print:shadow-none">
                                            <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                                                <span className="font-bold text-gray-700">{record.date}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <div className="flex gap-4">
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-xl">⭐</span>
                                                        <span className="font-black text-xl text-yellow-600">{record.totalStars}</span>
                                                        <span className="text-[10px] text-gray-400 font-bold uppercase ml-1">Energi</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-xl">🚬</span>
                                                        <span className="font-black text-xl text-red-500">{record.totalCigs}</span>
                                                        <span className="text-[10px] text-gray-400 font-bold uppercase ml-1">Sebats</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {record.completedWins && record.completedWins.length > 0 && (
                                                <div className="mt-2 bg-brand-bg rounded-xl p-3">
                                                    <span className="text-xs font-bold text-brand-primary block mb-2">Pencapaian Selesai:</span>
                                                    <div className="flex flex-wrap gap-2 text-xs">
                                                        {record.completedWins.map(win => (
                                                            <span key={win} className="bg-white px-2 py-1 rounded shadow-sm text-gray-600">{win}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest mb-4 print:hidden">Laporan Mingguan AktivitasKo</p>

            {/* Modal Ekspor PDF Kustom */}
            {showPrintModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl flex flex-col gap-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">📄 Export Laporan PDF</h3>
                            <button onClick={() => setShowPrintModal(false)} className="text-gray-400 hover:text-red-500 font-bold bg-gray-50 p-2 rounded-xl">✕</button>
                        </div>

                        <div className="flex flex-col gap-3">
                            <h4 className="text-sm font-bold text-gray-600 block mt-1">Unduh Berdasarkan Rentang Waktu</h4>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">Mulai Dari</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs focus:ring-2 focus:ring-brand-primary outline-none font-medium text-gray-700"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">Selesai Pada</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="bg-gray-50 border border-gray-200 p-2 rounded-xl text-xs focus:ring-2 focus:ring-brand-primary outline-none font-medium text-gray-700"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleDownloadPDF}
                                className="w-full bg-brand-primary text-white font-bold p-3 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all text-sm mt-1"
                            >
                                ↓ Download By Date Range
                            </button>
                        </div>

                        <div className="flex items-center gap-3 py-1">
                            <div className="h-px bg-gray-100 flex-1"></div>
                            <span className="text-xs text-brand-primary font-bold">ATAU</span>
                            <div className="h-px bg-gray-100 flex-1"></div>
                        </div>

                        <button
                            onClick={handleDownloadMonthlyPDF}
                            className="w-full bg-brand-bg border border-brand-primary text-brand-primary font-bold p-3 rounded-xl hover:bg-indigo-100 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
                        >
                            <span>📅</span> Download Cepat (Bulan Ini)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
