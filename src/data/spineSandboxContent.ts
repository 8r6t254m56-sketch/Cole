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
  toggleLabelsOn: { zh: '隐藏标注', en: 'Hide Labels' },
  toggleLabelsOff: { zh: '显示标注', en: 'Show Labels' },
  toggleBodyShell: { zh: '体表轮廓', en: 'Body Shell' },
  demoDisclaimer: {
    zh: '* 本模型为力学原理简化示意',
    en: '* Simplified biomechanical demo',
  },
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
    targetProgress: 50,
  },
  {
    id: 3,
    shortNum: '03',
    label: { zh: '胸廓塌陷与代偿', en: 'Ribcage Collapse' },
    badge: { zh: '连锁崩塌 · 痛症爆发', en: 'Chain Collapse · Pain Onset' },
    title: { zh: '03 胸廓塌陷与全身连锁代偿', en: '03 Ribcage Collapse & 3D Compensation' },
    description: {
      zh: '因为椎骨向前错位失去支撑，导致整个胸廓向下塌陷——塌陷后直接形成圆肩驼背，同时让胸廓变扁变平、胸腔内部空间变小（影响呼吸与心肺舒展）；而身体为了维持力学平衡，下腰椎被迫代偿承受过大横向剪切力。',
      en: 'Because the forward vertebral shift removes support, the entire ribcage collapses downward—directly creating rounded shoulders and kyphosis while flattening the ribcage and shrinking internal thoracic space. To maintain mechanical balance, the lower lumbar spine is forced to compensate under heavy shear stress.',
    },
    highlightNote: {
      zh: '圆肩驼背、胸廓变平空间变小，以及腰椎被迫代偿引发的腰酸腰突，根源都来自那块向前错位的骨头。',
      en: 'Rounded shoulders, a flattened ribcage with less breathing room, and lumbar compensation pain all trace back to that forward bone shift.',
    },
    symptoms: [
      { zh: '圆肩驼背', en: 'Rounded Shoulders' },
      { zh: '胸廓变平空间变小', en: 'Flattened Ribcage' },
      { zh: '腰椎力学代偿', en: 'Lumbar Compensation' },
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
    zh: '脊柱向前错位',
    en: 'Anterior Spinal Shift',
  },
  ribcageCollapse: {
    zh: '胸廓微沉·圆肩',
    en: 'Ribcage Slump',
  },
  clavicleInward: {
    zh: '胸锁内扣·高低肩',
    en: 'Uneven Shoulders',
  },
  lumbarShear: {
    zh: '腰椎代偿受压',
    en: 'Lumbar Shear',
  },
  meningealStretch: {
    zh: '硬脊膜拉伸',
    en: 'Meningeal Stretch',
  },
  precisionReset: {
    zh: '向后上方矫正椎骨',
    en: 'Posterior-Superior Reset',
  },
  chestOpened: {
    zh: '胸廓舒展打开',
    en: 'Ribcage Opened',
  },
};
