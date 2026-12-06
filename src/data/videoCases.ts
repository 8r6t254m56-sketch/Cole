import type { BilingualText } from './siteContent';

/**
 * ============================================================================
 * ABC™ 身体结构矫正 · 官方哔哩哔哩（B站）真实视频案例合集配置
 * ============================================================================
 *
 * 【维护指南】
 * 1. 后续若您自己拍摄了新改善视频并上传到 B 站，只需把 `{ id, title, url, tags }`
 *    复制到对应合集的 `videos` 数组中即可（只需填写 `zh` 中文，`en` 为选填）。
 * 2. 官方 B 站空间总入口：`https://b23.tv/l2N09JF`（UID: 289141671）。
 */

export const OFFICIAL_BILIBILI_SPACE_URL = 'https://b23.tv/l2N09JF';
const SPACE_SEARCH_BASE = 'https://space.bilibili.com/289141671/search/video?keyword=';

const spaceSearch = (keyword: string) =>
  `${SPACE_SEARCH_BASE}${encodeURIComponent(keyword)}`;

export interface VideoCaseItem {
  id: string;
  title: BilingualText;
  url: string;
  /** 视频封面图路径（本地静态图 /video-covers/xxx.jpg 或 HTTPS 图链） */
  cover?: string;
  /** 视频时长（例如 01:28） */
  duration?: string;
  tags: BilingualText[];
}

export interface VideoCollection {
  id: 'lumbar' | 'neck' | 'sports' | 'limbs' | 'scoliosis' | 'headache';
  emoji: string;
  title: BilingualText;
  subtitle: BilingualText;
  videos: VideoCaseItem[];
}

