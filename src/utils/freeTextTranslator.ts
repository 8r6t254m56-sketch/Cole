import { Converter } from 'opencc-js';
import type { Language } from '../i18n/I18nContext';

const CACHE_STORAGE_KEY = 'abc_free_text_i18n_v1';
const MAX_CACHE_ENTRIES = 300;

const cnToTwRaw = Converter({ from: 'cn', to: 'twp' });
const toZhTw = (s: string) =>
  cnToTwRaw(s)
    .replace(/剪下力/g, '剪切力')
    .replace(/剪下痛/g, '剪切痛');

const memoryCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();
let storageLoaded = false;

function loadCacheOnce() {
  if (storageLoaded || typeof window === 'undefined') return;
  storageLoaded = true;
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim()) {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function persistCache() {
  if (typeof window === 'undefined') return;
  try {
    const entries = Array.from(memoryCache.entries()).slice(-MAX_CACHE_ENTRIES);
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore quota errors
  }
}

function makeCacheKey(text: string, targetLang: Language): string {
  return `${targetLang}::${text.trim()}`;
}

/** 判断某段纯手写自由备注是否需要跨语种自动翻译（中 ⇄ 英） */
export function needsAutoTranslation(text: string, targetLang: Language): boolean {
  const clean = text.trim();
  if (!clean) return false;
  const cjkMatches = clean.match(/[\u4e00-\u9fff]/g) ?? [];
  const latinWords = clean.match(/[a-zA-Z]{2,}/g) ?? [];

  if (targetLang === 'en') {
    return cjkMatches.length > 0;
  }
  // 目标是简体或繁体中文时：若包含完整英文句子/短语（至少 2 个英文词或纯英文短语）则触发英译中
  return latinWords.length >= 2 || (latinWords.length === 1 && cjkMatches.length === 0 && clean.length >= 4);
}

/** 同步读取已缓存的自由备注译文（命中时 0ms 即时渲染） */
export function getCachedFreeTextTranslation(text: string, targetLang: Language): string | null {
  loadCacheOnce();
  return memoryCache.get(makeCacheKey(text, targetLang)) ?? null;
}

async function fetchWithTimeout(url: string, timeoutMs = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function tryGoogleGtx(text: string, targetLang: Language): Promise<string | null> {
  const tl = targetLang === 'en' ? 'en' : targetLang === 'zh-TW' ? 'zh-TW' : 'zh-CN';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(
    text,
  )}`;
  try {
    const res = await fetchWithTimeout(url, 3500);
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const joined = (data[0] as unknown[])
        .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
        .join('')
        .trim();
      if (joined) {
        return targetLang === 'zh-TW' ? toZhTw(joined) : joined;
      }
    }
  } catch {
    // fall through to backup provider
  }
  return null;
}

async function tryMyMemory(text: string, targetLang: Language): Promise<string | null> {
  const langpair = targetLang === 'en' ? 'zh-CN|en' : targetLang === 'zh-TW' ? 'en|zh-TW' : 'en|zh-CN';
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(
    langpair,
  )}`;
  try {
    const res = await fetchWithTimeout(url, 4500);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    const translated = data?.responseData?.translatedText?.trim();
    if (translated && translated.toLowerCase() !== text.trim().toLowerCase()) {
      return targetLang === 'zh-TW' ? toZhTw(translated) : translated;
    }
  } catch {
    // silent fallback
  }
  return null;
}

/**
 * 异步翻译纯手写自由备注（带 localStorage 持久化缓存、并发去重与双节点容错）
 */
export async function translateFreeText(text: string, targetLang: Language): Promise<string> {
  const clean = text.trim();
  if (!clean || !needsAutoTranslation(clean, targetLang)) {
    return clean;
  }

  loadCacheOnce();
  const key = makeCacheKey(clean, targetLang);
  const cached = memoryCache.get(key);
  if (cached) return cached;

  const existingPromise = inFlight.get(key);
  if (existingPromise) return existingPromise;

  const job = (async () => {
    const translated =
      (await tryGoogleGtx(clean, targetLang)) ?? (await tryMyMemory(clean, targetLang));
    if (translated) {
      memoryCache.set(key, translated);
      persistCache();
      return translated;
    }
    return clean;
  })().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, job);
  return job;
}
