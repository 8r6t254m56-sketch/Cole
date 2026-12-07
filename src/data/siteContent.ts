/**
 * ============================================================================
 * 「ABC™ 身体结构矫正」全站公开内容配置文件（唯一需要维护的文案中心）
 * ============================================================================
 *
 * 【维护指南（给店主与 AI 助手）】
 * 1. 您只需要用您习惯的一种中文（简体或繁体都可以）填写下面的 `zh` 字段，
 *    网页右上角的「简 | 繁 | EN」会自动利用 opencc-js 完成简繁双向秒切。
 * 2. 新增案例：直接复制 `rehabCases` 数组中的任意一个对象块，修改中文内容即可；
 *    `en` 英文字段为可选填，留空也不会报错。
 * 3. 更换微信二维码：把您的微信二维码图片覆盖到 `public/images/wechat-qr.png`，
 *    并把下方 `contactConfig.wechatId` 改成您的微信号。
 * 4. 更换时间轴或案例对比图：将图片放入 `public/images/`，并在对应条目的 `imageUrl`
 *    填入路径（例如 `'/images/case-1.jpg'`）。
 */

export interface BilingualText {
  /** 中文内容（只需填写简体或繁体其中一种，系统自动简繁互转） */
  zh: string;
  /** 英文内容（选填；留空时系统会回退保留原文） */
  en?: string;
}

export interface StudioProfile {
  brandName: BilingualText;
  brandTagline: BilingualText;
  heroBadge: BilingualText;
  heroTitle: BilingualText;
  heroSubtitle: BilingualText;
  heroIntro: BilingualText;
  heroReassurance: BilingualText;
  heroHighlights: BilingualText[];
}

export interface AbcLawCard {
  id: string;
  number: string;
  title: BilingualText;
  description: BilingualText;
}

export interface ComparisonItem {
  id: string;
  number: string;
  title: BilingualText;
  traditional: BilingualText;
  abcApproach: BilingualText;
}

export interface PostureTruthCard {
  id: string;
  tag: BilingualText;
  title: BilingualText;
  description: BilingualText;
}

export interface UnwindingContent {
  sectionTitle: BilingualText;
  accumulationTitle: BilingualText;
  accumulationSteps: BilingualText[];
  unwindingTitle: BilingualText;
  unwindingBody: BilingualText;
  unwindingHighlight: BilingualText;
}

export interface TimelineStep {
  id: string;
  stepNumber: string;
  title: BilingualText;
  /** 预计耗时，例如 "约 10–15 分钟" */
  duration: BilingualText;
  /** 会发生什么 */
  whatHappens: BilingualText;
  /** 身体感受 */
  bodyFeeling: BilingualText;
  /** 配图路径（选填，留空显示内置专业示意图） */
  imageUrl?: string;
  illustrationType: 'assessment' | 'adjustment' | 'recheck' | 'guidance';
}

export interface FrequencyScenario {
  id: string;
  scenario: BilingualText;
  frequencyBadge: BilingualText;
  detail: BilingualText;
}

export type QaCategory = 'posture' | 'symptoms' | 'treatment' | 'aftercare';
export type PostureSubGroup = 'general' | 'sit' | 'sleep' | 'stand';

export interface QaItem {
  id: string;
  category: QaCategory;
  /** 当 category === 'posture' 时的三级子分类：坐 / 睡 / 站 */
  postureSubGroup?: PostureSubGroup;
  question: BilingualText;
  answer: BilingualText;
  highlightTip?: BilingualText;
}

export interface RehabCase {
  id: string;
  title: BilingualText;
  /** 困扰标签 */
  tags: BilingualText[];
  /** 调理节点 */
  cycle: BilingualText;
  /** 改善详情 */
  detail: BilingualText;
  /** 改善对比配图（选填，例如 '/images/case-1.jpg'） */
  imageUrl?: string;
}

export interface ContactConfig {
  wechatId: string;
  wechatQrPath: string;
  whatsappQrPath?: string;
  whatsappUrl?: string;
  instagramHandle?: string;
  instagramQrPath?: string;
  instagramUrl?: string;
  businessHours: BilingualText;
  studioAddress: BilingualText;
  bookingTip?: BilingualText;
  /** ABC 官方哔哩哔哩空间链接与图标 */
  bilibiliUrl?: string;
  bilibiliLogoPath?: string;
  bilibiliTitle?: BilingualText;
}

export interface PractitionerProfile {
  name: BilingualText;
  wechatNickname: string;
  /** 个人头像路径（选填，例如 '/images/cole-avatar.jpg'；留空显示钴蓝渐变徽章） */
  avatarUrl?: string;
  /** 官方认证证书图片路径（选填，点击可放大查看） */
  certificateUrl?: string;
  badgeTitle: BilingualText;
  enSubtitle: string;
  bio: BilingualText;
  modalIdentity: BilingualText;
}

/* ============================================================================
 * 1. 板块一【关于 ABC】：品牌导语（Hero）
 * ========================================================================== */
export const studioProfile: StudioProfile = {
  brandName: {
    zh: 'ABC™ 身体结构矫正',
    en: 'Advanced BioStructural Correction™',
  },
  brandTagline: {
    zh: '从物理力学根源，解决身体“无法自我修复”的骨骼错位',
    en: 'Solving structural misalignments your body cannot self-correct',
  },
  heroBadge: {
    zh: 'Advanced BioStructural Correction™ · 生物结构力学矫正',
    en: 'Advanced BioStructural Correction™ · BioStructural Mechanics',
  },
  heroTitle: {
    zh: 'ABC™ 身体结构矫正',
    en: 'Advanced BioStructural Correction™',
  },
  heroSubtitle: {
    zh: '从物理力学根源，解决身体“无法自我修复”的骨骼错位',
    en: 'Fixing the exact structural misalignments your body cannot self-correct from the mechanical root',
  },
  heroIntro: {
    zh: 'ABC（Advanced BioStructural Correction™）源自工程学与生物力学的严谨观察。我们不靠蛮力推拿，也不做治标不治本的局部肌肉放松，而是精准找到导致身体失衡的源头错位，恢复骨骼天然的力学支撑，让身体毫不费力地回归挺拔与无痛状态。',
    en: 'Born from rigorous engineering and biomechanical observation, ABC™ avoids forceful massage or temporary muscle work. Instead, we pinpoint and correct the root misalignments your body cannot fix on its own—restoring natural skeletal leverage so you stand tall and pain-free effortlessly.',
  },
  heroReassurance: {
    zh: '只精准复位身体无法自愈的源头错位，绝不破坏身体的保护性代偿，全程轻巧安全',
    en: 'We only correct root misalignments your body cannot self-correct—never forcing protective compensations.',
  },
  heroHighlights: [
    { zh: '工程力学精准评估', en: 'Biomechanical Precision' },
    { zh: '精准硬脊膜拉伸', en: 'Meningeal Stretch' },
    { zh: '无需用力自然挺拔', en: 'Effortless Upright Posture' },
  ],
};

/* ============================================================================
 * 1.5 主理康复师介绍卡片（位于【关于 ABC】首屏下方，精炼名片式展示）
 * ========================================================================== */
export const practitionerProfile: PractitionerProfile = {
  name: {
    zh: 'Cole 谭',
    en: 'Cole Tan',
  },
  wechatNickname: 'Cole-谭',
  avatarUrl: '/images/cole-avatar.jpg',
  certificateUrl: '/images/abcc-certificate.jpg',
  badgeTitle: {
    zh: 'ABC™ 身体结构矫正官方认证三级进阶从业康复师',
    en: 'Advanced BioStructural Correction™ (ABC™) Certified Level 3 Practitioner',
  },
  enSubtitle: 'Advanced BioStructural Correction™ (ABC™) Certified Level 3 Practitioner',
  bio: {
    zh: '专注于运用 ABC™ 生物力学结构矫正技术，从全身整体出发，精准处理身体无法自我修复的骨骼错位与体态失衡，帮助每位客户轻松回归自然挺拔与无痛生活。',
    en: 'Dedicated to Advanced BioStructural Correction™ (ABC™)—taking a whole-body biomechanical approach to precisely correct structural misalignments your body cannot fix on its own, helping every client return effortlessly to upright, pain-free living.',
  },
  modalIdentity: {
    zh: '主理康复师：Cole-谭（ABC™ 官方认证三级进阶从业康复师）',
    en: 'Lead Practitioner: Cole Tan (ABC™ Certified Level 3 Practitioner)',
  },
};

