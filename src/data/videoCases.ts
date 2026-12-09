import rawVideos from './allBiliVideos.json';
import type { BilingualText } from './siteContent';

export const OFFICIAL_BILIBILI_SPACE_URL = 'https://b23.tv/l2N09JF';

export type VideoCategoryId =
  | 'lumbar'
  | 'neck'
  | 'scoliosis'
  | 'limbs'
  | 'sports'
  | 'headache';

export type LimbSubCategoryId = 'all' | 'shoulder' | 'arm_wrist' | 'knee_leg' | 'ankle_foot';

export interface RawBiliVideo {
  bvid: string;
  title: string;
  titleZhTW?: string;
  titleEn?: string;
  pic: string;
  length: string;
  created: number;
}

export interface VideoItem {
  bvid: string;
  url: string;
  title: string;
  titleZhTW?: string;
  titleEn?: string;
  /** 优化后的 B 站官方 WebP 缩略图 URL（约 20KB） */
  thumbUrl: string;
  /** 原始 HTTPS 封面图 URL（用于 WebP 加载失败时的一级回退） */
  originalPic: string;
  length: string;
  created: number;
  dateStr: string;
  /** 归属的一个或多个症状分类 ID */
  categories: VideoCategoryId[];
  /** 四肢关节细分部位（肩 / 肘腕手 / 膝腿 / 踝足） */
  limbParts: Exclude<LimbSubCategoryId, 'all'>[];
  /** 卡片底部展示的精准细化标签（已区分「健美造型」与「运动」） */
  displayTags: BilingualText[];
}

export interface VideoCategoryMeta {
  id: VideoCategoryId;
  emoji: string;
  title: BilingualText;
  shortLabel: BilingualText;
  subtitle: BilingualText;
}

// 健美备赛与造型展示专属关键词（标签显示为「#健美造型」）
const BODYBUILDING_KEYWORDS = [
  '赛前',
  '奥赛',
  '职业赛',
  '健美',
  '健体',
  '比基尼',
  '宋健',
  '鹿晨辉',
  '李金波',
  '郭燕峰',
  '正展',
  '展背',
  '备赛',
  '造型',
  '展示动作',
  '舞台',
];

// 一般运动不适、健身受伤与运动表现关键词（标签显示为「#运动」）
const SPORTS_EXERCISE_KEYWORDS = [
  '运动',
  '运动员',
  '弹跳',
  '拉伤',
  '撕裂',
  '深蹲',
  '硬拉',
  '卧推',
  '篮球',
  '跑步',
  '健身',
  '训练',
  '发力',
  '羽毛球',
  '高尔夫',
  '滑雪',
  '网球',
  '足球',
  '格斗',
  '拳击',
];

const LIMB_SUB_RULES: Array<{
  id: Exclude<LimbSubCategoryId, 'all'>;
  keywords: string[];
}> = [
  {
    id: 'shoulder',
    keywords: ['肩关节', '肩痛', '肩峰', '肩膀', '肩周', '肩袖', '举臂', '抬手'],
  },
  {
    id: 'arm_wrist',
    keywords: ['手腕', '腕', 'tfcc', '肘', '网球肘', '掰手腕', '手指', '手掌', '大臂', '手臂', '尺神经'],
  },
  {
    id: 'knee_leg',
    keywords: ['膝', '半月板', '髌', '韧带', '腿', '小腿', '大腿'],
  },
  {
    id: 'ankle_foot',
    keywords: ['踝', '崴脚', '脚', '足', '拇外翻', '扁平足', '跟腱', '鞋'],
  },
];

export const LIMB_SUB_CATEGORIES: Array<{
  id: LimbSubCategoryId;
  label: BilingualText;
}> = [
  { id: 'all', label: { zh: '全部四肢', en: 'All Limbs' } },
  { id: 'shoulder', label: { zh: '肩关节 / 肩膀', en: 'Shoulder' } },
  { id: 'arm_wrist', label: { zh: '肘 · 腕 · 手臂', en: 'Elbow / Wrist / Arm' } },
  { id: 'knee_leg', label: { zh: '膝盖 · 大小腿', en: 'Knee & Leg' } },
  { id: 'ankle_foot', label: { zh: '脚踝 · 足部与鞋', en: 'Ankle & Foot' } },
];

