import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_KNOWN_TAGS,
  CLIENT_NOTE_TAG_CATEGORIES,
  getCategoryLabel,
  getTagLabel,
  isTagSelectedInNotes,
  toggleTrilingualTagInNotes,
  type ClientTagCategory,
  type TrilingualTag,
} from '../data/adminQuickTags';
import { useI18n } from '../i18n/I18nContext';

interface SymptomTagSelectorProps {
  notes: string;
  onChangeNotes: (nextNotes: string) => void;
}

const CLIENT_ALL_TAGS: TrilingualTag[] = CLIENT_NOTE_TAG_CATEGORIES.flatMap((c) =>
  c.subGroups.flatMap((g) => g.tags),
);

export function SymptomTagSelector({ notes, onChangeNotes }: SymptomTagSelectorProps) {
  const { lang, t } = useI18n();
  const [activeCat, setActiveCat] = useState<ClientTagCategory['id']>('back');
  const [query, setQuery] = useState('');

  const trimmedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return CLIENT_ALL_TAGS.filter(
      (tag) =>
        tag.zhCN.toLowerCase().includes(trimmedQuery) ||
        tag.zhTW.toLowerCase().includes(trimmedQuery) ||
        tag.en.toLowerCase().includes(trimmedQuery),
    );
  }, [trimmedQuery]);

  // 统计当前已选中的标准标签数量
  const selectedCount = useMemo(() => {
    return ALL_KNOWN_TAGS.filter((tag) => isTagSelectedInNotes(notes, tag)).length;
  }, [notes]);

  const currentCategory = CLIENT_NOTE_TAG_CATEGORIES.find((c) => c.id === activeCat);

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
      {/* 即时搜索症状标签小框 */}
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('tagSearchPlaceholder')}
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

      {/* 6 大分类横向滑动切换栏（搜索时隐藏以直出匹配结果） */}
      {!trimmedQuery && (
        <div className="no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto pb-1">
          {CLIENT_NOTE_TAG_CATEGORIES.map((cat) => {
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
            <p className="py-4 text-center text-xs text-[#64748B] dark:text-slate-400">{t('tagSearchEmpty')}</p>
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