export interface TreatmentScopeCard {
  id: 'spine' | 'posture' | 'cranial' | 'limbs';
  number: string;
  title: BilingualText;
  subBadge: BilingualText;
  summary: BilingualText;
  tags: BilingualText[];
}

/* ============================================================================
 * 1.6 核心调理范围：我们可以帮您改善哪些身体问题？
 * ========================================================================== */
export const treatmentScopeHeader = {
  badge: {
    zh: '调理范围 · WHAT WE TREAT',
    en: 'WHAT WE TREAT',
  },
  title: {
    zh: '我们可以帮您改善哪些身体问题？',
    en: 'What Conditions Can We Help Improve?',
  },
  introPrefix: {
    zh: '只要并非骨折、肿瘤或感染等器质性病变，凡是由',
    en: 'Provided there is no organic pathology such as fractures, tumors, or infection, issues caused by ',
  },
  introHighlight: {
    zh: '“骨骼向前错位、身体结构失衡与代偿扭曲”',
    en: '“forward bone misalignments, structural imbalance, and compensatory twisting”',
  },
  introSuffix: {
    zh: '引发的各类疼痛、体态歪斜与功能受限，均可通过 ABC™ 身体结构矫正从力学根源获得改善：',
    en: ' — including pain, postural asymmetry, and restricted mobility — can be improved from the mechanical root with ABC™:',
  },
};

export const treatmentScopeCards: TreatmentScopeCard[] = [
  {
    id: 'spine',
    number: '01',
    title: {
      zh: '脊柱与腰臀顽固疼痛',
      en: 'Stubborn Spine, Low Back & Hip Pain',
    },
    subBadge: {
      zh: '急慢性痛症 · 神经压迫',
      en: 'Acute & Chronic Pain · Nerve Tension',
    },
    summary: {
      zh: '卸除脊柱底部的异常横向剪切力与硬脊膜张力，解决反复发作的痛麻困扰。',
      en: 'Relieves abnormal shear forces at the spinal base and meningeal tension to stop recurring pain and numbness.',
    },
    tags: [
      { zh: '腰椎间盘突出', en: 'Lumbar Disc Herniation' },
      { zh: '坐骨神经痛 / 臀腿发麻', en: 'Sciatica / Hip-Leg Numbness' },
      { zh: '急性闪腰 / 腰扭伤', en: 'Acute Back Spasm / Sprain' },
      { zh: '慢性腰痛 / 久坐腰痛', en: 'Chronic / Desk Low Back Pain' },
      { zh: '急性落枕', en: 'Acute Stiff Neck' },
      { zh: '慢性颈椎痛 / 手麻', en: 'Chronic Neck Pain / Hand Numbness' },
      { zh: '上中下背部酸痛 / 膏肓痛', en: 'Upper/Mid/Lower Back & Scapular Pain' },
      { zh: '骶髂关节痛 / 尾骨痛', en: 'SI Joint / Tailbone Pain' },
      { zh: '产后腰痛与骨盆痛', en: 'Postpartum Back & Pelvic Pain' },
    ],
  },
  {
    id: 'posture',
    number: '02',
    title: {
      zh: '青少年与成人三维体态失衡',
      en: 'Youth & Adult 3D Posture Imbalance',
    },
    subBadge: {
      zh: '无需刻意用力挺胸',
      en: 'Effortless Upright Alignment',
    },
    summary: {
      zh: '恢复骨骼天然杠杆支撑力，让身体自行解开三维空间扭曲，自然轻松站直。',
      en: 'Restores natural skeletal leverage so your body unwinds 3D twisting and stands tall effortlessly.',
    },
    tags: [
      { zh: '青少年 / 成人脊柱侧弯（C型/S型）', en: 'Youth & Adult Scoliosis (C / S)' },
      { zh: '圆肩驼背', en: 'Rounded Shoulders & Kyphosis' },
      { zh: '头前倾（探颈）', en: 'Forward Head Posture' },
      { zh: '富贵包', en: 'Dowager’s Hump' },
      { zh: '高低肩', en: 'Uneven Shoulders' },
      { zh: '身体中线歪斜 / 胸廓旋转', en: 'Midline Shift / Ribcage Rotation' },
      { zh: '骨盆前倾 / 后倾 / 旋转', en: 'Pelvic Tilt / Rotation' },
      { zh: '功能性长短腿', en: 'Functional Leg-Length Inequality' },
      { zh: '翼状肩胛 / 肋骨外翻', en: 'Winged Scapula / Rib Flare' },
    ],
  },
  {
    id: 'cranial',
    number: '03',
    title: {
      zh: '头部五官、呼吸与睡眠障碍',
      en: 'Head, ENT, Breathing & Sleep Issues',
    },
    subBadge: {
      zh: '结构压迫引发的功能问题',
      en: 'Structure-Driven Functional Relief',
    },
    summary: {
      zh: '打开受压迫的胸腔与颅颈通道，释放神经系统张力，重获深呼吸与高质量睡眠。',
      en: 'Opens compressed ribcage and craniocervical pathways to release neural tension for deeper breathing and better sleep.',
    },
    tags: [
      { zh: '顽固偏头痛 / 紧张性头痛', en: 'Migraines / Tension Headaches' },
      { zh: '颈源性头晕 / 晕车', en: 'Cervicogenic Dizziness / Motion Sickness' },
      { zh: '呼吸短浅 / 胸闷气短', en: 'Shallow Breathing / Chest Tightness' },
      { zh: '驼背痛到无法平躺睡觉', en: 'Unable to Lie Flat Due to Back Pain' },
      { zh: '入睡困难 / 夜间频繁翻身', en: 'Restless Sleep / Frequent Turning' },
      { zh: '睡醒腰酸颈僵', en: 'Morning Back & Neck Stiffness' },
      { zh: '颞下颌关节弹响（大小脸）', en: 'TMJ Clicking / Facial Asymmetry' },
      { zh: '鼻塞通气不畅 / 耳鸣', en: 'Nasal Congestion / Tinnitus' },
    ],
  },
  {
    id: 'limbs',
    number: '04',
    title: {
      zh: '四肢关节损伤与运动表现突破',
      en: 'Limb Joints & Athletic Breakthrough',
    },
    subBadge: {
      zh: '关节卡压 · 爆发力提升',
      en: 'Joint Decompression · Power Output',
    },
    summary: {
      zh: '纠正全身力学传导链，消除局部关节代偿磨损，帮助运动爱好者突破瓶颈。',
      en: 'Realigns full-body mechanical chains to stop compensatory joint wear and unlock athletic potential.',
    },
    tags: [
      { zh: '肩周活动受限 / 抬手痛', en: 'Restricted Shoulder / Overhead Pain' },
      { zh: '手腕痛 / 网球肘', en: 'Wrist Pain / Tennis Elbow' },
      { zh: '上下楼膝盖痛 / 半月板旧伤', en: 'Knee Pain on Stairs / Meniscus Rehab' },
      { zh: '习惯性崴脚 / 足底筋膜痛', en: 'Chronic Ankle Sprains / Plantar Pain' },
      { zh: '深蹲 / 俯身活动受限', en: 'Squat & Hinge Mobility Limits' },
      { zh: '运动拉伤与术后遗留不适', en: 'Sports Strains & Post-Op Discomfort' },
      { zh: '健美备赛体态对称调整', en: 'Pro Bodybuilding Symmetry Prep' },
      { zh: '弹跳与运动爆发力提升', en: 'Vertical Jump & Explosive Power' },
    ],
  },
];

/* ============================================================================
 * 1.8 对比科普：为什么我们和「传统正骨」不一样？
 * ========================================================================== */
