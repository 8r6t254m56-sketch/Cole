import type { BilingualText } from './siteContent';

export type SpineStageId = 1 | 2 | 3 | 4;
export type SpineCameraView = 'side' | 'front' | 'back' | 'free';

export interface SpineStageInfo {
  id: SpineStageId;
  shortNum: string;
  label: BilingualText;
  badge: BilingualText;
  title: BilingualText;
  description: BilingualText;
  highlightNote: BilingualText;
  symptoms: BilingualText[];
  /** 点击阶段按钮时的默认滑块目标值（0..100） */
  targetProgress: number;
}

export const spineSandboxHeader = {
  badge: {
    zh: '3D 医学解剖交互沙盘 · INTERACTIVE ANATOMY',
    en: '3D MEDICAL ANATOMY SANDBOX',
  },
  title: {
    zh: '3D 脊柱错位与全身代偿演示',
    en: '3D Spine Misalignment & Ribcage Collapse Demo',
  },
  subtitle: {
    zh: '点击右侧 4 个阶段或拖动滑块，同屏直观观察一块椎骨“向前错位”如何引发胸骨肋骨塌陷、锁骨内扣与腰椎受压，以及 ABC™ 如何精准复位打开胸腔：',
    en: 'Tap the 4 stages or drag the slider on the right to see how a forward bone shift collapses the ribcage and clavicles—and how ABC™ resets and opens the chest:',
  },
  sliderLabel: {
    zh: '错位与代偿程度',
    en: 'Misalignment & Compensation',
  },
  dragHint: {
    zh: '左右滑动可 360° 旋转解剖模型',
    en: 'Drag horizontally to orbit 360°',
  },
  replayResetBtn: {
    zh: '重播复位解旋',
    en: 'Replay Reset',
  },
  frontLabel: { zh: '前方（胸骨）', en: 'Front (Sternum)' },
  backLabel: { zh: '后方（棘突）', en: 'Back (Spine)' },
  loadingText: {
    zh: '正在加载 3D 医学解剖沙盘…',
    en: 'Loading 3D Medical Anatomy Sandbox…',
  },
  fallbackBadge: {
    zh: '高清矢量解剖模式',
    en: 'HD Vector Anatomy Mode',
  },
};

export const spineCameraViews: Array<{
  id: SpineCameraView;
  label: BilingualText;
  shortLabel: BilingualText;
}> = [
  {
    id: 'side',
    label: { zh: '侧面视角', en: 'Side View' },
    shortLabel: { zh: '侧面', en: 'Side' },
  },
  {
    id: 'front',
    label: { zh: '正面 / 胸廓', en: 'Front / Ribs' },
    shortLabel: { zh: '正面', en: 'Front' },
  },
  {
    id: 'back',
    label: { zh: '背面视角', en: 'Back View' },
    shortLabel: { zh: '背面', en: 'Back' },
  },
  {
    id: 'free',
    label: { zh: '3D 自由旋转', en: '3D Orbit' },
    shortLabel: { zh: '3D', en: '3D' },
  },
];

