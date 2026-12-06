import rawVideos from './allBiliVideos.json';
import type { BilingualText } from './siteContent';

export const OFFICIAL_BILIBILI_SPACE_URL = 'https://b23.tv/l2N09JF';

export type VideoCategoryId =
  | 'all'
  | 'lumbar'
  | 'neck'
  | 'scoliosis'
  | 'limbs'
  | 'sports'
  | 'headache'
  | 'theory';

export interface RawBiliVideo {
  bvid: string;
  title: string;
  pic: string;
  length: string;
  created: number;
}

export interface VideoItem {
  bvid: string;
  url: string;
  title: string;
  /** 优化后的 B 站官方 WebP 缩略图 URL（约 20KB） */
  thumbUrl: string;
  /** 原始 HTTPS 封面图 URL（用于 WebP 加载失败时的一级回退） */
  originalPic: string;
  length: string;
  created: number;
  dateStr: string;
  /** 归属的一个或多个分类 ID（不含 'all'） */
  categories: Exclude<VideoCategoryId, 'all'>[];
}

export interface VideoCategoryMeta {
  id: VideoCategoryId;
  emoji: string;
  title: BilingualText;
  shortLabel: BilingualText;
  subtitle: BilingualText;
}

const CATEGORY_RULES: Array<{
  id: Exclude<VideoCategoryId, 'all' | 'theory'>;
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
    keywords: [
      '肩关节',
      '肩痛',
      '肩峰',
      '肩膀',
      '肩周',
      '举臂',
      '抬手',
      '手腕',
      '腕',
      'tfcc',
      '肘',
      '网球肘',
      '掰手腕',
      '手指',
      '手掌',
      '大臂',
      '尺神经',
      '膝',
      '半月板',
      '髌',
      '腿',
      '小腿',
      '大腿',
      '踝',
      '崴脚',
      '脚',
      '足',
      '拇外翻',
      '扁平足',
      '跟腱',
      '鞋',
    ],
  },
  {
    id: 'sports',
    keywords: [
      '赛前',
      '奥赛',
      '职业赛',
      '健美',
      '运动员',
      '比基尼',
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
      '宋健',
      '鹿晨辉',
      '李金波',
      '郭燕峰',
      '正展',
      '备赛',
    ],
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
    id: 'all',
    emoji: '🆕',
    title: { zh: '全部最新视频', en: 'All Latest Videos' },
    shortLabel: { zh: '全部最新', en: 'Latest' },
    subtitle: {
      zh: '按发布时间从新到旧完整收录官方 B 站空间全部公开投稿案例与科普',
      en: 'Every public case & lecture from our official Bilibili channel, sorted newest first',
    },
  },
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
    title: { zh: '运动表现 · 健美备赛', en: 'Sports & Pro Prep' },
    shortLabel: { zh: '运动备赛', en: 'Sports' },
    subtitle: {
      zh: '职业健美赛前体态对称调整、运动拉伤撕裂恢复、深蹲弹跳与发力解锁',
      en: 'Pro bodybuilding symmetry prep, sports tear recovery & athletic mobility',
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
  {
    id: 'theory',
    emoji: '📚',
    title: { zh: 'ABC 原理科普与访谈', en: 'ABC Theory & Interviews' },
    shortLabel: { zh: '科普/访谈', en: 'Theory' },
    subtitle: {
      zh: 'ABC™ 核心生物力学原理讲解、学员/客户深度访谈、日常起居与综合案例分享',
      en: 'ABC™ biomechanics principles, client & student interviews, and daily care guides',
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

function classifyTitle(title: string): Exclude<VideoCategoryId, 'all'>[] {
  const lower = title.toLowerCase();
  const matched: Exclude<VideoCategoryId, 'all'>[] = [];
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matched.push(rule.id);
    }
  }
  return matched.length > 0 ? matched : ['theory'];
}

export const ALL_VIDEOS: VideoItem[] = (rawVideos as RawBiliVideo[])
  .slice()
  .sort((a, b) => b.created - a.created)
  .map((raw) => {
    const originalPic = normalizeHttpsPic(raw.pic);
    return {
      bvid: raw.bvid,
      url: `https://www.bilibili.com/video/${raw.bvid}/`,
      title: raw.title,
      thumbUrl: buildWebpThumb(originalPic),
      originalPic,
      length: raw.length,
      created: raw.created,
      dateStr: formatDateYmd(raw.created),
      categories: classifyTitle(raw.title),
    };
  });

export const CATEGORY_COUNTS: Record<VideoCategoryId, number> = VIDEO_CATEGORIES.reduce(
  (acc, cat) => {
    const id = cat.id;
    if (id === 'all') {
      acc.all = ALL_VIDEOS.length;
    } else {
      acc[id] = ALL_VIDEOS.filter((v) => v.categories.includes(id)).length;
    }
    return acc;
  },
  {} as Record<VideoCategoryId, number>,
);