export const abcComparisonHeader = {
  title: {
    zh: '为什么我们和「传统正骨」不一样？',
    en: 'Why Is ABC™ Different from Traditional Bone-Setting?',
  },
  subtitle: {
    zh: '很多人一听到“骨骼矫正”，就会联想到用力扭脖子、掰腰的传统正骨。事实上，ABC™ 身体结构矫正与传统正骨在底层逻辑上截然不同：',
    en: 'Many people hear “structural correction” and picture forceful neck twisting or back cracking. In reality, ABC™ operates on a fundamentally different biomechanical logic:',
  },
};

export const abcComparisonItems: ComparisonItem[] = [
  {
    id: 'diff-1',
    number: '01',
    title: {
      zh: '矫正目标不同 —— 绝不强推“保护性代偿”，只调“源头错位”',
      en: 'Different Target — Never Force Compensations, Only Reset Root Shifts',
    },
    traditional: {
      zh: '往往“哪里歪推哪里、哪里痛按哪里”。看到骨头凸出或歪斜就用力推回原位。但就像一条被双手拧紧的毛巾，中间鼓起弯曲的地方其实只是身体为了维持平衡而产生的“保护性代偿”——强行把凸起压回去，不仅没有松开两头的手，还会把扭曲转移到其他部位，导致很快反弹甚至加重损伤。',
      en: 'Often pushes wherever a bone looks tilted or feels sore. Like pressing down the middle bulge of a tightly twisted towel without letting go of the ends, forcing protective compensations merely shifts twisting elsewhere—causing rapid rebound or deeper strain.',
    },
    abcApproach: {
      zh: '我们只精准复位身体“无法自我修复的源头错位”（例如正后方没有肌肉附着、身体自己拉不回来的“向前错位”椎骨），绝不破坏身体必需的代偿保护。当源头错位被复位、结构恢复稳定后，其余的代偿扭曲身体会自己松开。',
      en: 'We precisely reset only the root misalignments your body cannot self-correct (such as forward-shifted vertebrae with no rear muscles to pull them back)—never breaking needed compensations. Once the root stabilizes, the body naturally unwinds the rest.',
    },
  },
  {
    id: 'diff-2',
    number: '02',
    title: {
      zh: '手法感受不同 —— 不靠蛮力硬掰，温和精准更安全',
      en: 'Different Technique — Gentle, Precise & Safe Without Forceful Cracking',
    },
    traditional: {
      zh: '常依赖较大的外力去旋转、硬掰僵硬的关节，刻意追求“咔咔”响声，容易让客户高度紧张，发力不当甚至可能带来额外风险。',
      en: 'Frequently relies on heavy twisting force to crack stiff joints in pursuit of loud popping sounds—making clients tense and carrying unnecessary risk if misapplied.',
    },
    abcApproach: {
      zh: '遵循严谨的工程学与生物力学原理。我们会先进行精准轻柔的硬脊膜拉伸，松解包裹脊髓与神经的深层张力，再顺应骨骼力学方向轻巧复位。整个过程干脆、温和、安全可控，绝不使用蛮力硬掰，青少年与中老年人都能安心放松地接受调整。',
      en: 'Guided by strict engineering and biomechanics, we first perform a gentle, precise meningeal stretch to release deep spinal cord tension, then reset bones cleanly along natural leverage lines. Crisp, calm, and safe for both teens and seniors.',
    },
  },
  {
    id: 'diff-3',
    number: '03',
    title: {
      zh: '处理视角不同 —— 不做局部“头痛医头”，从头到脚整体重建',
      en: 'Different Scope — Whole-Body 3D Rebuilding, Not Local Symptom Chasing',
    },
    traditional: {
      zh: '多局限于单一平面或疼痛局部（腰痛只处理腰，脖子痛只扭颈椎），忽略了身体各部位之间的力学代偿连锁反应。',
      en: 'Usually limited to the local painful area (only working the lower back for back pain or twisting the neck for neck pain), overlooking the full-body biomechanical chain.',
    },
    abcApproach: {
      zh: '人体是一个协同运作的三维整体。每次调整我们都会从头到脚（头部、脊柱、骨盆、下肢至足部）进行系统筛查与整体复位，恢复骨骼天然的杠杆支撑力。做完后无需刻意用力挺胸，身体在自然放松状态下就能轻松站直，改善效果持续且可预测。',
      en: 'Your body works as one 3D kinetic whole. Every session screens and resets from head to toe (cranium, spine, pelvis, legs, and feet) to restore natural skeletal leverage—so you stand tall effortlessly when completely relaxed, with predictable, lasting results.',
    },
  },
];

/* ============================================================================
 * 2. 板块一【关于 ABC】：ABC 身体矫正的五大基本法则
 * ========================================================================== */
export const abcFiveLawsTitle: BilingualText = {
  zh: '核心原理：ABC™ 身体矫正的五大基本公理',
  en: 'Core Principles: The 5 Fundamental Axioms of ABC™',
};

export const abcFiveLaws: AbcLawCard[] = [
  {
    id: 'law-1',
    number: '01',
    title: {
      zh: '人体能自愈，但不能“完全”自愈',
      en: 'The Body Self-Heals, But Not Completely',
    },
    description: {
      zh: '就像骨折需要医生复位固定一样，身体每天都在自我修复小问题，但遇到特定方向的骨骼错位时，单靠身体自己是无法复位的。',
      en: 'Just as a broken bone requires setting, your body repairs minor issues daily—yet when a bone shifts in a specific direction, it cannot reset itself alone.',
    },
  },
  {
    id: 'law-2',
    number: '02',
    title: {
      zh: '健康的本质是“最佳机械工作状态”',
      en: 'Health Equals Optimal Mechanical Function',
    },
    description: {
      zh: '人体是一台精密的力学机体。呼吸、血液循环、神经传导甚至内脏功能都受身体结构影响。当结构力学恢复正常，许多疼痛与不适会迎刃而解。',
      en: 'The human body is a precision mechanical system. Breathing, circulation, nerve signaling, and organ function all depend on alignment; restore mechanics and many symptoms resolve naturally.',
    },
  },
  {
    id: 'law-3',
    number: '03',
    title: {
      zh: '无法自愈的错位，必须借由精准外力矫正',
      en: 'Uncorrectable Shifts Require Precise External Force',
    },
    description: {
      zh: '不要幻想靠拼命锻炼或拉伸来把错位的骨头拉回来——身体做不到的事，需要专业精准的外力介入帮它一把。',
      en: 'No amount of intense exercise or stretching can pull back a bone the body has no leverage to move—it requires skilled, precise external correction.',
    },
  },
  {
    id: 'law-4',
    number: '04',
    title: {
      zh: '为什么身体自己拉不回来？（核心秘密）',
      en: 'Why Can’t Your Body Pull It Back? (The Core Secret)',
    },
    description: {
      zh: '以脊柱为例，椎骨如果向左、向右或向后偏移，周围都有肌肉能把它拉回原位；但一旦椎骨“向前”错位，它的正后方没有任何肌肉可以将它向后拉回！为了不倒下，身体只能歪斜其他部位来“将就”平衡，这就是“代偿”。',
      en: 'Your spine has muscles to pull vertebrae back from left, right, or backward shifts—but zero muscles positioned behind a vertebra to pull it back once it shifts forward! To keep you upright, the rest of the body twists to compensate.',
    },
  },
  {
    id: 'law-5',
    number: '05',
    title: {
      zh: '只矫正“源头错位”，绝不破坏身体的保护性代偿',
      en: 'Correct Only the Root Shift, Never Force Compensations',
    },
    description: {
      zh: '很多让你痛的地方，其实只是身体为了维持平衡而产生的“代偿”，并非真正的问题根源。ABC 只精准复位身体无法自我纠正的源头错位；源头稳了，其余扭曲身体会自己松开。',
      en: 'Painful spots are often protective compensations rather than the true cause. ABC™ corrects only the primary uncorrectable shifts—once stable, the body releases compensations on its own.',
    },
  },
];

/* ============================================================================
 * 3. 板块一【关于 ABC】：颠覆认知的体态真相
 * ========================================================================== */
export const postureTruthsHeader = {
  title: {
    zh: '为什么练肌肉、做拉伸很难持久改善体态？',
    en: 'Why Strength & Stretching Rarely Last for Posture',
  },
};

