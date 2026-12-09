import { ArrowRight, Calendar, ExternalLink, Film, Lock, Play, Search, X } from 'lucide-react';
import { Converter } from 'opencc-js';
import { useMemo, useState } from 'react';
import { studioProfile } from '../data/siteContent';
import {
  ALL_VIDEOS,
  CATEGORY_COUNTS,
  LIMB_SUB_CATEGORIES,
  LIMB_SUB_COUNTS,
  OFFICIAL_BILIBILI_SPACE_URL,
  VIDEO_CATEGORIES,
  VIDEO_CATEGORY_MAP,
  type LimbSubCategoryId,
  type VideoCategoryId,
} from '../data/videoCases';
import { useI18n } from '../i18n/I18nContext';
import type { AppView } from './Navbar';

const CURRENT_YEAR = new Date().getFullYear();
const PAGE_SIZE = 24;

// 将用户输入的繁体关键词即时转为简体，确保简/繁输入都能精准匹配全部 589+ 条标题
const twToCn = Converter({ from: 'tw', to: 'cn' });

interface VideoCasesViewProps {
  onNavigate: (view: AppView) => void;
  onOpenContact: () => void;
}

export function VideoCasesView({ onNavigate, onOpenContact }: VideoCasesViewProps) {
  const { lang, t, tc, convertText } = useI18n();
  const [activeCategoryId, setActiveCategoryId] = useState<VideoCategoryId>('lumbar');
  const [activeLimbSubId, setActiveLimbSubId] = useState<LimbSubCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  // 0 = WebP 缩略图，1 = 原图回退，2 = 钴蓝默认封面
  const [coverStage, setCoverStage] = useState<Record<string, number>>({});

  const activeCategory = VIDEO_CATEGORY_MAP[activeCategoryId] ?? VIDEO_CATEGORIES[0];

  const handleSelectCategory = (catId: VideoCategoryId) => {
    setActiveCategoryId(catId);
    setActiveLimbSubId('all');
    setVisibleCount(PAGE_SIZE);
  };

  const handleSelectLimbSub = (subId: LimbSubCategoryId) => {
    setActiveLimbSubId(subId);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCoverError = (bvid: string, hasDistinctOriginal: boolean) => {
    setCoverStage((prev) => {
      const current = prev[bvid] ?? 0;
      if (current === 0 && hasDistinctOriginal) {
        return { ...prev, [bvid]: 1 };
      }
      return { ...prev, [bvid]: 2 };
    });
  };

  const filteredVideos = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      const catVideos = ALL_VIDEOS.filter((v) => v.categories.includes(activeCategoryId));
      if (activeCategoryId === 'limbs' && activeLimbSubId !== 'all') {
        return catVideos.filter((v) => v.limbParts.includes(activeLimbSubId));
      }
      return catVideos;
    }

    const normalizedCn = twToCn(trimmed).toLowerCase();
    const rawLower = trimmed.toLowerCase();
    const tokens = normalizedCn.split(/\s+/).filter(Boolean);

    // 输入关键词时跨全部 6 大症状分类即时检索（支持简、繁、英文标题互搜）
    return ALL_VIDEOS.filter((v) => {
      const titleLower = v.title.toLowerCase();
      const titleTwLower = (v.titleZhTW || '').toLowerCase();
      const titleEnLower = (v.titleEn || '').toLowerCase();
      const bvidLower = v.bvid.toLowerCase();
      const haystack = `${titleLower} ${titleTwLower} ${titleEnLower} ${bvidLower}`;
      if (haystack.includes(rawLower)) {
        return true;
      }
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [activeCategoryId, activeLimbSubId, searchQuery]);

  const displayedVideos = useMemo(
    () => filteredVideos.slice(0, visibleCount),
    [filteredVideos, visibleCount],
  );
  const remainingCount = Math.max(0, filteredVideos.length - displayedVideos.length);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pt-5 pb-32 sm:px-6 sm:pt-7 sm:pb-28">
      {/* 顶部说明条 + 官方 B 站主页总入口 + 搜索框 + 8 大分类胶囊 */}
      <section className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#0047AB] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                <Film className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                {t('videoCasesBadge')} · {ALL_VIDEOS.length} {t('videoCountUnit')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                {t('videoAutoSyncBadge')}
              </span>
            </div>
            <h1 className="text-[22px] leading-snug font-bold text-[#0F172A] sm:text-2xl dark:text-slate-100">
              {t('videoCasesTitle')}
            </h1>
            <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">{t('videoCasesSubtitle')}</p>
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

        {/* 即时症状搜索框（支持简/繁自动互搜） */}
        <div className="relative mt-5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t('videoSearchPlaceholder')}
            className="w-full rounded-2xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 py-3 pr-10 pl-10 text-sm text-[#0F172A] dark:text-slate-100 placeholder-[#94A3B8] dark:placeholder-slate-500 transition focus:border-[#0047AB] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 dark:bg-[#111827] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label={t('videoClearSearch')}
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#64748B] dark:text-slate-400 transition hover:bg-[#E2E8F0] dark:hover:bg-slate-700 hover:text-[#0F172A] dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 6 大症状分类胶囊网格 */}
        <div
          role="tablist"
          aria-label="Video case categories"
          className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {VIDEO_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategoryId;
            const count = CATEGORY_COUNTS[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCategory(cat.id)}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-sm ring-2 ring-[#2563EB]/20'
                    : 'border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 text-[#0F172A] dark:text-slate-100 hover:border-[#93C5FD] dark:hover:border-blue-700 hover:bg-[#EFF6FF]/60 dark:hover:bg-blue-950/60 dark:hover:bg-blue-950/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-base leading-none" aria-hidden="true">
                    {cat.emoji}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <div
                  className={`mt-2 text-xs leading-snug font-bold sm:text-[13px] ${
                    active ? 'text-white' : 'text-[#0F172A] dark:text-slate-100'
                  }`}
                >
                  {tc(cat.title)}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 当前分类标题与视频网格 */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-1 px-1 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[19px] leading-snug font-bold text-[#0F172A] dark:text-slate-100 sm:text-xl">
              <span className="mr-1.5" aria-hidden="true">
                {activeCategory.emoji}
              </span>
              {tc(activeCategory.title)}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300 sm:text-sm">
              {tc(activeCategory.subtitle)}
            </p>
          </div>
          <p className="shrink-0 text-xs font-medium text-[#64748B] dark:text-slate-400">
            {t('videoShowingPrefix')}{' '}
            <span className="font-bold text-[#0047AB] dark:text-[#60A5FA]">{displayedVideos.length}</span>{' '}
            {t('videoShowingMiddle')}{' '}
            <span className="font-bold text-[#0F172A] dark:text-slate-100">{filteredVideos.length}</span>{' '}
            {t('videoShowingSuffix')}
          </p>
        </div>

        {/* 四肢关节专属二级部位细分筛选栏（肩 / 肘腕手 / 膝腿 / 踝足） */}
        {activeCategoryId === 'limbs' && !searchQuery.trim() && (
          <div
            role="tablist"
            aria-label="Limb joint sub-parts"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto px-0.5 py-1 sm:flex-wrap"
          >
            {LIMB_SUB_CATEGORIES.map((sub) => {
              const active = activeLimbSubId === sub.id;
              const subCount = LIMB_SUB_COUNTS[sub.id] ?? 0;
              return (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectLimbSub(sub.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                    active
                      ? 'bg-[#0047AB] text-white shadow-xs dark:bg-blue-600'
                      : 'border border-[#CBD5E1] bg-white text-[#334155] hover:border-[#0047AB] hover:text-[#0047AB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-300'
                  }`}
                >
                  <span>{tc(sub.label)}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#EFF6FF] text-[#0047AB] dark:bg-blue-950/70 dark:text-blue-300'
                    }`}
                  >
                    {subCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {displayedVideos.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#111827] px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#475569] dark:text-slate-300">{t('videoSearchEmpty')}</p>
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-4 py-2 text-xs font-bold text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60"
            >
              {t('videoClearSearch')}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {displayedVideos.map((video) => {
                const stage = coverStage[video.bvid] ?? 0;
                const imgSrc =
                  stage === 0 ? video.thumbUrl : stage === 1 ? video.originalPic : '';
                const showImg = Boolean(imgSrc) && stage < 2;
                const hasDistinctOriginal =
                  Boolean(video.originalPic) && video.originalPic !== video.thumbUrl;
                const displayTitle =
                  lang === 'en'
                    ? video.titleEn || video.title
                    : lang === 'zh-TW'
                      ? video.titleZhTW || convertText(video.title)
                      : video.title;

                return (
                  <a
                    key={video.bvid}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition hover:border-[#0047AB] hover:shadow-md sm:rounded-3xl dark:border-slate-800 dark:bg-[#111827] dark:hover:border-blue-500"
                  >
                    {/* 16:9 B 站真实封面缩略图区 */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#EFF6FF] dark:bg-blue-950/60">
                      {showImg ? (
                        <img
                          src={imgSrc}
                          alt={displayTitle}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => handleCoverError(video.bvid, hasDistinctOriginal)}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0047AB] via-[#1D4ED8] to-[#2563EB] p-3 text-white sm:p-4">
                          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider sm:px-3 sm:text-[11px]">
                            ABC™ OFFICIAL
                          </span>
                        </div>
                      )}

                      {/* 底部柔和暗角渐变，确保日期与时长清晰可读 */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/55 via-transparent to-transparent" />

                      {/* 正中央半透明磨砂圆形播放按钮 */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[#0047AB] shadow-md backdrop-blur-xs transition duration-200 group-hover:scale-110 group-hover:bg-[#0047AB] group-hover:text-white sm:h-11 sm:w-11 dark:bg-slate-900/85 dark:text-[#60A5FA]">
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current sm:h-5 sm:w-5" />
                        </div>
                      </div>

                      {/* 左下角发布日期角标 */}
                      {video.dateStr && (
                        <span className="pointer-events-none absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#0F172A]/70 px-1 py-0.5 font-mono text-[9px] font-medium text-white backdrop-blur-xs sm:bottom-2 sm:left-2.5 sm:gap-1 sm:px-1.5 sm:text-[10px]">
                          <Calendar className="hidden h-2.5 w-2.5 opacity-80 sm:inline" />
                          {video.dateStr}
                        </span>
                      )}

                      {/* 右下角黑底半透明视频时长角标 */}
                      {video.length && (
                        <span className="pointer-events-none absolute right-1.5 bottom-1.5 rounded-md bg-[#0F172A]/75 px-1 py-0.5 font-mono text-[9px] font-semibold text-white backdrop-blur-xs sm:right-2.5 sm:bottom-2 sm:px-1.5 sm:text-[11px]">
                          {video.length}
                        </span>
                      )}
                    </div>

                    {/* 卡片文字与分类小标签区（手机双列紧凑排版，电脑舒适展示） */}
                    <div className="flex flex-1 flex-col justify-between space-y-2 p-2.5 sm:space-y-3 sm:p-4">
                      <h3 className="line-clamp-2 text-xs leading-snug font-bold text-[#0F172A] transition group-hover:text-[#0047AB] sm:text-base dark:text-slate-100 dark:group-hover:text-blue-400">
                        {displayTitle}
                      </h3>

                      <div className="flex items-center justify-between gap-1 pt-0.5 sm:gap-2">
                        <div className="flex flex-wrap gap-1 sm:gap-1.5">
                          {video.displayTags.slice(0, 2).map((tag, idx) => (
                            <span
                              key={`${tag.zh}-${idx}`}
                              className={`${idx > 0 ? 'hidden sm:inline-flex' : 'inline-flex'} rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#0047AB] sm:px-2.5 sm:text-[11px] dark:bg-blue-950/60 dark:text-[#60A5FA]`}
                            >
                              #{tc(tag)}
                            </span>
                          ))}
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-[#2563EB] group-hover:underline sm:gap-1 sm:text-[11px] dark:text-blue-400">
                          <span className="hidden sm:inline">{t('watchOnBilibili')}</span>
                          <ExternalLink className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* 加载更多按钮（每次多加载 24 个，手机零卡顿） */}
            {remainingCount > 0 && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#0047AB] bg-white dark:bg-[#111827] px-6 py-3 text-sm font-bold text-[#0047AB] dark:text-[#60A5FA] shadow-xs transition hover:bg-[#0047AB] hover:text-white"
                >
                  <span>
                    {t('videoLoadMorePrefix')} {remainingCount} {t('videoLoadMoreSuffix')}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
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
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#0047AB] shadow-xs transition hover:bg-[#EFF6FF] dark:bg-white dark:text-[#0047AB] dark:hover:bg-blue-50"
        >
          {t('floatingConsult')}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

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