export const VIDEO_COLLECTIONS: VideoCollection[] = [
  /* ==========================================================================
   * 合集 1：急性腰伤与腰突合集
   * ======================================================================== */
  {
    id: 'lumbar',
    emoji: '🔥',
    title: {
      zh: '急性腰伤与腰突合集',
      en: 'Acute Back Strain & Disc Herniation',
    },
    subtitle: {
      zh: '闪腰、慢性腰痛、腰椎间盘突出、无法下蹲与高龄腰痛康复实拍',
      en: 'Acute back sprains, chronic low back pain, lumbar disc herniation & squat recovery',
    },
    videos: [
      {
        id: 'lum-1',
        title: { zh: '急性闪腰的改善', en: 'Acute Back Sprain Recovery' },
        url: 'https://www.bilibili.com/video/BV1kysdemEov/',
        cover: '/video-covers/lum-1.jpg',
        duration: '03:52',
        tags: [{ zh: '急性闪腰', en: 'Acute Strain' }],
      },
      {
        id: 'lum-2',
        title: { zh: '急性闪腰客户的采访 (ABC)', en: 'Acute Back Sprain Client Interview' },
        url: 'https://www.bilibili.com/video/BV1eY411375C/',
        cover: '/video-covers/lum-2.jpg',
        duration: '03:07',
        tags: [{ zh: '闪腰恢复记录', en: 'Client Interview' }],
      },
      {
        id: 'lum-3',
        title: { zh: '腰突复发症状的改善', en: 'Recurrent Lumbar Disc Flare-up Relief' },
        url: 'https://www.bilibili.com/video/BV1B2s6ecEJN/',
        cover: '/video-covers/lum-3.jpg',
        duration: '04:17',
        tags: [{ zh: '腰突复发', en: 'Disc Flare-up' }],
      },
      {
        id: 'lum-4',
        title: { zh: '严重腰突患者的采访', en: 'Severe Lumbar Disc Herniation Interview' },
        url: 'https://www.bilibili.com/video/BV1kB4y187or/',
        cover: '/video-covers/lum-4.jpg',
        duration: '08:40',
        tags: [{ zh: '严重腰突', en: 'Severe Disc' }],
      },
      {
        id: 'lum-5',
        title: { zh: '腰突客户的康复历程分享', en: 'Lumbar Disc Recovery Journey Sharing' },
        url: 'https://www.bilibili.com/video/BV1EG41137zc/',
        cover: '/video-covers/lum-5.jpg',
        duration: '08:48',
        tags: [{ zh: '康复历程', en: 'Recovery Story' }],
      },
      {
        id: 'lum-6',
        title: { zh: '腰突 / 屁股痛 / 腿麻的改善', en: 'Disc Herniation, Glute Pain & Leg Numbness' },
        url: 'https://www.bilibili.com/video/BV1A34y1g7a3/',
        cover: '/video-covers/lum-6.jpg',
        duration: '09:28',
        tags: [{ zh: '腰突腿麻', en: 'Sciatic Numbness' }],
      },
      {
        id: 'lum-7',
        title: { zh: '腰痛改善 / 急性腰痛的恢复', en: 'Low Back Pain Relief' },
        url: 'https://www.bilibili.com/video/BV1wm4y1r7RX/',
        cover: '/video-covers/lum-7.jpg',
        duration: '05:52',
        tags: [{ zh: '腰痛改善', en: 'Back Pain' }],
      },
      {
        id: 'lum-8',
        title: { zh: '重度腰突客户的矫正过程', en: 'Severe Disc Herniation Correction Process' },
        url: 'https://www.bilibili.com/video/BV1Kc411v7d8/',
        cover: '/video-covers/lum-8.jpg',
        duration: '07:34',
        tags: [{ zh: '重度腰突', en: 'Correction Demo' }],
      },
      {
        id: 'lum-9',
        title: { zh: '72岁老先生腰痛康复 (ABC)', en: '72-Year-Old Gentleman Low Back Recovery' },
        url: 'https://www.bilibili.com/video/BV1Vq4y1e7Cu/',
        cover: '/video-covers/lum-9.jpg',
        duration: '02:32',
        tags: [{ zh: '高龄康复', en: 'Senior Care' }],
      },
      {
        id: 'lum-10',
        title: { zh: '长年腰痛 & 无法下蹲的改善', en: 'Chronic Low Back Pain & Unable to Squat' },
        url: 'https://www.bilibili.com/video/BV1FD421V7nh/',
        cover: '/video-covers/lum-10.jpg',
        duration: '05:26',
        tags: [{ zh: '无法下蹲', en: 'Squat Mobility' }],
      },
      {
        id: 'lum-11',
        title: { zh: '体态和腰痛的改善', en: 'Posture & Low Back Pain Improvement' },
        url: 'https://www.bilibili.com/video/BV18h4y1N7RA/',
        cover: '/video-covers/lum-11.jpg',
        duration: '02:21',
        tags: [{ zh: '体态与腰痛', en: 'Posture & Back' }],
      },
      {
        id: 'lum-12',
        title: {
          zh: '骨盆后倾疼痛改善 & 体态改善 & 体位性头晕改善',
          en: 'Posterior Pelvic Tilt Pain, Posture & Positional Dizziness',
        },
        url: 'https://www.bilibili.com/video/BV1tn4y1f7h6/',
        cover: '/video-covers/lum-12.jpg',
        duration: '08:53',
        tags: [{ zh: '骨盆后倾', en: 'Pelvic Tilt' }],
      },
    ],
  },

  /* ==========================================================================
   * 合集 2：落枕与颈痛手麻合集
   * ======================================================================== */
  {
    id: 'neck',
    emoji: '⚡',
    title: {
      zh: '落枕与颈痛手麻合集',
      en: 'Stiff Neck, Cervical Pain & Hand Numbness',
    },
    subtitle: {
      zh: '急性落枕、30年老落枕、颈椎压迫手麻、颈部外伤与晕车改善',
      en: 'Acute stiff neck, cervical compression, hand numbness, neck trauma & motion sickness',
    },
    videos: [
      {
        id: 'neck-1',
        title: { zh: '30年落枕的改善 (ABC)', en: '30-Year Chronic Stiff Neck Relief' },
        url: 'https://www.bilibili.com/video/BV1g94y197ny/',
        cover: '/video-covers/neck-1.jpg',
        duration: '03:42',
        tags: [{ zh: '30年落枕', en: 'Chronic Stiff Neck' }],
      },
      {
        id: 'neck-2',
        title: { zh: '落枕改善（3天急性修复）', en: 'Acute Stiff Neck Precision Fix' },
        url: 'https://www.bilibili.com/video/BV1nw411u794/',
        cover: '/video-covers/neck-2.jpg',
        duration: '03:34',
        tags: [{ zh: '落枕精准修复', en: 'Acute Fix' }],
      },
      {
        id: 'neck-3',
        title: { zh: '急性颈痛的改善', en: 'Acute Neck Pain Relief' },
        url: 'https://www.bilibili.com/video/BV1RP411p76d/',
        cover: '/video-covers/neck-3.jpg',
        duration: '05:05',
        tags: [{ zh: '急性颈痛', en: 'Acute Neck' }],
      },
      {
        id: 'neck-4',
        title: { zh: '急性颈部扭伤的改善', en: 'Acute Neck Sprain Recovery' },
        url: 'https://www.bilibili.com/video/BV1XM411R7Xa/',
        cover: '/video-covers/neck-4.jpg',
        duration: '02:07',
        tags: [{ zh: '颈部扭伤', en: 'Neck Sprain' }],
      },
      {
        id: 'neck-5',
        title: {
          zh: '学员案例分享——ABC对颈部摔伤的改善',
          en: 'Practitioner Case: Neck Fall Injury Recovery with ABC™',
        },
        url: 'https://www.bilibili.com/video/BV19V7DztE91/',
        cover: '/video-covers/neck-5.jpg',
        duration: '06:22',
        tags: [{ zh: '颈部摔伤', en: 'Neck Trauma' }],
      },
      {
        id: 'neck-6',
        title: { zh: '颈椎压迫导致手麻的改善', en: 'Cervical Compression & Hand Numbness Relief' },
        url: 'https://www.bilibili.com/video/BV1iN411T748/',
        cover: '/video-covers/neck-6.jpg',
        duration: '05:01',
        tags: [{ zh: '颈椎手麻', en: 'Hand Numbness' }],
      },
      {
        id: 'neck-7',
        title: { zh: '颈椎压迫患者的改善', en: 'Cervical Compression Structural Recovery' },
        url: 'https://www.bilibili.com/video/BV1S94y1Q7oa/',
        cover: '/video-covers/neck-7.jpg',
        duration: '02:01',
        tags: [{ zh: '颈椎压迫', en: 'Cervical Compression' }],
      },
      {
        id: 'neck-8',
        title: { zh: '颈椎压迫患者的采访系列 (ABC)', en: 'Cervical Compression Client Interview' },
        url: 'https://www.bilibili.com/video/BV1r34y1874P/',
        cover: '/video-covers/neck-8.jpg',
        duration: '05:13',
        tags: [{ zh: '患者采访', en: 'Interview' }],
      },
      {
        id: 'neck-9',
        title: { zh: '莫名颈痛的改善 / 多年颈痛的改善', en: 'Unexplained & Long-Term Neck Pain Relief' },
        url: 'https://www.bilibili.com/video/BV1iz4y1c739/',
        cover: '/video-covers/neck-9.jpg',
        duration: '02:46',
        tags: [{ zh: '长年颈痛', en: 'Chronic Neck' }],
      },
      {
        id: 'neck-10',
        title: { zh: '小朋友颈痛的改善', en: 'Child Neck Pain Relief' },
        url: 'https://www.bilibili.com/video/BV1tq421c7AB/',
        cover: '/video-covers/neck-10.jpg',
        duration: '06:49',
        tags: [{ zh: '儿童颈痛', en: 'Pediatric Care' }],
      },
      {
        id: 'neck-11',
        title: { zh: '颈椎 / 晕车问题的改善', en: 'Cervical Spine & Motion Sickness Relief' },
        url: 'https://www.bilibili.com/video/BV1aV4y1u78m/',
        cover: '/video-covers/neck-11.jpg',
        duration: '03:05',
        tags: [{ zh: '晕车改善', en: 'Motion Sickness' }],
      },
      {
        id: 'neck-12',
        title: {
          zh: '长年颈痛的改善（膝痛一并解决）',
          en: 'Chronic Neck Pain Resolved Together with Knee Pain',
        },
        url: 'https://www.bilibili.com/video/BV1Ec411r74c/',
        cover: '/video-covers/neck-12.jpg',
        duration: '04:35',
        tags: [{ zh: '颈膝同调', en: 'Whole-Body Chain' }],
      },
    ],
  },

  /* ==========================================================================
   * 合集 3：运动表现与赛前调整合集
   * ======================================================================== */
  {
    id: 'sports',
    emoji: '🏆',
    title: {
      zh: '运动表现与赛前调整合集',
      en: 'Athletic Performance & Pre-Competition Prep',
    },
    subtitle: {
      zh: '职业健美备赛体态对称调整、下蹲受限解锁与运动拉伤弹跳恢复',
      en: 'Pro bodybuilding symmetry prep, squat mobility unlocking & sports injury recovery',
    },
    videos: [
      {
        id: 'sp-1',
        title: {
          zh: '中国队长宋健：天津职业赛前体态矫正',
          en: 'Song Jian: Tianjin Pro Show Pre-Stage Alignment',
        },
        url: 'https://www.bilibili.com/video/BV11r421F7Tq/',
        cover: '/video-covers/sp-1.jpg',
        duration: '04:13',
        tags: [{ zh: '职业备赛', en: 'Pro Bodybuilding' }],
      },
      {
        id: 'sp-2',
        title: {
          zh: '宋健：菲律宾赛前体态调整',
          en: 'Song Jian: Philippines Pro Show Alignment',
        },
        url: 'https://www.bilibili.com/video/BV1V84y1o73D/',
        cover: '/video-covers/sp-2.jpg',
        duration: '02:05',
        tags: [{ zh: '赛前调整', en: 'Stage Symmetry' }],
      },
      {
        id: 'sp-3',
        title: {
          zh: '鹿晨辉：东京赛前体态矫正',
          en: 'Lu Chenhui: Tokyo Pro Show Alignment',
        },
        url: 'https://www.bilibili.com/video/BV1Ch4y1T7x7/',
        cover: '/video-covers/sp-3.jpg',
        duration: '04:15',
        tags: [{ zh: '职业健美', en: 'Pro Prep' }],
      },
      {
        id: 'sp-4',
        title: {
          zh: '李金波：葡萄牙赛前体态矫正',
          en: 'Li Jinbo: Portugal Pro Show Alignment',
        },
        url: 'https://www.bilibili.com/video/BV1Pz4y1W7BE/',
        cover: '/video-covers/sp-4.jpg',
        duration: '04:53',
        tags: [{ zh: '奥赛备赛', en: 'Olympia Prep' }],
      },
      {
        id: 'sp-5',
        title: {
          zh: '郭燕峰：韩国赛前体态调整',
          en: 'Guo Yanfeng: Korea Show Pre-Stage Alignment',
        },
        url: 'https://www.bilibili.com/video/BV18g4y197yx/',
        cover: '/video-covers/sp-5.jpg',
        duration: '07:28',
        tags: [{ zh: '赛前体态', en: 'Pre-Stage' }],
      },
      {
        id: 'sp-6',
        title: {
          zh: '比基尼运动员体态矫正——Terry',
          en: 'Bikini Athlete Posture Correction — Terry',
        },
        url: 'https://www.bilibili.com/video/BV16p4y137CM/',
        cover: '/video-covers/sp-6.jpg',
        duration: '03:50',
        tags: [{ zh: '比基尼备赛', en: 'Bikini Pro' }],
      },
      {
        id: 'sp-7',
        title: {
          zh: '艳红姐奥赛前体态调整（官方空间检索）',
          en: 'Olympia Pre-Stage Alignment (Official Space)',
        },
        url: spaceSearch('奥赛'),
        tags: [{ zh: '奥赛调整', en: 'Olympia Prep' }],
      },
      {
        id: 'sp-8',
        title: {
          zh: '下蹲受限 & 圆肩 / 驼背改善',
          en: 'Squat Restriction & Rounded Shoulders Correction',
        },
        url: 'https://www.bilibili.com/video/BV1sm4y1678Y/',
        cover: '/video-covers/sp-7.jpg',
        duration: '11:23',
        tags: [{ zh: '下蹲受限', en: 'Squat Depth' }],
      },
      {
        id: 'sp-9',
        title: {
          zh: '正展不对称 / 肩膀术后受限 / 肌肉发力不均衡一并改善',
          en: 'Symmetry, Post-Op Shoulder & Muscle Activation Balance',
        },
        url: 'https://www.bilibili.com/video/BV1eu4m1w7JK/',
        cover: '/video-covers/sp-9.jpg',
        duration: '06:02',
        tags: [{ zh: '发力对称', en: 'Power Balance' }],
      },
      {
        id: 'sp-10',
        title: {
          zh: '小腿肌肉二级撕裂，密集调整快速恢复弹跳能力',
          en: 'Grade-2 Calf Tear: Intensive Alignment Restoring Vertical Jump',
        },
        url: spaceSearch('弹跳'),
        tags: [{ zh: '弹跳恢复', en: 'Jump Recovery' }],
      },
    ],
  },

  /* ==========================================================================
   * 合集 4：四肢痛与关节损伤合集
   * ======================================================================== */
  {
    id: 'limbs',
    emoji: '🦴',
    title: {
      zh: '四肢痛与关节损伤合集',
      en: 'Limb Pain & Joint Injury Recovery',
    },
    subtitle: {
      zh: '手腕 TFCC、肩痛举臂受限、膝关节损伤、踝关节扭伤与尺神经不适',
      en: 'Wrist TFCC, shoulder impingement, knee injuries, ankle sprains & ulnar nerve relief',
    },
    videos: [
      {
        id: 'limb-1',
        title: { zh: '手腕扭伤的改善', en: 'Wrist Sprain Recovery' },
        url: 'https://www.bilibili.com/video/BV1gJmEYfEg7/',
        cover: '/video-covers/sp-10.jpg',
        duration: '03:15',
        tags: [{ zh: '手腕扭伤', en: 'Wrist Sprain' }],
      },
      {
        id: 'limb-2',
        title: { zh: '手腕受伤（TFCC）的改善', en: 'Wrist TFCC Injury Recovery' },
        url: 'https://www.bilibili.com/video/BV1DT421S7j3/',
        cover: '/video-covers/limb-2.jpg',
        duration: '08:10',
        tags: [{ zh: 'TFCC手腕痛', en: 'TFCC' }],
      },
      {
        id: 'limb-3',
        title: { zh: 'TFCC 客户康复后采访', en: 'Post-Recovery TFCC Client Interview' },
        url: 'https://www.bilibili.com/video/BV1AyUrB5EZX/',
        cover: '/video-covers/limb-3.jpg',
        duration: '01:35',
        tags: [{ zh: 'TFCC采访', en: 'TFCC Story' }],
      },
      {
        id: 'limb-4',
        title: { zh: '肩膀活动受限——立刻解决！', en: 'Immediate Shoulder Mobility Restoration' },
        url: 'https://www.bilibili.com/video/BV1eW421A74U/',
        cover: '/video-covers/limb-4.jpg',
        duration: '01:12',
        tags: [{ zh: '肩关节受限', en: 'Shoulder ROM' }],
      },
      {
        id: 'limb-5',
        title: { zh: '多年肩膀疼痛的改善', en: 'Years of Chronic Shoulder Pain Resolved' },
        url: 'https://www.bilibili.com/video/BV1pS421A7RM/',
        cover: '/video-covers/limb-5.jpg',
        duration: '06:55',
        tags: [{ zh: '肩痛改善', en: 'Shoulder Pain' }],
      },
      {
        id: 'limb-6',
        title: { zh: '膝痛 & 身体旋转的改善', en: 'Knee Pain & Whole-Body Rotation Fix' },
        url: 'https://www.bilibili.com/video/BV13VtVeSEYm/',
        cover: '/video-covers/limb-6.jpg',
        duration: '05:53',
        tags: [{ zh: '膝痛改善', en: 'Knee Pain' }],
      },
      {
        id: 'limb-7',
        title: { zh: '膝关节损伤的改善 / 骨折术后长期膝痛改善', en: 'Knee Injury & Post-Fracture Knee Pain Relief' },
        url: 'https://www.bilibili.com/video/BV1s144e3EwY/',
        cover: '/video-covers/limb-7.jpg',
        duration: '03:15',
        tags: [{ zh: '膝关节损伤', en: 'Knee Rehab' }],
      },
      {
        id: 'limb-8',
        title: { zh: '脚踝扭伤 / 习惯性崴脚的改善 (ABC)', en: 'Ankle Sprain & Instability Recovery' },
        url: 'https://www.bilibili.com/video/BV17Y411N7Rq/',
        cover: '/video-covers/limb-8.jpg',
        duration: '03:30',
        tags: [{ zh: '脚踝扭伤', en: 'Ankle Sprain' }],
      },
      {
        id: 'limb-9',
        title: { zh: '掰手腕肩部受伤与膝盖的调整', en: 'Arm-Wrestling Shoulder Injury & Knee Alignment' },
        url: spaceSearch('掰手腕'),
        tags: [{ zh: '肩膝调整', en: 'Shoulder & Knee' }],
      },
      {
        id: 'limb-10',
        title: {
          zh: '尺神经卡压术后大臂与肩胛酸胀处理记录',
          en: 'Post-Op Ulnar Nerve Release: Arm & Scapular Relief',
        },
        url: spaceSearch('尺神经'),
        tags: [{ zh: '尺神经术后', en: 'Post-Op Ulnar' }],
      },
    ],
  },

  /* ==========================================================================
   * 合集 5：脊柱侧弯与体态改善合集
   * ======================================================================== */
  {
    id: 'scoliosis',
    emoji: '🧍',
    title: {
      zh: '脊柱侧弯与体态改善合集',
      en: 'Scoliosis & Posture Transformation',
    },
    subtitle: {
      zh: '脊柱侧弯、青少年儿童驼背、胸廓旋转、圆肩肱骨前移与面部对称性',
      en: 'Scoliosis, teen kyphosis, ribcage rotation, rounded shoulders & facial symmetry',
    },
    videos: [
      {
        id: 'sco-1',
        title: {
          zh: '胸廓旋转的改善——原来是脊柱侧弯！',
          en: 'Ribcage Rotation Improvement — Uncovering Scoliosis',
        },
        url: 'https://www.bilibili.com/video/BV1Cx4y1y7uZ/',
        cover: '/video-covers/limb-9.jpg',
        duration: '05:26',
        tags: [{ zh: '脊柱侧弯', en: 'Scoliosis' }],
      },
      {
        id: 'sco-2',
        title: { zh: '脊柱侧弯客户的采访 (ABC)', en: 'Scoliosis Client Interview' },
        url: 'https://www.bilibili.com/video/BV1944y1P7Gr/',
        cover: '/video-covers/sco-2.jpg',
        duration: '01:54',
        tags: [{ zh: '侧弯采访', en: 'Scoliosis Story' }],
      },
      {
        id: 'sco-3',
        title: { zh: '儿童驼背改善', en: 'Pediatric / Youth Kyphosis Improvement' },
        url: 'https://www.bilibili.com/video/BV1W94y1C7iD/',
        cover: '/video-covers/sco-3.jpg',
        duration: '03:47',
        tags: [{ zh: '儿童驼背', en: 'Youth Posture' }],
      },
      {
        id: 'sco-4',
        title: { zh: '驼背的改善实拍对比', en: 'Kyphosis Before & After Real Footage' },
        url: 'https://www.bilibili.com/video/BV1yw4m1f74S/',
        cover: '/video-covers/sco-4.jpg',
        duration: '03:11',
        tags: [{ zh: '驼背实拍', en: 'Kyphosis' }],
      },
      {
        id: 'sco-5',
        title: {
          zh: '圆肩驼背 / 肱骨前移 / 骨盆前倾……一并改善！',
          en: 'Rounded Shoulders, Forward Humerus & Anterior Pelvic Tilt Resolved Together',
        },
        url: 'https://www.bilibili.com/video/BV14C4y1Z7ND/',
        cover: '/video-covers/sco-5.jpg',
        duration: '03:41',
        tags: [{ zh: '全身联动改善', en: 'Full Alignment' }],
      },
      {
        id: 'sco-6',
        title: { zh: '体态 & 身体旋转的改善', en: 'Posture & 3D Body Rotation Correction' },
        url: 'https://www.bilibili.com/video/BV1ww411k7mx/',
        cover: '/video-covers/sco-6.jpg',
        duration: '07:53',
        tags: [{ zh: '身体旋转', en: '3D Rotation' }],
      },
      {
        id: 'sco-7',
        title: {
          zh: '驼背矫正 & 面部对称性改善',
          en: 'Kyphosis Correction & Facial Symmetry Improvement',
        },
        url: 'https://www.bilibili.com/video/BV1294y1T72x/',
        cover: '/video-covers/sco-7.jpg',
        duration: '05:38',
        tags: [{ zh: '面部对称', en: 'Facial Symmetry' }],
      },
      {
        id: 'sco-8',
        title: {
          zh: '长期背痛解决 & 体态改善',
          en: 'Long-Term Back Pain Relief & Posture Upgrade',
        },
        url: 'https://www.bilibili.com/video/BV1m4421Z7LP/',
        cover: '/video-covers/sco-8.jpg',
        duration: '04:31',
        tags: [{ zh: '背痛体态', en: 'Back & Posture' }],
      },
      {
        id: 'sco-9',
        title: { zh: '圆肩体态的改善', en: 'Rounded Shoulders Correction' },
        url: 'https://www.bilibili.com/video/BV1Dc411q7Hj/',
        cover: '/video-covers/sco-9.jpg',
        duration: '05:02',
        tags: [{ zh: '圆肩改善', en: 'Rounded Shoulders' }],
      },
    ],
  },

  /* ==========================================================================
   * 合集 6：偏头痛与头部五官合集
   * ======================================================================== */
  {
    id: 'headache',
    emoji: '🧠',
    title: {
      zh: '偏头痛与头部五官合集',
      en: 'Migraines, Cranial & ENT Relief',
    },
    subtitle: {
      zh: '先兆性偏头痛、鼻内颅骨矫正、鼻通气/鼻炎、听力改善及日常教学科普',
      en: 'Migraine with aura, endonasal cranial release, nasal airflow, hearing & home-care guides',
    },
    videos: [
      {
        id: 'head-1',
        title: {
          zh: '先兆性偏头痛 & 区域性视觉缺失！一次改善！',
          en: 'Migraine with Aura & Visual Field Loss — Improved in One Session',
        },
        url: 'https://www.bilibili.com/video/BV1mJ4m1T74f/',
        cover: '/video-covers/head-1.jpg',
        duration: '05:40',
        tags: [{ zh: '先兆偏头痛', en: 'Migraine Aura' }],
      },
      {
        id: 'head-2',
        title: {
          zh: 'ABC 鼻内颅骨矫正——改善偏头痛',
          en: 'ABC™ Endonasal Cranial Correction for Migraines',
        },
        url: 'https://www.bilibili.com/video/BV1fX2DYaEjr/',
        cover: '/video-covers/head-2.jpg',
        duration: '02:44',
        tags: [{ zh: '鼻内颅骨矫正', en: 'Endonasal' }],
      },
      {
        id: 'head-3',
        title: {
          zh: '鼻内颅骨矫正对长期头痛的改善',
          en: 'Endonasal Correction for Long-Term Headaches',
        },
        url: 'https://www.bilibili.com/video/BV1Hs42137Wh/',
        cover: '/video-covers/head-3.jpg',
        duration: '03:45',
        tags: [{ zh: '长期头痛', en: 'Chronic Headache' }],
      },
      {
        id: 'head-4',
        title: { zh: '偏头痛的改善 (ABC)', en: 'Migraine Relief with ABC™' },
        url: 'https://www.bilibili.com/video/BV1tS4y1v7pW/',
        cover: '/video-covers/head-4.jpg',
        duration: '00:45',
        tags: [{ zh: '偏头痛', en: 'Migraine' }],
      },
      {
        id: 'head-5',
        title: {
          zh: 'ABC 鼻内颅骨矫正——改善听力问题',
          en: 'ABC™ Endonasal Correction — Hearing Improvement',
        },
        url: 'https://www.bilibili.com/video/BV1SemLYQEmG/',
        cover: '/video-covers/head-5.jpg',
        duration: '01:33',
        tags: [{ zh: '听力改善', en: 'Hearing' }],
      },
      {
        id: 'head-6',
        title: { zh: '鼻子通气的改善', en: 'Nasal Breathing & Airflow Improvement' },
        url: 'https://www.bilibili.com/video/BV1Tw411z7Kh/',
        cover: '/video-covers/head-6.jpg',
        duration: '01:23',
        tags: [{ zh: '鼻子通气', en: 'Nasal Airflow' }],
      },
      {
        id: 'head-7',
        title: {
          zh: '鼻内颅骨矫正——改善过敏性鼻炎',
          en: 'Endonasal Correction for Allergic Rhinitis',
        },
        url: 'https://www.bilibili.com/video/BV1mbvQeBE3a/',
        cover: '/video-covers/head-7.jpg',
        duration: '02:20',
        tags: [{ zh: '过敏性鼻炎', en: 'Allergic Rhinitis' }],
      },
      {
        id: 'head-8',
        title: { zh: '常年流鼻血的改善', en: 'Chronic Nosebleed Improvement' },
        url: 'https://www.bilibili.com/video/BV1Gd4y177S6/',
        cover: '/video-covers/head-8.jpg',
        duration: '02:20',
        tags: [{ zh: '常年流鼻血', en: 'Nosebleeds' }],
      },
      {
        id: 'head-9',
        title: { zh: '附：ABC 枕头使用教学视频', en: 'Guide: How to Use & Size Your ABC™ Pillow' },
        url: 'https://www.bilibili.com/video/BV1Ei4y1673E/',
        cover: '/video-covers/head-9.jpg',
        duration: '04:01',
        tags: [{ zh: '枕头教学', en: 'Pillow Guide' }],
      },
      {
        id: 'head-10',
        title: {
          zh: '附：ABC 第一肋骨矫正术科普教学视频',
          en: 'Guide: ABC™ First Rib Correction Demo',
        },
        url: 'https://www.bilibili.com/video/BV1mp4y1d7oJ/',
        cover: '/video-covers/head-10.jpg',
        duration: '02:47',
        tags: [{ zh: '第一肋骨科普', en: 'First Rib' }],
      },
    ],
  },
];
