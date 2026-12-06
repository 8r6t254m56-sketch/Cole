import { useI18n, type Language } from '../i18n/I18nContext';

const OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'zh-CN', label: '简' },
  { code: 'zh-TW', label: '繁' },
  { code: 'en', label: 'EN' },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex shrink-0 items-center rounded-full border border-[#CBD5E1] bg-white p-0.5 shadow-2xs dark:border-slate-700 dark:bg-slate-900"
    >
      {OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            aria-pressed={active}
            className={`min-w-[32px] cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition-all duration-150 ${
              active
                ? 'bg-[#0047AB] text-white shadow-xs dark:bg-blue-600'
                : 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