export const postureTruths: PostureTruthCard[] = [
  {
    id: 'truth-1',
    tag: { zh: '01', en: '01' },
    title: {
      zh: '挺拔不需要靠“用力”维持',
      en: 'Good Posture Should Be Effortless',
    },
    description: {
      zh: '很多人放松时就会驼背塌腰，以为是肌肉没力气。其实是因为椎骨向前错位，让身体失去了骨骼原本的“杠杆支撑力”。当错位的椎骨复位后，你会发现根本不用刻意用力收腹挺胸，身体自然就能轻松站直。',
      en: 'Slouching when relaxed isn’t weak muscles—it’s lost skeletal leverage from forward-shifted vertebrae. Once realigned, you stand upright effortlessly without forcing your shoulders back.',
    },
  },
  {
    id: 'truth-2',
    tag: { zh: '02', en: '02' },
    title: {
      zh: '肌肉紧绷只是“果”，结构失衡才是“因”',
      en: 'Tight Muscles Are the Effect, Not the Cause',
    },
    description: {
      zh: '大脑只能控制“动作”，无法单独命令某块肌肉一直收缩。肌肉之所以长期僵硬酸痛，是因为骨骼结构不稳、受力异常，肌肉被迫一直拉紧来保护你。只要解除骨骼的异常受力，紧绷的肌肉自然就松开了。',
      en: 'Muscles stay chronically tight to stabilize an unstable skeletal frame. Remove the abnormal mechanical load on the bones, and tight muscles naturally let go.',
    },
  },
  {
    id: 'truth-3',
    tag: { zh: '03', en: '03' },
    title: {
      zh: '全身三维扭曲（高低肩 / 长短腿的成因）',
      en: '3D Whole-Body Twisting (Why Shoulders & Legs Look Uneven)',
    },
    description: {
      zh: '小脑为了让你站稳、保持视线水平，会自动调整全身姿态来对抗重力。所谓的高低肩、骨盆倾斜、长短腿、圆肩驼背，本质上都是身体在三维空间里为了维持平衡而摆出的“代偿姿态”。局部头痛医头，往往只会把问题转移到别的部位。',
      en: 'Your cerebellum constantly adapts your whole frame against gravity to keep your eyes level. Uneven shoulders, pelvic tilt, and leg-length differences are 3D compensations—treating only the local spot just shifts the strain elsewhere.',
    },
  },
];

/* ============================================================================
 * 4. 板块一【关于 ABC】：损伤累积与康复“解旋（Unwinding）”现象
 * ========================================================================== */
export const unwindingContent: UnwindingContent = {
  sectionTitle: {
    zh: '损伤累积与康复“解旋（Unwinding）”现象',
    en: 'How Strain Layers Up & The “Unwinding” Recovery Process',
  },
  accumulationTitle: {
    zh: '身体问题是如何像“拧橡皮筋”一样层层累积的？',
    en: 'How Problems Accumulate Like a Twisted Rubber Band',
  },
  accumulationSteps: [
    {
      zh: '意外或不良姿势导致椎骨向前错位（拉扯脊髓与神经）',
      en: 'Impact or poor posture shifts a vertebra forward (tensioning spinal cord & nerves)',
    },
    {
      zh: '身体产生第一层代偿扭曲（开始出现酸痛症状）',
      en: 'Body creates its first layer of compensatory twist (early aches appear)',
    },
    {
      zh: '产生更多错位与新代偿（暂时掩盖旧痛，但身体更歪斜）',
      en: 'Further shifts & new compensations layer on (masking old pain while twisting deeper)',
    },
    {
      zh: '代偿能力耗尽（爆发顽固疼痛、麻木或活动受限）',
      en: 'Compensatory capacity runs out (chronic pain, numbness, or restricted motion erupts)',
    },
  ],
  unwindingTitle: {
    zh: '什么是康复过程中的“解旋（Unwinding）”？',
    en: 'What Is “Unwinding” During Recovery?',
  },
  unwindingBody: {
    zh: '把扭曲的身体想象成一根被层层拧紧的橡皮筋。当你接受 ABC 矫正、松开源头后，身体会按照当年受伤扭曲的相反顺序，一层层反向解开。在这个过程中，你可能会短暂感受到几周前甚至几年前曾出现过的旧症状一闪而过——请放心，这不是复发，而是身体正在翻出陈年旧账并彻底清理它的好转信号！',
    en: 'Imagine your twisted body as a tightly wound rubber band. Once ABC™ unlocks the root, your body unwinds layer by layer in the reverse order of past injuries. Brief echoes of old sensations from weeks or years ago may pass through—this is not a relapse, but a positive sign your body is finally clearing old layers!',
  },
  unwindingHighlight: {
    zh: '因为此时你的整体结构已经变好，解旋反应通常很轻微；度过之后，你会惊喜地发现连以前以为是“年纪大了”的活动受限也一起消失了。',
    en: 'Because your overall structure is now stronger, unwinding sensations are typically mild—and afterward, limitations you once blamed on “getting older” often disappear too.',
  },
};

/* ============================================================================
 * 5. 板块二【矫正流程】：四步时间轴 + 6 种频率指南
 * ========================================================================== */
export const timelineSteps: TimelineStep[] = [
  {
    id: 'step-1',
    stepNumber: '01',
    title: {
      zh: '整体体态观察与结构评估',
      en: 'Whole-Body Posture & Structural Assessment',
    },
    duration: {
      zh: '约 5 分钟',
      en: '~5 mins',
    },
    whatHappens: {
      zh: '沟通您的疼痛困扰与过往伤病史，观察自然放松站立下的身体中线、呼吸深度与三维体态特征。',
      en: 'We review your pain history and observe your relaxed standing midline, breathing depth, and 3D posture.',
    },
    bodyFeeling: {
      zh: '轻松自然，无需紧张，帮您看清真正导致不适的结构根源。',
      en: 'Relaxed and comfortable—giving you clear insight into the true structural root of your discomfort.',
    },
    illustrationType: 'assessment',
  },
  {
    id: 'step-2',
    stepNumber: '02',
    title: {
      zh: '硬脊膜拉伸与精准结构矫正',
      en: 'Meningeal Stretch & Precise Correction',
    },
    duration: {
      zh: '约 15–20 分钟',
      en: '~15–20 mins',
    },
    whatHappens: {
      zh: '康复师从头到脚逐步筛查，先进行精准的硬脊膜拉伸以松解包裹脊髓的张力，再将“向前错位、身体无法自愈”的骨骼精准复位。我们绝不用暴力强推代偿部位。',
      en: 'Screening head to toe, your practitioner first performs a precise meningeal stretch to ease tension around the spinal cord, then resets only the forward-shifted bones your body cannot self-correct—never forcing compensations.',
    },
    bodyFeeling: {
      zh: '干脆、轻巧、安全。每次复位后，您往往能立刻感觉到呼吸变深、胸腔打开，肩膀沉下来。',
      en: 'Crisp, light, and safe. Right after each correction, you typically feel deeper breathing, an open chest, and relaxed, dropped shoulders.',
    },
    illustrationType: 'adjustment',
  },
  {
    id: 'step-3',
    stepNumber: '03',
    title: {
      zh: '即时体态复查与变化确认',
      en: 'Immediate Posture Re-Check & Verification',
    },
    duration: {
      zh: '约 5 分钟',
      en: '~5 mins',
    },
    whatHappens: {
      zh: '调整完毕后自然站立，对比调整前后的站姿轻松度、关节活动度与呼吸顺畅感。',
      en: 'Stand naturally after the session to compare standing ease, joint range of motion, and breathing openness before vs. after.',
    },
    bodyFeeling: {
      zh: '不用刻意用力挺胸，身体就能自然轻松地站得挺拔。',
      en: 'Standing tall feels natural and effortless without forcing your chest out.',
    },
    illustrationType: 'recheck',
  },
  {
    id: 'step-4',
    stepNumber: '04',
    title: {
      zh: '专属日常习惯指导（坐 / 睡 / 穿鞋建议）',
      en: 'Personalized Daily Habit Coaching (Sit / Sleep / Shoes)',
    },
    duration: {
      zh: '约 5–10 分钟',
      en: '~5–10 mins',
    },
    whatHappens: {
      zh: '针对您的身体情况，指导回家后如何调整座椅、测试最适合您的枕头高度及选鞋建议，避免错误生活习惯抵消矫正效果。',
      en: 'Tailored guidance on chair setup, testing your exact pillow height at home, and choosing supportive shoes so daily habits protect your results.',
    },
    bodyFeeling: {
      zh: '清晰好执行，带走一套真正适合自己结构的居家巩固方案。',
      en: 'Clear, practical daily takeaways tailored to your own skeletal structure.',
    },
    illustrationType: 'guidance',
  },
];

