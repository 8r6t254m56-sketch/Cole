import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getCategoryLabel,
  getMirroredImprovementTagsForSymptoms,
  getTagLabel,
  isTagSelectedInNotes,
  toggleTrilingualTagInNotes,
  VISIT_NOTE_TAG_CATEGORIES,
  VISIT_QUICK_NOTE_TAGS,
  type TrilingualTag,
  type VisitTagCategory,
} from '../data/adminQuickTags';
import { useI18n } from '../i18n/I18nContext';

interface VisitTagSelectorProps {
  notes: string;
  onChangeNotes: (nextNotes: string) => void;
  /** 可选：传入客户当前症状备注，自动在顶部置顶对应症状的「一键勾选改善」快捷标签 */
  clientSymptomNotes?: string;
}

export function VisitTagSelector({
  notes,
  onChangeNotes,
  clientSymptomNotes,
}: VisitTagSelectorProps) {
  const { lang, t } = useI18n();
  const [activeCat, setActiveCat] = useState<VisitTagCategory['id']>('imp_back');
  const [query, setQuery] = useState('');

  const mirroredQuickTags = useMemo(
    () => getMirroredImprovementTagsForSymptoms(clientSymptomNotes),
    [clientSymptomNotes],
  );

  const trimmedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return VISIT_QUICK_NOTE_TAGS.filter(
      (tag) =>
        tag.zhCN.toLowerCase().includes(trimmedQuery) ||
        tag.zhTW.toLowerCase().includes(trimmedQuery) ||
        tag.en.toLowerCase().includes(trimmedQuery),
    );
  }, [trimmedQuery]);

  const selectedCount = useMemo(() => {
    return VISIT_QUICK_NOTE_TAGS.filter((tag) => isTagSelectedInNotes(notes, tag)).length;
  }, [notes]);

  const currentCategory = VISIT_NOTE_TAG_CATEGORIES.find((c) => c.id === activeCat);

  const renderTagButton = (tag: TrilingualTag) => {
    const selected = isTagSelectedInNotes(notes, tag);
    const label = getTagLabel(tag, lang);
    return (
      <button
        key={tag.id}
        type="button"
        onClick={() => onChangeNotes(toggleTrilingualTagInNotes(notes, tag, lang))}
        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
          selected
            ? 'bg-[#0047AB] text-white shadow-2xs dark:bg-blue-600'
            : 'bg-white text-[#334155] ring-1 ring-[#CBD5E1] hover:bg-[#EFF6FF] hover:text-[#0047AB] dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-blue-950/60 dark:hover:text-blue-300'
        }`}
      >
        {selected ? '✓ ' : '+ '}
        {label}
      </button>
    );
  };

  return (
    <div className="mt-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-700/80 dark:bg-slate-800/60">
      {/* 即时搜索改善/叮嘱标签小框 */}
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('visitTagSearchPlaceholder')}
          className="w-full rounded-xl border border-[#CBD5E1] bg-white py-1.5 pr-8 pl-8 text-xs text-[#0F172A] outline-none transition focus:border-[#0047AB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* 若客户档案/上方已勾选症状，置顶显示一一对应的「一键标记改善」快捷栏 */}
      {!trimmedQuery && mirroredQuickTags.length > 0 && (
        <div className="mb-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/80 p-2 dark:border-blue-800/60 dark:bg-blue-950/40">
          <div className="mb-1.5 text-[10px] font-bold text-[#0047AB] dark:text-blue-300">
            {lang === 'en'
              ? '✨ Quick-Mark Client Symptoms Improved'
              : lang === 'zh-TW'
                ? '✨ 對應已選症狀一鍵勾選改善'
                : '✨ 对应已选症状一键勾选改善'}
          </div>
          <div className="flex flex-wrap gap-1.5">{mirroredQuickTags.map(renderTagButton)}</div>
        </div>
      )}

      {/* 8 大分类横向滑动切换栏（前 6 类与症状完全一一对应 + 解旋阶段 + 日常叮嘱） */}
      {!trimmedQuery && (
        <div className="no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto pb-1">
          {VISIT_NOTE_TAG_CATEGORIES.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap transition ${
                  active
                    ? 'bg-[#0047AB] text-white shadow-2xs dark:bg-blue-600'
                    : 'bg-white text-[#475569] ring-1 ring-[#E2E8F0] hover:text-[#0047AB] dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-blue-400'
                }`}
              >
                {getCategoryLabel(cat.label, lang)}
              </button>
            );
          })}
        </div>
      )}

      {/* 固定最大高度独立滚动区，保护弹窗底部保存按钮 */}
      <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
        {trimmedQuery ? (
          searchResults.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#64748B] dark:text-slate-400">
              {t('tagSearchEmpty')}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">{searchResults.map(renderTagButton)}</div>
          )
        ) : (
          currentCategory?.subGroups.map((group) => (
            <div key={group.id}>
              <div className="mb-1 text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                {getCategoryLabel(group.label, lang)}
              </div>
              <div className="flex flex-wrap gap-1.5">{group.tags.map(renderTagButton)}</div>
            </div>
          ))
        )}
      </div>

      {selectedCount > 0 && (
        <div className="mt-2 border-t border-[#E2E8F0] pt-1.5 text-right text-[10px] font-semibold text-[#0047AB] dark:border-slate-700 dark:text-blue-400">
          {t('tagSelectedCountPrefix')} {selectedCount} {t('tagSelectedCountSuffix')}
        </div>
      )}
    </div>
  );
}
