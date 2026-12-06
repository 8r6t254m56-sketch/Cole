import type { BilingualText } from './siteContent';

export type SpineStageId = 1 | 2 | 3 | 4;
export type SpineCameraView = 'side' | 'back' | 'free';

export interface SpineStageInfo {
  id: SpineStageId;
  shortNum: string;
  label: BilingualText;
  badge: BilingualText;
  title: BilingualText;
  description: BilingualText;
  highlightNote: BilingualText;
  /** 点击阶段按钮时的默认滑块目标值（0..100） */
  targetProgress: number;
}

export const spineSandboxHeader = {
  badge: {
    zh: '3D 生物力学交互沙盘 · INTERACTIVE BIOMECHANICS',
    en: '3D INTERACTIVE BIOMECHANICS SANDBOX',
  },
  title: {
    zh: '3D 脊柱错位与全身代偿演示',
    en: '3D Spine Misalignment & Compensation Demo',
  },
  subtitle: {
    zh: '拖动下方进度条或切换 4 个阶段，直观观察一块椎骨“向前错位”如何引发全身连锁塌陷，以及 ABC™ 如何从根源精准复位解旋：',
    en: 'Drag the slider or tap the 4 stages below to see how a single forward bone shift triggers full-body collapse—and how ABC™ resets and unwinds it:',
  },
  sliderLabel: {
    zh: '错位与代偿程度',
    en: 'Misalignment & Compensation',
  },
  dragHint: {
    zh: '左右滑动可 360° 旋转模型',
    en: 'Drag horizontally to rotate 360°',
  },
  replayResetBtn: {
    zh: '重播复位解旋动画',
    en: 'Replay Reset Animation',
  },
  frontLabel: { zh: '前方（胸腹）', en: 'Front (Anterior)' },
  backLabel: { zh: '后方（棘突）', en: 'Back (Posterior)' },
  loadingText: {
    zh: '正在加载 3D 脊柱力学沙盘…',
    en: 'Loading 3D Spine Biomechanics Sandbox…',
  },
  fallbackBadge: {
    zh: '高清矢量力学模式',
    en: 'HD Vector Biomechanics Mode',
  },
};

export const spineCameraViews: Array<{
  id: SpineCameraView;
  label: BilingualText;
  shortLabel: BilingualText;
}> = [
  {
    id: 'side',
    label: { zh: '侧面视角（看向前错位）', en: 'Side View (Forward Shift)' },
    shortLabel: { zh: '侧面视角', en: 'Side' },
  },
  {
    id: 'back',
    label: { zh: '背面视角（看高低肩与侧弯）', en: 'Back View (Scoliosis)' },
    shortLabel: { zh: '背面视角', en: 'Back' },
  },
  {
    id: 'free',
    label: { zh: '3D 自由旋转', en: '3D Free Orbit' },
    shortLabel: { zh: '3D 自由', en: '3D Orbit' },
  },
];

