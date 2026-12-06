import {
  Activity,
  ArrowDown,
  ArrowRight,
  Award,
  Brain,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  ClipboardList,
  Compass,
  Eye,
  Film,
  HeartHandshake,
  HelpCircle,
  Layers,
  Lock,
  MessageCircle,
  RefreshCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  X,
  XCircle,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import {
  abcComparisonHeader,
  abcComparisonItems,
  abcFiveLaws,
  abcFiveLawsTitle,
  frequencyGuideHeader,
  frequencyScenarios,
  postureTruths,
  postureTruthsHeader,
  practitionerProfile,
  qaList,
  rehabCases,
  studioProfile,
  timelineSteps,
  treatmentScopeCards,
  treatmentScopeHeader,
  unwindingContent,
  type PostureSubGroup,
  type QaCategory,
} from '../data/siteContent';
import { useI18n } from '../i18n/I18nContext';
import { HomeScrollspyToc } from './HomeScrollspyToc';
import { HeroAlignmentIllustration, TimelineStepIllustration } from './MedicalIllustrations';
import type { AppView } from './Navbar';

const Spine3DSandbox = lazy(() => import('./Spine3DSandbox'));

function SpineSandboxSkeleton() {
  return (
    <section className="space-y-4">
      <div className="space-y-2 px-1">
        <div className="h-3.5 w-44 animate-pulse rounded-full bg-[#DBEAFE] dark:bg-blue-900/50" />
        <div className="h-7 w-64 animate-pulse rounded-xl bg-[#E2E8F0]" />
      </div>
      <div className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5 shadow-xs sm:p-4">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex h-[330px] w-full flex-col items-center justify-center gap-3 rounded-2xl bg-gradient-to-b from-[#60A5FA] via-[#93C5FD] to-[#DBEAFE] text-[#0047AB] dark:text-[#60A5FA] sm:h-[360px] lg:col-span-7 lg:h-[550px]">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#0047AB]/25 border-t-[#0047AB]" />
            <span className="text-xs font-bold tracking-wide">3D Anatomy Loading…</span>
          </div>
          <div className="hidden animate-pulse rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 lg:col-span-5 lg:block lg:h-[550px]" />
        </div>
      </div>
    </section>
  );
}

const CURRENT_YEAR = new Date().getFullYear();

const LAW_ICONS = [Activity, Wrench, Target, Layers, ShieldCheck];
const SCOPE_ICONS = {
  spine: Activity,
  posture: Compass,
  cranial: Brain,
  limbs: Zap,
} as const;

export type PublicTab = 'about' | 'process' | 'faq' | 'cases';

interface PublicShowcaseProps {
  activeTab: PublicTab;
  onNavigate: (view: AppView) => void;
  onOpenContact: () => void;
}

export function PublicShowcase({ activeTab, onNavigate, onOpenContact }: PublicShowcaseProps) {
  const { lang, t, tc } = useI18n();
  const [activeStepId, setActiveStepId] = useState<string>(timelineSteps[0]?.id ?? 'step-1');
  const [faqSubTab, setFaqSubTab] = useState<QaCategory>('posture');
  const [postureSubTab, setPostureSubTab] = useState<PostureSubGroup>('general');
  const [openQaIds, setOpenQaIds] = useState<Record<string, boolean>>({});
  const [certModalOpen, setCertModalOpen] = useState(false);

  const toggleQa = (id: string) => {
    setOpenQaIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredQas = qaList.filter((item) => {
    if (item.category !== faqSubTab) return false;
    if (faqSubTab === 'posture') {
      return item.postureSubGroup === postureSubTab;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pt-5 pb-32 sm:px-6 sm:pt-7 sm:pb-28">
      {/* ====================================================================
       * 板块 1：【关于 ABC】（默认主页 — 4 大核心模块）
       * ================================================================== */}
      {activeTab === 'about' && (
        <div className="space-y-8">
          {/* 主页专属悬浮章节目录点选滑动条（电脑左侧轨道 / iPad 折叠浮条 / 手机顶部横向快跳） */}
          <HomeScrollspyToc />

          {/* 1. 品牌导语 Hero */}
          <section
            id="hero"
            className="scroll-mt-36 overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-8 md:scroll-mt-32 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="grid items-center gap-6 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                  {tc(studioProfile.heroBadge)}
                </span>

                <div className="space-y-1.5">
                  <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-[#0F172A] dark:text-slate-100 sm:text-3xl">
                    {tc(studioProfile.heroTitle)}
                  </h1>
                  <p className="text-sm font-bold text-[#0047AB] dark:text-[#60A5FA] sm:text-base">
                    {tc(studioProfile.heroSubtitle)}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                  {tc(studioProfile.heroIntro)}
                </p>

                <div className="rounded-2xl border border-[#DBEAFE] dark:border-blue-900/60 bg-[#EFF6FF]/65 dark:bg-blue-950/45 dark:bg-blue-950/45 px-3.5 py-2.5 text-xs leading-relaxed text-[#1E293B] dark:text-slate-200">
                  <span className="font-bold text-[#0047AB] dark:text-[#60A5FA]">✦ </span>
                  {tc(studioProfile.heroReassurance)}
                </div>

                <div className="flex flex-wrap gap-2 pt-0.5">
                  {studioProfile.heroHighlights.map((hl, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DBEAFE] dark:border-blue-900/60 bg-[#F8FAFC] dark:bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-[#0047AB] dark:text-[#60A5FA]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                      {tc(hl)}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0047AB] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] active:scale-[0.99]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t('ctaBookNow')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('process')}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#111827] px-5 py-3 text-sm font-semibold text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60"
                  >
                    <Compass className="h-4 w-4" />
                    {t('ctaExploreProcess')}
                  </button>
                </div>
              </div>

              <div className="md:col-span-5">
                <HeroAlignmentIllustration />
              </div>
            </div>
          </section>

          {/* 1.5 主理康复师紧凑名片卡 */}
          <section
            id="practitioner"
            className="scroll-mt-36 rounded-3xl border border-[#E2E8F0] border-l-4 border-l-[#0047AB] bg-white p-4 shadow-xs sm:p-5 md:scroll-mt-32 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                {/* 圆形头像预留位：有照片展示照片，无照片展示钴蓝渐变 Cole 徽章 */}
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-[#DBEAFE] dark:ring-blue-900/60 sm:h-16 sm:w-16">
                  {practitionerProfile.avatarUrl ? (
                    <img
                      src={practitionerProfile.avatarUrl}
                      alt={tc(practitionerProfile.name)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0047AB] to-[#1D4ED8] text-white">
                      <span className="text-sm font-extrabold tracking-wide sm:text-base">
                        Cole
                      </span>
                      <span className="text-[9px] font-medium tracking-widest text-[#DBEAFE]">
                        ABC™
                      </span>
                    </div>
                  )}
                </div>

                {/* 姓名、官方认证徽章与精炼简介 */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h2 className="text-lg font-bold text-[#0F172A] dark:text-slate-100 sm:text-xl">
                    {tc(practitionerProfile.name)}
                  </h2>

                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-[#0047AB] dark:text-[#60A5FA]">
                      <ShieldCheck className="h-3 w-3 shrink-0 text-[#2563EB] dark:text-blue-400" />
                      <span>{tc(practitionerProfile.badgeTitle)}</span>
                    </span>
                    {lang !== 'en' && (
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        {practitionerProfile.enSubtitle}
                      </p>
                    )}
                  </div>

                  <p className="pt-0.5 text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                    {tc(practitionerProfile.bio)}
                  </p>
                </div>
              </div>

              {/* 右侧：官方证书缩略预览 + 微信咨询按钮 */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] dark:border-slate-800/80 pt-3 sm:shrink-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 sm:pl-3">
                {practitionerProfile.certificateUrl && (
                  <button
                    type="button"
                    onClick={() => setCertModalOpen(true)}
                    className="group relative flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#DBEAFE] dark:border-blue-900/60 bg-[#F8FAFC] dark:bg-slate-800/80 p-1.5 pr-3 transition hover:border-[#0047AB] dark:hover:border-blue-500 hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60"
                  >
                    <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xs">
                      <img
                        src={practitionerProfile.certificateUrl}
                        alt={t('certificateModalTitle')}
                        className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/20 opacity-0 transition group-hover:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5 text-white" />
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        <Award className="h-3 w-3 text-[#2563EB] dark:text-blue-400" />
                        <span>{t('btnViewCertificate')}</span>
                      </div>
                      <div className="text-[10px] text-[#64748B] dark:text-slate-400">{t('certificateTapHint')}</div>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-4 py-2 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA] ring-1 ring-[#BFDBFE] dark:ring-blue-800/60 transition hover:bg-[#0047AB] hover:text-white hover:ring-[#0047AB]"
                >
                  <span>{t('btnAddWechatConsult')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* 1.6 核心调理范围：我们可以帮您改善哪些身体问题？（2x2 四宫格） */}
          <section id="scope" className="scroll-mt-36 space-y-4 md:scroll-mt-32">
            <div className="space-y-1.5 px-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB] dark:text-blue-400">
                <Target className="h-3.5 w-3.5" />
                <span>{tc(treatmentScopeHeader.badge)}</span>
              </div>
              <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {tc(treatmentScopeHeader.title)}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {tc(treatmentScopeHeader.introPrefix)}
                <strong className="font-bold text-[#0F172A] dark:text-slate-100">
                  {tc(treatmentScopeHeader.introHighlight)}
                </strong>
                {tc(treatmentScopeHeader.introSuffix)}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {treatmentScopeCards.map((card) => {
                const IconComp = SCOPE_ICONS[card.id];
                return (
                  <article
                    key={card.id}
                    className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs transition hover:border-[#BFDBFE] dark:hover:border-blue-800 hover:shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]">
                          <IconComp className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0047AB] dark:text-[#60A5FA]">
                              {card.number}
                            </span>
                            <span className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400">
                              {tc(card.subBadge)}
                            </span>
                          </div>
                          <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                            {tc(card.title)}
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                        {tc(card.summary)}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {card.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border border-[#DBEAFE]/80 dark:border-blue-900/60 dark:border-blue-900/60 bg-[#F8FAFC] dark:bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-[#1E293B] dark:text-slate-200"
                          >
                            {tc(tag)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* 底部贴心引导小字 + 视频案例快捷跳转 */}
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#DBEAFE] dark:border-blue-900/60 bg-[#EFF6FF]/60 dark:bg-blue-950/40 dark:bg-blue-950/40 px-4 py-3 text-xs leading-relaxed text-[#334155] dark:text-slate-300 sm:flex-row sm:items-center">
              <p>
                {t('whatWeTreatFootPrefix')}
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="mx-0.5 inline cursor-pointer font-bold text-[#0047AB] dark:text-[#60A5FA] underline decoration-[#93C5FD] underline-offset-2 transition hover:text-[#1D4ED8]"
                >
                  「{t('btnAddWechatConsult')}」
                </button>
                {t('whatWeTreatFootSuffix')}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('videos')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white dark:bg-[#111827] px-3.5 py-1.5 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA] shadow-2xs ring-1 ring-[#BFDBFE] dark:ring-blue-800/60 transition hover:bg-[#0047AB] hover:text-white hover:ring-[#0047AB]"
              >
                <Film className="h-3.5 w-3.5" />
                <span>{t('whatWeTreatVideosCta')}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </section>

          {/* 1.8 对比科普：为什么我们和「传统正骨」不一样？ */}
          <section id="vs-traditional" className="scroll-mt-36 space-y-4 md:scroll-mt-32">
            <div className="space-y-1.5 px-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB] dark:text-blue-400">
                <Scale className="h-3.5 w-3.5" />
                <span>{t('comparisonBadge')}</span>
              </div>
              <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {tc(abcComparisonHeader.title)}
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                {tc(abcComparisonHeader.subtitle)}
              </p>
            </div>

            <div className="space-y-3.5">
              {abcComparisonItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-4 shadow-xs sm:p-5"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0047AB] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {t('comparisonDiffPrefix')} {item.number}
                    </span>
                    <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                      {tc(item.title)}
                    </h3>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {/* 传统正骨 */}
                    <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 p-3.5 ring-1 ring-[#E2E8F0] dark:ring-slate-700/80">
                      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400">
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                        <span>{t('comparisonLabelTraditional')}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                        {tc(item.traditional)}
                      </p>
                    </div>

                    {/* ABC™ 结构矫正 */}
                    <div className="rounded-2xl bg-[#EFF6FF]/80 dark:bg-blue-950/50 dark:bg-blue-950/50 p-3.5 ring-1 ring-[#BFDBFE] dark:ring-blue-800/60">
                      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
                        <span>{t('comparisonLabelAbc')}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#1E293B] dark:text-slate-200 sm:text-[13px]">
                        {tc(item.abcApproach)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 2. 核心原理：ABC 身体矫正的五大基本公理（上三下二对称等高网格） */}
          <section id="axioms" className="scroll-mt-36 space-y-4 md:scroll-mt-32">
            <div className="space-y-1 px-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB] dark:text-blue-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('axiomsBadge')}</span>
              </div>
              <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {tc(abcFiveLawsTitle)}
              </h2>
            </div>

            {/* 第一排：公理 01、02、03（宽屏 3 列等宽，手机端单列） */}
            <div className="grid gap-3.5 md:grid-cols-3">
              {abcFiveLaws.slice(0, 3).map((law, idx) => {
                const Icon = LAW_ICONS[idx % LAW_ICONS.length];
                return (
                  <article
                    key={law.id}
                    className="flex h-full flex-col rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs transition hover:border-[#93C5FD] dark:hover:border-blue-700"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-0.5 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        {t('axiomPrefix')} {law.number}
                      </span>
                    </div>
                    <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                      {tc(law.title)}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                      {tc(law.description)}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* 第二排：公理 04、05（宽屏 2 列等宽对称，与第一排卡片视觉风格完全统一） */}
            <div className="grid gap-3.5 md:grid-cols-2">
              {abcFiveLaws.slice(3, 5).map((law, offsetIdx) => {
                const idx = offsetIdx + 3;
                const Icon = LAW_ICONS[idx % LAW_ICONS.length];
                return (
                  <article
                    key={law.id}
                    className="flex h-full flex-col rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs transition hover:border-[#93C5FD] dark:hover:border-blue-700"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-0.5 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        {t('axiomPrefix')} {law.number}
                      </span>
                    </div>
                    <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                      {tc(law.title)}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                      {tc(law.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 2.5 3D 脊柱错位与全身代偿交互演示沙盘（置于五大基本公理下方，React.lazy 懒加载） */}
          <div id="3d-demo" className="scroll-mt-36 md:scroll-mt-32">
            <Suspense fallback={<SpineSandboxSkeleton />}>
              <Spine3DSandbox />
            </Suspense>
          </div>

          {/* 3. 为什么练肌肉、做拉伸很难持久改善体态？ */}
          <section id="posture-cause" className="scroll-mt-36 space-y-4 md:scroll-mt-32">
            <div className="px-1">
              <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {tc(postureTruthsHeader.title)}
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {postureTruths.map((truth) => (
                <article
                  key={truth.id}
                  className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs"
                >
                  <span className="inline-block rounded-lg bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-1 font-mono text-xs font-bold text-[#0047AB] dark:text-[#60A5FA]">
                    {tc(truth.tag)}
                  </span>
                  <h3 className="mt-2.5 text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                    {tc(truth.title)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                    {tc(truth.description)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 4. 损伤累积与康复“解旋（Unwinding）”现象 */}
          <section id="unwinding" className="scroll-mt-36 space-y-4 md:scroll-mt-32">
            <div className="space-y-1 px-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB] dark:text-blue-400">
                <RefreshCcw className="h-3.5 w-3.5" />
                <span>UNWINDING PROCESS</span>
              </div>
              <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {tc(unwindingContent.sectionTitle)}
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* 顺向：损伤如何层层累积 */}
              <div className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs">
                <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                  {tc(unwindingContent.accumulationTitle)}
                </h3>
                <div className="mt-4 space-y-2">
                  {unwindingContent.accumulationSteps.map((stepText, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-start gap-2.5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 p-3 ring-1 ring-[#E2E8F0] dark:ring-slate-700/80">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0047AB] text-[10px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="text-xs leading-relaxed text-[#334155] dark:text-slate-300">
                          {tc(stepText)}
                        </span>
                      </div>
                      {idx < unwindingContent.accumulationSteps.length - 1 && (
                        <div className="flex justify-center text-[#2563EB] dark:text-blue-400">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 逆向：什么是康复解旋（Unwinding） */}
              <div className="flex flex-col justify-between rounded-3xl border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] to-white p-5 shadow-xs dark:border-blue-800/60 dark:from-blue-950/55 dark:to-[#111827]">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0047AB] px-3 py-1 text-[11px] font-bold text-white">
                    <RefreshCcw className="h-3 w-3" />
                    Unwinding
                  </div>
                  <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                    {tc(unwindingContent.unwindingTitle)}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#334155] dark:text-slate-300 sm:text-[13px]">
                    {tc(unwindingContent.unwindingBody)}
                  </p>
                </div>

                <div className="mt-4 rounded-2xl border border-[#BFDBFE] dark:border-blue-800/60 bg-white dark:bg-[#111827] p-3.5 text-xs leading-relaxed font-medium text-[#0047AB] dark:text-[#60A5FA]">
                  {tc(unwindingContent.unwindingHighlight)}
                </div>
              </div>
            </div>

            {/* 引导进入我的档案 */}
            <div className="flex flex-col items-start justify-between gap-3 rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0F172A] dark:text-slate-100">{t('ctaMyArchive')}</div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">{t('realtimeHint')}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 px-4 py-2 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60"
              >
                {t('navArchive')}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
       * 板块 2：【矫正流程】（四步时间轴 + 6 种建议调整频率指南）
       * ================================================================== */}
      {activeTab === 'process' && (
        <div className="space-y-8">
          <section className="space-y-5">
            <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs sm:flex-row sm:items-end sm:p-6">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                  <HeartHandshake className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                  {t('timelineBadge')}
                </span>
                <h1 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                  {t('timelineTitle')}
                </h1>
                <p className="text-sm text-[#475569] dark:text-slate-300">{t('timelineSubtitle')}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#BFDBFE] dark:border-blue-800/60 bg-[#EFF6FF] dark:bg-blue-950/60 px-3 py-1.5 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                <Clock className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                {t('totalSessionTime')}
              </span>
            </div>

            <div className="relative space-y-4 pl-5 sm:pl-7">
              <div
                aria-hidden="true"
                className="absolute top-5 bottom-5 left-[11px] w-0.5 bg-gradient-to-b from-[#0047AB] via-[#3B82F6] to-[#CBD5E1] sm:left-[15px]"
              />

              {timelineSteps.map((step) => {
                const isSelected = activeStepId === step.id;
                return (
                  <div key={step.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setActiveStepId(step.id)}
                      aria-label={tc(step.title)}
                      className={`absolute top-5 -left-5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 text-[10px] font-bold transition sm:-left-7 sm:h-7 sm:w-7 ${
                        isSelected
                          ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-sm'
                          : 'border-[#60A5FA] bg-white dark:bg-[#111827] text-[#0047AB] dark:text-[#60A5FA]'
                      }`}
                    >
                      {step.stepNumber}
                    </button>

                    <div
                      onClick={() => setActiveStepId(step.id)}
                      className={`cursor-pointer rounded-3xl border bg-white dark:bg-[#111827] p-4 shadow-2xs transition sm:p-5 ${
                        isSelected
                          ? 'border-[#2563EB]/50 shadow-sm ring-2 ring-[#2563EB]/10'
                          : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#93C5FD] dark:hover:border-blue-700'
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex-1 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                              {step.stepNumber}. {tc(step.title)}
                            </h2>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-1 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                              <Clock className="h-3 w-3 text-[#2563EB] dark:text-blue-400" />
                              {t('labelDuration')}: {tc(step.duration)}
                            </span>
                          </div>

                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 p-3 ring-1 ring-[#E2E8F0]/70">
                              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA]">
                                <Eye className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                                {t('labelWhatHappens')}
                              </div>
                              <p className="text-xs leading-relaxed text-[#334155] dark:text-slate-300">
                                {tc(step.whatHappens)}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-[#EFF6FF]/70 p-3 ring-1 ring-[#BFDBFE]/70 dark:bg-blue-950/45 dark:ring-blue-800/60">
                              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA]">
                                <HeartHandshake className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                                {t('labelBodyFeeling')}
                              </div>
                              <p className="text-xs leading-relaxed text-[#1E293B] dark:text-slate-200">
                                {tc(step.bodyFeeling)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-center sm:pt-1">
                          {step.imageUrl ? (
                            <img
                              src={step.imageUrl}
                              alt={tc(step.title)}
                              className="h-24 w-32 rounded-2xl object-cover"
                            />
                          ) : (
                            <TimelineStepIllustration type={step.illustrationType} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 建议调整频率指南（6 种情况对照卡片） */}
          <section className="space-y-4">
            <div className="space-y-1 px-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB] dark:text-blue-400">
                <CalendarClock className="h-3.5 w-3.5" />
                <span>FREQUENCY GUIDE</span>
              </div>
              <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {tc(frequencyGuideHeader.title)}
              </h2>
              <p className="text-sm text-[#475569] dark:text-slate-300">{tc(frequencyGuideHeader.subtitle)}</p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {frequencyScenarios.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-4 shadow-2xs sm:p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                        {tc(item.scenario)}
                      </h3>
                      <span className="rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-1 text-[11px] font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        {tc(item.frequencyBadge)}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-[13px]">
                      {tc(item.detail)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
       * 板块 3：【常见问题】（三大横向二级子分类切换）
       * ================================================================== */}
      {activeTab === 'faq' && (
        <section className="space-y-5">
          <div className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs sm:p-6">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                <HelpCircle className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                {t('qaBadge')}
              </span>
              <h1 className="text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {t('qaTitle')}
              </h1>
              <p className="text-sm text-[#475569] dark:text-slate-300">{t('qaSubtitle')}</p>
            </div>

            {/* 四大横向二级子分类标签切换 */}
            <div
              role="tablist"
              aria-label="FAQ categories"
              className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto rounded-2xl bg-[#F1F5F9] dark:bg-slate-800 p-1.5 md:grid md:grid-cols-4"
            >
              {(
                [
                  ['posture', 'subTabPosture'],
                  ['symptoms', 'subTabSymptoms'],
                  ['treatment', 'subTabTreatment'],
                  ['aftercare', 'subTabAftercare'],
                ] as const
              ).map(([tabKey, labelKey]) => {
                const selected = faqSubTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFaqSubTab(tabKey)}
                    className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition md:px-2 md:text-[13px] ${
                      selected
                        ? 'bg-[#0047AB] text-white shadow-xs'
                        : 'text-[#475569] dark:text-slate-300 hover:text-[#0047AB] dark:hover:text-blue-400'
                    }`}
                  >
                    {t(labelKey)}
                  </button>
                );
              })}
            </div>

            {/* 三级子选项胶囊按钮：仅在选中「日常姿势指导」时显示（总原则 / 坐 / 睡 / 站） */}
            {faqSubTab === 'posture' && (
              <div
                role="tablist"
                aria-label="Daily posture sub-categories"
                className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-0.5"
              >
                {(
                  [
                    ['general', 'postureTabGeneral'],
                    ['sit', 'postureTabSit'],
                    ['sleep', 'postureTabSleep'],
                    ['stand', 'postureTabStand'],
                  ] as const
                ).map(([subKey, labelKey]) => {
                  const active = postureSubTab === subKey;
                  return (
                    <button
                      key={subKey}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPostureSubTab(subKey)}
                      className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                        active
                          ? 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA] ring-1.5 ring-[#0047AB]'
                          : 'bg-[#F8FAFC] dark:bg-slate-800/80 text-[#475569] dark:text-slate-300 ring-1 ring-[#E2E8F0] dark:ring-slate-700/80 hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60 hover:text-[#0047AB] dark:hover:text-blue-400'
                      }`}
                    >
                      {t(labelKey)}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
              {faqSubTab === 'posture'
                ? t('subTabPostureDesc')
                : faqSubTab === 'symptoms'
                  ? t('subTabSymptomsDesc')
                  : faqSubTab === 'treatment'
                    ? t('subTabTreatmentDesc')
                    : t('subTabAftercareDesc')}
            </p>
          </div>

          {/* 仅渲染当前子分类下的手风琴问题列表 */}
          <div className="space-y-2.5">
            {filteredQas.map((qa) => {
              const isOpen = Boolean(openQaIds[qa.id]);
              return (
                <div
                  key={qa.id}
                  className="overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xs transition"
                >
                  <button
                    type="button"
                    onClick={() => toggleQa(qa.id)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left sm:px-5"
                  >
                    <div className="space-y-1">
                      {qa.highlightTip && (
                        <span className="inline-block rounded-md bg-[#EFF6FF] dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                          {tc(qa.highlightTip)}
                        </span>
                      )}
                      <div className="text-[16px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-[17px]">
                        {tc(qa.question)}
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#64748B] dark:text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0047AB] dark:text-[#60A5FA]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#F1F5F9] dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-slate-800/80 px-4 py-4 text-xs leading-relaxed whitespace-pre-line text-[#334155] dark:text-slate-300 sm:px-5 sm:text-sm">
                      {tc(qa.answer)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================================================
       * 板块 4：【康复案例】（4 个临床实践真实案例）
       * ================================================================== */}
      {activeTab === 'cases' && (
        <section className="space-y-5">
          <div className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs sm:p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
              <Sparkles className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
              {t('casesBadge')}
            </span>
            <h1 className="mt-1.5 text-[22px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
              {t('casesTitle')}
            </h1>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-300">{t('casesSubtitle')}</p>
          </div>

          {rehabCases.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#BFDBFE] dark:border-blue-800/60 bg-white dark:bg-[#111827] px-6 py-12 text-center shadow-2xs">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]">
                <ClipboardList className="h-6 w-6" />
              </div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-slate-100">{t('casesEmptyTitle')}</h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#64748B] dark:text-slate-400 sm:text-sm">
                {t('casesEmptyDesc')}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {rehabCases.map((item, idx) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs"
                >
                  <div className="space-y-3">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={tc(item.title)}
                        className="h-40 w-full rounded-2xl object-cover"
                      />
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        CASE 0{idx + 1}
                      </span>
                      <span className="rounded-full bg-[#F1F5F9] dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#334155] dark:text-slate-300">
                        {tc(item.cycle)}
                      </span>
                    </div>

                    <h2 className="text-[17px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                      {tc(item.title)}
                    </h2>

                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag, tagIdx) => (
                        <span
                          key={tagIdx}
                          className="rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-medium text-[#0047AB] dark:text-[#60A5FA]"
                        >
                          #{tc(tag)}
                        </span>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 p-3.5 text-xs leading-relaxed text-[#334155] dark:text-slate-300 ring-1 ring-[#E2E8F0] dark:ring-slate-700/80 sm:text-[13px]">
                      <span className="mb-1 block font-bold text-[#0047AB] dark:text-[#60A5FA]">
                        {t('labelCaseDetail')}
                      </span>
                      {tc(item.detail)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0047AB] to-[#1D4ED8] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div className="space-y-1">
              <h2 className="text-base font-bold sm:text-lg">{t('ctaBookNow')}</h2>
              <p className="text-xs text-[#DBEAFE] sm:text-sm">
                {tc(studioProfile.heroReassurance)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#0047AB] shadow-xs transition hover:bg-[#EFF6FF] dark:bg-white dark:text-[#0047AB] dark:hover:bg-blue-50"
            >
              {t('floatingConsult')}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* 官方认证证书放大查看 Lightbox */}
      {certModalOpen && practitionerProfile.certificateUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/75 p-4 backdrop-blur-xs"
          onClick={() => setCertModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white dark:bg-[#111827] p-4 shadow-2xl sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#0047AB] dark:text-[#60A5FA]" />
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-100 sm:text-base">
                  {t('certificateModalTitle')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCertModalOpen(false)}
                className="cursor-pointer rounded-full p-1.5 text-[#64748B] dark:text-slate-400 transition hover:bg-[#F1F5F9] dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80">
              <img
                src={practitionerProfile.certificateUrl}
                alt={t('certificateModalTitle')}
                className="max-h-[75dvh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* 页脚与隐藏管理后台入口 */}
      <footer className="space-y-2.5 border-t border-[#E2E8F0] dark:border-slate-800 pt-5 text-center text-xs text-[#64748B] dark:text-slate-400">
        <p className="mx-auto max-w-2xl leading-relaxed">{t('footerNote')}</p>
        <div className="flex items-center justify-center gap-4">
          <span>
            © {CURRENT_YEAR} {tc(studioProfile.brandName)}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-[#64748B] dark:text-slate-400 transition hover:bg-white dark:hover:bg-slate-800 dark:bg-[#111827] hover:text-[#0047AB] dark:hover:text-blue-400"
          >
            <Lock className="h-3 w-3" />
            {t('navAdmin')}
          </button>
        </div>
      </footer>
    </div>
  );
}
