import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureTrilingualTitles } from './video-title-i18n.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../src/data/allBiliVideos.json');

const MID = 289141671; // ABC 身体结构矫正官方 B 站 UID (https://b23.tv/l2N09JF)
const PAGE_SIZE = 30;
const MAX_PAGES = 2; // 每 24 小时检查最新 2 页（60 条）即可覆盖日常更新，遇到已收录视频会提前结束

// 与 src/data/videoCases.ts 保持完全一致的 6 大症状分类关键词规则
const SIX_CATEGORY_RULES = [
  {
    id: 'lumbar',
    label: '腰伤·腰突·骨盆',
    keywords: [
      '腰', '闪腰', '腰突', '椎间盘', '骨盆', '尾骨', '骶', '臀',
      '坐骨神经', '下蹲', '腹股沟', '胯', '髋', '梨状肌',
    ],
  },
  {
    id: 'neck',
    label: '落枕·颈肩·手麻',
    keywords: [
      '落枕', '颈', '脖子', '手麻', '斜方肌', '富贵包', '锁骨',
      '头前倾', '探颈', '胸廓出口', '臂丛',
    ],
  },
  {
    id: 'scoliosis',
    label: '脊柱侧弯·体态驼背',
    keywords: [
      '侧弯', '驼背', '圆肩', '体态', '高低肩', '长短腿', '旋转', '胸廓',
      '背痛', '后背', '上背', '肋骨', '对称', '翼状肩', '含胸', '姿势',
      '站姿', '坐姿', '脊柱',
    ],
  },
  {
    id: 'limbs',
    label: '四肢关节·肩腕膝踝',
    keywords: [
      '肩关节', '肩痛', '肩峰', '肩膀', '肩周', '举臂', '抬手', '手腕', '腕',
      'tfcc', '肘', '网球肘', '掰手腕', '手指', '手掌', '大臂', '尺神经',
      '膝', '半月板', '髌', '腿', '小腿', '大腿', '踝', '崴脚', '脚', '足',
      '拇外翻', '扁平足', '跟腱', '鞋',
    ],
  },
  {
    id: 'sports',
    label: '运动表现·健美备赛',
    keywords: [
      '赛前', '奥赛', '职业赛', '健美', '健体', '比基尼', '宋健', '鹿晨辉',
      '李金波', '郭燕峰', '正展', '展背', '备赛', '造型', '展示动作', '舞台',
      '运动', '运动员', '弹跳', '拉伤', '撕裂', '深蹲', '硬拉', '卧推',
      '篮球', '跑步', '健身', '训练', '发力', '羽毛球', '高尔夫', '滑雪',
      '网球', '足球', '格斗', '拳击',
    ],
  },
  {
    id: 'headache',
    label: '头痛五官·呼吸睡眠',
    keywords: [
      '头痛', '头疼', '偏头痛', '头晕', '眩晕', '晕车', '鼻', '听力', '耳鸣',
      '耳', '眼', '视觉', '颞下颌', '下颌', '咬合', '面瘫', '面部', '大小脸',
      '呼吸', '胸闷', '气短', '睡眠', '失眠', '枕头', '打呼', '吞咽', '嗓',
    ],
  },
];

function matchSixCategories(title) {
  const lower = String(title || '').toLowerCase();
  return SIX_CATEGORY_RULES.filter((r) => r.keywords.some((kw) => lower.includes(kw))).map(
    (r) => r.label,
  );
}

const mixinKeyEncTab = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
  33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
  61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
  36, 20, 34, 44, 52,
];

const getMixinKey = (orig) =>
  mixinKeyEncTab
    .map((n) => orig[n])
    .join('')
    .slice(0, 32);