export const spineStages: SpineStageInfo[] = [
  {
    id: 1,
    shortNum: '01',
    label: { zh: '正常力学状态', en: 'Optimal Alignment' },
    badge: { zh: '健康杠杆 · 零代偿', en: 'Healthy Leverage · Zero Tension' },
    title: { zh: '01 正常力学状态', en: '01 Optimal Biomechanical Alignment' },
    description: {
      zh: '脊柱呈现健康自然的生理曲度，骨骼杠杆垂直稳定；椎管内脊髓硬脊膜舒缓无拉扯，胸腔饱满打开，双肩与骨盆完全水平。',
      en: 'The spine holds its natural curves with vertical skeletal leverage. The spinal cord & meninges stay relaxed, the ribcage is open, and shoulders and pelvis sit level.',
    },
    highlightNote: {
      zh: '依靠天然骨骼杠杆对抗重力——无需肌肉刻意用力挺胸，身体自然轻松挺拔。',
      en: 'Natural skeletal leverage resists gravity—no forced chest-out effort required to stand tall.',
    },
    targetProgress: 0,
  },
  {
    id: 2,
    shortNum: '02',
    label: { zh: '椎骨向前错位', en: 'Forward Bone Shift' },
    badge: { zh: '病根发生 · 无法自愈', en: 'Root Cause · Cannot Self-Fix' },
    title: { zh: '02 椎骨向前错位（病根发生）', en: '02 Forward Vertebral Shift (Root Cause)' },
    description: {
      zh: '意外跌撞或不良坐睡习惯导致中胸椎（如 T6/T7）向正前方滑移错位。由于解剖结构上正后方没有任何肌肉附着，身体无法自己把它向后拉回。',
      en: 'Falls or poor sitting/sleeping habits push a vertebra (e.g., T6/T7) forward. Because no muscle pulls directly backward from behind, the body cannot reset it alone.',
    },
    highlightNote: {
      zh: '这一节失去杠杆支撑点后，硬脊膜神经束立刻被拉紧，全身失衡的开关就此按下。',
      en: 'Once this lever fails, meningeal tension spikes and the chain reaction of collapse begins.',
    },
    targetProgress: 42,
  },
  {
    id: 3,
    shortNum: '03',
    label: { zh: '连锁崩塌代偿', en: 'Full-Body Collapse' },
    badge: { zh: '痛症爆发 · 层层代偿', en: 'Pain & 3D Compensation' },
    title: { zh: '03 连锁崩塌与全身代偿（痛症爆发）', en: '03 Chain Collapse & Whole-Body Compensation' },
    description: {
      zh: '上半身前倾塌陷、胸腔受压导致呼吸变浅；小脑为维持平衡被迫旋转其余椎骨制造高低肩与脊柱侧弯；腰椎底部（L4/L5、L5/S1）被迫承受剧烈横向剪切力。',
      en: 'The torso slumps forward and compresses breathing. To stay upright, the brain twists other segments (uneven shoulders & scoliosis) while L4/L5–L5/S1 suffer severe shear stress.',
    },
    highlightNote: {
      zh: '你感受到的肩颈僵硬、高低肩、胸闷甚至反复腰突，往往都是为了迁就那块“向前错位的骨头”而堆叠的代偿结果。',
      en: 'Neck stiffness, uneven shoulders, shallow breathing, and recurring lumbar disc pain are compensations stacked on that forward shift.',
    },
    targetProgress: 100,
  },
  {
    id: 4,
    shortNum: '04',
    label: { zh: 'ABC™ 精准复位', en: 'ABC™ Reset & Unwind' },
    badge: { zh: '硬脊膜拉伸 · 自然解旋', en: 'Meningeal Stretch · Unwinding' },
    title: { zh: '04 ABC™ 精准复位与解旋', en: '04 ABC™ Precision Reset & Unwinding' },
    description: {
      zh: '先通过轻柔的硬脊膜拉伸释放神经张力，再精准向后复位“身体无法自愈的源头错位”——胸腔瞬间重新打开，高低肩、螺旋侧弯与腰椎剪切力随之自动反向解开。',
      en: 'Gentle meningeal stretching releases neural tension, followed by a precise posterior reset of the root shift—opening the ribcage as twists and lumbar shear unwind naturally.',
    },
    highlightNote: {
      zh: 'ABC™ 绝不暴力硬掰代偿部位，源头稳了，全身扭曲自行松开，回归轻松挺拔。',
      en: 'ABC™ never forces compensations. Stabilize the root misalignment, and the body unwinds itself.',
    },
    targetProgress: 0,
  },
];

export const spineCallouts = {
  noMusclePosterior: {
    zh: '⚠️ 正后方无肌肉附着，无法自行拉回',
    en: '⚠️ No posterior muscle to pull it back',
  },
  forwardHead: {
    zh: '头前倾 · 圆肩驼背',
    en: 'Forward Head · Kyphosis',
  },
  chestCompression: {
    zh: '胸腔压迫 → 呼吸短浅/胸闷',
    en: 'Ribcage Compressed → Shallow Breath',
  },
  compensatoryTwist: {
    zh: '保护性代偿扭曲 → 高低肩/酸痛',
    en: 'Protective Twist → Uneven Shoulders',
  },
  lumbarShear: {
    zh: '横向剪切力激增 → 腰痛/腰突/腿麻',
    en: 'High Shear Force → Lumbar Disc Pain',
  },
  meningealStretch: {
    zh: '✨ 硬脊膜拉伸释放神经张力',
    en: '✨ Meningeal Stretch Releases Tension',
  },
  precisionReset: {
    zh: '⬅️ 精准向后复位源头错位',
    en: '⬅️ Precision Reset of Root Shift',
  },
  unwoundUpright: {
    zh: '✅ 全身解旋 · 胸腔打开自然挺拔',
    en: '✅ Unwound · Open Chest & Upright',
  },
};
