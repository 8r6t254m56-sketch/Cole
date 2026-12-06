import { ArrowRight, ExternalLink, Film, Lock, Play } from 'lucide-react';
import { useState } from 'react';
import { studioProfile } from '../data/siteContent';
import {
  OFFICIAL_BILIBILI_SPACE_URL,
  VIDEO_COLLECTIONS,
  type VideoCollection,
} from '../data/videoCases';
import { useI18n } from '../i18n/I18nContext';
import type { AppView } from './Navbar';

const CURRENT_YEAR = new Date().getFullYear();

interface VideoCasesViewProps {
  onNavigate: (view: AppView) => void;
  onOpenContact: () => void;
}

export function VideoCasesView({ onNavigate, onOpenContact }: VideoCasesViewProps) {
  const { t, tc } = useI18n();
  const [activeCollectionId, setActiveCollectionId] = useState<VideoCollection['id']>('lumbar');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const activeCollection =
    VIDEO_COLLECTIONS.find((c) => c.id === activeCollectionId) ?? VIDEO_COLLECTIONS[0];

  const handleCoverError = (videoId: string) => {
    setFailedCovers((prev) => ({ ...prev, [videoId]: true }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 pt-5 pb-32 sm:px-6 sm:pt-7 sm:pb-28">
      {/* 顶部说明条 + 官方 B 站主页总入口 */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#0047AB]">
              <Film className="h-3.5 w-3.5 text-[#2563EB]" />
              {t('videoCasesBadge')}
            </span>
            <h1 className="text-[22px] leading-snug font-bold text-[#0F172A] sm:text-2xl">
              {t('videoCasesTitle')}
            </h1>
            <p className="text-sm leading-relaxed text-[#475569]">{t('videoCasesSubtitle')}</p>
          </div>

          <a
            href={OFFICIAL_BILIBILI_SPACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-2xl bg-[#0047AB] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1D4ED8] sm:self-center sm:text-sm"
          >
            <span>{t('btnGoOfficialBilibili')}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {/* 6 大症状合集分类切换网格 */}
        <div
          role="tablist"
          aria-label="Video case collections"
          className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
        >
          {VIDEO_COLLECTIONS.map((col) => {
            const active = col.id === activeCollectionId;
            return (
              <button
                key={col.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCollectionId(col.id)}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-sm ring-2 ring-[#2563EB]/20'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#93C5FD] hover:bg-[#EFF6FF]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg leading-none" aria-hidden="true">
                    {col.emoji}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-[#EFF6FF] text-[#0047AB]'
                    }`}
                  >
                    {col.videos.length} {t('videoCountUnit')}
                  </span>
                </div>
                <div
                  className={`mt-2 text-xs leading-snug font-bold sm:text-[13px] ${
                    active ? 'text-white' : 'text-[#0F172A]'
                  }`}
                >
                  {tc(col.title)}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 当前选中合集的 16:9 封面视觉卡片网格 */}
      <section className="space-y-3.5">
        <div className="px-1">
          <h2 className="text-[19px] leading-snug font-bold text-[#0F172A] sm:text-xl">
            <span className="mr-1.5" aria-hidden="true">
              {activeCollection.emoji}
            </span>
            {tc(activeCollection.title)}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
            {tc(activeCollection.subtitle)}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeCollection.videos.map((video) => {
            const hasCover = Boolean(video.cover) && !failedCovers[video.id];
            return (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs transition hover:border-[#0047AB] hover:shadow-md"
              >
                {/* 16:9 封面缩略图区 */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#EFF6FF]">
                  {hasCover ? (
                    <img
                      src={video.cover}
                      alt={tc(video.title)}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => handleCoverError(video.id)}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    /* 优雅钴蓝渐变兜底封面 */
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0047AB] via-[#1D4ED8] to-[#2563EB] p-4 text-white">
                      <span className="rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold tracking-wider">
                        ABC™ OFFICIAL
                      </span>
                    </div>
                  )}

                  {/* 柔和暗角渐变，保证播放按钮与时长清晰可读 */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/45 via-transparent to-transparent" />

                  {/* 正中央半透明磨砂圆形播放按钮 */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-[#0047AB] shadow-md backdrop-blur-xs transition duration-200 group-hover:scale-110 group-hover:bg-[#0047AB] group-hover:text-white">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </div>
                  </div>

                  {/* 右下角黑底半透明时长角标 */}
                  {video.duration && (
                    <span className="pointer-events-none absolute right-2.5 bottom-2 rounded-md bg-[#0F172A]/75 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-xs">
                      {video.duration}
                    </span>
                  )}
                </div>

                {/* 卡片信息区 */}
                <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                  <h3 className="line-clamp-2 text-[15px] leading-snug font-bold text-[#0F172A] transition group-hover:text-[#0047AB] sm:text-base">
                    {tc(video.title)}
                  </h3>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <div className="flex flex-wrap gap-1.5">
                      {video.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0047AB]"
                        >
                          #{tc(tag)}
                        </span>
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] group-hover:underline">
                      <span>{t('watchOnBilibili')}</span>
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 底部预约咨询引导条 */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0047AB] to-[#1D4ED8] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-bold sm:text-lg">{t('ctaBookNow')}</h2>
          <p className="text-xs text-[#DBEAFE] sm:text-sm">{tc(studioProfile.heroReassurance)}</p>
        </div>
        <button
          type="button"
          onClick={onOpenContact}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#0047AB] shadow-xs transition hover:bg-[#EFF6FF]"
        >
          {t('floatingConsult')}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 页脚与隐藏管理后台入口 */}
      <footer className="space-y-2.5 border-t border-[#E2E8F0] pt-5 text-center text-xs text-[#64748B]">
        <p className="mx-auto max-w-2xl leading-relaxed">{t('footerNote')}</p>
        <div className="flex items-center justify-center gap-4">
          <span>
            © {CURRENT_YEAR} {tc(studioProfile.brandName)}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-[#64748B] transition hover:bg-white hover:text-[#0047AB]"
          >
            <Lock className="h-3 w-3" />
            {t('navAdmin')}
          </button>
        </div>
      </footer>
    </div>
  );
}
