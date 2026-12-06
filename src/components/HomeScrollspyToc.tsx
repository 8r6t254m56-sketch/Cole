import { List } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BilingualText } from '../data/siteContent';
import { useI18n } from '../i18n/I18nContext';

export interface HomeTocItem {
  id: string;
  label: BilingualText;
}

// 严格按主页【关于 ABC】自上而下的真实模块顺序排列，确保滑动指示条顺滑递增
export const HOME_TOC_ITEMS: HomeTocItem[] = [
  { id: 'hero', label: { zh: 'ABC 简介', en: 'About ABC' } },
  { id: 'practitioner', label: { zh: '康复师介绍', en: 'Practitioner' } },
  { id: 'scope', label: { zh: '调理范围', en: 'What We Treat' } },
  { id: 'vs-traditional', label: { zh: '与正骨区别', en: 'vs. Bone-Setting' } },
  { id: 'axioms', label: { zh: '五大公理', en: '5 Core Axioms' } },
  { id: '3d-demo', label: { zh: '3D 错位演示', en: '3D Biomechanics' } },
  { id: 'posture-cause', label: { zh: '体态失衡成因', en: 'Posture Mechanics' } },
  { id: 'unwinding', label: { zh: '损伤与解旋', en: 'Unwinding' } },
];

const ITEM_HEIGHT_PX = 32;

