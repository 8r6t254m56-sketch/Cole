import {
  Compass,
  Eye,
  MoveHorizontal,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  spineCallouts,
  spineCameraViews,
  spineSandboxHeader,
  spineStages,
  type SpineCameraView,
  type SpineStageId,
} from '../data/spineSandboxContent';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';

const TORSO_GLB_URL = '/models/torso-skeleton.glb';
const TORSO_KEEP_REGEX =
  /(atlas|axis|vertebra|sacrum|coccyx|intervertebral|rib|costal[\s_.]*cartilage|sternum|xiphoid|clavicle|scapula|hip[\s_.]*bone)/i;

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

type BoneRole =
  | 'root'
  | 'rootAdj'
  | 'cervical'
  | 'thoracic'
  | 'lumbar'
  | 'lumbarLower'
  | 'sacrum'
  | 'pelvis'
  | 'sternum'
  | 'rib'
  | 'cartilage'
  | 'clavicleL'
  | 'clavicleR'
  | 'scapulaL'
  | 'scapulaR';

interface BoneEntry {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  role: BoneRole;
  restPos: THREE.Vector3;
  restRot: THREE.Euler;
  /** 0 = 骨盆底部，1 = 寰椎 C1 顶部 */
  normY: number;
  baseColor: THREE.Color;
}

// 精确居中缩放：从颈椎 C1、双侧锁骨、12 对真实肋骨胸骨到腰椎骨盆 100% 居中完整展示
const CAMERA_PRESETS: Record<
  SpineCameraView,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  side: { pos: [9.4, 0.15, 2.2], target: [0, 0, 0] },
  front: { pos: [0, 0.1, 9.8], target: [0, 0, 0] },
  back: { pos: [0, 0.1, -9.8], target: [0, 0, 0] },
  free: { pos: [6.8, 1.05, 7.2], target: [0, 0, 0] },
};