export const spineStages: SpineStageInfo[] = [
  {
    id: 1,
    shortNum: '01',
    label: { zh: '正常力学状态', en: 'Optimal Alignment' },
    badge: { zh: '健康杠杆 · 胸腔饱满', en: 'Healthy Leverage · Open Chest' },
    title: { zh: '01 正常力学状态', en: '01 Optimal Biomechanical Alignment' },
    description: {
      zh: '脊柱生理曲度自然，胸骨微微向上前抬，12 对肋骨舒展打开，双侧锁骨平整对称地把肩膀稳稳撑开，呼吸空间饱满。',
      en: 'Natural spinal curves lift the sternum gently; all 12 pairs of ribs stay open and symmetrical clavicles brace the shoulders effortlessly.',
    },
    highlightNote: {
      zh: '依靠天然骨骼杠杆对抗重力——无需肌肉刻意用力挺胸，身体自然轻松挺拔。',
      en: 'Natural skeletal leverage resists gravity—no forced chest-out effort needed.',
    },
    symptoms: [
      { zh: '呼吸深长顺畅', en: 'Deep Breathing' },
      { zh: '双肩自然水平', en: 'Level Shoulders' },
      { zh: '腰椎零剪切力', en: 'Zero Shear Stress' },
    ],
    targetProgress: 0,
  },
  {
    id: 2,
    shortNum: '02',
    label: { zh: '椎骨向前错位', en: 'Forward Bone Shift' },
    badge: { zh: '源头发生 · 无法自愈', en: 'Root Shift · Cannot Self-Fix' },
    title: { zh: '02 椎骨向前错位（源头发生）', en: '02 Forward Vertebral Shift (Root Cause)' },
    description: {
      zh: '跌撞或不良坐睡习惯使中上胸椎向正前方滑移错位。由于正后方没有任何肌肉能把它向后拉回，脊柱从此失去该节的力学支点。',
      en: 'Impact or poor posture pushes an upper-mid thoracic vertebra forward. Because no posterior muscle can pull it back, the spine loses its mechanical fulcrum.',
    },
    highlightNote: {
      zh: '源头椎骨前移后，硬脊膜神经张力骤增，胸廓与双肩的连锁下沉就此触发。',
      en: 'Once this lever slips forward, meningeal tension spikes and ribcage collapse begins.',
    },
    symptoms: [
      { zh: '后方无肌肉拉回', en: 'No Posterior Pull' },
      { zh: '硬脊膜张力升高', en: 'Meningeal Tension' },
      { zh: '结构支点失效', en: 'Lost Fulcrum' },
    ],
    targetProgress: 42,
  },
  {
    id: 3,
    shortNum: '03',
    label: { zh: '胸廓塌陷与代偿', en: 'Ribcage Collapse' },
    badge: { zh: '连锁崩塌 · 痛症爆发', en: 'Chain Collapse · Pain Onset' },
    title: { zh: '03 胸廓塌陷与全身连锁代偿', en: '03 Ribcage Collapse & 3D Compensation' },
    description: {
      zh: '整块胸骨与 12 对肋骨笼向内下方下垂挤压心肺；双侧锁骨与胸锁关节随之向内前卷缩，带动肩胛骨前引形成圆肩驼背与高低肩；底部腰椎 L4/L5/S1 承受剧烈横向剪切力。',
      en: 'The sternum and 12-pair ribcage slump inward/downward, rolling the clavicles and scapulae into rounded shoulders and uneven symmetry while L4/L5/S1 absorb intense shear stress.',
    },
    highlightNote: {
      zh: '肩颈紧绷、圆肩驼背、呼吸短浅与反复腰突，往往都是胸廓塌陷后的连锁代偿。',
      en: 'Rounded shoulders, shallow breathing, and lumbar disc pain stem from this chain collapse.',
    },
    symptoms: [
      { zh: '胸闷呼吸短浅', en: 'Shallow Breath' },
      { zh: '圆肩高低肩', en: 'Rounded / Uneven' },
      { zh: '腰突剪切痛', en: 'Lumbar Shear Pain' },
    ],
    targetProgress: 100,
  },
  {
    id: 4,
    shortNum: '04',
    label: { zh: 'ABC™ 精准复位', en: 'ABC™ Precision Reset' },
    badge: { zh: '胸腔打开 · 自然解旋', en: 'Chest Opens · Unwinding' },
    title: { zh: '04 ABC™ 精准复位与胸腔打开', en: '04 ABC™ Precision Reset & Chest Opening' },
    description: {
      zh: '通过硬脊膜拉伸释放神经张力，再精准向后复位源头错位椎骨与胸廓力学——胸骨与 12 对肋骨瞬间重新向上舒展撑开，锁骨自然展开撑回双肩，高低肩与腰椎压力同步消除。',
      en: 'Meningeal stretching plus precision posterior reset lifts the sternum and all 12 rib pairs back open—expanding the clavicles to restore upright shoulders and relieve lumbar shear.',
    },
    highlightNote: {
      zh: 'ABC™ 绝不硬掰代偿部位，源头复位后胸廓自动撑开，全身扭曲一层层自然松开。',
      en: 'ABC™ never forces compensations—reset the root shift and the entire ribcage lifts open.',
    },
    symptoms: [
      { zh: '胸廓自然撑开', en: 'Ribcage Lifted' },
      { zh: '锁骨展开双肩', en: 'Shoulders Back' },
      { zh: '腰椎压力解除', en: 'Lumbar Relieved' },
    ],
    targetProgress: 0,
  },
];

export const spineCallouts = {
  forwardShift: {
    zh: '椎骨向前错位（后方无肌肉能拉回）',
    en: 'Forward Vertebral Shift (No posterior pull)',
  },
  ribcageCollapse: {
    zh: '胸骨与肋骨笼下沉塌陷 → 压迫呼吸 / 圆肩',
    en: 'Sternum & Ribcage Collapse → Shallow Breath',
  },
  clavicleInward: {
    zh: '胸锁关节内扣 → 高低肩 / 肩颈紧绷',
    en: 'SC Joint Inward Roll → Uneven Shoulders',
  },
  lumbarShear: {
    zh: '腰椎代偿受压 → 腰痛 / 腰突',
    en: 'Lumbar Shear Overload → Back / Disc Pain',
  },
  meningealStretch: {
    zh: '硬脊膜拉伸 · 释放神经张力',
    en: 'Meningeal Stretch · Tension Released',
  },
  precisionReset: {
    zh: '精准向后复位源头椎骨',
    en: 'Precision Reset of Root Vertebra',
  },
  chestOpened: {
    zh: '胸廓重新打开 · 锁骨自然撑开双肩',
    en: 'Ribcage Open · Clavicles Brace Shoulders',
  },
};