export function HomeScrollspyToc() {
  const { tc } = useI18n();
  const [activeId, setActiveId] = useState<string>(HOME_TOC_ITEMS[0].id);
  const [mdExpanded, setMdExpanded] = useState<boolean>(false);
  const clickLockUntilRef = useRef<number>(0);
  const mobileBarRef = useRef<HTMLDivElement | null>(null);

  const computeActiveSection = useCallback(() => {
    if (Date.now() < clickLockUntilRef.current) return;
    // 以视口顶部向下 170px（刚好避开双层常驻导航栏）作为阅读基准线
    const anchorLine = 175;
    let current = HOME_TOC_ITEMS[0].id;

    // 若已滚至页面最底部，直接高亮最后一节
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setActiveId(HOME_TOC_ITEMS[HOME_TOC_ITEMS.length - 1].id);
      return;
    }

    for (const item of HOME_TOC_ITEMS) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= anchorLine) {
        current = item.id;
      }
    }
    setActiveId(current);
  }, []);

  useEffect(() => {
    // 组合 IntersectionObserver + passive scroll 监听，兼容懒加载 3D 沙盘动态挂载
    const observer = new IntersectionObserver(
      () => {
        computeActiveSection();
      },
      {
        rootMargin: '-120px 0px -55% 0px',
        threshold: [0, 0.2, 0.5],
      },
    );

    const observeAll = () => {
      for (const item of HOME_TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) observer.observe(el);
      }
    };

    observeAll();
    const retryTimer = window.setTimeout(observeAll, 900);

    window.addEventListener('scroll', computeActiveSection, { passive: true });
    window.addEventListener('resize', computeActiveSection, { passive: true });
    computeActiveSection();

    return () => {
      window.clearTimeout(retryTimer);
      observer.disconnect();
      window.removeEventListener('scroll', computeActiveSection);
      window.removeEventListener('resize', computeActiveSection);
    };
  }, [computeActiveSection]);

  // 手机端横向章节条自动将当前高亮胶囊滚入可见居中位
  useEffect(() => {
    const bar = mobileBarRef.current;
    if (!bar) return;
    const activeBtn = bar.querySelector<HTMLButtonElement>(`[data-toc-id="${activeId}"]`);
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeId]);

  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    setMdExpanded(false);
    clickLockUntilRef.current = Date.now() + 750;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeIndex = Math.max(
    0,
    HOME_TOC_ITEMS.findIndex((i) => i.id === activeId),
  );

  return (
    <>
      {/* ====================================================================
       * 1. 电脑宽屏端（xl ≥ 1280px）：左侧空白边缘常驻竖向滑动轨道目录
       * ================================================================== */}
      <aside
        aria-label="Page sections"
        className="fixed top-1/2 left-4 z-30 hidden w-fit max-w-[156px] -translate-y-1/2 xl:block 2xl:left-7"
      >
        <div className="rounded-2xl border border-[#E2E8F0]/90 bg-white/85 px-2.5 py-2 shadow-sm backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-900/75">
          <div className="relative pl-2.5">
            {/* 细竖向轨道线 */}
            <div className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-[#E2E8F0] dark:bg-slate-700/80" />

            {/* 平滑上下滑动的钴蓝色高亮滑块指示条 + 发光圆点 */}
            <div
              aria-hidden="true"
              style={{ transform: `translateY(${activeIndex * ITEM_HEIGHT_PX}px)` }}
              className="pointer-events-none absolute top-0 left-[-1px] flex h-8 items-center transition-transform duration-200 ease-out"
            >
              <span className="h-5 w-[4px] rounded-full bg-[#0047AB] shadow-[0_0_8px_rgba(37,99,235,0.65)] dark:bg-blue-400" />
            </div>

            <nav className="flex flex-col">
              {HOME_TOC_ITEMS.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleJump(item.id)}
                    aria-current={active ? 'location' : undefined}
                    className={`flex h-8 cursor-pointer items-center gap-1.5 pr-1 text-left text-xs whitespace-nowrap transition-colors ${
                      active
                        ? 'font-bold text-[#0047AB] dark:text-blue-400'
                        : 'font-medium text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full transition-all ${
                        active
                          ? 'scale-110 bg-[#0047AB] shadow-[0_0_6px_rgba(37,99,235,0.7)] dark:bg-blue-400'
                          : 'bg-transparent'
                      }`}
                    />
                    <span className="truncate">{tc(item.label)}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>

      {/* ====================================================================
       * 2. 中等屏幕（md ~ xl，iPad / 小笔记本）：左侧边缘圆点进度条，Hover/点击展开磨砂目录
       * ================================================================== */}
      <aside
        aria-label="Compact page sections"
        onMouseEnter={() => setMdExpanded(true)}
        onMouseLeave={() => setMdExpanded(false)}
        className="fixed top-1/2 left-2.5 z-30 hidden -translate-y-1/2 md:block xl:hidden"
      >
        {!mdExpanded ? (
          <button
            type="button"
            onClick={() => setMdExpanded(true)}
            aria-label="Open section directory"
            className="flex cursor-pointer flex-col items-center gap-2 rounded-full border border-[#E2E8F0]/90 bg-white/85 px-2 py-3 shadow-sm backdrop-blur-md transition hover:border-[#93C5FD] dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-blue-700"
          >
            {HOME_TOC_ITEMS.map((item) => {
              const active = item.id === activeId;
              return (
                <span
                  key={item.id}
                  className={`block rounded-full transition-all duration-200 ${
                    active
                      ? 'h-4 w-1.5 bg-[#0047AB] shadow-[0_0_6px_rgba(37,99,235,0.65)] dark:bg-blue-400'
                      : 'h-1.5 w-1.5 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
              );
            })}
          </button>
        ) : (
          <div className="w-fit min-w-[124px] rounded-2xl border border-[#CBD5E1] bg-white/92 px-2.5 py-2.5 shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/90">
            <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-bold tracking-wide text-[#64748B] dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <List className="h-3 w-3 text-[#0047AB] dark:text-blue-400" />
                ABC™
              </span>
            </div>
            <nav className="flex flex-col gap-0.5">
              {HOME_TOC_ITEMS.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleJump(item.id)}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-left text-xs transition ${
                      active
                        ? 'bg-[#EFF6FF] font-bold text-[#0047AB] dark:bg-blue-950/70 dark:text-blue-300'
                        : 'font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        active ? 'bg-[#0047AB] dark:bg-blue-400' : 'bg-slate-300 dark:bg-slate-600'
                      }`}
                    />
                    <span className="truncate">{tc(item.label)}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </aside>

      {/* ====================================================================
       * 3. 手机端（< md）：顶部轻巧横向可滑动章节快速跳转条（留足上下内距，绝不裁切边框）
       * ================================================================== */}
      <div
        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 109px)' }}
        className="sticky z-20 -mx-4 -mt-5 border-b border-[#E2E8F0]/80 bg-[#F8FAFC]/95 px-3 py-1.5 backdrop-blur-md md:hidden dark:border-slate-800/80 dark:bg-[#0B1120]/95"
      >
        <div
          ref={mobileBarRef}
          className="no-scrollbar flex items-center gap-2 overflow-x-auto px-1 py-1.5"
          role="navigation"
          aria-label="Quick section jump"
        >
          {HOME_TOC_ITEMS.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                data-toc-id={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-[#0047AB] text-white shadow-2xs dark:bg-blue-600'
                    : 'border border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0047AB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {tc(item.label)}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