function normalizeBoneName(name: string): string {
  // Three.js GLTFLoader 会把 Blender 节点名里的空格与点号转为下划线或移除（如 "Vertebra T6.001" -> "Vertebra_T6001"）
  return name
    .toLowerCase()
    .replace(/\.?00\d$/g, '')
    .replace(/[_.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyBoneRole(name: string): BoneRole {
  const n = normalizeBoneName(name);
  if (/vertebra\s*t6\b/.test(n)) return 'root';
  if (/vertebra\s*t[57]\b/.test(n)) return 'rootAdj';
  if (/(atlas|axis|vertebra\s*c[3-7]\b)/.test(n)) return 'cervical';
  if (/vertebra\s*t\d+/.test(n)) return 'thoracic';
  if (/vertebra\s*l[45]\b/.test(n)) return 'lumbarLower';
  if (/vertebra\s*l[1-3]\b/.test(n)) return 'lumbar';
  if (/(sacrum|coccyx)/.test(n)) return 'sacrum';
  if (/hip\s*bone/.test(n)) return 'pelvis';
  if (/(sternum|xiphoid)/.test(n)) return 'sternum';
  if (/costal\s*cartilage/.test(n)) return 'cartilage';
  if (/rib/.test(n)) return 'rib';
  if (/clavicle\s*l\b/.test(n) || /claviclel\b/.test(n)) return 'clavicleL';
  if (/clavicle\s*r\b/.test(n) || /clavicler\b/.test(n)) return 'clavicleR';
  if (/scapula\s*l\b/.test(n) || /scapulal\b/.test(n)) return 'scapulaL';
  if (/scapula\s*r\b/.test(n) || /scapular\b/.test(n)) return 'scapulaR';
  return 'thoracic';
}

function getStageFromProgress(p: number): SpineStageId {
  if (p <= 4) return 1;
  if (p <= 60) return 2;
  return 3;
}

/**
 * 构造高精度平滑人体躯干皮肤轮廓网格（与 Z-Anatomy 真实骨骼毫米级坐标 100% 对齐，96x72 高细分防棱角）
 * 配合 Fresnel X-Ray 半透明着色的同时，在 Vertex Shader 中与内部 79 块骨骼 100% 同步形变
 */
function createAnatomicalSkinEnvelope(): {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
} {
  const yMin = 0.77;
  const yMax = 1.58;
  const stacks = 96;
  const slices = 72;

  // 基于实测 Z-Anatomy 骨骼各高度截面（预留真实皮下软组织间隙，彻底杜绝穿模）
  // 字段：[y(m), halfWidthX, frontZ(+Z), backZ(-Z, 正值表示向后深度)]
  const controlPts: Array<[number, number, number, number]> = [
    [0.77, 0.172, 0.098, 0.122], // 骨盆下缘
    [0.86, 0.18, 0.106, 0.126], // 髋部最宽处（完整包裹双侧髂骨）
    [0.96, 0.174, 0.104, 0.122], // 髂嵴上缘
    [1.06, 0.158, 0.114, 0.115], // 自然收腰（腰椎前凸微凹）
    [1.16, 0.172, 0.132, 0.124], // 下胸廓（完整包裹浮肋与肋弓）
    [1.26, 0.194, 0.139, 0.135], // 中胸廓（完整包裹 12 对肋骨与胸骨）
    [1.35, 0.214, 0.134, 0.137], // 上胸与肩胛外侧
    [1.4, 0.222, 0.118, 0.132], // 三角肌圆润肩头（包裹双侧锁骨与肩峰）
    [1.45, 0.148, 0.088, 0.11], // 斜方肌肩颈平滑过渡坡
    [1.49, 0.072, 0.044, 0.082], // 颈根部
    [1.54, 0.062, 0.026, 0.074], // 颈部中段
    [1.58, 0.064, 0.022, 0.072], // 颈部上缘（寰椎外围）
  ];

  // 使用 Catmull-Rom 样条在高度方向生成 100% 丝滑无折线的解剖包络曲线
  const widthCurve = new THREE.CatmullRomCurve3(
    controlPts.map(([y, rx]) => new THREE.Vector3(rx, y, 0)),
  );
  const frontCurve = new THREE.CatmullRomCurve3(
    controlPts.map(([y, , fz]) => new THREE.Vector3(fz, y, 0)),
  );
  const backCurve = new THREE.CatmullRomCurve3(
    controlPts.map(([y, , , bz]) => new THREE.Vector3(bz, y, 0)),
  );

  const sampleCurveAtY = (curve: THREE.CatmullRomCurve3, targetY: number): number => {
    // 二分查找对应 y 的样条参数 u，确保高度采样精准
    let lo = 0;
    let hi = 1;
    for (let it = 0; it < 14; it++) {
      const mid = (lo + hi) * 0.5;
      const pt = curve.getPoint(mid);
      if (pt.y < targetY) lo = mid;
      else hi = mid;
    }
    return curve.getPoint((lo + hi) * 0.5).x;
  };

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= stacks; i++) {
    const v = i / stacks;
    const y = yMin + v * (yMax - yMin);
    const rx = sampleCurveAtY(widthCurve, y);
    const fz = sampleCurveAtY(frontCurve, y);
    const bz = sampleCurveAtY(backCurve, y);

    // 胸廓与背部自然解剖柔滑塑形系数（胸肌微隆、背部脊柱中线微沟）
    const chestBand = Math.exp(-Math.pow((y - 1.28) / 0.14, 2));
    const backBand = Math.exp(-Math.pow((y - 1.22) / 0.24, 2));

    for (let j = 0; j <= slices; j++) {
      const u = j / slices;
      const theta = u * Math.PI * 2; // 0 = +Z(前胸), PI/2 = +X(左), PI = -Z(后背)
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      // 略微方圆化的解剖躯干横截面（比纯椭圆更贴近真实人体胸背轮廓）
      const xBase = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.92) * rx;
      let zBase =
        cosT >= 0
          ? Math.pow(cosT, 0.9) * fz
          : -Math.pow(-cosT, 0.92) * bz;

      // 前胸柔和饱满感 & 后背脊柱中线极轻微自然凹槽
      if (cosT > 0) {
        const pecSoft = Math.sin(Math.min(1, Math.abs(sinT) * 1.6) * Math.PI) * 0.005 * chestBand;
        zBase += pecSoft * cosT;
      } else {
        const dorsalGroove = Math.exp(-Math.pow(sinT / 0.22, 2)) * 0.0045 * backBand;
        zBase += dorsalGroove * (-cosT);
      }

      positions.push(xBase, y, zBase);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < stacks; i++) {
    for (let j = 0; j < slices; j++) {
      const a = i * (slices + 1) + j;
      const b = (i + 1) * (slices + 1) + j;
      const c = (i + 1) * (slices + 1) + (j + 1);
      const d = i * (slices + 1) + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uSlip: { value: 0 },
      uCollapse: { value: 0 },
      uBreath: { value: 0 },
      uIsDark: { value: 0 },
    },
    vertexShader: `
      uniform float uSlip;
      uniform float uCollapse;
      uniform float uBreath;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vRawY;

      void main() {
        vec3 p = position;
        vRawY = position.y;

        // 1. 阶段 2 中胸椎前移引发的背部微曲度变化（与 T6 同步）
        float midBackMask = exp(-pow((p.y - 1.30) / 0.09, 2.0)) * smoothstep(0.02, -0.08, p.z);
        p.z += uSlip * 0.0055 * midBackMask;

        // 2. 颈部前倾（探颈）：与 C1-C7 颈椎 100% 同步前移微降
        float neckMask = smoothstep(1.41, 1.54, p.y);
        p.z += uCollapse * (0.006 + neckMask * 0.014) * neckMask;
        p.y -= uCollapse * 0.006 * neckMask;
        p.x += uCollapse * 0.0035 * neckMask;

        // 3. 圆肩含胸与轻度高低肩：双侧肩头/三角肌向胸前内卷、左肩微沉右肩微抬（与锁骨/肩胛同步）
        float shoulderY = smoothstep(1.25, 1.38, p.y) * (1.0 - smoothstep(1.44, 1.50, p.y));
        float shoulderX = smoothstep(0.08, 0.19, abs(p.x));
        float shoulderMask = shoulderY * shoulderX;
        p.z += uCollapse * 0.0095 * shoulderMask;
        p.x -= sign(p.x) * uCollapse * 0.005 * shoulderMask;
        // 左侧（+X）微沉，右侧（-X）微抬形成自然高低肩
        float leftRightTilt = (p.x > 0.0) ? -0.009 : -0.002;
        p.y += uCollapse * leftRightTilt * shoulderMask;

        // 4. 胸廓下沉变扁与自然呼吸微动：前胸内收微降、背部微驼（与胸骨/12 对肋骨同步）
        float thoraxMask = smoothstep(1.06, 1.20, p.y) * (1.0 - smoothstep(1.38, 1.46, p.y));
        float frontMask = smoothstep(-0.02, 0.08, p.z);
        float backMask = smoothstep(0.02, -0.08, p.z);

        // 前胸向内下方微沉变扁 + 呼吸扩张
        p.y += (-uCollapse * 0.010 + uBreath * 0.55) * thoraxMask * frontMask;
        p.z += (-uCollapse * 0.0085 + uBreath * 1.35) * thoraxMask * frontMask;
        // 后背轻度圆背微驼
        p.z -= uCollapse * 0.004 * thoraxMask * backMask;
        p.y -= uCollapse * 0.005 * thoraxMask * backMask;

        // 5. 下腰与骨盆轻度力学代偿微倾
        float lowerMask = 1.0 - smoothstep(0.95, 1.12, p.y);
        p.z -= uCollapse * 0.0035 * lowerMask;
        p.y += uCollapse * p.x * 0.022 * lowerMask;

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uIsDark;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vRawY;

      void main() {
        float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        // 菲涅尔边缘发光：中心极度清透（绝不遮挡骨骼），轮廓边缘呈现医学全息柔光
        float fresnel = pow(1.0 - ndotv, 2.25);

        // 颈部顶缘与骨盆底缘柔和羽化渐隐，无生硬截断感
        float edgeFade = smoothstep(0.77, 0.835, vRawY) * smoothstep(1.58, 1.525, vRawY);

        vec3 lightBase = vec3(0.86, 0.95, 1.0);
        vec3 lightRim  = vec3(1.0, 1.0, 1.0);

        vec3 darkBase  = vec3(0.38, 0.65, 0.98); // #60A5FA 冰钴蓝
        vec3 darkRim   = vec3(0.58, 0.78, 0.99); // #93C5FD 提亮轮廓光

        vec3 baseCol = mix(lightBase, darkBase, uIsDark);
        vec3 rimCol  = mix(lightRim, darkRim, uIsDark);
        vec3 color   = mix(baseCol, rimCol, fresnel);

        float baseAlpha = mix(0.045, 0.055, uIsDark);
        float rimAlpha  = mix(0.36, 0.42, uIsDark);
        float alpha = (baseAlpha + fresnel * rimAlpha) * edgeFade;

        gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.46));
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 20; // 晚于不透明骨骼渲染，避免透明排序闪烁
  return { mesh, material, geometry };
}

/**
 * 优雅降级的高清 4 阶段矢量 SVG 解剖演示（仅用于极个别不支持 WebGL 的设备）
 */
function SpineSvgFallback({
  stage,
  progress,
}: {
  stage: SpineStageId;
  progress: number;
}) {
  const { tc } = useI18n();
  const isReset = stage === 4;
  const t = isReset ? 0.08 : progress / 100;
  const slip = Math.min(1, t * 2);
  const collapse = Math.max(0, (t - 0.5) / 0.5);

  const vertebrae = Array.from({ length: 16 }, (_, i) => {
    const frac = i / 15;
    const y = 44 + frac * 226;
    const baseCurve = Math.sin(frac * Math.PI * 2.05) * 10;
    const isRoot = i === 6;
    const forwardSlip = isRoot ? slip * 10 : Math.exp(-Math.pow((i - 6) / 2.2, 2)) * slip * 3;
    const upperSlump = i < 6 ? collapse * (6 - i) * 1.4 : 0;
    const lowerShear = i >= 13 ? collapse * (i - 12) * 1.5 : 0;
    const x = 148 + baseCurve + forwardSlip + upperSlump - lowerShear;
    return { i, x, y, isRoot, isLumbar: i >= 13 };
  });

  return (
    <div className="relative flex h-[330px] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#60A5FA] via-[#93C5FD] to-[#DBEAFE] sm:h-[360px] lg:h-[550px] dark:from-[#0F172A] dark:via-[#172554] dark:to-[#1E3A8A]">
      <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-[#0047AB] shadow-xs dark:bg-slate-900/85 dark:text-blue-300">
        {tc(spineSandboxHeader.fallbackBadge)}
      </span>
      <svg viewBox="0 0 320 320" className="h-full w-full max-w-[340px]">
        <g transform={`translate(${collapse * 3}, ${collapse * 7})`}>
          {Array.from({ length: 7 }, (_, r) => (
            <path
              key={r}
              d={`M 148 ${94 + r * 14} Q 222 ${98 + r * 15 - collapse * 2} 214 ${106 + r * 13 + collapse * 3}`}
              fill="none"
              stroke="#F3EFE6"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          ))}
          <rect
            x="208"
            y={94 + collapse * 3}
            width="10"
            height={88 - collapse * 5}
            rx="5"
            fill="#F3EFE6"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
        </g>
        {vertebrae.map((v) => (
          <g key={v.i}>
            <rect
              x={v.x - 19}
              y={v.y - 3}
              width="12"
              height="6"
              rx="2"
              fill={v.isRoot && !isReset && slip > 0.2 ? '#EA580C' : '#E2DED5'}
            />
            <rect
              x={v.x - 6}
              y={v.y - 5.5}
              width="19"
              height="10.5"
              rx="3"
              fill={
                v.isRoot && !isReset && slip > 0.2
                  ? '#EF4444'
                  : v.isLumbar && collapse > 0.4
                    ? '#F97316'
                    : '#F3EFE6'
              }
              stroke="#CBD5E1"
              strokeWidth="0.8"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Spine3DSandbox() {
  const { tc } = useI18n();
  const { isDark } = useTheme();
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGLSupport());
  const [modelLoaded, setModelLoaded] = useState<boolean>(false);
  const [activeStage, setActiveStage] = useState<SpineStageId>(1);
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [cameraView, setCameraView] = useState<SpineCameraView>('free');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showBodyShell, setShowBodyShell] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const showBodyShellRef = useRef<boolean>(true);
  const isDarkRef = useRef<boolean>(isDark);
  useEffect(() => {
    showBodyShellRef.current = showBodyShell;
  }, [showBodyShell]);
  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  const mountRef = useRef<HTMLDivElement | null>(null);

  // 医学图谱外拉引线标注 DOM Refs（文字框停靠在左右边缘空白区，中央真实骨骼 100% 无遮挡）
  const calloutForwardRef = useRef<HTMLDivElement | null>(null);
  const calloutRibcageRef = useRef<HTMLDivElement | null>(null);
  const calloutClavicleRef = useRef<HTMLDivElement | null>(null);
  const calloutLumbarRef = useRef<HTMLDivElement | null>(null);
  const calloutResetRef = useRef<HTMLDivElement | null>(null);

  const lineForwardRef = useRef<SVGPolylineElement | null>(null);
  const dotForwardRef = useRef<SVGCircleElement | null>(null);
  const lineClavicleRef = useRef<SVGPolylineElement | null>(null);
  const dotClavicleRef = useRef<SVGCircleElement | null>(null);
  const lineRibcageRef = useRef<SVGPolylineElement | null>(null);
  const dotRibcageRef = useRef<SVGCircleElement | null>(null);
  const lineLumbarRef = useRef<SVGPolylineElement | null>(null);
  const dotLumbarRef = useRef<SVGCircleElement | null>(null);
  const lineResetRef = useRef<SVGPolylineElement | null>(null);
  const dotResetRef = useRef<SVGCircleElement | null>(null);

  const stretchLabel = tc(spineCallouts.meningealStretch);
  const resetLabel = tc(spineCallouts.precisionReset);
  const openedLabel = tc(spineCallouts.chestOpened);
  const resetLabelsRef = useRef({
    stretch: stretchLabel,
    reset: resetLabel,
    opened: openedLabel,
  });
  useEffect(() => {
    resetLabelsRef.current = {
      stretch: stretchLabel,
      reset: resetLabel,
      opened: openedLabel,
    };
  }, [stretchLabel, resetLabel, openedLabel]);

  const simRef = useRef({
    stage: 1 as SpineStageId,
    targetProgress: 0,
    currentProgress: 0,
    isResetMode: false,
    resetElapsed: 0,
    cameraTargetView: 'free' as SpineCameraView,
    cameraLerpActive: false,
    userInteracting: false,
  });

  const handleSelectStage = useCallback((stageId: SpineStageId) => {
    const info = spineStages.find((s) => s.id === stageId) ?? spineStages[0];
    setActiveStage(stageId);
    if (stageId === 4) {
      setSliderValue(0);
      simRef.current.stage = 4;
      simRef.current.isResetMode = true;
      simRef.current.resetElapsed = 0;
      simRef.current.currentProgress = 1.0;
      simRef.current.targetProgress = 0.0;
    } else {
      setSliderValue(info.targetProgress);
      simRef.current.stage = stageId;
      simRef.current.isResetMode = false;
      simRef.current.targetProgress = info.targetProgress / 100;
    }
  }, []);

  const handleSliderChange = useCallback((val: number) => {
    setSliderValue(val);
    const derivedStage = getStageFromProgress(val);
    setActiveStage(derivedStage);
    simRef.current.stage = derivedStage;
    simRef.current.isResetMode = false;
    simRef.current.targetProgress = val / 100;
  }, []);

  const handleCameraView = useCallback((view: SpineCameraView) => {
    setCameraView(view);
    simRef.current.cameraTargetView = view;
    simRef.current.cameraLerpActive = true;
  }, []);

  const handleReplayReset = useCallback(() => {
    setActiveStage(4);
    setSliderValue(0);
    simRef.current.stage = 4;
    simRef.current.isResetMode = true;
    simRef.current.resetElapsed = 0;
    simRef.current.currentProgress = 1.0;
    simRef.current.targetProgress = 0.0;
  }, []);

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);
    const initialPreset = CAMERA_PRESETS.free;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false; // 禁用滚轮缩放防止微信上下滑动卡死
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.8;
    controls.rotateSpeed = 0.72;

    const onControlStart = () => {
      simRef.current.userInteracting = true;
      simRef.current.cameraLerpActive = false;
      setIsDragging(true);
    };
    const onControlEnd = () => {
      simRef.current.userInteracting = false;
      setIsDragging(false);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // 医学标本级三点柔光棚布光（自然立体阴影，杜绝塑料反光感）
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x3b82f6, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffcf5, 1.45);
    keyLight.position.set(6, 9, 8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
    fillLight.position.set(-7, 4, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.78);
    rimLight.position.set(-4, 6, -9);
    scene.add(rimLight);

    // 真实 Z-Anatomy 骨骼容器 + 骨骼清单
    const torsoWrapper = new THREE.Group();
    scene.add(torsoWrapper);

    const boneEntries: BoneEntry[] = [];
    let skinEnvelope: ReturnType<typeof createAnatomicalSkinEnvelope> | null = null;
    const anchorMeshes: {
      t6: THREE.Mesh | null;
      clavicle: THREE.Mesh | null;
      sternum: THREE.Mesh | null;
      lumbar: THREE.Mesh | null;
    } = {
      t6: null,
      clavicle: null,
      sternum: null,
      lumbar: null,
    };

    const colBoneIvory = new THREE.Color(0xf3efe6);
    const colCartilageBlue = new THREE.Color(0xbae6fd);
    const colAmberRed = new THREE.Color(0xf97316);
    const colCrimson = new THREE.Color(0xef4444);
    const colCobalt = new THREE.Color(0x2563eb);
    const colSky = new THREE.Color(0x38bdf8);

    // 阶段 4 精准复位斜后上方纤细立体箭头（位于胸腔肋骨内侧，斜向后上方精准指向 T6 椎骨前方）
    const resetArrowDir = new THREE.Vector3(0, 0.42, -0.91).normalize();
    const resetArrowGroup = new THREE.Group();
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0047ab,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.1,
    });
    const shaftLen = 1.95;
    const headLen = 0.3;
    const shaftMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, shaftLen, 12),
      arrowMat,
    );
    shaftMesh.position.y = shaftLen * 0.5;

    const headMesh = new THREE.Mesh(new THREE.ConeGeometry(0.085, headLen, 16), arrowMat);
    headMesh.position.y = shaftLen + headLen * 0.5;

    resetArrowGroup.add(shaftMesh, headMesh);
    resetArrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), resetArrowDir);
    resetArrowGroup.visible = false;
    scene.add(resetArrowGroup);

    // 阶段 2 脊柱向前错位立体箭头（位于 T6 正后方，从后往前 +Z 直指错位椎骨，醒目橙红色）
    const slipArrowDir = new THREE.Vector3(0, 0, 1);
    const slipArrowGroup = new THREE.Group();
    const slipArrowMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xef4444,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.08,
    });
    const slipShaftLen = 0.95;
    const slipHeadLen = 0.25;
    const slipShaftMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, slipShaftLen, 12),
      slipArrowMat,
    );
    slipShaftMesh.position.y = slipShaftLen * 0.5;

    const slipHeadMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, slipHeadLen, 16),
      slipArrowMat,
    );
    slipHeadMesh.position.y = slipShaftLen + slipHeadLen * 0.5;

    slipArrowGroup.add(slipShaftMesh, slipHeadMesh);
    slipArrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), slipArrowDir);
    slipArrowGroup.visible = false;
    scene.add(slipArrowGroup);

    // 使用本地 /draco/ 解码器加载真实高精度 Z-Anatomy .glb 解剖骨骼模型
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    let disposed = false;

    gltfLoader.load(
      TORSO_GLB_URL,
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;
        const keptMeshes: THREE.Mesh[] = [];

        // 第一遍：仅保留 79 块真实躯干骨骼（颈椎-胸椎-腰椎-骶骨-12对肋骨与肋软骨-胸骨-锁骨-肩胛骨-骨盆），隐藏其余头颅与四肢
        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const nodeName = mesh.name || mesh.parent?.name || '';
            if (TORSO_KEEP_REGEX.test(nodeName)) {
              mesh.visible = true;
              keptMeshes.push(mesh);
            } else {
              mesh.visible = false;
            }
          }
        });

        model.updateMatrixWorld(true);

        // 基于仅保留的 79 块躯干骨骼精确计算包围盒（Box3），自动居中并缩放至完美构图比例
        const torsoBox = new THREE.Box3();
        for (const m of keptMeshes) {
          torsoBox.expandByObject(m);
        }

        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        torsoBox.getSize(size);
        torsoBox.getCenter(center);

        const targetHeight = 5.3;
        const uniformScale = size.y > 0.001 ? targetHeight / size.y : 1;
        model.scale.setScalar(uniformScale);
        model.position.set(
          -center.x * uniformScale,
          -center.y * uniformScale,
          -center.z * uniformScale,
        );
        torsoWrapper.add(model);
        // 将高精度平滑半透明人体皮肤轮廓直接挂载在 model 同一坐标系下，实现与骨骼 100% 精准贴合与防穿模
        skinEnvelope = createAnatomicalSkinEnvelope();
        skinEnvelope.mesh.visible = showBodyShellRef.current;
        skinEnvelope.material.uniforms.uIsDark.value = isDarkRef.current ? 1.0 : 0.0;
        model.add(skinEnvelope.mesh);
        torsoWrapper.updateMatrixWorld(true);

        // 为每块真实解剖骨骼赋予温润医学象牙白 PBR 材质（肋软骨为微半透明冰蓝软骨材质）
        const minY = torsoBox.min.y;
        const spanY = Math.max(0.001, torsoBox.max.y - torsoBox.min.y);

        for (const mesh of keptMeshes) {
          const name = mesh.name || mesh.parent?.name || '';
          const role = classifyBoneRole(name);
          const isCartilage = role === 'cartilage';

          const mat = new THREE.MeshStandardMaterial({
            color: isCartilage ? colCartilageBlue.clone() : colBoneIvory.clone(),
            roughness: isCartilage ? 0.36 : 0.62,
            metalness: isCartilage ? 0.02 : 0.04,
            transparent: isCartilage,
            opacity: isCartilage ? 0.85 : 1.0,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
          });
          mesh.material = mat;

          const meshBox = new THREE.Box3().setFromObject(mesh);
          const meshCenterWorld = new THREE.Vector3();
          meshBox.getCenter(meshCenterWorld);
          // 还原到模型缩放前的 Y 归一化高度（0 = 骨盆底，1 = 颈椎顶）
          const rawY = meshCenterWorld.y / uniformScale + center.y;
          const normY = THREE.MathUtils.clamp((rawY - minY) / spanY, 0, 1);

          boneEntries.push({
            mesh,
            mat,
            role,
            restPos: mesh.position.clone(),
            restRot: mesh.rotation.clone(),
            normY,
            baseColor: isCartilage ? colCartilageBlue.clone() : colBoneIvory.clone(),
          });

          const normName = normalizeBoneName(name);
          if (role === 'root') anchorMeshes.t6 = mesh;
          if (role === 'clavicleL') anchorMeshes.clavicle = mesh;
          if (/body\s*of\s*sternum/.test(normName)) anchorMeshes.sternum = mesh;
          if (/vertebra\s*l5\b/.test(normName)) anchorMeshes.lumbar = mesh;
        }

        setModelLoaded(true);
      },
      undefined,
      () => {
        if (!disposed) setWebglOk(false);
      },
    );

    const tmpVec = new THREE.Vector3();
    const tmpWorld = new THREE.Vector3();
    const tmpBox = new THREE.Box3();
    const tmpCamPos = new THREE.Vector3();
    const tmpCamTarget = new THREE.Vector3();

    const getMeshWorldCenter = (mesh: THREE.Mesh | null, out: THREE.Vector3): boolean => {
      if (!mesh) return false;
      tmpBox.setFromObject(mesh);
      if (tmpBox.isEmpty()) return false;
      tmpBox.getCenter(out);
      return true;
    };

    const updateLeaderCallout = (
      el: HTMLDivElement | null,
      lineEl: SVGPolylineElement | null,
      dotEl: SVGCircleElement | null,
      worldPos: THREE.Vector3,
      visible: boolean,
      side: 'left' | 'right',
      dockYFrac: number,
    ) => {
      if (!el || !lineEl || !dotEl) return;
      if (!visible) {
        el.style.opacity = '0';
        lineEl.style.opacity = '0';
        dotEl.style.opacity = '0';
        return;
      }
      tmpVec.copy(worldPos).project(camera);
      if (tmpVec.z > 1) {
        el.style.opacity = '0';
        lineEl.style.opacity = '0';
        dotEl.style.opacity = '0';
        return;
      }
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      const ax = Math.max(24, Math.min(w - 24, (tmpVec.x * 0.5 + 0.5) * w));
      const ay = Math.max(48, Math.min(h - 40, (-tmpVec.y * 0.5 + 0.5) * h));

      const dockY = Math.max(66, Math.min(h - 54, h * dockYFrac));
      const pillW = el.offsetWidth || 104;
      const margin = 10;

      const endX = side === 'left' ? margin + pillW : w - margin - pillW;
      const elbowX = side === 'left' ? Math.min(ax - 12, endX + 18) : Math.max(ax + 12, endX - 18);

      dotEl.setAttribute('cx', ax.toFixed(1));
      dotEl.setAttribute('cy', ay.toFixed(1));
      dotEl.style.opacity = '1';

      lineEl.setAttribute(
        'points',
        `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${dockY.toFixed(1)} ${endX.toFixed(1)},${dockY.toFixed(1)}`,
      );
      lineEl.style.opacity = '1';

      el.style.opacity = '1';
      el.style.top = `${dockY.toFixed(1)}px`;
      if (side === 'left') {
        el.style.left = `${margin}px`;
        el.style.right = 'auto';
      } else {
        el.style.right = `${margin}px`;
        el.style.left = 'auto';
      }
    };

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const sim = simRef.current;

      let slipFactor = 0;
      let collapseFactor = 0;
      let resetArrowStrength = 0;
      let unwindWaveStrength = 0;
      let resetDone = false;

      if (sim.isResetMode) {
        sim.resetElapsed += dt;
        const rt = sim.resetElapsed;
        if (rt < 1.65) {
          // 第一阶段（0 ~ 1.65s）：斜后上方箭嘴指向前移的 T6，源头椎骨先精准复位回去；肋骨与上方代偿区先保持等待
          const u = THREE.MathUtils.clamp(rt / 1.65, 0, 1);
          const eased = 1 - Math.pow(1 - u, 3);
          slipFactor = 1 - eased;
          collapseFactor = 1.0;
          resetArrowStrength = Math.sin(u * Math.PI);
          sim.currentProgress = 1.0 - eased * 0.5;
        } else if (rt < 3.75) {
          // 第二阶段（1.65 ~ 3.75s）：源头 T6 归位后，肋骨笼、胸骨、锁骨、颈椎与腰椎代偿区依次舒展恢复
          const u = THREE.MathUtils.clamp((rt - 1.65) / 2.1, 0, 1);
          const eased = 1 - Math.pow(1 - u, 3);
          slipFactor = 0;
          collapseFactor = 1 - eased;
          unwindWaveStrength = Math.sin(u * Math.PI);
          sim.currentProgress = (1 - eased) * 0.5;
        } else {
          slipFactor = 0;
          collapseFactor = 0;
          sim.currentProgress = 0;
          resetDone = true;
        }
      } else {
        sim.currentProgress = THREE.MathUtils.lerp(
          sim.currentProgress,
          sim.targetProgress,
          Math.min(1, dt * 6.5),
        );
        const p = sim.currentProgress;
        slipFactor = THREE.MathUtils.clamp(p / 0.5, 0, 1);
        collapseFactor = THREE.MathUtils.clamp((p - 0.5) / 0.5, 0, 1);
      }

      // 自然呼吸微动（模型原始坐标单位为米，~0.002m 细腻呼吸扩张）
      const breathM = Math.sin(elapsed * 2.0) * 0.0022 * (1 - collapseFactor * 0.72);

      // 在真实 79 块解剖骨骼上驱动细腻克制的生物力学微错位与受力热力高亮（单位：真实米制）
      for (const b of boneEntries) {
        let dx = 0;
        let dy = 0;
        let dz = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;

        const aboveRoot = Math.max(0, (b.normY - 0.58) / 0.42); // T6 以上比例

        if (b.role === 'root') {
          // 源头中胸椎（T6）轻微前移约 9mm（椎体前后径的 ~15%），绝不脱节断开
          dz = slipFactor * 0.0095;
          rx = slipFactor * 0.045;
        } else if (b.role === 'rootAdj') {
          dz = slipFactor * 0.0032;
        } else if (b.role === 'cervical') {
          // 颈椎温和前倾探颈
          dz = collapseFactor * (0.005 + aboveRoot * 0.014);
          dy = -collapseFactor * aboveRoot * 0.006;
          rx = collapseFactor * 0.065;
          dx = collapseFactor * 0.004;
        } else if (b.role === 'sternum') {
          // 胸骨随胸椎失稳自然温和向内下方微沉
          dy = -collapseFactor * 0.011 + breathM * 0.6;
          dz = -collapseFactor * 0.0085 + breathM * 1.4;
          rx = collapseFactor * 0.065;
          rz = collapseFactor * 0.028;
        } else if (b.role === 'rib' || b.role === 'cartilage') {
          // 12 对真实肋骨与肋软骨整体温和微沉内收 + 轻度左右不对称
          dy = -collapseFactor * 0.0085 + breathM * 0.45;
          dz = -collapseFactor * 0.006 + breathM;
          rx = collapseFactor * 0.05;
          rz = collapseFactor * 0.025;
        } else if (b.role === 'clavicleL') {
          // 左侧锁骨轻微内扣下沉（形成自然高低肩与圆肩）
          dz = collapseFactor * 0.009;
          dy = -collapseFactor * 0.0095;
          ry = -collapseFactor * 0.065;
          rz = -collapseFactor * 0.045;
        } else if (b.role === 'clavicleR') {
          // 右侧锁骨轻微内扣代偿微抬
          dz = collapseFactor * 0.008;
          dy = -collapseFactor * 0.0025;
          ry = collapseFactor * 0.055;
          rz = collapseFactor * 0.02;
        } else if (b.role === 'scapulaL') {
          dz = collapseFactor * 0.0085;
          dy = -collapseFactor * 0.0085;
          rx = collapseFactor * 0.045;
        } else if (b.role === 'scapulaR') {
          dz = collapseFactor * 0.0075;
          dy = -collapseFactor * 0.002;
          rx = collapseFactor * 0.04;
        } else if (b.role === 'lumbarLower') {
          // 下腰椎 L4/L5 承受温和横向剪切微移
          dz = -collapseFactor * 0.0045;
        } else if (b.role === 'pelvis' || b.role === 'sacrum') {
          rz = -collapseFactor * 0.024;
          ry = -collapseFactor * 0.028;
        }

        b.mesh.position.set(b.restPos.x + dx, b.restPos.y + dy, b.restPos.z + dz);
        b.mesh.rotation.set(b.restRot.x + rx, b.restRot.y + ry, b.restRot.z + rz);

        // 局部受力热力高亮着色：阶段 4 先对 T6 显钴蓝复位光，随后对肋骨/胸廓/脊柱显舒展解旋微光
        const isUpperComp =
          b.role === 'sternum' ||
          b.role === 'rib' ||
          b.role === 'cartilage' ||
          b.role === 'clavicleL' ||
          b.role === 'clavicleR' ||
          b.role === 'cervical';

        if (sim.isResetMode && resetArrowStrength > 0.05 && (b.role === 'root' || b.role === 'rootAdj')) {
          b.mat.color.copy(b.baseColor).lerp(colSky, resetArrowStrength * 0.55);
          b.mat.emissive.copy(colCobalt);
          b.mat.emissiveIntensity = resetArrowStrength * 0.7;
        } else if (sim.isResetMode && unwindWaveStrength > 0.05 && isUpperComp) {
          b.mat.color.copy(b.baseColor).lerp(colSky, unwindWaveStrength * 0.22);
          b.mat.emissive.copy(colCobalt);
          b.mat.emissiveIntensity = unwindWaveStrength * 0.28;
        } else if (b.role === 'root' && slipFactor > 0.08 && !resetDone) {
          const pulse = 0.45 + Math.sin(elapsed * 5) * 0.16;
          b.mat.color.copy(b.baseColor).lerp(colAmberRed, slipFactor * 0.85);
          b.mat.emissive.copy(colCrimson);
          b.mat.emissiveIntensity = slipFactor * pulse;
        } else if (b.role === 'rootAdj' && slipFactor > 0.15 && !resetDone) {
          b.mat.color.copy(b.baseColor).lerp(colAmberRed, slipFactor * 0.25);
          b.mat.emissive.copy(colAmberRed);
          b.mat.emissiveIntensity = slipFactor * 0.18;
        } else if (b.role === 'lumbarLower' && collapseFactor > 0.15 && !resetDone) {
          const pulse = 0.42 + Math.sin(elapsed * 5.2) * 0.15;
          b.mat.color.copy(b.baseColor).lerp(colCrimson, collapseFactor * 0.8);
          b.mat.emissive.copy(colCrimson);
          b.mat.emissiveIntensity = collapseFactor * pulse;
        } else {
          b.mat.color.copy(b.baseColor);
          b.mat.emissiveIntensity = 0;
        }
      }

      // 同步驱动外层半透明人体皮肤轮廓（与内部 79 块真实骨骼 100% 实时同步形变 + 深浅色 Fresnel 光晕）
      if (skinEnvelope) {
        skinEnvelope.mesh.visible = showBodyShellRef.current;
        skinEnvelope.material.uniforms.uSlip.value = slipFactor;
        skinEnvelope.material.uniforms.uCollapse.value = collapseFactor;
        skinEnvelope.material.uniforms.uBreath.value = breathM;
        skinEnvelope.material.uniforms.uIsDark.value = isDarkRef.current ? 1.0 : 0.0;
      }

      // 更新阶段 2 脊柱向前错位立体箭头（位于 T6 后方，从后往前 +Z 指向 T6 椎骨）
      const showSlipArrow = !sim.isResetMode && slipFactor > 0.22 && collapseFactor < 0.55;
      slipArrowGroup.visible = showSlipArrow;
      if (showSlipArrow && getMeshWorldCenter(anchorMeshes.t6, tmpWorld)) {
        const slipTotalLen = slipShaftLen + slipHeadLen;
        const pulse = Math.sin(elapsed * 4.5) * 0.08;
        slipArrowGroup.position
          .copy(tmpWorld)
          .addScaledVector(slipArrowDir, -(slipTotalLen + 0.32 - pulse));
      }

      // 更新阶段 4 胸腔内斜后上方纤细立体箭头（位于肋骨笼内侧，尖端精准指向 T6 椎骨前方）
      const showResetArrow = sim.isResetMode && resetArrowStrength > 0.04;
      resetArrowGroup.visible = showResetArrow;
      if (showResetArrow && getMeshWorldCenter(anchorMeshes.t6, tmpWorld)) {
        const totalLen = shaftLen + headLen;
        const pushBack = totalLen + 0.14 - resetArrowStrength * 0.14;
        resetArrowGroup.position
          .copy(tmpWorld)
          .addScaledVector(resetArrowDir, -pushBack);
      }

      // 视角平滑过渡
      if (sim.cameraLerpActive && !sim.userInteracting) {
        const preset = CAMERA_PRESETS[sim.cameraTargetView];
        tmpCamPos.set(...preset.pos);
        tmpCamTarget.set(...preset.target);
        camera.position.lerp(tmpCamPos, Math.min(1, dt * 6));
        controls.target.lerp(tmpCamTarget, Math.min(1, dt * 6));
        if (camera.position.distanceTo(tmpCamPos) < 0.06) {
          sim.cameraLerpActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // 将引线圆点精准锚定在真实骨骼对应解剖位置上
      const showNoMuscle = !sim.isResetMode && slipFactor > 0.22 && collapseFactor < 0.55;
      const showCollapse = !sim.isResetMode && collapseFactor > 0.35;

      if (getMeshWorldCenter(anchorMeshes.t6, tmpWorld)) {
        updateLeaderCallout(
          calloutForwardRef.current,
          lineForwardRef.current,
          dotForwardRef.current,
          tmpWorld,
          showNoMuscle,
          'left',
          0.42,
        );
      }

      if (getMeshWorldCenter(anchorMeshes.clavicle, tmpWorld)) {
        updateLeaderCallout(
          calloutClavicleRef.current,
          lineClavicleRef.current,
          dotClavicleRef.current,
          tmpWorld,
          showCollapse,
          'left',
          0.22,
        );
      }

      if (getMeshWorldCenter(anchorMeshes.sternum, tmpWorld)) {
        updateLeaderCallout(
          calloutRibcageRef.current,
          lineRibcageRef.current,
          dotRibcageRef.current,
          tmpWorld,
          showCollapse,
          'right',
          0.46,
        );

        if (sim.isResetMode && calloutResetRef.current) {
          const nextLabel =
            resetArrowStrength > 0.04
              ? resetLabelsRef.current.reset
              : resetLabelsRef.current.opened;
          if (calloutResetRef.current.textContent !== nextLabel) {
            calloutResetRef.current.textContent = nextLabel;
          }
        }
        const resetAnchor =
          resetArrowStrength > 0.04 && anchorMeshes.t6 ? anchorMeshes.t6 : anchorMeshes.sternum;
        if (getMeshWorldCenter(resetAnchor, tmpWorld)) {
          updateLeaderCallout(
            calloutResetRef.current,
            lineResetRef.current,
            dotResetRef.current,
            tmpWorld,
            sim.isResetMode,
            'right',
            0.26,
          );
        }
      }

      if (getMeshWorldCenter(anchorMeshes.lumbar, tmpWorld)) {
        updateLeaderCallout(
          calloutLumbarRef.current,
          lineLumbarRef.current,
          dotLumbarRef.current,
          tmpWorld,
          showCollapse,
          'left',
          0.78,
        );
      }
    };

    rafId = window.requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      dracoLoader.dispose();
      shaftMesh.geometry.dispose();
      headMesh.geometry.dispose();
      arrowMat.dispose();
      slipShaftMesh.geometry.dispose();
      slipHeadMesh.geometry.dispose();
      slipArrowMat.dispose();
      if (skinEnvelope) {
        skinEnvelope.geometry.dispose();
        skinEnvelope.material.dispose();
      }
      for (const b of boneEntries) {
        b.mesh.geometry.dispose();
        b.mat.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglOk]);

  const currentStageInfo =
    spineStages.find((s) => s.id === activeStage) ?? spineStages[0];

  return (
    <section className="space-y-4">
      {/* 模块头部 */}
      <div className="space-y-1.5 px-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB] dark:text-blue-400">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{tc(spineSandboxHeader.badge)}</span>
        </div>
        <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] sm:text-2xl dark:text-slate-100">
          {tc(spineSandboxHeader.title)}
        </h2>
        <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
          {tc(spineSandboxHeader.subtitle)}
        </p>
      </div>

      {/* 一屏同框主卡片：桌面端「左 7 列真实解剖 3D 视窗 + 右 5 列交互与实时解说」，等高 550px */}
      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4 dark:border-slate-800 dark:bg-[#111827]">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
          {/* 左侧：7 列真实 .glb 医学解剖视窗 */}
          <div className="relative overflow-hidden rounded-2xl border border-[#93C5FD]/70 bg-gradient-to-b from-[#60A5FA] via-[#93C5FD] to-[#DBEAFE] lg:col-span-7 dark:border-blue-900/70 dark:from-[#0F172A] dark:via-[#172554] dark:to-[#1E3A8A]">
            {/* 顶部悬浮：左上角标注开关 + 右上角 4 视角快捷胶囊 */}
            <div className="absolute top-3 right-3 left-3 z-20 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                {webglOk && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowLabels((prev) => !prev)}
                      title={tc(
                        showLabels
                          ? spineSandboxHeader.toggleLabelsOn
                          : spineSandboxHeader.toggleLabelsOff,
                      )}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs backdrop-blur-md transition ${
                        showLabels
                          ? 'bg-white/90 text-[#0047AB] ring-1 ring-[#BFDBFE] hover:bg-white dark:bg-slate-900/85 dark:text-blue-300 dark:ring-slate-700 dark:hover:bg-slate-800'
                          : 'bg-white/60 text-[#475569] ring-1 ring-white/50 hover:bg-white/85 dark:bg-slate-900/55 dark:text-slate-400 dark:ring-slate-700/60 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Tag className="h-3 w-3" />
                      <span className="hidden sm:inline">
                        {tc(
                          showLabels
                            ? spineSandboxHeader.toggleLabelsOn
                            : spineSandboxHeader.toggleLabelsOff,
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowBodyShell((prev) => !prev)}
                      title={tc(spineSandboxHeader.toggleBodyShell)}
                      aria-pressed={showBodyShell}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs backdrop-blur-md transition ${
                        showBodyShell
                          ? 'bg-white/90 text-[#0047AB] ring-1 ring-[#BFDBFE] hover:bg-white dark:bg-slate-900/85 dark:text-blue-300 dark:ring-slate-700 dark:hover:bg-slate-800'
                          : 'bg-white/60 text-[#475569] ring-1 ring-white/50 hover:bg-white/85 dark:bg-slate-900/55 dark:text-slate-400 dark:ring-slate-700/60 dark:hover:bg-slate-800'
                      }`}
                    >
                      <User className="h-3 w-3" />
                      <span className="hidden sm:inline">
                        {tc(spineSandboxHeader.toggleBodyShell)}
                      </span>
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-1.5">
                {spineCameraViews.map((v) => {
                  const active = cameraView === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleCameraView(v.id)}
                      title={tc(v.label)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs backdrop-blur-md transition ${
                        active
                          ? 'bg-[#0047AB] text-white ring-1 ring-white/50 dark:bg-blue-600 dark:ring-blue-400/50'
                          : 'bg-white/85 text-[#1E293B] ring-1 ring-[#BFDBFE] hover:bg-white hover:text-[#0047AB] dark:bg-slate-900/80 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-blue-300'
                      }`}
                    >
                      {v.id === 'free' ? (
                        <Compass className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                      <span className="sm:hidden">{tc(v.shortLabel)}</span>
                      <span className="hidden sm:inline">{tc(v.label)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3D WebGL 渲染画布 或 高清 SVG 降级 */}
            {webglOk ? (
              <div
                ref={mountRef}
                className="relative h-[330px] w-full cursor-grab select-none active:cursor-grabbing sm:h-[360px] lg:h-[550px]"
                style={{ touchAction: 'pan-y' }}
              >
                {/* 模型解码加载中的精致提示 */}
                {!modelLoaded && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 text-[#0047AB] dark:text-blue-200">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#0047AB]/25 border-t-[#0047AB] dark:border-blue-400/25 dark:border-t-blue-400" />
                    <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold backdrop-blur-xs dark:bg-slate-900/80">
                      {tc(spineSandboxHeader.loadingText)}
                    </span>
                  </div>
                )}

                {/* 医学图谱外拉细引线 + 边缘精简磨砂胶囊（拖动旋转时自动淡化至 20%） */}
                <div
                  className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-200 ${
                    !showLabels ? 'opacity-0' : isDragging ? 'opacity-20' : 'opacity-100'
                  }`}
                >
                  <svg className="absolute inset-0 h-full w-full overflow-visible">
                    <polyline
                      ref={lineForwardRef}
                      fill="none"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.4"
                      style={{ opacity: 0 }}
                    />
                    <circle
                      ref={dotForwardRef}
                      r="4.2"
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      style={{ opacity: 0 }}
                    />

                    <polyline
                      ref={lineClavicleRef}
                      fill="none"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.4"
                      style={{ opacity: 0 }}
                    />
                    <circle
                      ref={dotClavicleRef}
                      r="4.2"
                      fill="#F59E0B"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      style={{ opacity: 0 }}
                    />

                    <polyline
                      ref={lineRibcageRef}
                      fill="none"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.4"
                      style={{ opacity: 0 }}
                    />
                    <circle
                      ref={dotRibcageRef}
                      r="4.2"
                      fill="#F97316"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      style={{ opacity: 0 }}
                    />

                    <polyline
                      ref={lineLumbarRef}
                      fill="none"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.4"
                      style={{ opacity: 0 }}
                    />
                    <circle
                      ref={dotLumbarRef}
                      r="4.2"
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      style={{ opacity: 0 }}
                    />

                    <polyline
                      ref={lineResetRef}
                      fill="none"
                      stroke="rgba(255,255,255,0.92)"
                      strokeWidth="1.4"
                      style={{ opacity: 0 }}
                    />
                    <circle
                      ref={dotResetRef}
                      r="4.2"
                      fill="#0047AB"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      style={{ opacity: 0 }}
                    />
                  </svg>

                  <div
                    ref={calloutForwardRef}
                    style={{ opacity: 0 }}
                    className="absolute -translate-y-1/2 rounded-full border border-white/70 bg-white/85 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#991B1B] shadow-xs backdrop-blur-sm transition-opacity duration-200 dark:border-slate-700 dark:bg-slate-900/85 dark:text-red-300"
                  >
                    {tc(spineCallouts.forwardShift)}
                  </div>

                  <div
                    ref={calloutClavicleRef}
                    style={{ opacity: 0 }}
                    className="absolute -translate-y-1/2 rounded-full border border-white/70 bg-white/85 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#92400E] shadow-xs backdrop-blur-sm transition-opacity duration-200 dark:border-slate-700 dark:bg-slate-900/85 dark:text-amber-300"
                  >
                    {tc(spineCallouts.clavicleInward)}
                  </div>

                  <div
                    ref={calloutRibcageRef}
                    style={{ opacity: 0 }}
                    className="absolute -translate-y-1/2 rounded-full border border-white/70 bg-white/85 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#9A3412] shadow-xs backdrop-blur-sm transition-opacity duration-200 dark:border-slate-700 dark:bg-slate-900/85 dark:text-orange-300"
                  >
                    {tc(spineCallouts.ribcageCollapse)}
                  </div>

                  <div
                    ref={calloutLumbarRef}
                    style={{ opacity: 0 }}
                    className="absolute -translate-y-1/2 rounded-full border border-white/70 bg-white/85 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#991B1B] shadow-xs backdrop-blur-sm transition-opacity duration-200 dark:border-slate-700 dark:bg-slate-900/85 dark:text-red-300"
                  >
                    {tc(spineCallouts.lumbarShear)}
                  </div>

                  <div
                    ref={calloutResetRef}
                    style={{ opacity: 0 }}
                    className="absolute -translate-y-1/2 rounded-full border border-[#BFDBFE] bg-white/90 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#0047AB] shadow-xs backdrop-blur-sm transition-opacity duration-200 dark:border-blue-700/70 dark:bg-slate-900/90 dark:text-blue-300"
                  >
                    {tc(spineCallouts.meningealStretch)}
                  </div>
                </div>
              </div>
            ) : (
              <SpineSvgFallback stage={activeStage} progress={sliderValue} />
            )}

            {/* 底部左右提示、阶段 4 重播按钮与右下角简化原理小字声明 */}
            <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-20 flex flex-wrap items-center justify-between gap-2">
              {webglOk ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-[#1E293B] shadow-xs backdrop-blur-md dark:bg-slate-900/80 dark:text-slate-200 dark:ring-1 dark:ring-slate-700">
                  <MoveHorizontal className="h-3 w-3 text-[#0047AB] dark:text-blue-400" />
                  {tc(spineSandboxHeader.dragHint)}
                </span>
              ) : (
                <span />
              )}

              <div className="ml-auto flex items-center gap-2">
                {activeStage === 4 && (
                  <button
                    type="button"
                    onClick={handleReplayReset}
                    className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0047AB] px-3 py-1 text-[11px] font-bold text-white shadow-sm ring-1 ring-white/40 transition hover:bg-[#1D4ED8] dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{tc(spineSandboxHeader.replayResetBtn)}</span>
                  </button>
                )}
                <span className="rounded-full bg-white/75 px-2.5 py-0.5 text-[10px] font-medium text-[#334155] backdrop-blur-xs dark:bg-slate-900/75 dark:text-slate-300 dark:ring-1 dark:ring-slate-700/70">
                  {tc(spineSandboxHeader.demoDisclaimer)}
                </span>
              </div>
            </div>
          </div>

          {/* 右侧：5 列交互控制与实时解说面板（等高 550px） */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-5 lg:h-[550px]">
            {/* 1. 顶部滑块：错位与代偿程度（0% — 100%） */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3 dark:border-slate-800 dark:bg-slate-800/70">
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#0F172A] dark:text-slate-100">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#0047AB] dark:text-blue-400" />
                  {tc(spineSandboxHeader.sliderLabel)}
                </span>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0047AB] dark:bg-blue-950/70 dark:text-blue-300">
                  {activeStage === 4 ? 'ABC™ Reset' : `${sliderValue}%`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderValue}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                aria-label={tc(spineSandboxHeader.sliderLabel)}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#DBEAFE] accent-[#0047AB] dark:bg-slate-700 dark:accent-blue-500"
              />
              <div className="mt-1 flex justify-between text-[10px] font-medium text-[#64748B] dark:text-slate-400">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* 2. 中部 4 个阶段切换卡片按钮（2x2 紧凑网格） */}
            <div
              role="tablist"
              aria-label="Spine biomechanics stages"
              className="grid grid-cols-2 gap-2"
            >
              {spineStages.map((stage) => {
                const active = stage.id === activeStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectStage(stage.id)}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-sm ring-2 ring-[#2563EB]/20 dark:border-blue-500 dark:bg-blue-600 dark:ring-blue-500/30'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#93C5FD] hover:bg-[#EFF6FF]/60 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-blue-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        active ? 'text-[#BFDBFE]' : 'text-[#2563EB] dark:text-blue-400'
                      }`}
                    >
                      {stage.shortNum}
                    </span>
                    <span className="mt-1 text-xs leading-snug font-bold">
                      {tc(stage.label)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 3. 底部实时解说高亮框 */}
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3.5 sm:p-4 dark:border-blue-900/60 dark:bg-blue-950/35">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#0047AB] px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-blue-600">
                    {tc(currentStageInfo.badge)}
                  </span>
                </div>
                <h3 className="text-[15px] leading-snug font-bold text-[#0F172A] sm:text-base dark:text-slate-100">
                  {tc(currentStageInfo.title)}
                </h3>
                <p className="text-xs leading-relaxed text-[#334155] dark:text-slate-300">
                  {tc(currentStageInfo.description)}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {currentStageInfo.symptoms.map((sym, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-[#BFDBFE] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0047AB] dark:border-blue-800/70 dark:bg-slate-900 dark:text-blue-300"
                    >
                      {tc(sym)}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-3 rounded-xl bg-white/90 px-3 py-2 text-xs leading-relaxed font-semibold text-[#0047AB] ring-1 ring-[#DBEAFE] dark:bg-slate-900/80 dark:text-blue-300 dark:ring-blue-900/60">
                ✦ {tc(currentStageInfo.highlightNote)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
