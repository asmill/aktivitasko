import { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { BottomNav } from './components/BottomNav';
import { ScheduledNotification } from './components/ScheduledNotification';
import { OnboardingScreen } from './components/OnboardingScreen';

// Views
import { HomeView } from './views/HomeView';
import { ActivityView } from './views/ActivityView';
import { BadHabitView } from './views/BadHabitView';
import { ReportView } from './views/ReportView';
import { ProfileView } from './views/ProfileView';

function App() {
  const { currentTab, checkAndResetDaily, hasOnboarded } = useAppStore();

  // Validasi pergantian hari saat aplikasi dibuka dari background
  useEffect(() => {
    checkAndResetDaily();
  }, [checkAndResetDaily]);

  // Tampilkan onboarding jika belum pernah setup
  if (!hasOnboarded) {
    return <OnboardingScreen />;
  }

  return (
    <div className="h-screen bg-brand-bg text-gray-800 flex flex-col max-w-md mx-auto relative overflow-hidden font-sans">

      {/* HEADER DINAMIS BERDASARKAN TAB */}
      <header className="w-full pt-8 pb-4 px-6 z-10 sticky top-0 bg-brand-bg/80 backdrop-blur-md">
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-800 flex gap-2 items-center">
          {currentTab === 'home' && <span className="text-brand-primary">Beranda AktivitasKo</span>}
          {currentTab === 'activity' && <span className="text-indigo-500">Aktivitas & Ritual</span>}
          {currentTab === 'habit' && <span className="text-red-400">Pusat Kendali</span>}
          {currentTab === 'report' && <span className="text-yellow-600">Laporan</span>}
          {currentTab === 'profile' && <span className="text-gray-600">Pejuang Fokus</span>}
        </h1>
      </header>

      {/* RENDER VIEW BERDASARKAN TAB AKTIF */}
      <main className="flex-1 w-full flex flex-col overflow-hidden relative">
        {currentTab === 'home' && <HomeView />}
        {currentTab === 'activity' && <ActivityView />}
        {currentTab === 'habit' && <BadHabitView />}
        {currentTab === 'report' && <ReportView />}
        {currentTab === 'profile' && <ProfileView />}
      </main>

      {/* BOTTOM NAVIGATION FIXED */}
      <BottomNav />

      {/* NOTIFIKASI TERJADWAL (00:00 & 12:00) */}
      <ScheduledNotification />

    </div>
  );
}

export default App;