export const frequencyGuideHeader = {
  title: {
    zh: '我该以什么频率接受调整？',
    en: 'Recommended Session Frequency Guide',
  },
  subtitle: {
    zh: '根据您的身体状态与目标，选择科学合理的调整节奏，让结构稳定不易反复。',
    en: 'Choose the right cadence for your current condition so structural gains hold steadily.',
  },
};

export const frequencyScenarios: FrequencyScenario[] = [
  {
    id: 'freq-1',
    scenario: { zh: '急性突发损伤', en: 'Acute Sudden Injury' },
    frequencyBadge: { zh: '1 天内密集多次', en: 'Multiple in 1 Day' },
    detail: {
      zh: '如落枕、急性崴脚 / 闪腰，建议在 1 天内接受多次密集调整，快速解除卡压，恢复正常活动。',
      en: 'For stiff neck, acute ankle sprain, or sudden back strain—intensive same-day sessions rapidly relieve locking and restore motion.',
    },
  },
  {
    id: 'freq-2',
    scenario: { zh: '严重影响生活的不适', en: 'Severe Daily Discomfort' },
    frequencyBadge: { zh: '每周 3–4 次 ➔ 每周 2 次', en: '3–4x/wk → 2x/wk' },
    detail: {
      zh: '如持续腰痛、腿痛腿麻：前期密集期建议每周 3–4 次（通常持续 2–4 周）以尽快消除症状；症状解除后转为每周 2 次度过平台期，待结构彻底稳定后便不易反复。',
      en: 'For persistent low back pain or leg numbness: start at 3–4x/week for 2–4 weeks to clear symptoms, then transition to 2x/week through stabilization so it stays away.',
    },
  },
  {
    id: 'freq-3',
    scenario: { zh: '长期慢性疼痛困扰', en: 'Long-Term Chronic Pain' },
    frequencyBadge: { zh: '每周 2 次', en: '2x / Week' },
    detail: {
      zh: '建议以每周 2 次的频率规律调整，逐层解旋旧伤代偿，直至慢性疼痛消失。',
      en: 'Consistent twice-weekly sessions steadily unwind layered compensations until chronic pain resolves.',
    },
  },
  {
    id: 'freq-4',
    scenario: { zh: '亚健康与活力提升', en: 'Fatigue & Vitality Boost' },
    frequencyBadge: { zh: '每周 2 次', en: '2x / Week' },
    detail: {
      zh: '无明显剧痛，但容易疲惫、肩背发沉、想恢复年轻活力与呼吸顺畅度，建议每周 2 次。',
      en: 'No severe pain yet easily fatigued or heavy—2x/week restores effortless energy and deeper breathing.',
    },
  },
  {
    id: 'freq-5',
    scenario: { zh: '日常抗衰与长期保养', en: 'Anti-Aging & Maintenance' },
    frequencyBadge: { zh: '每周 1 次 ~ 每两周 1 次', en: '1x / 1–2 Weeks' },
    detail: {
      zh: '结构稳定后的长期健康维护，及时清理日常工作运动产生的新微小错位，保持挺拔状态。',
      en: 'Ongoing tune-ups once aligned, clearing minor everyday shifts before they layer into pain.',
    },
  },
  {
    id: 'freq-6',
    scenario: { zh: '专项体态改善（脊柱侧弯 / 驼背）', en: 'Posture Programs (Scoliosis / Kyphosis)' },
    frequencyBadge: { zh: '评估后定制专属周期', en: 'Custom Plan After Check' },
    detail: {
      zh: '青少年或成人脊柱侧弯、圆肩驼背等专项改善，评估后根据存在时间与恢复能力定制专属周期。',
      en: 'For teen or adult scoliosis and rounded back—personalized timeline tailored after initial evaluation.',
    },
  },
];

/* ============================================================================
 * 6. 板块三【常见问题】：三大子分类完整问答
 *    - posture   : 日常姿势指导（坐 · 睡 · 站）
 *    - symptoms  : 常见症状深度科普（脊柱侧弯 · 腰突）
 *    - treatment : 矫正过程疑问
 * ========================================================================== */