const CATEGORY_RULES: Array<{
  id: VideoCategoryId;
  keywords: string[];
}> = [
  {
    id: 'lumbar',
    keywords: [
      '腰',
      '闪腰',
      '腰突',
      '椎间盘',
      '骨盆',
      '尾骨',
      '骶',
      '臀',
      '坐骨神经',
      '下蹲',
      '腹股沟',
      '胯',
      '髋',
      '梨状肌',
    ],
  },
  {
    id: 'neck',
    keywords: [
      '落枕',
      '颈',
      '脖子',
      '手麻',
      '斜方肌',
      '富贵包',
      '锁骨',
      '头前倾',
      '探颈',
      '胸廓出口',
      '臂丛',
    ],
  },
  {
    id: 'scoliosis',
    keywords: [
      '侧弯',
      '驼背',
      '圆肩',
      '体态',
      '高低肩',
      '长短腿',
      '旋转',
      '胸廓',
      '背痛',
      '后背',
      '上背',
      '肋骨',
      '对称',
      '翼状肩',
      '含胸',
      '姿势',
      '站姿',
      '坐姿',
      '脊柱',
    ],
  },
  {
    id: 'limbs',
    keywords: LIMB_SUB_RULES.flatMap((r) => r.keywords),
  },
  {
    id: 'sports',
    keywords: [...BODYBUILDING_KEYWORDS, ...SPORTS_EXERCISE_KEYWORDS],
  },
  {
    id: 'headache',
    keywords: [
      '头痛',
      '头疼',
      '偏头痛',
      '头晕',
      '眩晕',
      '晕车',
      '鼻',
      '听力',
      '耳鸣',
      '耳',
      '眼',
      '视觉',
      '颞下颌',
      '下颌',
      '咬合',
      '面瘫',
      '面部',
      '大小脸',
      '呼吸',
      '胸闷',
      '气短',
      '睡眠',
      '失眠',
      '枕头',
      '打呼',
      '吞咽',
      '嗓',
    ],
  },
];

export const VIDEO_CATEGORIES: VideoCategoryMeta[] = [
  {
    id: 'lumbar',
    emoji: '🔥',
    title: { zh: '腰伤 · 腰突 · 骨盆', en: 'Low Back, Disc & Pelvis' },
    shortLabel: { zh: '腰伤/腰突', en: 'Low Back' },
    subtitle: {
      zh: '急性闪腰、腰椎间盘突出、骨盆偏歪、尾骨与坐骨神经不适等真实改善记录',
      en: 'Acute back spasm, lumbar disc herniation, pelvic misalignment & sciatica relief',
    },
  },
  {
    id: 'neck',
    emoji: '⚡',
    title: { zh: '落枕 · 颈肩 · 手麻', en: 'Neck, Shoulder & Numbness' },
    shortLabel: { zh: '落枕/颈肩', en: 'Neck & Arm' },
    subtitle: {
      zh: '急性落枕、转头受限、富贵包、头前倾及神经压迫引发的手麻斜方肌紧张',
      en: 'Stiff neck, restricted rotation, dowager hump, forward head & hand numbness',
    },
  },
  {
    id: 'scoliosis',
    emoji: '🧍',
    title: { zh: '脊柱侧弯 · 体态驼背', en: 'Scoliosis & Posture' },
    shortLabel: { zh: '侧弯/体态', en: 'Posture' },
    subtitle: {
      zh: '脊柱侧弯、驼背圆肩、高低肩、长短腿、胸廓旋转与整体结构对称性改善',
      en: 'Scoliosis, kyphosis, rounded shoulders, uneven shoulders & 3D ribcage rotation',
    },
  },
  {
    id: 'limbs',
    emoji: '🦴',
    title: { zh: '四肢关节 · 肩腕膝踝', en: 'Limbs & Joint Injuries' },
    shortLabel: { zh: '四肢关节', en: 'Joints' },
    subtitle: {
      zh: '肩痛举臂受限、手腕 TFCC、膝关节半月板、踝关节崴脚与足部鞋垫力学',
      en: 'Shoulder impingement, wrist TFCC, knee/meniscus pain, ankle sprains & footwear',
    },
  },
  {
    id: 'sports',
    emoji: '🏆',
    title: { zh: '运动表现 · 健美备赛', en: 'Sports & Bodybuilding' },
    shortLabel: { zh: '运动', en: 'Sports' },
    subtitle: {
      zh: '职业健美赛前造型与体态对称调整、运动不适、健身拉伤与深蹲弹跳解锁',
      en: 'Pro bodybuilding posing & symmetry prep, sports discomfort, strains & mobility',
    },
  },
  {
    id: 'headache',
    emoji: '🧠',
    title: { zh: '头痛五官 · 呼吸睡眠', en: 'Headache, ENT & Sleep' },
    shortLabel: { zh: '头痛/呼吸', en: 'Cranial' },
    subtitle: {
      zh: '偏头痛、头晕、鼻炎通气、听力耳鸣、颞下颌面部对称、胸闷呼吸与睡眠枕头',
      en: 'Migraines, dizziness, nasal airflow, hearing, TMJ symmetry, breathing & sleep',
    },
  },
];

