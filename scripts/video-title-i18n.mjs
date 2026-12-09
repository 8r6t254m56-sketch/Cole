import { Converter } from 'opencc-js';

const cnToTwRaw = Converter({ from: 'cn', to: 'twp' });

/**
 * 将简体中文视频标题转换为地道繁体中文（与全站 I18nContext 规则保持一致）
 */
export function toTraditionalZhTW(titleCn) {
  const raw = String(titleCn || '').trim();
  if (!raw) return '';
  return cnToTwRaw(raw)
    .replace(/新增聯繫方式/g, '添加聯繫方式')
    .replace(/新增聯絡方式/g, '添加聯繫方式')
    .replace(/剪下力/g, '剪切力')
    .replace(/剪下痛/g, '剪切痛');
}

/**
 * 翻译前将部分中文临床简称展开，避免机器翻译出现生硬字面直译
 */
function preprocessForEnglish(titleCn) {
  return String(titleCn || '')
    .trim()
    .replace(/腰突/g, '腰椎间盘突出')
    .replace(/闪腰/g, '急性腰扭伤')
    .replace(/落枕/g, '急性落枕颈痛')
    .replace(/富贵包/g, '颈后富贵包')
    .replace(/膏肓痛/g, '肩胛骨内侧痛')
    .replace(/奥赛/g, '奥林匹亚健美赛')
    .replace(/正展/g, '健美正面造型')
    .replace(/展背/g, '健美展背造型')
    .replace(/解旋/g, '结构解旋');
}

/**
 * 翻译后润色常见临床/品牌术语，使英文标题自然专业
 */
function postprocessEnglish(enText) {
  let out = String(enText || '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/（/g, ' (')
    .replace(/）/g, ') ')
    .replace(/\s+/g, ' ')
    .trim();

  out = out
    .replace(/\bwaist protrusion\b/gi, 'lumbar disc herniation')
    .replace(/\bwaist sprain\b/gi, 'acute low back strain')
    .replace(/\bstiff neck pain\b/gi, 'stiff neck')
    .replace(/\bwealth bag\b/gi, "dowager's hump")
    .replace(/\brich bag\b/gi, "dowager's hump")
    .replace(/\bstructural unwinding\b/gi, 'Unwinding')
    .replace(/\babc\b/g, 'ABC');

  if (out.length > 0) {
    out = out[0].toUpperCase() + out.slice(1);
  }
  return out;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function requestGoogleTranslateEn(text) {
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=' +
    encodeURIComponent(text);

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        return data[0].map((seg) => (Array.isArray(seg) ? seg[0] : '')).join('');
      }
      throw new Error('Unexpected translate response shape');
    } catch (err) {
      if (attempt === 4) {
        console.warn(`Translate failed after ${attempt} attempts: ${err.message}`);
        return '';
      }
      await sleep(800 * attempt);
    }
  }
  return '';
}

/**
 * 翻译单条简体中文视频标题为英文
 */
export async function translateTitleToEn(titleCn) {
  const clean = String(titleCn || '').trim();
  if (!clean) return '';
  // 如果标题本身几乎不含中文字符，直接返回规范化后的原文
  if (!/[\u4e00-\u9fff]/.test(clean)) {
    return postprocessEnglish(clean);
  }
  const prepped = preprocessForEnglish(clean);
  const rawEn = await requestGoogleTranslateEn(prepped);
  return rawEn ? postprocessEnglish(rawEn) : clean;
}

/**
 * 批量翻译视频标题为英文（按行合并请求以提升速度；若行数不匹配则自动回退逐条翻译）
 */
export async function translateTitlesToEnBatch(titles, chunkSize = 18) {
  const results = new Array(titles.length).fill('');

  for (let start = 0; start < titles.length; start += chunkSize) {
    const slice = titles.slice(start, start + chunkSize);
    const preppedSlice = slice.map((t) =>
      preprocessForEnglish(t).replace(/\r?\n+/g, ' '),
    );
    const joined = preppedSlice.join('\n');
    const translatedJoined = await requestGoogleTranslateEn(joined);
    const lines = translatedJoined
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === slice.length) {
      for (let i = 0; i < slice.length; i++) {
        results[start + i] = postprocessEnglish(lines[i]);
      }
    } else {
      // 行数不完全一致时，逐条精准翻译该小批次
      for (let i = 0; i < slice.length; i++) {
        results[start + i] = await translateTitleToEn(slice[i]);
        await sleep(150);
      }
    }

    if (start + chunkSize < titles.length) {
      await sleep(250);
    }
  }

  return results;
}

/**
 * 为一组视频对象原地补齐 titleZhTW 与 titleEn（仅翻译缺失字段，已有翻译则保留）
 */
export async function ensureTrilingualTitles(items, { force = false } = {}) {
  let updatedCount = 0;
  const needEnIndices = [];
  const needEnTitles = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const cn = String(item.title || '').trim();
    if (!cn) continue;

    if (force || !item.titleZhTW) {
      item.titleZhTW = toTraditionalZhTW(cn);
      updatedCount++;
    }
    if (force || !item.titleEn) {
      needEnIndices.push(i);
      needEnTitles.push(cn);
    }
  }

  if (needEnTitles.length > 0) {
    const enList = await translateTitlesToEnBatch(needEnTitles);
    for (let k = 0; k < needEnIndices.length; k++) {
      const idx = needEnIndices[k];
      if (enList[k]) {
        items[idx].titleEn = enList[k];
        updatedCount++;
      }
    }
  }

  return { updatedCount, translatedEnCount: needEnTitles.length };
}