export const qaList: QaItem[] = [
  // ---------- 子分类 A：日常姿势指导（坐 · 睡 · 站） ----------
  {
    id: 'qa-posture-1',
    category: 'posture',
    postureSubGroup: 'sit',
    highlightTip: { zh: '坐姿篇 · 3 大基本原则', en: 'Sitting · 3 Core Rules' },
    question: {
      zh: '【坐姿篇】每天久坐超过 6 小时，怎样坐才不会伤脊柱？',
      en: '[Sitting] Sitting 6+ hours daily—how do I sit without harming my spine?',
    },
    answer: {
      zh: '核心原理：人站立时骨盆微前倾，脊柱最省力；但一坐下骨盆就会变成“后倾”，让脊柱失去杠杆支撑而“崩塌”。正确坐姿只需守住 3 个基本原则（办公、居家、开车通用）：\n1. 臀部必须高于膝盖：椅子要调得足够高，大腿微微向下倾斜。\n2. 椅背必须平直：不要用向后弯曲或过度包裹的椅背，避免把背部往里推、压迫头部。\n3. 强烈建议加一个「楔形坐垫」（后高前低）：生活中绝大多数椅子（汽车座椅、办公椅、影院椅）椅面都是往后陷的，放一个后高前低的楔形坐垫能立刻帮骨盆恢复自然角度，不用费力就能坐直。',
      en: 'Standing tilts the pelvis slightly forward for effortless spinal support, while sitting tilts it backward and collapses the spine. Follow 3 universal rules (office, home, driving):\n1. Hips higher than knees: raise your seat so your thighs slope gently downward.\n2. Flat, upright backrest: avoid curved or bucket-style backs that push your mid-back and head forward.\n3. Use a wedge cushion (higher in back, lower in front): most car, office, and cinema seats slope backward—a firm wedge instantly restores pelvic tilt so you sit upright effortlessly.',
    },
  },
  {
    id: 'qa-posture-2',
    category: 'posture',
    postureSubGroup: 'sit',
    highlightTip: { zh: '坐姿避坑 · 座椅与腰靠真相', en: 'Sitting Pitfalls · Cushions & Chairs' },
    question: {
      zh: '【坐姿避坑】懒人沙发、人体工学椅和“腰靠垫”好用吗？为什么有时喜欢跷二郎腿？',
      en: '[Sitting Pitfalls] Are beanbags, ergonomic chairs & lumbar pillows helpful? Why do I cross my legs?',
    },
    answer: {
      zh: '• 避坑座椅：底座必须稳固平整！千万避开懒人沙发、软塌塌的记忆棉坐垫（如果你从沙发上起身很费劲，说明它已经把你的脊柱结构弄乱、压迫胸腔和呼吸了）。市面上很多昂贵的“人体工学椅”其实更像坐着睡的床，并不能提供真正有效的结构支撑。\n• 不要乱垫腰靠：很多人喜欢在腰后塞一个凸起的腰枕，这会把腰椎强行往前推（制造我们最怕的“椎骨向前错位”），反而引发新问题！\n• 身体信号自测：如果你觉得跷二郎腿、蹲坐或膝盖高于屁股才舒服，说明你的身体已经存在扭曲了（身体在迁就扭曲）。随着 ABC 矫正推进，你会自然觉得端正坐姿更舒服，跷二郎腿反而别扭。',
      en: '• Avoid collapsing seats: Choose a firm, flat base. Stay away from beanbags and squishy memory-foam seats—if standing up feels hard, it is collapsing your spine and chest. Many pricey “ergonomic” chairs act more like seated beds than true structural support.\n• Skip protruding lumbar pillows: Pushing a cushion behind your lower back forces vertebrae forward—creating the exact shift your body cannot self-correct!\n• Self-check signal: If crossing your legs or tucking knees high feels better than sitting upright, your body is compensating for a twist. As ABC™ progresses, sitting upright feels naturally comfortable.',
    },
  },
  {
    id: 'qa-posture-3',
    category: 'posture',
    postureSubGroup: 'sleep',
    highlightTip: { zh: '睡眠篇 · 床垫与睡姿选择', en: 'Sleep · Mattress & Position' },
    question: {
      zh: '【睡眠篇】为什么睡醒反而腰酸背痛、整晚翻身？床垫该怎么选？',
      en: '[Sleep] Why do I wake up sore and toss all night? How should I choose a mattress?',
    },
    answer: {
      zh: '• 拒绝“零压陷进去”的寝具：很多广告宣传“零压包裹感”的软床垫和记忆棉枕头，会让身体深陷其中，给全身施加无差别的包裹压力，导致关节卡住、肌肉僵硬、越睡越累。\n• 床垫黄金法则：床垫要能稳稳“托住”脊柱，不塌陷也不过硬。最推荐「乳胶 + 椰棕」组合床垫，软硬适中、支撑力恰到好处。\n• 推荐睡姿：优先推荐侧睡（平躺其实会对脊柱产生一定压力；若习惯平躺，床垫需稍软，且枕头切忌垫到上背部）。侧睡时可以在两腿膝盖之间夹一个薄枕头，骨盆会更稳定。',
      en: '• Avoid “zero-pressure” sinking foam: Ultra-soft memory foam mattresses and pillows trap your body in uniform compression, locking joints and causing morning stiffness.\n• Mattress rule: Support your spine firmly without sagging or feeling rock-hard—a Latex + Coconut Coir hybrid mattress offers ideal balanced support.\n• Best position: Side sleeping is preferred (back sleeping puts extra load on the spine; if you sleep on your back, never let the pillow sit under your upper back). Place a thin pillow between your knees when side sleeping.',
    },
  },
  {
    id: 'qa-posture-4',
    category: 'posture',
    postureSubGroup: 'sleep',
    highlightTip: { zh: '枕头高度 · 浴巾精准自测法', en: 'Pillow Height · Towel Self-Test' },
    question: {
      zh: '【枕头高度与自测法】枕头多高才对？教你用“一条浴巾”精准测出专属高度！',
      en: '[Pillow Height] How high should my pillow be? The precision bath-towel self-test',
    },
    answer: {
      zh: '基础高度参考：平睡约自己 1 个拳头高（5–7cm）；侧睡约一侧肩宽的高度。很多人晚上频繁翻身、把手臂塞在枕头下，就是因为枕头高度卡在平睡和侧睡之间，两边都不讨好！当枕头高度精确（误差在 ±0.5cm 内）时，人可以在 1 分钟内放松入睡，甚至整晚不翻身。\n\n在家用「折叠浴巾」自测枕头高度（超实用）：\n1. 侧躺在您自家的床垫上，拿一条大浴巾不断折叠垫在头下，感受呼吸和全身放松度。\n2. 太高信号：头和肩膀会不自觉向后倒 / 向后滚。\n3. 太低信号：头和肩膀会不自觉向前倾 / 向前滚。\n4. 刚刚好的黄金高度：请家人轻轻推一下你的肩膀，头肩稳定不晃动；同时你会明显感觉呼吸顺畅、大脑放松，眼皮自然沉重想打瞌睡！找到这个厚度后量一下，就是最适合你当下脊柱曲线和这张床垫的枕头高度（注：随着矫正推进脊柱变直，合适高度也会微调）。',
      en: 'Baseline guide: ~1 fist height (5–7 cm) for back sleeping; ~1 shoulder width for side sleeping. Tossing and tucking an arm under your pillow happens when height sits awkwardly in between. Within ±0.5 cm of your exact height, you relax within a minute and rarely toss.\n\nFolded Bath Towel Home Test:\n1. Lie on your side on your own mattress and fold a large bath towel under your head.\n2. Too high: your head and upper shoulder subtly roll backward.\n3. Too low: your head and upper shoulder subtly tip forward.\n4. Golden height: ask a family member to gently nudge your shoulder—your head and shoulder stay rock-steady, breathing opens effortlessly, and your eyelids feel naturally sleepy! Measure that exact thickness (re-test as your spine straightens through care).',
    },
  },
  {
    id: 'qa-posture-5',
    category: 'posture',
    postureSubGroup: 'stand',
    highlightTip: { zh: '穿鞋与站立 · 免费帮查旧鞋', en: 'Footwear · Free Shoe Check' },
    question: {
      zh: '【穿鞋与站立篇】鞋子选不对也会拖慢康复？什么样的鞋最好、什么鞋要避开？',
      en: '[Footwear & Standing] Can the wrong shoes slow recovery? What to wear and avoid?',
    },
    answer: {
      zh: '这 4 类鞋请尽量避开：\n1. 鞋头前掌太窄、挤压脚趾的鞋；\n2. 鞋底又厚又硬、走路没法弯曲、脚底感受不到地面的鞋；\n3. 鞋底太软弹、带厚气垫 / 凝胶 / 踩屎感泡沫的鞋（会让脚下陷，导致足底肌肉韧带变脆弱）；\n4. 足跟下陷太多（导致身体重心后倾引发脊柱错位）或内置坚硬高足弓支撑的鞋（限制足弓正常活动，很多跑鞋引导脚跟重重落地，冲击力会一路震到膝盖、髋部和脊柱）。\n\n一双好鞋的 4 个标准：\n1. 前掌够宽，脚趾能自由舒展活动；\n2. 脚掌平放，足跟绝不下陷，且最好有一点点微小的后跟高度（让足跟略高于前掌）；\n3. 没有坚硬的足弓垫；\n4. 鞋底轻薄、柔软、可弯曲（模仿赤脚行走的「赤足鞋 / 极简鞋」通常是最好的；若想换穿赤足鞋，请先在家每天赤脚走 5 分钟循序渐进适应）。\n\n贴心服务：穿久了的旧鞋容易出现足跟下陷。欢迎把您常穿的工作鞋、运动鞋带到工作室，我们可以免费帮您检查！有时只需换掉原装厚鞋垫、剪除硬足弓托，或加装一片专属厚度的「足跟支撑垫」，就能让旧鞋变成稳定身体的好帮手。',
      en: '4 Shoe Types to Avoid:\n1. Narrow toe boxes squeezing your toes;\n2. Thick, rigid soles that cannot flex or let your feet sense the ground;\n3. Overly squishy air/gel/foam soles that sink and weaken foot ligaments;\n4. Sunken heels (shifting weight backward into spinal misalignment) or rigid high arch supports that lock natural foot motion.\n\n4 Marks of a Great Shoe:\n1. Wide forefoot so toes spread freely;\n2. Flat forefoot with zero heel sink—ideally a tiny, subtle heel lift;\n3. No rigid arch support inserts;\n4. Thin, flexible sole (minimalist / barefoot-style shoes work best; transition gradually starting with 5 mins barefoot at home).\n\nStudio Bonus: Bring your everyday work or running shoes for a complimentary check! Often removing a thick insole or adding a calibrated heel lift turns your current shoes into great structural allies.',
    },
  },

  // ---------- 子分类 B：常见症状深度科普（脊柱侧弯 · 腰突） ----------
  {
    id: 'qa-sym-1',
    category: 'symptoms',
    highlightTip: { zh: '脊柱侧弯 · 三维拧毛巾真相', en: 'Scoliosis · 3D Twisted Towel' },
    question: {
      zh: '什么是脊柱侧弯？为什么强行推直、戴支具或松解肌肉往往容易反弹？',
      en: 'What is scoliosis, and why do forceful pushing, bracing, or muscle release often rebound?',
    },
    answer: {
      zh: '• 三维“拧毛巾”真相：脊柱侧弯表面看是背后的 C 型或 S 型弯曲，本质却是脊柱在三维空间里发生了螺旋状扭曲（所以弯腰时背部会一高一低）。想象你双手拧紧一条毛巾，毛巾中间会鼓起弯曲——最凸出的地方并不是病根，而是强烈的“代偿”，真正的扭曲源头在两端！\n• 为什么传统方法易反弹：刮痧、筋膜松解肌肉结节，或者用大力气把凸出的椎骨硬推回去、穿戴外置矫形器强行拉直，都只是在按压毛巾中间凸起的地方，没有松开两头的手。代偿被破坏后，扭曲只会转移到别处，甚至反弹加重。\n• ABC 如何改善侧弯：根本原因是某块椎骨“向前错位”导致脊柱失去稳定性，身体被迫旋转椎骨来代偿。ABC 把头、脊柱、骨盆、下肢当成整体，精准复位源头结构。结构稳了，身体就会像松开双手的毛巾一样自行解开扭曲（解除内脏压迫，改善健康）。青少年恢复极快，成人视病程通常需系统调理（严重者约 1–2 年周期）。',
      en: '• The 3D “Twisted Towel” Truth: Scoliosis looks like a C- or S-curve from behind, but it is actually a 3D spiral twist. Twist a towel from both ends and the middle bulges—the bulge is not the root cause, it is a compensation for the twisted ends!\n• Why traditional approaches rebound: Scraping tight spots, forcing the bulging vertebrae back, or bracing only presses on the middle bulge without letting go of the ends—causing twisting to shift or rebound.\n• How ABC™ helps: By resetting the forward-shifted root vertebrae across the whole body (head, spine, pelvis, legs), the spine regains stability and unwinds like a released towel. Teens respond rapidly; adults with severe cases follow a structured program (often 1–2 years).',
    },
  },
  {
    id: 'qa-sym-2',
    category: 'symptoms',
    highlightTip: { zh: '脊柱侧弯 · 4 预警 + 3 步自测', en: 'Scoliosis · Self-Check Guide' },
    question: {
      zh: '在日常生活中，怎么自查自己或孩子有没有脊柱侧弯？',
      en: 'How can I check myself or my child for signs of scoliosis at home?',
    },
    answer: {
      zh: '4 个生活预警细节：\n① 走路姿态歪斜不自然；\n② 拍照时头总是不自觉歪向一边；\n③ 左右鞋底磨损程度明显不一样；\n④ 放松站立时左右肩膀一高一低。\n\n简单自测三步：\n① 拍自然放松站立的正背面照，观察身体中线是否歪斜；\n② 双手合十向前弯腰触地（亚当斯前屈测试），从背后观察两侧背部是否有明显高低隆起；\n③ 如怀疑异常，可去医院拍站立位全脊柱 X 光片确认。\n青少年侧弯发展快且隐蔽，建议家长尽早排查。',
      en: '4 Everyday Warning Signs:\n1. Uneven or awkward walking gait;\n2. Head habitually tilts to one side in photos;\n3. Left and right shoe soles wear down unevenly;\n4. One shoulder sits visibly higher when standing relaxed.\n\n3-Step Check:\n1. Take relaxed front & back standing photos to inspect midline symmetry;\n2. Bend forward with palms together (Adams forward bend test) and check from behind for uneven rib/back height;\n3. Confirm with a standing full-spine X-ray if needed. Early screening is especially vital for growing teens.',
    },
  },
  {
    id: 'qa-sym-3',
    category: 'symptoms',
    highlightTip: { zh: '腰椎间盘突出 · 鱼竿受力真相', en: 'Disc Herniation · Fishing Rod Mechanics' },
    question: {
      zh: '为什么会得「腰椎间盘突出」？为什么只治腰总是每年复发？',
      en: 'What causes lumbar disc herniation, and why does treating only the lower back keep relapsing?',
    },
    answer: {
      zh: '• “鱼竿受力”比喻：把脊柱想象成一根钓鱼竿，拿重物、洗碗、端盘子、久坐前倾时，处在脊柱最底部的腰椎承受着最大的横向“剪切力”。当剪切力超过极限，椎间盘纤维环破裂变形压迫神经，就会引起腰痛、久坐腿麻或坐骨神经痛。\n• 腰椎其实是“背锅侠”：很多人的腰突，根源并不在突出的那一节！往往是早年某次受伤导致其他部位出现“无法自愈的错位”，周边腰椎为了保护伤处长期超负荷“替班代偿”；等过了几个月甚至几年，代偿能力耗尽，椎间盘才被压突出。\n• 只针对腰部止痛、按摩或强行正骨，只是把压力暂时赶到臀腿继续代偿，所以才会每年反复发作，甚至做完手术切除了突出物依然觉得不舒服。',
      en: '• The Fishing Rod Analogy: Like the base of a fishing rod during lifting, washing dishes, or leaning forward, your lower lumbar discs endure the highest lateral shear force. Exceed that limit and the disc bulges onto nerves, causing back pain or sciatica.\n• The Lower Back Is Often the Scapegoat: Frequently, an old uncorrectable shift elsewhere forced your lumbar spine to overwork for months or years until it finally gave out. Treating only the lumbar pain merely pushes compensation into your hips and legs—leading to annual flare-ups.',
    },
  },
  {
    id: 'qa-sym-4',
    category: 'symptoms',
    highlightTip: { zh: '腰突康复 · 椎间盘自吸收能力', en: 'Non-Surgical Recovery · Disc Resorption' },
    question: {
      zh: '腰椎间盘突出不手术能好吗？ABC 怎么帮我康复？',
      en: 'Can a herniated disc recover without surgery? How does ABC™ help?',
    },
    answer: {
      zh: '• 科学事实：医学观察早已证实，突出的椎间盘具有“自吸收”能力！前提是必须卸掉压在它身上的异常剪切力。\n• ABC 康复路径：我们首先进行精准的硬脊膜拉伸以减轻神经压迫，随后将全身不在最佳力学位置的结构逐一调回原位。全身受力均衡后，腰椎承受的横向剪切力降到安全阈值以下，椎间盘就能逐步自我修复，配合正确的坐睡穿鞋习惯，从根源告别反复发作。',
      en: '• Scientific Fact: Clinical studies confirm herniated discs have natural resorption capacity once abnormal shear forces are removed.\n• The ABC™ Path: We first perform a precise meningeal stretch to ease nerve irritation, then restore whole-body alignment so mechanical load distributes evenly. Once lumbar shear drops below threshold, the disc can heal naturally—paired with proper sitting, sleeping, and footwear habits.',
    },
  },

  // ---------- 子分类 C：矫正过程疑问 ----------
  {
    id: 'qa-treat-1',
    category: 'treatment',
    highlightTip: { zh: '轻巧精准 · 拒绝暴力硬掰', en: 'Gentle & Precise · Zero Forceful Twisting' },
    question: {
      zh: '矫正过程会很痛吗？会不会像网上视频那样用力硬掰？',
      en: 'Will the correction hurt? Is it forceful cracking like viral videos?',
    },
    answer: {
      zh: '不会。ABC 遵循严谨的生物力学，只针对身体无法自我修复的向前错位进行轻巧、精准的复位，绝不对僵硬的代偿部位施加暴力，老人和青少年都能安心接受。',
      en: 'Not at all. Guided by strict biomechanics, ABC™ applies light, precise corrections only to forward-shifted bones the body cannot self-correct—never forcing stiff compensations. It is safe and comfortable for seniors and teens alike.',
    },
  },
  {
    id: 'qa-treat-2',
    category: 'treatment',
    highlightTip: { zh: '良性好转信号 · 解旋反应', en: 'Positive Sign · Unwinding' },
    question: {
      zh: '为什么矫正几次后，以前旧伤的部位反而有点酸痛感？',
      en: 'Why do old injury areas sometimes feel mildly sore after a few sessions?',
    },
    answer: {
      zh: '这正是身体良性恢复的“解旋（Unwinding）”过程。当表层的代偿扭曲松开后，身体正在按照受伤相反的顺序清理深层旧账。这种感觉通常轻微且短暂，度过后身体活动度和轻松感会迈上新台阶。',
      en: 'This is the positive “Unwinding” phase. As outer compensatory layers release, your body clears older underlying injuries in reverse sequence. The sensation is typically mild and brief—followed by a noticeable leap in mobility and ease.',
    },
  },
  {
    id: 'qa-treat-3',
    category: 'treatment',
    highlightTip: { zh: '术后与旧伤 · 首次评估坦诚判断', en: 'Post-Surgery · Honest Evaluation' },
    question: {
      zh: '做过脊柱手术或严重骨折过，还能做 ABC 吗？',
      en: 'Can I receive ABC™ if I have had spinal surgery or a major fracture?',
    },
    answer: {
      zh: '取决于骨骼机械结构是否被钢钉融合或永久改变形状。若未做固定融合手术，许多术后仍有不适的客户在解旋后都能获得显著改善；具体情况我们会在首次评估时为您坦诚判断。',
      en: 'It depends on whether bones were surgically fused with hardware or permanently reshaped. Without fusion hardware, many post-surgical clients experience substantial relief as their structure unwinds—we will give you an honest assessment during your first evaluation.',
    },
  },
  {
    id: 'qa-treat-4',
    category: 'aftercare',
    highlightTip: { zh: '稳定保持 · 根源复位不易反弹', en: 'Lasting Results · Why It Holds' },
    question: {
      zh: '做完 ABC 矫正之后，效果会不会反弹？',
      en: 'Will the results rebound after ABC™ structural correction?',
    },
    answer: {
      zh: '• 为什么传统方法容易反弹？市面上很多常规调理（如单纯按摩放松紧绷的肌肉、刮痧，或用蛮力把凸出的骨头强行推回去），处理的其实只是身体为了维持平衡而产生的“保护性代偿”，就像用力按压一条拧紧的毛巾中间鼓起的地方，却没有松开两头拧毛巾的手。代偿一旦被破坏，扭曲只会转移到其他部位，等周围代偿能力耗尽，疼痛和体态问题很快就会反弹甚至加重。\n• ABC 为什么能稳定保持？ABC 只精准复位身体“无法自我纠正的源头错位”（如向前错位的椎骨），从物理力学根源恢复全身骨骼的稳定性。当您按照建议频率度过前期的结构稳定期（平台期），把层层累积的陈年扭曲逐步解开后，身体结构就真正稳固了，症状便不易再反复。\n• 长期不反弹的关键：骨骼结构恢复后，只要在日常生活中避开持续破坏脊柱的错误外力（比如长期瘫坐软沙发、枕头过高过低、穿足跟下陷的鞋子），配合良好的用身习惯或定期日常保养，好状态就能长期稳定维持。',
      en: '• Why do traditional approaches rebound? Conventional massage, scraping, or forcefully pushing protruding bones back only addresses protective compensations—like pressing the middle bulge of a twisted towel without releasing the ends. Once compensations are disturbed, twisting shifts elsewhere and symptoms quickly return.\n• Why do ABC™ results hold? ABC™ corrects only the root misalignments your body cannot self-correct (such as forward-shifted vertebrae), restoring true skeletal stability. Once you complete the initial stabilization phase and unwind layered twists, your structure holds steadily.\n• Key to lasting stability: After alignment is restored, simply avoid everyday forces that push your spine out of place (slouching on soft sofas, wrong pillow height, or shoes with sunken heels) and keep up healthy daily habits or periodic tune-ups.',
    },
  },
  {
    id: 'qa-posture-0',
    category: 'posture',
    postureSubGroup: 'general',
    highlightTip: { zh: '自然放松 · 无需刻意挺胸收腹', en: 'Stay Relaxed · No Forced Posture' },
    question: {
      zh: '矫正完之后，平时应该用什么样的姿势去生活？需要刻意挺胸收腹吗？',
      en: 'What posture should I maintain in daily life after correction? Do I need to force my chest out?',
    },
    answer: {
      zh: '核心答案：完全不需要刻意端着，只需要「自然、放松」就好！\n\n• 不用靠肌肉“用力”维持好体态：很多人以为保持好姿势必须时刻紧绷着背、刻意挺胸收腹，这其实是个误区。过去您一放松就驼背塌腰，是因为椎骨向前错位，让身体失去了骨骼原本的杠杆支撑力；做完 ABC 矫正恢复骨骼的力学支撑后，您只要全身自然放松，身体自己就能毫不费力地站直、坐稳。刻意用力紧绷肌肉，反而会给身体制造多余的异常受力。\n• 顺应身体的 3 个日常小习惯：您不需要跟自己的肌肉较劲，只需要让每天接触的座椅、床品和鞋子给身体正确的支撑即可：\n1. 坐着时：自然放松坐稳，保持臀部高于膝盖（建议搭配楔形坐垫），避开让人陷进去的懒人沙发、“葛优躺”和跷二郎腿，也不要在腰后乱塞凸起的腰靠；\n2. 睡觉时：让身体彻底放松，使用支撑力适中的床垫（如乳胶+椰棕）和高度精准匹配的枕头；\n3. 站立行走时：穿前掌宽敞、鞋底轻薄可弯曲、足跟不下陷的鞋子，自在行走即可。\n（注：具体的座椅、测枕头高度与选鞋技巧，可直接点击上方「坐 / 睡 / 站」标签查看详细说明。）',
      en: 'Core Answer: Never force yourself to hold a rigid pose—simply stay natural and relaxed!\n\n• Good posture does not require muscular effort: Slouching when relaxed happened because forward-shifted vertebrae robbed your body of natural skeletal leverage. Once ABC™ restores structural support, relaxing completely allows your body to stand tall and sit upright effortlessly—tensing muscles on purpose only creates extra strain.\n• 3 effortless daily support habits: Rather than fighting your muscles, let your daily chair, bed, and shoes support you properly:\n1. Sitting: Sit relaxed with hips higher than knees (ideally on a wedge cushion); avoid collapsing sofas, slouching, crossing legs, or protruding lumbar pillows.\n2. Sleeping: Relax completely on a balanced-support mattress (such as latex + coconut coir) with a precisely measured pillow height.\n3. Standing & Walking: Walk naturally in wide-toe, thin, flexible shoes with zero heel sink.\n(Tip: Tap the Sit / Sleep / Stand tabs above for detailed chair, bath-towel pillow test, and footwear guides.)',
    },
  },
];

