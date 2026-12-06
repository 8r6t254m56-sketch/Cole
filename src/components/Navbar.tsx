import {
  Award,
  ClipboardList,
  Compass,
  ExternalLink,
  Film,
  HelpCircle,
  Lock,
  MessageCircle,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { contactConfig, studioProfile } from '../data/siteContent';
import { useI18n } from '../i18n/I18nContext';
import type { UiStringKey } from '../i18n/uiStrings';
import { useTheme } from '../theme/ThemeContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export type AppView = 'about' | 'process' | 'faq' | 'cases' | 'videos' | 'archive' | 'admin';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenContact: () => void;
}

const MAIN_TABS: Array<{
  view: Exclude<AppView, 'admin'>;
  labelKey: UiStringKey;
  icon: typeof Sparkles;
}> = [
  { view: 'about', labelKey: 'navAbout', icon: Sparkles },
  { view: 'process', labelKey: 'navProcess', icon: Compass },
  { view: 'faq', labelKey: 'navFaq', icon: HelpCircle },
  { view: 'cases', labelKey: 'navCases', icon: Award },
  { view: 'videos', labelKey: 'navVideos', icon: Film },
  { view: 'archive', labelKey: 'navArchive', icon: ClipboardList },
];

export function Navbar({ currentView, onNavigate, onOpenContact }: NavbarProps) {
  const { t, tc } = useI18n();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="safe-top-header sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 shadow-2xs backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0B1120]/85">
      {/* 顶栏第一行：品牌标识 + B站入口 + 桌面预约按钮 + 深浅色开关 + 简|繁|EN */}
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DBEAFE] bg-white p-0.5 shadow-xs dark:border-slate-700">
            <img
              src="/images/brand-logo.png"
              alt={tc(studioProfile.brandName)}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-[#0F172A] sm:text-base dark:text-slate-100">
              {tc(studioProfile.brandName)}
            </div>
            <div className="hidden truncate text-[11px] text-[#64748B] sm:block dark:text-slate-400">
              {tc(studioProfile.brandTagline)}
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* ABC 官方哔哩哔哩空间入口 */}
          {contactConfig.bilibiliUrl && currentView !== 'admin' && (
            <a
              href={contactConfig.bilibiliUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={tc(contactConfig.bilibiliTitle)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] py-1 pr-2.5 pl-1 text-xs font-semibold text-[#0047AB] transition hover:border-[#0047AB] hover:bg-[#DBEAFE] dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:border-blue-500 dark:hover:bg-blue-900/60"
            >
              {contactConfig.bilibiliLogoPath && (
                <img
                  src={contactConfig.bilibiliLogoPath}
                  alt="ABC Bilibili"
                  className="h-5 w-5 rounded-full border border-white object-cover shadow-2xs dark:border-slate-700"
                />
              )}
              <span className="sm:hidden">{t('navBilibiliShort')}</span>
              <span className="hidden sm:inline">{t('navBilibiliFull')}</span>
              <ExternalLink className="h-3 w-3 opacity-75" />
            </a>
          )}

          {currentView === 'admin' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#0047AB] dark:bg-blue-950/60 dark:text-blue-300">
              <Lock className="h-3 w-3" />
              {t('navAdmin')}
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenContact}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[#0047AB] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] sm:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {t('navConsult')}
            </button>
          )}

          {/* 全端通用深浅色切换按钮（手机/iPad/电脑皆易点，带悬停提示） */}
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? t('themeSwitchToLight') : t('themeSwitchToDark')}
            aria-label={isDark ? t('themeSwitchToLight') : t('themeSwitchToDark')}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#334155] shadow-2xs transition hover:border-[#0047AB] hover:bg-[#EFF6FF] hover:text-[#0047AB] dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-blue-500 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* 固定右上角语言切换：简 | 繁 | EN */}
          <LanguageSwitcher />
        </div>
      </div>

      {/* 顶栏第二行：6 大主板块选项卡 */}
      {currentView !== 'admin' && (
        <div className="border-t border-[#F1F5F9] bg-[#F8FAFC]/80 dark:border-slate-800/80 dark:bg-[#0B1120]/70">
          <nav
            aria-label="Primary sections"
            className="no-scrollbar mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-3 py-2.5 sm:justify-center sm:gap-2 sm:px-6"
          >
            {MAIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = currentView === tab.view;
              return (
                <button
                  key={tab.view}
                  type="button"
                  onClick={() => onNavigate(tab.view)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-150 sm:px-4 sm:py-2 sm:text-[13px] ${
                    active
                      ? 'bg-[#0047AB] text-white shadow-xs ring-2 ring-[#2563EB]/25 dark:bg-blue-600 dark:ring-blue-500/30'
                      : 'bg-white text-[#475569] ring-1 ring-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#0047AB] dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700/80 dark:hover:bg-slate-800 dark:hover:text-blue-400'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{t(tab.labelKey)}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
