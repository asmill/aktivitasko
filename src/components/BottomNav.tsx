import React from 'react';
import { Home, ListTodo, CigaretteOff, BarChart3, User } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const BottomNav: React.FC = () => {
    const { currentTab, setCurrentTab } = useAppStore();

    const tabs = [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'activity', label: 'Aktivitas', icon: ListTodo },
        { id: 'habit', label: 'Habit', icon: CigaretteOff },
        { id: 'report', label: 'Report', icon: BarChart3 },
        { id: 'profile', label: 'Profile', icon: User },
    ] as const;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 pb-6 flex justify-between items-center shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] z-50 rounded-t-3xl max-w-md mx-auto">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentTab === tab.id;

                return (
                    <button
                        key={tab.id}
                        onClick={() => setCurrentTab(tab.id)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-300 ${isActive
                            ? 'text-brand-primary scale-110'
                            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <div className={`relative ${isActive ? 'bg-indigo-50 p-2 rounded-xl' : 'p-2'}`}>
                            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            {/* Indikator titik aktif kecil opsional */}
                            {isActive && (
                                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full" />
                            )}
                        </div>
                        <span className={`text-[10px] font-bold ${isActive ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'} transition-all duration-300`}>
                            {tab.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};
