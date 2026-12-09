import { useEffect, useMemo, useState } from 'react';
import { extractTagsAndFreeText, getTagLabel } from '../data/adminQuickTags';
import { useI18n } from '../i18n/I18nContext';
import {
  getCachedFreeTextTranslation,
  needsAutoTranslation,
  translateFreeText,
} from '../utils/freeTextTranslator';

interface NoteChipsDisplayProps {
  notes: string;
  compact?: boolean;
}

/**
 * 智能渲染客户体态备注或到访医嘱：
 * - 通过最长优先子串匹配算法精准剥离所有已知三语临床标签，渲染为精致浅钴蓝胶囊并随当前语言（简/繁/EN）实时切换
 * - 剩余手写自由备注：简繁由 OpenCC 即时互转，中英通过带缓存的轻量级异步翻译自动呈现
 */
export function NoteChipsDisplay({ notes, compact = false }: NoteChipsDisplayProps) {
  const { lang, convertText } = useI18n();

  const { tags, freeTextJoined } = useMemo(() => {
    const extracted = extractTagsAndFreeText(notes);
    return {
      tags: extracted.tags,
      freeTextJoined: extracted.freeTexts.join(lang === 'en' ? ' · ' : '、'),
    };
  }, [notes, lang]);

  const [asyncTranslated, setAsyncTranslated] = useState<{
    key: string;
    text: string;
  } | null>(null);

  const lookupKey = `${lang}::${freeTextJoined}`;
  const shouldAutoTranslate = useMemo(
    () => needsAutoTranslation(freeTextJoined, lang),
    [freeTextJoined, lang],
  );
  const cachedTranslation = useMemo(
    () => (shouldAutoTranslate ? getCachedFreeTextTranslation(freeTextJoined, lang) : null),
    [freeTextJoined, lang, shouldAutoTranslate],
  );

  useEffect(() => {
    if (!shouldAutoTranslate || cachedTranslation || !freeTextJoined) return;
    let cancelled = false;
    void translateFreeText(freeTextJoined, lang).then((result) => {
      if (!cancelled && result && result !== freeTextJoined) {
        setAsyncTranslated({ key: lookupKey, text: result });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [freeTextJoined, lang, lookupKey, shouldAutoTranslate, cachedTranslation]);

  if (tags.length === 0 && !freeTextJoined) return null;

  const displayFreeText = (() => {
    if (!freeTextJoined) return '';
    if (shouldAutoTranslate) {
      if (cachedTranslation) return cachedTranslation;
      if (asyncTranslated && asyncTranslated.key === lookupKey) {
        return asyncTranslated.text;
      }
    }
    return lang === 'en' ? freeTextJoined : convertText(freeTextJoined);
  })();

  return (
    <div className="space-y-1.5">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className={`inline-flex items-center rounded-full bg-[#EFF6FF] font-medium text-[#0047AB] ring-1 ring-[#DBEAFE] dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/60 ${
                compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
              }`}
            >
              {getTagLabel(tag, lang)}
            </span>
          ))}
        </div>
      )}
      {displayFreeText && (
        <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">
          {displayFreeText}
        </p>
      )}
    </div>
  );
}
