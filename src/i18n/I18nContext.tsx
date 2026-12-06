import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Converter } from 'opencc-js';
import type { BilingualText } from '../data/siteContent';
import { uiStrings, type UiStringKey } from './uiStrings';

export type Language = 'zh-CN' | 'zh-TW' | 'en';

const STORAGE_KEY = 'abc_studio_language';

// 初始化 OpenCC 简繁双向转换器
// cn -> twp 支持台湾常用繁体用词习惯；同时锁定特定品牌/按钮习惯用词（如「添加聯繫方式」不转为「新增聯繫方式」）
const cnToTwRaw = Converter({ from: 'cn', to: 'twp' });
const cnToTw = (text: string): string =>
  cnToTwRaw(text)
    .replace(/新增聯繫方式/g, '添加聯繫方式')
    .replace(/新增聯絡方式/g, '添加聯繫方式')
    .replace(/剪下力/g, '剪切力')
    .replace(/剪下痛/g, '剪切痛');
const twToCn = Converter({ from: 'tw', to: 'cn' });

// 常见术语中英映射（用于纯中文动态备注在 EN 模式下提供友好提示）
const dynamicTermMap: Array<[RegExp, string]> = [
  [/扣减\s*(\d+)\s*堂(课)?/g, 'Deduct $1 session(s)'],
  [/新充值购课/g, 'Package top-up'],
  [/单次消费/g, 'Single visit'],
  [/避免翘二郎腿/g, 'Avoid crossing legs'],
  [/注意枕头高度/g, 'Mind pillow height'],
  [/今日骨盆已归位/g, 'Pelvis aligned today'],
  [/建议3天后复查/g, 'Follow-up suggested in 3 days'],
  [/初始购课建档/g, 'Initial package setup'],
];

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  /** 翻译固定 UI 词条 */
  t: (key: UiStringKey) => string;
  /** 渲染 BilingualText（只需填中文，自动简繁互转；EN 优先用 en，留空则回退） */
  tc: (item: BilingualText | string | undefined) => string;
  /** 将任意用户输入的中文字符串（如后台备注、客户姓名、新案例）按当前语言转换 */
  convertText: (text: string) => string;
  /** 格式化金额（支持人民币 ¥ 与港币 HK$） */
  formatCurrency: (amount: number, currency?: 'CNY' | 'HKD') => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'zh-CN';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'zh-CN' || saved === 'zh-TW' || saved === 'en') {
    return saved;
  }
  const navLang = window.navigator.language?.toLowerCase() ?? '';
  if (navLang.includes('tw') || navLang.includes('hk') || navLang.includes('hant')) {
    return 'zh-TW';
  }
  if (navLang.startsWith('en')) {
    return 'en';
  }
  return 'zh-CN';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    if (lang === 'en') {
      document.title = 'Advanced BioStructural Correction™ | Cole Tan';
    } else if (lang === 'zh-TW') {
      document.title = cnToTw('ABC™ 身体结构矫正 | Cole 谭');
    } else {
      document.title = 'ABC™ 身体结构矫正 | Cole 谭';
    }
  }, [lang]);

  const convertText = useCallback(
    (text: string): string => {
      if (!text) return '';
      if (lang === 'zh-TW') {
        return cnToTw(text);
      }
      if (lang === 'zh-CN') {
        return twToCn(text);
      }
      // EN 模式下对常见标签尝试轻量替换，其余保留原文避免丢失信息
      let output = text;
      for (const [pattern, replacement] of dynamicTermMap) {
        output = output.replace(pattern, replacement);
      }
      return output;
    },
    [lang],
  );

  const t = useCallback(
    (key: UiStringKey): string => {
      const entry = uiStrings[key];
      if (!entry) return key;
      if (lang === 'en') return entry.en;
      if (lang === 'zh-TW') return cnToTw(entry.zh);
      return twToCn(entry.zh);
    },
    [lang],
  );

  const tc = useCallback(
    (item: BilingualText | string | undefined): string => {
      if (!item) return '';
      if (typeof item === 'string') {
        return convertText(item);
      }
      if (lang === 'en') {
        return item.en && item.en.trim().length > 0 ? item.en : convertText(item.zh);
      }
      if (lang === 'zh-TW') {
        return cnToTw(item.zh);
      }
      return twToCn(item.zh);
    },
    [lang, convertText],
  );

  const formatCurrency = useCallback((amount: number, currency: 'CNY' | 'HKD' = 'CNY'): string => {
    const safe = Number.isFinite(amount) ? amount : 0;
    const prefix = currency === 'HKD' ? 'HK$' : '¥';
    return `${prefix}${safe.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      tc,
      convertText,
      formatCurrency,
    }),
    [lang, setLang, t, tc, convertText, formatCurrency],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