/* ============================================================================
 * 7. 板块四【康复案例】（目前暂空，后续直接按下方注释格式填入您的真实案例即可）
 * ========================================================================== */
export const rehabCases: RehabCase[] = [
  // 后续新增真实案例模板（取消注释并填写即可）：
  // {
  //   id: 'case-1',
  //   title: { zh: '案例标题', en: 'Case Title' },
  //   tags: [{ zh: '标签1', en: 'Tag 1' }, { zh: '标签2', en: 'Tag 2' }],
  //   cycle: { zh: '调理周期说明', en: 'Program Timeline' },
  //   detail: { zh: '改善详情描述...', en: 'Clinical progress details...' },
  //   imageUrl: '/images/case-1.jpg', // 选填：对比图路径
  // },
];

/* ============================================================================
 * 8. 微信联系与预约配置
 * ========================================================================== */
export const contactConfig: ContactConfig = {
  wechatId: 'ABCC-Cole',
  wechatQrPath: '/images/wechat-qr.png?v=2',
  whatsappQrPath: '/images/whatsapp-qr.png',
  whatsappUrl: 'https://wa.me/qr/4KPRV6WHSW5DB1',
  instagramHandle: '@abc_cole',
  instagramQrPath: '/images/instagram-qr.png',
  instagramUrl: 'https://www.instagram.com/abc_cole/',
  businessHours: {
    zh: '微信咨询',
    en: 'Inquire via WeChat',
  },
  studioAddress: {
    zh: '微信咨询',
    en: 'Inquire via WeChat',
  },
  bilibiliUrl: 'https://b23.tv/jvEHWsO',
  bilibiliLogoPath: '/images/abc-bilibili-logo.jpg',
  bilibiliTitle: {
    zh: 'ABC 身体结构矫正 · 哔哩哔哩官方科普号',
    en: 'ABC™ Official Bilibili Video Channel',
  },
};