function encWbi(params, imgKey, subKey) {
  const mixinKey = getMixinKey(imgKey + subKey);
  const currTime = Math.round(Date.now() / 1000);
  const p = { ...params, wts: currTime };
  const query = Object.keys(p)
    .sort()
    .map((k) => {
      const v = String(p[k]).replace(/[!'()*]/g, '');
      return `${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
    })
    .join('&');
  const wRid = crypto
    .createHash('md5')
    .update(query + mixinKey)
    .digest('hex');
  return `${query}&w_rid=${wRid}`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function initSession() {
  const ua =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  const homeRes = await fetch('https://www.bilibili.com/', {
    headers: { 'User-Agent': ua },
  });
  const setCookies = homeRes.headers.getSetCookie ? homeRes.headers.getSetCookie() : [];
  const spiRes = await fetch('https://api.bilibili.com/x/frontend/finger/spi', {
    headers: { 'User-Agent': ua },
  });
  const spi = await spiRes.json();
  const cookieParts = setCookies.map((c) => c.split(';')[0]);
  cookieParts.push(`buvid3=${spi.data.b_3}`, `buvid4=${spi.data.b_4}`);
  const cookie = cookieParts.join('; ');

  const navRes = await fetch('https://api.bilibili.com/x/web-interface/nav', {
    headers: { 'User-Agent': ua, Cookie: cookie },
  });
  const nav = await navRes.json();
  const imgKey = nav.data.wbi_img.img_url.split('/').pop().split('.')[0];
  const subKey = nav.data.wbi_img.sub_url.split('/').pop().split('.')[0];
  return { ua, cookie, imgKey, subKey };
}

async function fetchPage(session, pn) {
  const qs = encWbi(
    {
      mid: MID,
      ps: PAGE_SIZE,
      pn,
      tid: 0,
      order: 'pubdate',
      platform: 'web',
      web_location: '1550101',
      order_avoided: 'true',
      dm_img_list: '[]',
      dm_img_str: 'V2ViR0wgMS4wIChPcGVuR0wgRVMgMi4wIENocm9taXVtKQ',
      dm_cover_img_str:
        'QU5HTEUgKEFwcGxlLCBBTkdMRSBNZXRhbCBSZW5kZXJlcjogQXBwbGUgTTEsIFVuc3BlY2lmaWVkIFZlcnNpb24pR29vZ2xlIEluYy4gKEFwcGxlKQ',
      dm_img_inter: '{"ds":[],"wh":[0,0,0],"of":[0,0,0]}',
    },
    session.imgKey,
    session.subKey,
  );
  const res = await fetch(`https://api.bilibili.com/x/space/wbi/arc/search?${qs}`, {
    headers: {
      'User-Agent': session.ua,
      Referer: `https://space.bilibili.com/${MID}/upload/video`,
      Origin: 'https://space.bilibili.com',
      Cookie: session.cookie,
    },
  });
  const text = await res.text();
  if (!text.trim().startsWith('{')) {
    return { code: res.status || -412, message: `Non-JSON (${text.slice(0, 50)})` };
  }
  return JSON.parse(text);
}

async function main() {
  const existing = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const existingMap = new Map(existing.map((v) => [v.bvid, v]));

  let session = await initSession();
  const newMatched = [];
  const newUnmatched = [];

  for (let pn = 1; pn <= MAX_PAGES; pn++) {
    let data = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        data = await fetchPage(session, pn);
      } catch (err) {
        data = { code: -1, message: err.message };
      }
      if (data && data.code === 0 && data.data && data.data.list) break;
      console.warn(`Page ${pn} attempt ${attempt} failed: code=${data?.code} msg=${data?.message}`);
      await sleep(2500 * attempt);
      session = await initSession();
    }

    if (!data || data.code !== 0) {
      console.warn(`Unable to reach Bilibili API cleanly on page ${pn}; skipping this scheduled run.`);
      process.exit(0);
    }

    const vlist = data.data.list.vlist || [];
    let sawExistingOnPage = false;

    for (const v of vlist) {
      if (!v.bvid) continue;
      if (existingMap.has(v.bvid)) {
        sawExistingOnPage = true;
        continue;
      }

      let pic = String(v.pic || '').trim();
      if (pic.startsWith('//')) pic = `https:${pic}`;
      else if (pic.startsWith('http://')) pic = pic.replace(/^http:\/\//, 'https://');

      const item = {
        bvid: v.bvid,
        title: String(v.title || '').trim(),
        pic,
        length: String(v.length || '').trim(),
        created: Number(v.created || 0),
      };

      const matchedCats = matchSixCategories(item.title);
      if (matchedCats.length > 0) {
        newMatched.push({ item, matchedCats });
        existingMap.set(item.bvid, item);
      } else {
        newUnmatched.push(item);
      }
    }

    if (sawExistingOnPage) break;
    if (pn < MAX_PAGES) await sleep(1500);
  }

  console.log(
    `Sync check complete: ${newMatched.length} new video(s) matched the 6 symptom categories, ${newUnmatched.length} non-matching skipped.`,
  );

  const merged = Array.from(existingMap.values()).sort((a, b) => b.created - a.created);

  // 为所有新同步视频（以及任何缺失译文的旧条目）自动补齐简体 / 繁体 / 英文三语标题
  const { updatedCount, translatedEnCount } = await ensureTrilingualTitles(merged);

  if (newMatched.length === 0 && updatedCount === 0) {
    console.log('No new matching symptom videos or missing translations found. No file changes needed.');
    return;
  }

  for (const { item, matchedCats } of newMatched) {
    const d = new Date((item.created + 8 * 3600) * 1000).toISOString().slice(0, 10);
    console.log(`+ [${d}] ${item.bvid} (${matchedCats.join(', ')})`);
    console.log(`  CN: ${item.title}`);
    console.log(`  TW: ${item.titleZhTW}`);
    console.log(`  EN: ${item.titleEn}`);
  }

  if (updatedCount > 0) {
    console.log(`Trilingual titles ensured: updated ${updatedCount} field(s) (${translatedEnCount} EN translated).`);
  }

  fs.writeFileSync(DATA_PATH, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
  console.log(`Updated ${DATA_PATH} (total entries: ${merged.length}).`);
}

main().catch((err) => {
  console.error('Sync script error:', err);
  process.exit(1);
});
