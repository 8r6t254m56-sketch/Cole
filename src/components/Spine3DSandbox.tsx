import {
  Compass,
  Eye,
  MoveHorizontal,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  spineCallouts,
  spineCameraViews,
  spineSandboxHeader,
  spineStages,
  type SpineCameraView,
  type SpineStageId,
} from '../data/spineSandboxContent';
import { useI18n } from '../i18n/I18nContext';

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

interface VertebraRig {
  group: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  archMat: THREE.MeshStandardMaterial;
  baseY: number;
  baseZ: number;
  index: number;
  region: 'C' | 'T' | 'L';
}

interface DiscRig {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  index: number;
}

const CAMERA_PRESETS: Record<SpineCameraView, { pos: [number, number, number]; target: [number, number, number] }> = {
  // 侧面矢状面视角：右侧为前方（+Z），左侧为后方（-Z），前移错位与腰椎剪切力一目了然
  side: { pos: [8.6, 0.25, 1.4], target: [0, 0.15, 0.25] },
  // 背面冠状面视角：正对后方棘突（-Z），高低肩与脊柱三维侧弯一目了然
  back: { pos: [0, 0.35, -9.0], target: [0, 0.15, 0] },
  // 3D 自由旋转 3/4 医疗科技视角
  free: { pos: [6.2, 1.35, 6.0], target: [0, 0.15, 0.1] },
};

const TOTAL_VERTEBRAE = 24; // 0..6 = C1-C7, 7..18 = T1-T12, 19..23 = L1-L5
const ROOT_SLIP_INDEX = 12; // T6

function getStageFromProgress(p: number): SpineStageId {
  if (p <= 4) return 1;
  if (p <= 48) return 2;
  return 3;
}

