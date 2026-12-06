import { MessageCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { ClientArchive } from './components/ClientArchive';
import { Navbar, type AppView } from './components/Navbar';
import { PublicShowcase } from './components/PublicShowcase';
import { VideoCasesView } from './components/VideoCasesView';
import { WeChatContactModal } from './components/WeChatContactModal';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { ThemeProvider } from './theme/ThemeContext';

function getViewFromPath(pathname: string): AppView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin') return 'admin';
  if (clean === '/archive') return 'archive';
  if (clean === '/process') return 'process';
  if (clean === '/faq') return 'faq';
  if (clean === '/cases') return 'cases';
  if (clean === '/videos') return 'videos';
  return 'about';
}

function getPathFromView(view: AppView): string {
  if (view === 'about') return '/';
  return `/${view}`;
}

function AppShell() {
  const { t } = useI18n();
  const [currentView, setCurrentView] = useState<AppView>(() =>
    getViewFromPath(window.location.pathname),
  );
  const [contactOpen, setContactOpen] = useState(false);

  const navigate = useCallback((view: AppView) => {
    setCurrentView(view);
    const nextPath = getPathFromView(view);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentView(getViewFromPath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isPublicTab =
    currentView === 'about' ||
    currentView === 'process' ||
    currentView === 'faq' ||
    currentView === 'cases';

  return (
    <div className="min-h-dvh bg-[#F8FAFC] text-[#0F172A] transition-colors duration-150 dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar
        currentView={currentView}
        onNavigate={navigate}
        onOpenContact={() => setContactOpen(true)}
      />

      <main>
        {isPublicTab && (
          <PublicShowcase
            activeTab={currentView}
            onNavigate={navigate}
            onOpenContact={() => setContactOpen(true)}
          />
        )}
        {currentView === 'videos' && (
          <VideoCasesView
            onNavigate={navigate}
            onOpenContact={() => setContactOpen(true)}
          />
        )}
        {currentView === 'archive' && <ClientArchive />}
        {currentView === 'admin' && <AdminPortal onBackToSite={() => navigate('about')} />}
      </main>

      {/* 全端右下角悬浮预约咨询按钮（管理后台页隐藏避免遮挡表单） */}
      {currentView !== 'admin' && (
        <button
          type="button"
          onClick={() => setContactOpen(true)}
          className="safe-bottom-float fixed right-4 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#0047AB] to-[#1D4ED8] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#0047AB]/25 transition hover:brightness-110 active:scale-[0.98] sm:right-6 sm:px-5 sm:text-sm"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{t('floatingConsult')}</span>
        </button>
      )}

      <WeChatContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AppShell />
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
