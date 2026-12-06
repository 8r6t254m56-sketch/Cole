import { parseNotesForDisplay } from '../data/adminQuickTags';
import { useI18n } from '../i18n/I18nContext';

interface NoteChipsDisplayProps {
  notes: string;
  compact?: boolean;
}

/**
 * 智能渲染客户体态备注或到访医嘱：
 * - 匹配到三语临床字典的词条渲染为精致浅钴蓝胶囊，并随当前网站语言（简/繁/EN）实时翻译
 * - 管理员手写的自由补充文字自动保留显示（简繁自动转换）
 */
export function NoteChipsDisplay({ notes, compact = false }: NoteChipsDisplayProps) {
  const { lang, convertText } = useI18n();
  const items = parseNotesForDisplay(notes, lang, convertText);
  if (items.length === 0) return null;

  const tags = items.filter((i) => i.isTag);
  const freeTexts = items.filter((i) => !i.isTag);

  return (
    <div className="space-y-1.5">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((item, idx) => (
            <span
              key={`${item.text}-${idx}`}
              className={`inline-flex items-center rounded-full bg-[#EFF6FF] font-medium text-[#0047AB] ring-1 ring-[#DBEAFE] dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/60 ${
                compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
              }`}
            >
              {item.text}
            </span>
          ))}
        </div>
      )}
      {freeTexts.length > 0 && (
        <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">
          {freeTexts.map((f) => f.text).join('、')}
        </p>
      )}
    </div>
  );
}