/**
 * 优雅降级的高清 4 阶段矢量 SVG 力学演示（用于不支持 WebGL 的极少数老旧设备）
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
  const t = isReset ? 0.12 : progress / 100;
  const slip = Math.min(1, t * 2.2);
  const collapse = Math.max(0, (t - 0.35) / 0.65);

  const vertebrae = Array.from({ length: 16 }, (_, i) => {
    const frac = i / 15;
    const y = 46 + frac * 228;
    const baseCurve = Math.sin(frac * Math.PI * 2.05) * 11;
    const isRoot = i === 7;
    const forwardSlip = isRoot ? slip * 22 : Math.exp(-Math.pow((i - 7) / 2.2, 2)) * slip * 7;
    const upperSlump = i < 7 ? collapse * (7 - i) * 3.2 : 0;
    const lowerShear = i >= 13 ? collapse * (i - 12) * 3.5 : 0;
    const x = 155 + baseCurve + forwardSlip + upperSlump - lowerShear;
    return { i, x, y, isRoot, isLumbar: i >= 13 };
  });

  const cordPath = vertebrae
    .map((v, idx) => `${idx === 0 ? 'M' : 'L'} ${(v.x - 10).toFixed(1)} ${v.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="relative flex h-[370px] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#0B162C] via-[#0F2447] to-[#102A56] sm:h-[420px]">
      <span className="absolute top-3 left-3 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-[#BFDBFE]">
        {tc(spineSandboxHeader.fallbackBadge)}
      </span>
      <svg viewBox="0 0 320 320" className="h-full w-full max-w-[340px]">
        {/* 头部重心球 */}
        <circle
          cx={155 + collapse * 26}
          cy={26 + collapse * 8}
          r="15"
          fill="#38BDF8"
          fillOpacity="0.22"
          stroke="#60A5FA"
          strokeWidth="1.8"
        />
        {/* 胸廓轮廓 */}
        <ellipse
          cx={176 + collapse * 8}
          cy={138 + collapse * 6}
          rx={38 - collapse * 10}
          ry={52 - collapse * 7}
          fill="#60A5FA"
          fillOpacity={0.14 - collapse * 0.05}
          stroke={collapse > 0.3 ? '#F59E0B' : '#60A5FA'}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        {/* 脊髓与硬脊膜神经线 */}
        <path
          d={cordPath}
          fill="none"
          stroke={isReset ? '#38BDF8' : slip > 0.25 ? '#EF4444' : '#38BDF8'}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* 椎体与后方棘突 */}
        {vertebrae.map((v) => (
          <g key={v.i}>
            <rect
              x={v.x - 20}
              y={v.y - 3}
              width="12"
              height="6"
              rx="2"
              fill={v.isRoot && !isReset && slip > 0.2 ? '#F97316' : '#93C5FD'}
            />
            <rect
              x={v.x - 6}
              y={v.y - 5.5}
              width="20"
              height="11"
              rx="3.5"
              fill={
                v.isRoot && !isReset && slip > 0.2
                  ? '#EF4444'
                  : v.isLumbar && collapse > 0.4
                    ? '#F97316'
                    : '#E2ECFF'
              }
            />
          </g>
        ))}
        {/* 阶段 4 复位箭头 */}
        {isReset && (
          <g>
            <line
              x1="215"
              y1="152"
              x2="178"
              y2="152"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <polygon points="172,152 184,145 184,159" fill="#38BDF8" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function Spine3DSandbox() {
  const { tc } = useI18n();
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGLSupport());
  const [activeStage, setActiveStage] = useState<SpineStageId>(2);
  const [sliderValue, setSliderValue] = useState<number>(42);
  const [cameraView, setCameraView] = useState<SpineCameraView>('side');

  const mountRef = useRef<HTMLDivElement | null>(null);

  // 阶段 4 三段式动态标注三语文案 Ref（供动画循环实时切换）
  const stretchLabel = tc(spineCallouts.meningealStretch);
  const resetLabel = tc(spineCallouts.precisionReset);
  const unwoundLabel = tc(spineCallouts.unwoundUpright);
  const resetLabelsRef = useRef({
    stretch: stretchLabel,
    reset: resetLabel,
    unwound: unwoundLabel,
  });
  useEffect(() => {
    resetLabelsRef.current = {
      stretch: stretchLabel,
      reset: resetLabel,
      unwound: unwoundLabel,
    };
  }, [stretchLabel, resetLabel, unwoundLabel]);

  // 3D 悬浮标注 DOM Refs（直接操作 transform，60fps 零 React 重渲染）
  const calloutNoMuscleRef = useRef<HTMLDivElement | null>(null);
  const calloutHeadRef = useRef<HTMLDivElement | null>(null);
  const calloutChestRef = useRef<HTMLDivElement | null>(null);
  const calloutTwistRef = useRef<HTMLDivElement | null>(null);
  const calloutLumbarRef = useRef<HTMLDivElement | null>(null);
  const calloutResetRef = useRef<HTMLDivElement | null>(null);

  // 驱动动画循环的共享状态 Ref
  const simRef = useRef({
    stage: 2 as SpineStageId,
    targetProgress: 0.42,
    currentProgress: 0.42,
    isResetMode: false,
    resetElapsed: 0,
    cameraTargetView: 'side' as SpineCameraView,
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

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    const initialPreset = CAMERA_PRESETS.side;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false; // 禁用滚轮/双指缩放，防止微信页面滑动卡死
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.rotateSpeed = 0.72;

    const onControlStart = () => {
      simRef.current.userInteracting = true;
      simRef.current.cameraLerpActive = false;
    };
    const onControlEnd = () => {
      simRef.current.userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // 柔和医疗科技三点布光
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
    rimLight.position.set(-7, 4, -6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(0, -6, 5);
    scene.add(fillLight);

    // 底部医疗科技同心参考圆环 + 垂直重力基准线
    const floorGroup = new THREE.Group();
    floorGroup.position.y = -3.45;
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 1.82, 48),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      }),
    );
    outerRing.rotation.x = -Math.PI / 2;
    floorGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
      }),
    );
    innerRing.rotation.x = -Math.PI / 2;
    floorGroup.add(innerRing);
    scene.add(floorGroup);

    // 垂直重力中轴参考线
    const plumbGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -3.4, 0),
      new THREE.Vector3(0, 3.85, 0),
    ]);
    const plumbMat = new THREE.LineDashedMaterial({
      color: 0x60a5fa,
      dashSize: 0.14,
      gapSize: 0.12,
      transparent: true,
      opacity: 0.35,
    });
    const plumbLine = new THREE.Line(plumbGeo, plumbMat);
    plumbLine.computeLineDistances();
    scene.add(plumbLine);

    // 共享基础几何体
    const vertebrae: VertebraRig[] = [];
    const discs: DiscRig[] = [];

    const bodyGeo = new THREE.CylinderGeometry(1, 1.03, 1, 20);
    const archGeo = new THREE.BoxGeometry(0.9, 0.5, 0.9);
    const spinousGeo = new THREE.BoxGeometry(0.22, 0.36, 1.1);
    const transverseGeo = new THREE.BoxGeometry(2.2, 0.24, 0.26);
    const discGeo = new THREE.CylinderGeometry(0.96, 0.96, 1, 20);

    const spineRoot = new THREE.Group();
    scene.add(spineRoot);

    for (let i = 0; i < TOTAL_VERTEBRAE; i++) {
      const region: 'C' | 'T' | 'L' = i < 7 ? 'C' : i < 19 ? 'T' : 'L';
      const frac = i / (TOTAL_VERTEBRAE - 1); // 0 = C1 top, 1 = L5 bottom
      const baseY = 2.75 - frac * 5.25;

      // 自然生理 S 曲度（颈前凸、胸后凸、腰前凸）
      let baseZ = 0;
      if (region === 'C') {
        baseZ = Math.sin((i / 6) * Math.PI) * 0.16;
      } else if (region === 'T') {
        baseZ = -Math.sin(((i - 6.5) / 12) * Math.PI) * 0.32;
      } else {
        baseZ = Math.sin(((i - 18.5) / 5.5) * Math.PI) * 0.26;
      }

      const scaleFactor =
        region === 'C'
          ? 0.24 + (i / 6) * 0.04
          : region === 'T'
            ? 0.29 + ((i - 7) / 11) * 0.09
            : 0.41 + ((i - 19) / 4) * 0.07;

      const bodyHeight = region === 'C' ? 0.13 : region === 'T' ? 0.165 : 0.21;

      const vGroup = new THREE.Group();
      vGroup.position.set(0, baseY, baseZ);

      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xedf4ff,
        roughness: 0.34,
        metalness: 0.08,
        emissive: 0x000000,
        emissiveIntensity: 0,
      });
      const archMat = new THREE.MeshStandardMaterial({
        color: 0xcbe0ff,
        roughness: 0.4,
        metalness: 0.1,
        emissive: 0x000000,
        emissiveIntensity: 0,
      });

      // 前方圆柱状椎体（位于 +Z 侧）
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.scale.set(scaleFactor * 1.12, bodyHeight, scaleFactor * 0.94);
      bodyMesh.position.set(0, 0, scaleFactor * 0.32);
      vGroup.add(bodyMesh);

      // 椎弓与椎管环（连接椎体与后方棘突）
      const archMesh = new THREE.Mesh(archGeo, archMat);
      archMesh.scale.set(scaleFactor * 0.72, bodyHeight * 0.85, scaleFactor * 0.72);
      archMesh.position.set(0, 0, -scaleFactor * 0.32);
      vGroup.add(archMesh);

      // 正后方突出棘突（位于 -Z 侧，清晰区分前后）
      const spinousMesh = new THREE.Mesh(spinousGeo, archMat);
      spinousMesh.scale.set(
        scaleFactor * 0.7,
        bodyHeight * 0.9,
        scaleFactor * (region === 'T' ? 0.82 : 0.68),
      );
      spinousMesh.position.set(0, -bodyHeight * 0.18, -scaleFactor * 0.95);
      spinousMesh.rotation.x = region === 'T' ? 0.42 : 0.18;
      vGroup.add(spinousMesh);

      // 左右横突（凸显三维旋转与侧弯）
      const transverseMesh = new THREE.Mesh(transverseGeo, archMat);
      transverseMesh.scale.set(scaleFactor * 0.95, bodyHeight * 0.65, scaleFactor * 0.55);
      transverseMesh.position.set(0, 0, -scaleFactor * 0.35);
      vGroup.add(transverseMesh);

      spineRoot.add(vGroup);
      vertebrae.push({
        group: vGroup,
        bodyMat,
        archMat,
        baseY,
        baseZ,
        index: i,
        region,
      });

      // 椎间盘（位于相邻椎体之间）
      if (i < TOTAL_VERTEBRAE - 1) {
        const discMat = new THREE.MeshStandardMaterial({
          color: 0x60a5fa,
          roughness: 0.25,
          metalness: 0.05,
          transparent: true,
          opacity: 0.76,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.18,
        });
        const discMesh = new THREE.Mesh(discGeo, discMat);
        discMesh.scale.set(scaleFactor * 1.06, 0.062, scaleFactor * 0.9);
        spineRoot.add(discMesh);
        discs.push({ mesh: discMesh, mat: discMat, index: i });
      }
    }

    // 骶骨与骨盆结构 + 骨盆水平平衡杆
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, -2.92, 0.05);

    const sacrumMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 0.95, 6),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.38, metalness: 0.1 }),
    );
    sacrumMesh.rotation.x = Math.PI;
    sacrumMesh.scale.set(1.15, 1, 0.58);
    pelvisGroup.add(sacrumMesh);

    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.3,
    });
    const wingGeo = new THREE.TorusGeometry(0.62, 0.16, 12, 24, Math.PI * 1.15);
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.68, 0.18, 0.18);
    leftWing.rotation.set(0.25, 0.55, 0.4);
    pelvisGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.68, 0.18, 0.18);
    rightWing.rotation.set(0.25, -0.55, Math.PI - 0.4);
    pelvisGroup.add(rightWing);

    // 骨盆水平平衡杆
    const pelvisBarMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const pelvisBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 2.5, 12),
      pelvisBarMat,
    );
    pelvisBar.rotation.z = Math.PI / 2;
    pelvisBar.position.set(0, 0.12, 0.15);
    pelvisGroup.add(pelvisBar);

    const nodeGeo = new THREE.SphereGeometry(0.09, 14, 14);
    const pNodeL = new THREE.Mesh(nodeGeo, pelvisBarMat);
    pNodeL.position.set(-1.25, 0.12, 0.15);
    const pNodeR = new THREE.Mesh(nodeGeo, pelvisBarMat);
    pNodeR.position.set(1.25, 0.12, 0.15);
    pelvisGroup.add(pNodeL, pNodeR);
    scene.add(pelvisGroup);

    // 头部重心球（附着在 C1 上方）
    const headGroup = new THREE.Group();
    const headOuter = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 28, 28),
      new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.24,
        roughness: 0.2,
        metalness: 0.1,
      }),
    );
    headOuter.scale.set(0.92, 1.08, 1.05);
    const headCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 18, 18),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.7,
      }),
    );
    const headRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.015, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.55 }),
    );
    headRing.rotation.x = Math.PI / 2;
    headGroup.add(headOuter, headCore, headRing);
    scene.add(headGroup);

    // 双肩水平平衡杆（位于 T1/T2 高度）
    const shoulderGroup = new THREE.Group();
    const shoulderBarMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    const shoulderBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 2.85, 12),
      shoulderBarMat,
    );
    shoulderBar.rotation.z = Math.PI / 2;
    const sNodeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), shoulderBarMat);
    sNodeL.position.set(-1.42, 0, 0);
    const sNodeR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), shoulderBarMat);
    sNodeR.position.set(1.42, 0, 0);
    shoulderGroup.add(shoulderBar, sNodeL, sNodeR);
    scene.add(shoulderGroup);

    // 半透明胸廓轮廓（7 对优雅肋骨弧 + 前胸骨条）
    const ribcageGroup = new THREE.Group();
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.28,
      roughness: 0.25,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.2,
    });
    for (let r = 0; r < 7; r++) {
      const rf = r / 6;
      const y = 0.85 - rf * 1.68;
      const rx = 0.88 + Math.sin(rf * Math.PI) * 0.36;
      const rz = 0.72 + Math.sin(rf * Math.PI) * 0.28;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 24; s++) {
        const ang = -Math.PI * 0.82 + (s / 24) * Math.PI * 1.64;
        pts.push(new THREE.Vector3(Math.sin(ang) * rx, y - Math.cos(ang) * 0.09, Math.cos(ang) * rz + 0.62));
      }
      const ribCurve = new THREE.CatmullRomCurve3(pts);
      const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 28, 0.032, 8, false), ribMat);
      ribcageGroup.add(ribMesh);
    }
    const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.06), ribMat);
    sternum.position.set(0, 0.04, 1.56);
    ribcageGroup.add(sternum);
    scene.add(ribcageGroup);

    // 脊髓与硬脊膜张力神经管（贯穿椎管，动态更新几何）
    const cordMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    let cordMesh = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.75, 0), new THREE.Vector3(0, -2.8, 0)]),
        48,
        0.075,
        10,
        false,
      ),
      cordMat,
    );
    scene.add(cordMesh);

    // 硬脊膜张力/拉伸动态波纹环（5 个脉冲光环沿脊髓流动）
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0,
    });
    const pulseRings: THREE.Mesh[] = [];
    for (let k = 0; k < 5; k++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 24), pulseRingMat);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
      pulseRings.push(ring);
    }

    // 阶段 2：正后方无肌肉警示虚线箭头（指向 -Z 后方）
    const noMuscleArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(0, 0, -0.45),
      0.88,
      0xf97316,
      0.24,
      0.16,
    );
    noMuscleArrow.visible = false;
    scene.add(noMuscleArrow);

    // 阶段 3：腰椎底部（L4/L5、L5/S1）红色双向横向剪切力箭头
    const shearArrowFront = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, -2.28, 0.15),
      0.95,
      0xef4444,
      0.26,
      0.18,
    );
    const shearArrowBack = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(0, -2.52, 0.05),
      0.95,
      0xef4444,
      0.26,
      0.18,
    );
    shearArrowFront.visible = false;
    shearArrowBack.visible = false;
    scene.add(shearArrowFront, shearArrowBack);

    // 阶段 4：ABC™ 精准向后复位钴蓝色箭头（从 +Z 指向 -Z 推回 T6）
    const resetArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(0, 0, 1.55),
      1.05,
      0x38bdf8,
      0.3,
      0.22,
    );
    resetArrow.visible = false;
    scene.add(resetArrow);

    // 复用颜色与向量对象避免 GC 抖动
    const colBoneNormal = new THREE.Color(0xedf4ff);
    const colArchNormal = new THREE.Color(0xcbe0ff);
    const colAmber = new THREE.Color(0xf97316);
    const colRed = new THREE.Color(0xef4444);
    const colCordBlue = new THREE.Color(0x38bdf8);
    const colCordCobalt = new THREE.Color(0x2563eb);
    const colRibNormal = new THREE.Color(0x60a5fa);
    const colRibDim = new THREE.Color(0x94a3b8);
    const colDiscNormal = new THREE.Color(0x60a5fa);
    const tmpColor = new THREE.Color();
    const tmpVec = new THREE.Vector3();
    const tmpCamPos = new THREE.Vector3();
    const tmpCamTarget = new THREE.Vector3();

    const positionCallout = (
      el: HTMLDivElement | null,
      worldPos: THREE.Vector3,
      visible: boolean,
      offsetX = 0,
      offsetY = 0,
    ) => {
      if (!el) return;
      if (!visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }
      tmpVec.copy(worldPos).project(camera);
      if (tmpVec.z > 1) {
        el.style.opacity = '0';
        return;
      }
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      const sx = (tmpVec.x * 0.5 + 0.5) * w + offsetX;
      const sy = (-tmpVec.y * 0.5 + 0.5) * h + offsetY;
      const clampedX = Math.max(82, Math.min(w - 82, sx));
      const clampedY = Math.max(46, Math.min(h - 32, sy));
      el.style.opacity = '1';
      el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%)`;
    };

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const sim = simRef.current;

      // 阶段 4：ABC™ 复位与解旋两段式动画（0..1.4s 硬脊膜拉伸，1.4..3.6s 精准向后复位+全身解旋）
      let resetStretchStrength = 0;
      let resetPushStrength = 0;
      let resetDone = false;

      if (sim.isResetMode) {
        sim.resetElapsed += dt;
        const rt = sim.resetElapsed;
        if (rt < 1.35) {
          // 阶段 A：硬脊膜拉伸释放神经张力
          resetStretchStrength = Math.sin((rt / 1.35) * Math.PI);
          sim.currentProgress = THREE.MathUtils.lerp(sim.currentProgress, 0.92, dt * 3);
        } else if (rt < 3.6) {
          // 阶段 B：精准向后复位 + 全身解旋回正
          const u = Math.min(1, (rt - 1.35) / 2.25);
          const eased = 1 - Math.pow(1 - u, 3);
          resetPushStrength = Math.sin(u * Math.PI);
          sim.currentProgress = (1 - eased) * 0.92;
        } else {
          sim.currentProgress = THREE.MathUtils.lerp(sim.currentProgress, 0, dt * 4);
          resetDone = true;
        }
      } else {
        sim.currentProgress = THREE.MathUtils.lerp(
          sim.currentProgress,
          sim.targetProgress,
          Math.min(1, dt * 6.5),
        );
      }

      const p = sim.currentProgress; // 0..1
      const slipFactor = THREE.MathUtils.clamp(p / 0.45, 0, 1);
      const collapseFactor = THREE.MathUtils.clamp((p - 0.32) / 0.68, 0, 1);

      const cordPoints: THREE.Vector3[] = [];

      // 1. 更新 24 节椎骨位置、三维旋转与高亮状态
      for (let i = 0; i < TOTAL_VERTEBRAE; i++) {
        const v = vertebrae[i];
        const isRoot = i === ROOT_SLIP_INDEX;
        const isAdj = i === ROOT_SLIP_INDEX + 1;

        // T6 源头向前滑移（+Z）
        const rootForward = isRoot
          ? slipFactor * 0.66
          : isAdj
            ? slipFactor * 0.24
            : Math.exp(-Math.pow((i - ROOT_SLIP_INDEX) / 2.4, 2)) * slipFactor * 0.14;

        // 上半身前倾塌陷（头前倾与圆肩驼背）
        const upperCollapseZ =
          i < ROOT_SLIP_INDEX
            ? collapseFactor * Math.pow((ROOT_SLIP_INDEX - i) / ROOT_SLIP_INDEX, 1.3) * 0.98
            : 0;
        const upperDropY =
          i < ROOT_SLIP_INDEX
            ? -collapseFactor * ((ROOT_SLIP_INDEX - i) / ROOT_SLIP_INDEX) * 0.34
            : 0;

        // 小脑三维螺旋代偿（脊柱侧弯 S 曲线 + 轴向旋转）
        const frac = i / (TOTAL_VERTEBRAE - 1);
        const lateralScoliosisX =
          collapseFactor * Math.sin(frac * Math.PI * 2.15) * 0.48;
        const axialTwistY =
          collapseFactor * Math.sin(frac * Math.PI * 2.15) * 0.36;

        // 腰椎底部剪切位移
        const lumbarShearZ = i >= 21 ? -collapseFactor * (i - 20) * 0.08 : 0;

        const finalX = lateralScoliosisX;
        const finalY = v.baseY + upperDropY;
        const finalZ = v.baseZ + rootForward + upperCollapseZ + lumbarShearZ;

        v.group.position.set(finalX, finalY, finalZ);
        v.group.rotation.set(
          (i < ROOT_SLIP_INDEX ? collapseFactor * 0.24 : 0) + (isRoot ? slipFactor * 0.2 : 0),
          axialTwistY,
          collapseFactor * Math.cos(frac * Math.PI * 2.15) * 0.14,
        );

        // 颜色反馈：源头椎骨亮起琥珀红；阶段 4 复位时泛起钴蓝微光
        if (isRoot && slipFactor > 0.08 && !resetDone) {
          const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.2;
          v.bodyMat.color.copy(colBoneNormal).lerp(colAmber, slipFactor * 0.85);
          v.archMat.color.copy(colArchNormal).lerp(colRed, slipFactor * 0.8);
          v.bodyMat.emissive.copy(resetPushStrength > 0.1 ? colCordBlue : colRed);
          v.bodyMat.emissiveIntensity =
            resetPushStrength > 0.1 ? resetPushStrength * 0.8 : slipFactor * pulse;
        } else if (resetPushStrength > 0.1 || resetStretchStrength > 0.1) {
          v.bodyMat.color.copy(colBoneNormal);
          v.archMat.color.copy(colArchNormal);
          v.bodyMat.emissive.copy(colCordCobalt);
          v.bodyMat.emissiveIntensity = (resetPushStrength + resetStretchStrength) * 0.2;
        } else {
          v.bodyMat.color.copy(colBoneNormal);
          v.archMat.color.copy(colArchNormal);
          v.bodyMat.emissiveIntensity = 0;
        }

        // 记录椎管中心用于构建脊髓曲线
        cordPoints.push(new THREE.Vector3(finalX, finalY, finalZ - 0.12));
      }

      // 2. 更新 23 块椎间盘（重点高亮 L4/L5 与 L5/S1 剪切膨出）
      for (let i = 0; i < discs.length; i++) {
        const d = discs[i];
        const vA = vertebrae[i].group.position;
        const vB = vertebrae[i + 1].group.position;
        d.mesh.position.set(
          (vA.x + vB.x) * 0.5,
          (vA.y + vB.y) * 0.5,
          (vA.z + vB.z) * 0.5 + 0.1,
        );

        const isLumbarDisc = i >= 21; // L3/L4, L4/L5
        if (isLumbarDisc && collapseFactor > 0.15) {
          const bulge = 1 + collapseFactor * (0.28 + Math.sin(elapsed * 6) * 0.06);
          d.mesh.scale.set(0.49 * bulge, 0.055 * (1 - collapseFactor * 0.25), 0.43 * bulge);
          d.mat.color.copy(colDiscNormal).lerp(colRed, collapseFactor);
          d.mat.emissive.copy(colRed);
          d.mat.emissiveIntensity = collapseFactor * 0.9;
        } else {
          const region = vertebrae[i].region;
          const sf =
            region === 'C'
              ? 0.24 + (i / 6) * 0.04
              : region === 'T'
                ? 0.29 + ((i - 7) / 11) * 0.09
                : 0.41 + ((i - 19) / 4) * 0.07;
          d.mesh.scale.set(sf * 1.06, 0.062, sf * 0.9);
          d.mat.color.copy(colDiscNormal);
          d.mat.emissive.copy(colCordCobalt);
          d.mat.emissiveIntensity = 0.18;
        }
      }

      // 3. 动态更新脊髓与硬脊膜神经管道
      cordPoints.push(new THREE.Vector3(0, -2.85, -0.05));
      const newCurve = new THREE.CatmullRomCurve3(cordPoints);
      const nextCordGeo = new THREE.TubeGeometry(newCurve, 44, 0.072, 8, false);
      cordMesh.geometry.dispose();
      cordMesh.geometry = nextCordGeo;

      if (resetStretchStrength > 0.08 || resetPushStrength > 0.08) {
        cordMat.color.copy(colCordBlue);
        cordMat.emissive.copy(colCordBlue);
        cordMat.emissiveIntensity = 1.25;
      } else {
        tmpColor.copy(colCordBlue).lerp(colRed, Math.min(1, slipFactor * 0.65 + collapseFactor * 0.5));
        cordMat.color.copy(tmpColor);
        cordMat.emissive.copy(tmpColor);
        cordMat.emissiveIntensity = 0.7 + slipFactor * 0.5;
      }

      // 张力/拉伸波纹环沿神经束流动
      const showPulses = slipFactor > 0.2 || resetStretchStrength > 0.05;
      pulseRingMat.opacity = showPulses
        ? resetStretchStrength > 0.05
          ? 0.85
          : 0.55 * slipFactor
        : 0;
      pulseRingMat.color.copy(resetStretchStrength > 0.05 ? colCordBlue : colRed);
      for (let k = 0; k < pulseRings.length; k++) {
        const ring = pulseRings[k];
        ring.visible = showPulses;
        if (showPulses) {
          const dir = resetStretchStrength > 0.05 ? -1 : 1;
          const u = ((elapsed * 0.42 * dir + k / pulseRings.length) % 1 + 1) % 1;
          const pt = newCurve.getPointAt(u);
          ring.position.copy(pt);
          const s = 0.85 + Math.sin(elapsed * 5 + k) * 0.22;
          ring.scale.set(s, s, s);
        }
      }

      // 4. 头部重心球、双肩水平杆、胸廓、骨盆联动
      const c1Pos = vertebrae[0].group.position;
      headGroup.position.set(c1Pos.x * 0.85, c1Pos.y + 0.72, c1Pos.z + 0.12 + collapseFactor * 0.16);
      headGroup.rotation.x = collapseFactor * 0.22;

      const t1Pos = vertebrae[7].group.position;
      shoulderGroup.position.set(t1Pos.x, t1Pos.y + 0.08, t1Pos.z + 0.05);
      shoulderGroup.rotation.set(0, collapseFactor * 0.28, collapseFactor * 0.21);
      shoulderBarMat.color.copy(colCordBlue).lerp(colAmber, collapseFactor * 0.85);
      shoulderBarMat.emissive.copy(colCordBlue).lerp(colAmber, collapseFactor * 0.85);

      const t6Pos = vertebrae[ROOT_SLIP_INDEX].group.position;
      ribcageGroup.position.set(t6Pos.x * 0.55, t6Pos.y + 0.12, t6Pos.z - 0.12);
      ribcageGroup.rotation.set(collapseFactor * 0.16, collapseFactor * 0.18, collapseFactor * 0.08);
      ribcageGroup.scale.set(
        1 - collapseFactor * 0.08,
        1 - collapseFactor * 0.14,
        1 - collapseFactor * 0.26,
      );
      ribMat.color.copy(colRibNormal).lerp(colRibDim, collapseFactor * 0.75);
      ribMat.opacity = 0.3 - collapseFactor * 0.12 + (resetDone ? 0.06 : 0);

      pelvisGroup.rotation.set(collapseFactor * 0.1, -collapseFactor * 0.14, -collapseFactor * 0.11);
      pelvisBarMat.color.copy(colCordBlue).lerp(colAmber, collapseFactor * 0.75);

      // 5. 力学指示箭头显示控制
      const showNoMuscle = !sim.isResetMode && slipFactor > 0.22 && collapseFactor < 0.55;
      noMuscleArrow.visible = showNoMuscle;
      if (showNoMuscle) {
        const wobble = Math.sin(elapsed * 4.5) * 0.08;
        noMuscleArrow.position.set(t6Pos.x, t6Pos.y, t6Pos.z - 0.55 - wobble);
      }

      const showShear = !sim.isResetMode && collapseFactor > 0.35;
      shearArrowFront.visible = showShear;
      shearArrowBack.visible = showShear;
      if (showShear) {
        const l5Pos = vertebrae[23].group.position;
        const pulse = Math.sin(elapsed * 6) * 0.09;
        shearArrowFront.position.set(l5Pos.x, l5Pos.y + 0.16, l5Pos.z + 0.35 + pulse);
        shearArrowBack.position.set(l5Pos.x, l5Pos.y - 0.14, l5Pos.z - 0.35 - pulse);
      }

      const showResetArrow = sim.isResetMode && resetPushStrength > 0.05;
      resetArrow.visible = showResetArrow;
      if (showResetArrow) {
        resetArrow.position.set(t6Pos.x, t6Pos.y, t6Pos.z + 1.55 - resetPushStrength * 0.35);
      }

      // 6. 视角平滑切换
      if (sim.cameraLerpActive && !sim.userInteracting) {
        const preset = CAMERA_PRESETS[sim.cameraTargetView];
        tmpCamPos.set(...preset.pos);
        tmpCamTarget.set(...preset.target);
        camera.position.lerp(tmpCamPos, Math.min(1, dt * 6));
        controls.target.lerp(tmpCamTarget, Math.min(1, dt * 6));
        if (camera.position.distanceTo(tmpCamPos) < 0.05) {
          sim.cameraLerpActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // 7. 更新 3D 投影悬浮标注（直接操作 DOM transform）
      positionCallout(
        calloutNoMuscleRef.current,
        new THREE.Vector3(t6Pos.x, t6Pos.y + 0.15, t6Pos.z - 1.15),
        showNoMuscle,
        -10,
        -12,
      );
      positionCallout(
        calloutHeadRef.current,
        new THREE.Vector3(headGroup.position.x, headGroup.position.y + 0.65, headGroup.position.z + 0.2),
        showShear,
        12,
        -6,
      );
      positionCallout(
        calloutChestRef.current,
        new THREE.Vector3(ribcageGroup.position.x, ribcageGroup.position.y - 0.05, ribcageGroup.position.z + 1.35),
        showShear,
        16,
        0,
      );
      positionCallout(
        calloutTwistRef.current,
        new THREE.Vector3(shoulderGroup.position.x - 1.1, shoulderGroup.position.y + 0.15, shoulderGroup.position.z - 0.4),
        showShear,
        -14,
        -10,
      );
      positionCallout(
        calloutLumbarRef.current,
        new THREE.Vector3(vertebrae[23].group.position.x, vertebrae[23].group.position.y - 0.15, vertebrae[23].group.position.z + 0.65),
        showShear,
        0,
        10,
      );
      if (sim.isResetMode && calloutResetRef.current) {
        const nextLabel =
          resetStretchStrength > 0.05
            ? resetLabelsRef.current.stretch
            : resetDone
              ? resetLabelsRef.current.unwound
              : resetLabelsRef.current.reset;
        if (calloutResetRef.current.textContent !== nextLabel) {
          calloutResetRef.current.textContent = nextLabel;
        }
      }
      positionCallout(
        calloutResetRef.current,
        new THREE.Vector3(t6Pos.x, t6Pos.y + 0.65, t6Pos.z + 0.5),
        sim.isResetMode,
        0,
        -14,
      );
    };

    rafId = window.requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      cordMesh.geometry.dispose();
      bodyGeo.dispose();
      archGeo.dispose();
      spinousGeo.dispose();
      transverseGeo.dispose();
      discGeo.dispose();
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
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#2563EB]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{tc(spineSandboxHeader.badge)}</span>
        </div>
        <h2 className="text-[22px] leading-snug font-bold text-[#0F172A] sm:text-2xl">
          {tc(spineSandboxHeader.title)}
        </h2>
        <p className="text-sm leading-relaxed text-[#475569]">
          {tc(spineSandboxHeader.subtitle)}
        </p>
      </div>

      {/* 主沙盘白底卡片 */}
      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
        {/* 3D 画布区域 */}
        <div className="relative overflow-hidden rounded-2xl border border-[#1E3A8A]/40 bg-gradient-to-b from-[#0B162C] via-[#0F2447] to-[#102A56]">
          {/* 右上角：3 个视角快捷切换胶囊 */}
          <div className="absolute top-3 right-3 z-20 flex flex-wrap justify-end gap-1.5">
            {spineCameraViews.map((v) => {
              const active = cameraView === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleCameraView(v.id)}
                  title={tc(v.label)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm ring-1 ring-white/40'
                      : 'bg-[#0F172A]/65 text-[#DBEAFE] ring-1 ring-white/15 hover:bg-[#1E3A8A]/80'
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

          {/* 左上角：方向小提示（侧面视角下帮助客户瞬间分清前后） */}
          {cameraView === 'side' && webglOk && (
            <div className="pointer-events-none absolute top-3 left-3 z-10 hidden items-center gap-2 rounded-full bg-[#0F172A]/60 px-2.5 py-1 text-[10px] font-medium text-[#BFDBFE] ring-1 ring-white/10 backdrop-blur-xs sm:inline-flex">
              <span>← {tc(spineSandboxHeader.backLabel)}</span>
              <span className="opacity-40">|</span>
              <span>{tc(spineSandboxHeader.frontLabel)} →</span>
            </div>
          )}

          {/* 3D WebGL 渲染挂载点 或 高清 SVG 降级 */}
          {webglOk ? (
            <div
              ref={mountRef}
              className="relative h-[370px] w-full cursor-grab select-none active:cursor-grabbing sm:h-[430px]"
              style={{ touchAction: 'pan-y' }}
            >
              {/* 3D 悬浮力学标注点（随 3D 坐标实时投影） */}
              <div
                ref={calloutNoMuscleRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 max-w-[185px] rounded-xl border border-amber-400/60 bg-[#0F172A]/85 px-2.5 py-1.5 text-[11px] leading-snug font-semibold text-amber-200 shadow-lg backdrop-blur-md transition-opacity duration-200"
              >
                {tc(spineCallouts.noMusclePosterior)}
              </div>

              <div
                ref={calloutHeadRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 rounded-full border border-sky-400/50 bg-[#0F172A]/80 px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap text-sky-100 shadow-md backdrop-blur-md transition-opacity duration-200 sm:text-[11px]"
              >
                {tc(spineCallouts.forwardHead)}
              </div>

              <div
                ref={calloutChestRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 max-w-[165px] rounded-xl border border-amber-400/50 bg-[#0F172A]/80 px-2.5 py-1 text-[10px] leading-snug font-semibold text-amber-100 shadow-md backdrop-blur-md transition-opacity duration-200 sm:text-[11px]"
              >
                {tc(spineCallouts.chestCompression)}
              </div>

              <div
                ref={calloutTwistRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 max-w-[165px] rounded-xl border border-orange-400/50 bg-[#0F172A]/80 px-2.5 py-1 text-[10px] leading-snug font-semibold text-orange-100 shadow-md backdrop-blur-md transition-opacity duration-200 sm:text-[11px]"
              >
                {tc(spineCallouts.compensatoryTwist)}
              </div>

              <div
                ref={calloutLumbarRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 max-w-[180px] rounded-xl border border-red-400/60 bg-[#450A0A]/85 px-2.5 py-1 text-[10px] leading-snug font-semibold text-red-100 shadow-md backdrop-blur-md transition-opacity duration-200 sm:text-[11px]"
              >
                {tc(spineCallouts.lumbarShear)}
              </div>

              <div
                ref={calloutResetRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 max-w-[190px] rounded-xl border border-sky-400/60 bg-[#0047AB]/90 px-2.5 py-1.5 text-[11px] leading-snug font-semibold text-white shadow-lg backdrop-blur-md transition-opacity duration-200"
              >
                {tc(spineCallouts.meningealStretch)}
              </div>
            </div>
          ) : (
            <SpineSvgFallback stage={activeStage} progress={sliderValue} />
          )}

          {/* 左下角：拖动旋转提示 & 阶段 4 重播按钮 */}
          <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-20 flex items-center justify-between gap-2">
            {webglOk && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A]/65 px-2.5 py-1 text-[10px] font-medium text-[#BFDBFE] ring-1 ring-white/10 backdrop-blur-xs">
                <MoveHorizontal className="h-3 w-3 text-[#60A5FA]" />
                {tc(spineSandboxHeader.dragHint)}
              </span>
            )}

            {activeStage === 4 && (
              <button
                type="button"
                onClick={handleReplayReset}
                className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0047AB] px-3 py-1 text-[11px] font-bold text-white shadow-sm ring-1 ring-white/25 transition hover:bg-[#1D4ED8]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{tc(spineSandboxHeader.replayResetBtn)}</span>
              </button>
            )}
          </div>
        </div>

        {/* 错位与代偿程度连续拖动滑块（0% -> 100%） */}
        <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0047AB]" />
              {tc(spineSandboxHeader.sliderLabel)}
            </span>
            <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0047AB]">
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
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#DBEAFE] accent-[#0047AB]"
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium text-[#64748B]">
            <span>0%</span>
            <span>42%</span>
            <span>100%</span>
          </div>
        </div>

        {/* 4 个演变阶段切换按钮 */}
        <div
          role="tablist"
          aria-label="Spine biomechanics stages"
          className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4"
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
                    ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-sm ring-2 ring-[#2563EB]/20'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#93C5FD] hover:bg-[#EFF6FF]/60'
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-bold ${
                    active ? 'text-[#BFDBFE]' : 'text-[#2563EB]'
                  }`}
                >
                  {stage.shortNum}
                </span>
                <span className="mt-1 text-xs leading-snug font-bold sm:text-[13px]">
                  {tc(stage.label)}
                </span>
              </button>
            );
          })}
        </div>

        {/* 底部同步原理微解说卡 */}
        <div className="mt-4 rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF]/55 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#0047AB] px-2.5 py-0.5 text-[11px] font-bold text-white">
              {tc(currentStageInfo.badge)}
            </span>
            <h3 className="text-[15px] font-bold text-[#0F172A] sm:text-base">
              {tc(currentStageInfo.title)}
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#334155] sm:text-sm">
            {tc(currentStageInfo.description)}
          </p>
          <p className="mt-2 rounded-xl bg-white/85 px-3 py-2 text-xs leading-relaxed font-semibold text-[#0047AB] ring-1 ring-[#DBEAFE]">
            ✦ {tc(currentStageInfo.highlightNote)}
          </p>
        </div>
      </div>
    </section>
  );
}