export const VIDEO_CATEGORY_MAP: Record<VideoCategoryId, VideoCategoryMeta> =
  VIDEO_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<VideoCategoryId, VideoCategoryMeta>,
  );

function normalizeHttpsPic(pic: string): string {
  const trimmed = (pic || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('http://')) return trimmed.replace(/^http:\/\//, 'https://');
  return trimmed;
}

function buildWebpThumb(httpsPic: string): string {
  if (!httpsPic) return '';
  if (httpsPic.includes('@')) return httpsPic;
  return `${httpsPic}@480w_270h_1c.webp`;
}

function formatDateYmd(unixSeconds: number): string {
  if (!unixSeconds || !Number.isFinite(unixSeconds)) return '';
  // 按东八区（UTC+8）格式化发布日期，与 B 站显示保持一致
  const date = new Date((unixSeconds + 8 * 3600) * 1000);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function classifyTitle(title: string): VideoCategoryId[] {
  const lower = title.toLowerCase();
  const matched: VideoCategoryId[] = [];
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matched.push(rule.id);
    }
  }
  return matched;
}

function buildDisplayTags(title: string, categories: VideoCategoryId[]): BilingualText[] {
  const lower = title.toLowerCase();
  const isBodybuilding = BODYBUILDING_KEYWORDS.some((kw) => lower.includes(kw));
  const tags: BilingualText[] = [];
  for (const catId of categories) {
    if (catId === 'sports') {
      tags.push(
        isBodybuilding
          ? { zh: '健美造型', en: 'Bodybuilding' }
          : { zh: '运动', en: 'Sports' },
      );
    } else {
      tags.push(VIDEO_CATEGORY_MAP[catId].shortLabel);
    }
  }
  return tags;
}

function classifyLimbParts(title: string): Exclude<LimbSubCategoryId, 'all'>[] {
  const lower = title.toLowerCase();
  const matched: Exclude<LimbSubCategoryId, 'all'>[] = [];
  for (const rule of LIMB_SUB_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matched.push(rule.id);
    }
  }
  return matched;
}

export const ALL_VIDEOS: VideoItem[] = (rawVideos as RawBiliVideo[])
  .slice()
  .sort((a, b) => b.created - a.created)
  .map((raw) => {
    const originalPic = normalizeHttpsPic(raw.pic);
    const categories = classifyTitle(raw.title);
    return {
      bvid: raw.bvid,
      url: `https://www.bilibili.com/video/${raw.bvid}/`,
      title: raw.title,
      titleZhTW: raw.titleZhTW,
      titleEn: raw.titleEn,
      thumbUrl: buildWebpThumb(originalPic),
      originalPic,
      length: raw.length,
      created: raw.created,
      dateStr: formatDateYmd(raw.created),
      categories,
      limbParts: classifyLimbParts(raw.title),
      displayTags: buildDisplayTags(raw.title, categories),
    };
  })
  .filter((v) => v.categories.length > 0);

export const CATEGORY_COUNTS: Record<VideoCategoryId, number> = VIDEO_CATEGORIES.reduce(
  (acc, cat) => {
    const id = cat.id;
    acc[id] = ALL_VIDEOS.filter((v) => v.categories.includes(id)).length;
    return acc;
  },
  {} as Record<VideoCategoryId, number>,
);

export const LIMB_SUB_COUNTS: Record<LimbSubCategoryId, number> = LIMB_SUB_CATEGORIES.reduce(
  (acc, sub) => {
    if (sub.id === 'all') {
      acc.all = CATEGORY_COUNTS.limbs;
    } else {
      const partId = sub.id;
      acc[partId] = ALL_VIDEOS.filter((v) => v.limbParts.includes(partId)).length;
    }
    return acc;
  },
  {} as Record<LimbSubCategoryId, number>,
);
