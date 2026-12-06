import {
  Compass,
  Eye,
  MoveHorizontal,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Tag,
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

/**
 * 构造扁平椭圆截面立体肋骨网格（替代细铁丝，呈现真实医学级肋骨质感）
 */
function createFlatRibGeometry(
  curve: THREE.CatmullRomCurve3,
  widthY: number,
  thicknessR: number,
  tubularSegments = 26,
  radialSegments = 10,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    // 末端轻微收细，贴合真实肋骨形态
    const taper = 1 - Math.pow(Math.max(0, (u - 0.85) / 0.15), 2) * 0.28;
    const rx = thicknessR * taper;
    const ry = widthY * taper;

    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = Math.cos(v);

      normal
        .set(0, 0, 0)
        .addScaledVector(N, cos)
        .addScaledVector(B, sin)
        .normalize();

      vertex
        .copy(P)
        .addScaledVector(N, cos * rx)
        .addScaledVector(B, sin * ry);

      positions.push(vertex.x, vertex.y, vertex.z);
      normals.push(normal.x, normal.y, normal.z);
    }
  }

  for (let i = 1; i <= tubularSegments; i++) {
    for (let j = 1; j <= radialSegments; j++) {
      const a = (radialSegments + 1) * (i - 1) + (j - 1);
      const b = (radialSegments + 1) * i + (j - 1);
      const c = (radialSegments + 1) * i + j;
      const d = (radialSegments + 1) * (i - 1) + j;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 构造带圆角斜面的解剖骨板（用于胸骨柄/胸骨体/剑突、肩胛骨、髂骨翼）
 */
function createSternumGroup(boneMat: THREE.MeshStandardMaterial): THREE.Group {
  const group = new THREE.Group();

  // 1. 胸骨柄（Manubrium）— 上宽下窄的盾形骨板
  const manubriumShape = new THREE.Shape();
  manubriumShape.moveTo(-0.29, 0.22);
  manubriumShape.quadraticCurveTo(0, 0.14, 0.29, 0.22);
  manubriumShape.lineTo(0.24, -0.18);
  manubriumShape.lineTo(-0.24, -0.18);
  manubriumShape.closePath();

  const manubriumGeo = new THREE.ExtrudeGeometry(manubriumShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 3,
  });
  manubriumGeo.center();
  const manubrium = new THREE.Mesh(manubriumGeo, boneMat);
  manubrium.position.set(0, 0.72, 0.02);
  manubrium.rotation.x = -0.12;
  group.add(manubrium);

  // 2. 胸骨体（Body of Sternum）
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.18, 0.56);
  bodyShape.lineTo(0.18, 0.56);
  bodyShape.lineTo(0.21, -0.35);
  bodyShape.quadraticCurveTo(0, -0.58, -0.21, -0.35);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelSize: 0.022,
    bevelThickness: 0.022,
    bevelSegments: 3,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, boneMat);
  body.position.set(0, -0.02, 0.05);
  body.rotation.x = -0.04;
  group.add(body);

  // 3. 剑突（Xiphoid Process）
  const xiphoidShape = new THREE.Shape();
  xiphoidShape.moveTo(-0.08, 0.14);
  xiphoidShape.lineTo(0.08, 0.14);
  xiphoidShape.lineTo(0.02, -0.16);
  xiphoidShape.lineTo(-0.02, -0.16);
  xiphoidShape.closePath();

  const xiphoidGeo = new THREE.ExtrudeGeometry(xiphoidShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    bevelSegments: 2,
  });
  xiphoidGeo.center();
  const xiphoid = new THREE.Mesh(xiphoidGeo, boneMat);
  xiphoid.position.set(0, -0.68, 0.03);
  xiphoid.rotation.x = 0.08;
  group.add(xiphoid);

  return group;
}

function createScapulaMesh(
  side: -1 | 1,
  boneMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.45);
  shape.lineTo(side * 0.62, 0.38);
  shape.quadraticCurveTo(side * 0.48, -0.1, side * 0.06, -0.55);
  shape.quadraticCurveTo(-side * 0.05, -0.1, 0, 0.45);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  const blade = new THREE.Mesh(geo, boneMat);
  g.add(blade);

  // 肩胛冈脊（后方隆起）
  const spineRidge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.065, 0.11), boneMat);
  spineRidge.position.set(side * 0.04, 0.18, -0.05);
  spineRidge.rotation.z = side * 0.18;
  g.add(spineRidge);

  return g;
}

/**
 * 半透明冰蓝人体颈肩躯干外轮廓（Fresnel 边缘发光质感）
 */
function createGhostTorsoMesh(): THREE.Mesh {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -3.1),
    new THREE.Vector2(1.32, -2.95),
    new THREE.Vector2(1.48, -2.35),
    new THREE.Vector2(1.22, -1.45), // 腰部收窄
    new THREE.Vector2(1.36, -0.35),
    new THREE.Vector2(1.54, 0.85), // 胸廓宽阔
    new THREE.Vector2(1.88, 1.38), // 双肩外缘
    new THREE.Vector2(1.42, 1.72), // 斜方肌斜坡
    new THREE.Vector2(0.56, 1.92), // 颈根
    new THREE.Vector2(0.46, 2.72), // 颈部
    new THREE.Vector2(0.54, 2.95),
    new THREE.Vector2(0.01, 3.05),
  ];

  const geo = new THREE.LatheGeometry(profile, 36);
  geo.scale(1.06, 1, 0.68);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uColor: { value: new THREE.Color(0xe0f2fe) },
      uRimColor: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uRimColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float ndotv = abs(dot(normalize(vNormal), viewDir));
        float fresnel = pow(1.0 - ndotv, 2.1);
        vec3 col = mix(uColor, uRimColor, fresnel);
        float alpha = clamp(0.06 + fresnel * 0.28, 0.05, 0.34);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.05, 0.16);
  return mesh;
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

// 精确居中缩放：从颈椎 C1、锁骨、12 对完整肋骨胸骨到腰椎骨盆全部完整框在画幅正中
const CAMERA_PRESETS: Record<
  SpineCameraView,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  side: { pos: [11.6, 0.15, 3.0], target: [0, -0.05, 0.15] },
  front: { pos: [0, 0.15, 12.2], target: [0, -0.05, 0.15] },
  back: { pos: [0, 0.15, -12.2], target: [0, -0.05, 0.0] },
  free: { pos: [8.4, 1.25, 8.8], target: [0, -0.05, 0.15] },
};

const TOTAL_VERTEBRAE = 24; // 0..6 = C1-C7, 7..18 = T1-T12, 19..23 = L1-L5
const ROOT_SLIP_INDEX = 11; // T5/T6 中上胸椎源头错位

function getStageFromProgress(p: number): SpineStageId {
  if (p <= 4) return 1;
  if (p <= 60) return 2;
  return 3;
}

/**
 * 优雅降级的高清 4 阶段矢量 SVG 解剖演示（明亮浅天蓝医疗背景）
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
  const slip = Math.min(1, t * 2.2);
  const collapse = Math.max(0, (t - 0.35) / 0.65);

  const vertebrae = Array.from({ length: 16 }, (_, i) => {
    const frac = i / 15;
    const y = 44 + frac * 226;
    const baseCurve = Math.sin(frac * Math.PI * 2.05) * 10;
    const isRoot = i === 6;
    const forwardSlip = isRoot ? slip * 20 : Math.exp(-Math.pow((i - 6) / 2.2, 2)) * slip * 6;
    const upperSlump = i < 6 ? collapse * (6 - i) * 3.0 : 0;
    const lowerShear = i >= 13 ? collapse * (i - 12) * 3.2 : 0;
    const x = 148 + baseCurve + forwardSlip + upperSlump - lowerShear;
    return { i, x, y, isRoot, isLumbar: i >= 13 };
  });

  return (
    <div className="relative flex h-[330px] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#60A5FA] via-[#93C5FD] to-[#DBEAFE] sm:h-[360px] lg:h-[550px] dark:from-[#0F172A] dark:via-[#172554] dark:to-[#1E3A8A]">
      <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-[#0047AB] shadow-xs dark:bg-slate-900/85 dark:text-blue-300">
        {tc(spineSandboxHeader.fallbackBadge)}
      </span>
      <svg viewBox="0 0 320 320" className="h-full w-full max-w-[340px]">
        {/* 半透明胸廓与 7 组肋骨弧 */}
        <g transform={`translate(${collapse * 6}, ${collapse * 14})`}>
          {Array.from({ length: 7 }, (_, r) => (
            <path
              key={r}
              d={`M 148 ${94 + r * 14} Q 222 ${98 + r * 15 - collapse * 4} 214 ${106 + r * 13 + collapse * 5}`}
              fill="none"
              stroke="#F5F2EB"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          ))}
          <rect
            x="208"
            y={94 + collapse * 5}
            width="10"
            height={88 - collapse * 10}
            rx="5"
            fill="#F5F2EB"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
        </g>
        {/* 椎体与后方棘突 */}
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
                    : '#F5F2EB'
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
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGLSupport());
  const [activeStage, setActiveStage] = useState<SpineStageId>(1);
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [cameraView, setCameraView] = useState<SpineCameraView>('free');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement | null>(null);

  // 医学图谱外拉引线标注 DOM Refs（文字框严格停靠在左右边缘空白区，仅在骨骼点位画小圆点+细引线）
  const calloutForwardRef = useRef<HTMLDivElement | null>(null);
  const calloutRibcageRef = useRef<HTMLDivElement | null>(null);
  const calloutClavicleRef = useRef<HTMLDivElement | null>(null);
  const calloutLumbarRef = useRef<HTMLDivElement | null>(null);
  const calloutResetRef = useRef<HTMLDivElement | null>(null);

  // SVG 引线与发光锚点 Refs（60fps 直接操作属性，零 React 重渲染）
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
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // fov=33 配合距离 12.2，完整收纳颈椎、锁骨、12 对肋骨、胸骨、腰椎与骨盆，绝不上下裁切
    const camera = new THREE.PerspectiveCamera(33, width / height, 0.1, 80);
    const initialPreset = CAMERA_PRESETS.free;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false; // 禁用滚轮缩放防止微信上下滑动卡死
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.76;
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

    // 明亮柔和的医学影棚三点布光（HemisphereLight + 双侧柔光 + 轮廓光）
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x3b82f6, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.35);
    keyLight.position.set(7, 10, 9);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
    fillLight.position.set(-8, 4, 6);
    scene.add(fillLight);

    const backRim = new THREE.DirectionalLight(0xffffff, 0.75);
    backRim.position.set(-4, 6, -9);
    scene.add(backRim);

    // 共享真实温润象牙白骨质与浅冰蓝软骨材质
    const ivoryBoneMat = new THREE.MeshStandardMaterial({
      color: 0xf5f2eb,
      roughness: 0.55,
      metalness: 0.04,
    });
    const ivoryShadowMat = new THREE.MeshStandardMaterial({
      color: 0xeae5da,
      roughness: 0.58,
      metalness: 0.04,
    });
    const cartilageMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.3,
      metalness: 0.02,
      transparent: true,
      opacity: 0.86,
    });
    const clavicleMat = new THREE.MeshStandardMaterial({
      color: 0xf7ecd7,
      roughness: 0.45,
      metalness: 0.08,
      emissive: 0xd97706,
      emissiveIntensity: 0.08,
    });
    const scJointMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
      metalness: 0.15,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
    });

    // 半透明人体颈肩躯干外轮廓（Ghost Silhouette）
    const ghostTorso = createGhostTorsoMesh();
    scene.add(ghostTorso);

    // 1. 24 节精细分段脊柱（C1-C7 · T1-T12 · L1-L5）+ 23 块浅冰蓝椎间盘
    const vertebrae: VertebraRig[] = [];
    const discs: DiscRig[] = [];
    const bodyGeo = new THREE.CylinderGeometry(1, 1.04, 1, 22);
    const archGeo = new THREE.BoxGeometry(0.88, 0.52, 0.88);
    const spinousGeo = new THREE.BoxGeometry(0.2, 0.34, 1.08);
    const transverseGeo = new THREE.BoxGeometry(2.25, 0.24, 0.26);
    const discGeo = new THREE.CylinderGeometry(0.98, 0.98, 1, 22);

    const spineRoot = new THREE.Group();
    scene.add(spineRoot);

    for (let i = 0; i < TOTAL_VERTEBRAE; i++) {
      const region: 'C' | 'T' | 'L' = i < 7 ? 'C' : i < 19 ? 'T' : 'L';
      const frac = i / (TOTAL_VERTEBRAE - 1);
      const baseY = 2.65 - frac * 5.05;

      // 自然生理 S 曲度
      let baseZ = 0;
      if (region === 'C') {
        baseZ = Math.sin((i / 6) * Math.PI) * 0.15;
      } else if (region === 'T') {
        baseZ = -Math.sin(((i - 6.5) / 12) * Math.PI) * 0.34;
      } else {
        baseZ = Math.sin(((i - 18.5) / 5.5) * Math.PI) * 0.26;
      }

      const sf =
        region === 'C'
          ? 0.22 + (i / 6) * 0.04
          : region === 'T'
            ? 0.27 + ((i - 7) / 11) * 0.09
            : 0.39 + ((i - 19) / 4) * 0.06;

      const bodyH = region === 'C' ? 0.125 : region === 'T' ? 0.16 : 0.2;

      const vGroup = new THREE.Group();
      vGroup.position.set(0, baseY, baseZ);

      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xf5f2eb,
        roughness: 0.55,
        metalness: 0.04,
      });
      const archMat = new THREE.MeshStandardMaterial({
        color: 0xeae5da,
        roughness: 0.58,
        metalness: 0.04,
      });

      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.scale.set(sf * 1.12, bodyH, sf * 0.94);
      bodyMesh.position.set(0, 0, sf * 0.28);
      vGroup.add(bodyMesh);

      const archMesh = new THREE.Mesh(archGeo, archMat);
      archMesh.scale.set(sf * 0.72, bodyH * 0.85, sf * 0.72);
      archMesh.position.set(0, 0, -sf * 0.32);
      vGroup.add(archMesh);

      const spinousMesh = new THREE.Mesh(spinousGeo, archMat);
      spinousMesh.scale.set(
        sf * 0.68,
        bodyH * 0.88,
        sf * (region === 'T' ? 0.88 : 0.68),
      );
      spinousMesh.position.set(0, -bodyH * 0.22, -sf * 0.96);
      spinousMesh.rotation.x = region === 'T' ? 0.48 : 0.18;
      vGroup.add(spinousMesh);

      const transverseMesh = new THREE.Mesh(transverseGeo, archMat);
      transverseMesh.scale.set(sf * 0.98, bodyH * 0.65, sf * 0.55);
      transverseMesh.position.set(0, 0, -sf * 0.35);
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

      if (i < TOTAL_VERTEBRAE - 1) {
        const discMat = new THREE.MeshStandardMaterial({
          color: 0xbae6fd,
          roughness: 0.3,
          metalness: 0.02,
          transparent: true,
          opacity: 0.86,
        });
        const discMesh = new THREE.Mesh(discGeo, discMat);
        discMesh.scale.set(sf * 1.06, 0.058, sf * 0.9);
        spineRoot.add(discMesh);
        discs.push({ mesh: discMesh, mat: discMat, index: i });
      }
    }

    // 2. 骶骨与骨盆髂骨翼
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, -2.74, 0.06);

    const sacrumMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 0.86, 6),
      ivoryBoneMat,
    );
    sacrumMesh.rotation.x = Math.PI;
    sacrumMesh.scale.set(1.15, 1, 0.56);
    pelvisGroup.add(sacrumMesh);

    const iliumShape = new THREE.Shape();
    iliumShape.moveTo(0, -0.25);
    iliumShape.quadraticCurveTo(0.62, -0.45, 0.88, 0.05);
    iliumShape.quadraticCurveTo(0.96, 0.52, 0.42, 0.62);
    iliumShape.quadraticCurveTo(0.12, 0.55, 0, 0.25);
    iliumShape.closePath();

    const iliumGeo = new THREE.ExtrudeGeometry(iliumShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      bevelSegments: 3,
    });
    iliumGeo.center();

    const leftIlium = new THREE.Mesh(iliumGeo, ivoryBoneMat);
    leftIlium.position.set(-0.68, 0.08, 0.14);
    leftIlium.rotation.set(0.2, 0.52, 0.08);
    leftIlium.scale.x = -1;
    pelvisGroup.add(leftIlium);

    const rightIlium = new THREE.Mesh(iliumGeo, ivoryBoneMat);
    rightIlium.position.set(0.68, 0.08, 0.14);
    rightIlium.rotation.set(0.2, -0.52, -0.08);
    pelvisGroup.add(rightIlium);
    scene.add(pelvisGroup);

    // 3. 完整 12 对立体扁平管状肋骨（真肋 1-7 + 假肋 8-10 + 浮肋 11-12）+ 冰蓝肋软骨 + 正前方三段胸骨
    const ribcageGroup = new THREE.Group();
    const ribGeometries: THREE.BufferGeometry[] = [];

    // 胸骨置于前胸正中（局部坐标系下 z ≈ +1.28）
    const sternumGroup = createSternumGroup(ivoryBoneMat);
    sternumGroup.position.set(0, 0.12, 1.24);
    ribcageGroup.add(sternumGroup);

    for (let r = 0; r < 12; r++) {
      const rf = r / 11; // 0 = Rib 1 (top), 1 = Rib 12 (bottom)
      const startY = 1.02 - r * 0.205;
      // 胸廓自然钟形曲线：中段（第 6-8 肋）最宽最深
      const bell = Math.sin(Math.pow(rf, 0.78) * Math.PI * 0.92);
      const widthX = 0.72 + bell * 0.62;
      const depthZ = 0.56 + bell * 0.52;
      const frontDrop = 0.22 + rf * 0.28;

      for (const side of [-1, 1] as const) {
        if (r < 7) {
          // 第 1-7 对真肋：后方胸椎横突 -> 侧面环绕（象牙白肋骨）-> 前方冰蓝肋软骨连接胸骨
          const bonePts = [
            new THREE.Vector3(side * 0.22, startY, -0.18),
            new THREE.Vector3(side * (widthX * 0.58), startY - 0.02, -0.34),
            new THREE.Vector3(side * widthX, startY - frontDrop * 0.45, depthZ * 0.22),
            new THREE.Vector3(side * (widthX * 0.82), startY - frontDrop * 0.82, depthZ * 0.88),
            new THREE.Vector3(side * (widthX * 0.48), startY - frontDrop * 0.95, 1.12),
          ];
          const boneCurve = new THREE.CatmullRomCurve3(bonePts);
          const boneGeoRib = createFlatRibGeometry(boneCurve, 0.056, 0.024, 24, 10);
          ribGeometries.push(boneGeoRib);
          ribcageGroup.add(new THREE.Mesh(boneGeoRib, ivoryBoneMat));

          // 肋软骨段直接汇入胸骨侧缘
          const sternumY = 0.74 - r * 0.195;
          const cartPts = [
            bonePts[bonePts.length - 1],
            new THREE.Vector3(side * (widthX * 0.28), (startY - frontDrop * 0.95 + sternumY) * 0.5, 1.24),
            new THREE.Vector3(side * 0.19, sternumY, 1.26),
          ];
          const cartCurve = new THREE.CatmullRomCurve3(cartPts);
          const cartGeoRib = createFlatRibGeometry(cartCurve, 0.048, 0.022, 12, 8);
          ribGeometries.push(cartGeoRib);
          ribcageGroup.add(new THREE.Mesh(cartGeoRib, cartilageMat));
        } else if (r < 10) {
          // 第 8-10 对假肋：前段软骨向上汇入第 7 肋弓
          const bonePts = [
            new THREE.Vector3(side * 0.23, startY, -0.16),
            new THREE.Vector3(side * (widthX * 0.6), startY - 0.03, -0.3),
            new THREE.Vector3(side * (widthX * 0.98), startY - frontDrop * 0.48, depthZ * 0.2),
            new THREE.Vector3(side * (widthX * 0.76), startY - frontDrop * 0.82, depthZ * 0.76),
          ];
          const boneCurve = new THREE.CatmullRomCurve3(bonePts);
          const boneGeoRib = createFlatRibGeometry(boneCurve, 0.052, 0.022, 20, 8);
          ribGeometries.push(boneGeoRib);
          ribcageGroup.add(new THREE.Mesh(boneGeoRib, ivoryBoneMat));

          // 向上汇聚至肋弓的冰蓝软骨
          const archOffset = (r - 7) * 0.11;
          const cartPts = [
            bonePts[bonePts.length - 1],
            new THREE.Vector3(side * (0.58 + archOffset), startY - frontDrop * 0.55, 1.02),
            new THREE.Vector3(side * (0.28 + archOffset * 0.7), -0.42 - archOffset * 0.55, 1.22),
          ];
          const cartCurve = new THREE.CatmullRomCurve3(cartPts);
          const cartGeoRib = createFlatRibGeometry(cartCurve, 0.044, 0.02, 12, 8);
          ribGeometries.push(cartGeoRib);
          ribcageGroup.add(new THREE.Mesh(cartGeoRib, cartilageMat));
        } else {
          // 第 11-12 对浮肋：较短、自由收尾于侧后方
          const shortScale = r === 10 ? 0.72 : 0.52;
          const floatPts = [
            new THREE.Vector3(side * 0.24, startY, -0.14),
            new THREE.Vector3(side * (widthX * 0.55 * shortScale), startY - 0.05, -0.25),
            new THREE.Vector3(side * (widthX * 0.88 * shortScale), startY - 0.22, 0.12),
          ];
          const floatCurve = new THREE.CatmullRomCurve3(floatPts);
          const floatGeoRib = createFlatRibGeometry(floatCurve, 0.044, 0.02, 14, 8);
          ribGeometries.push(floatGeoRib);
          ribcageGroup.add(new THREE.Mesh(floatGeoRib, ivoryBoneMat));
        }
      }
    }

    // 4. 双侧 S 型锁骨（Clavicles）、胸锁关节（SC Joints）与后外侧肩胛骨（Scapulae）+ 肱骨头
    const leftShoulderPivot = new THREE.Group();
    const rightShoulderPivot = new THREE.Group();
    // 枢轴精准位于胸骨柄上方左右胸锁关节处
    leftShoulderPivot.position.set(-0.22, 0.94, 1.24);
    rightShoulderPivot.position.set(0.22, 0.94, 1.24);

    for (const side of [-1, 1] as const) {
      const pivot = side === -1 ? leftShoulderPivot : rightShoulderPivot;

      // 胸锁关节淡金高亮球囊
      const scJoint = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 16), scJointMat);
      pivot.add(scJoint);

      // 优雅 S 型锁骨（自胸锁关节向外后方伸向肩峰）
      const clavCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.42, 0.08, 0.12),
        new THREE.Vector3(side * 0.92, 0.14, -0.24),
        new THREE.Vector3(side * 1.26, 0.12, -0.68),
      ]);
      const clavGeo = new THREE.TubeGeometry(clavCurve, 24, 0.052, 10, false);
      ribGeometries.push(clavGeo);
      pivot.add(new THREE.Mesh(clavGeo, clavicleMat));

      // 肩峰 + 肱骨头（展示肩膀位置与圆肩前引）
      const humeralHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 18, 18),
        ivoryShadowMat,
      );
      humeralHead.position.set(side * 1.34, -0.05, -0.78);
      pivot.add(humeralHead);

      // 后方肩胛骨翼板
      const scapula = createScapulaMesh(side, ivoryShadowMat);
      scapula.position.set(side * 0.88, -0.34, -1.32);
      scapula.rotation.set(0.08, side * 0.28, -side * 0.06);
      pivot.add(scapula);
    }

    ribcageGroup.add(leftShoulderPivot, rightShoulderPivot);
    scene.add(ribcageGroup);

    // 5. 脊髓与硬脊膜神经束（椎管内贯穿）
    const cordMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });
    const cordMesh = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.6, 0), new THREE.Vector3(0, -2.7, 0)]),
        44,
        0.068,
        10,
        false,
      ),
      cordMat,
    );
    scene.add(cordMesh);

    // 阶段 4 精准向后复位钴蓝立体箭头
    const resetArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(0, 0.2, 2.15),
      1.15,
      0x0047ab,
      0.32,
      0.22,
    );
    resetArrow.visible = false;
    scene.add(resetArrow);

    // 阶段 3 腰椎底部红色双向横向剪切力箭头
    const shearArrowFront = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, -2.05, 0.22),
      0.88,
      0xef4444,
      0.24,
      0.16,
    );
    const shearArrowBack = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(0, -2.32, -0.1),
      0.88,
      0xef4444,
      0.24,
      0.16,
    );
    shearArrowFront.visible = false;
    shearArrowBack.visible = false;
    scene.add(shearArrowFront, shearArrowBack);

    const colBoneNormal = new THREE.Color(0xf5f2eb);
    const colArchNormal = new THREE.Color(0xeae5da);
    const colCoral = new THREE.Color(0xf97316);
    const colRed = new THREE.Color(0xef4444);
    const colCordBlue = new THREE.Color(0x0284c7);
    const colCobalt = new THREE.Color(0x0047ab);
    const colDiscNormal = new THREE.Color(0xbae6fd);
    const tmpColor = new THREE.Color();
    const tmpVec = new THREE.Vector3();
    const tmpCamPos = new THREE.Vector3();
    const tmpCamTarget = new THREE.Vector3();

    // 医学图谱外拉引线：骨骼点位仅绘制小发光圆点，文字胶囊严格拉至最左/最右空白背景区，绝不遮挡骨骼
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

      // 引线终点连接到胶囊靠内侧的边缘中点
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

      let resetStretchStrength = 0;
      let resetPushStrength = 0;
      let resetDone = false;

      if (sim.isResetMode) {
        sim.resetElapsed += dt;
        const rt = sim.resetElapsed;
        if (rt < 1.3) {
          resetStretchStrength = Math.sin((rt / 1.3) * Math.PI);
          sim.currentProgress = THREE.MathUtils.lerp(sim.currentProgress, 0.92, dt * 3);
        } else if (rt < 3.5) {
          const u = Math.min(1, (rt - 1.3) / 2.2);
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

      const p = sim.currentProgress;
      const slipFactor = THREE.MathUtils.clamp(p / 0.5, 0, 1);
      const collapseFactor = THREE.MathUtils.clamp((p - 0.5) / 0.5, 0, 1);

      // 呼吸微动效：正常态饱满深呼吸，塌陷态呼吸幅度明显受压变浅
      const breathAmp = 0.022 * (1 - collapseFactor * 0.72);
      const breathWave = Math.sin(elapsed * 2.1) * breathAmp;

      const cordPoints: THREE.Vector3[] = [];

      // 1. 驱动 24 节椎骨自然细腻的生物力学微移（克制真实，绝不脱节）
      for (let i = 0; i < TOTAL_VERTEBRAE; i++) {
        const v = vertebrae[i];
        const isRoot = i === ROOT_SLIP_INDEX;
        const isAdj = i === ROOT_SLIP_INDEX + 1;

        // 源头椎骨仅轻微前移约椎体前后径的 14%~18%，清晰可见但不脱离序列
        const rootForward = isRoot
          ? slipFactor * 0.155
          : isAdj
            ? slipFactor * 0.055
            : Math.exp(-Math.pow((i - ROOT_SLIP_INDEX) / 2.2, 2)) * slipFactor * 0.035;

        // 上半身温和头前倾微变
        const upperCollapseZ =
          i < ROOT_SLIP_INDEX
            ? collapseFactor * Math.pow((ROOT_SLIP_INDEX - i) / ROOT_SLIP_INDEX, 1.25) * 0.28
            : 0;
        const upperDropY =
          i < ROOT_SLIP_INDEX
            ? -collapseFactor * ((ROOT_SLIP_INDEX - i) / ROOT_SLIP_INDEX) * 0.1
            : 0;

        // 自然克制的三维代偿微旋与轻度侧弯
        const frac = i / (TOTAL_VERTEBRAE - 1);
        const lateralX = collapseFactor * Math.sin(frac * Math.PI * 2.1) * 0.125;
        const axialTwist = collapseFactor * Math.sin(frac * Math.PI * 2.1) * 0.095;
        const lumbarShearZ = i >= 21 ? -collapseFactor * (i - 20) * 0.024 : 0;

        const finalX = lateralX;
        const finalY = v.baseY + upperDropY;
        const finalZ = v.baseZ + rootForward + upperCollapseZ + lumbarShearZ;

        v.group.position.set(finalX, finalY, finalZ);
        v.group.rotation.set(
          (i < ROOT_SLIP_INDEX ? collapseFactor * 0.075 : 0) + (isRoot ? slipFactor * 0.065 : 0),
          axialTwist,
          collapseFactor * Math.cos(frac * Math.PI * 2.1) * 0.042,
        );

        if (isRoot && slipFactor > 0.08 && !resetDone) {
          const pulse = 0.45 + Math.sin(elapsed * 5) * 0.18;
          v.bodyMat.color.copy(colBoneNormal).lerp(colCoral, slipFactor * 0.88);
          v.archMat.color.copy(colArchNormal).lerp(colRed, slipFactor * 0.85);
          v.bodyMat.emissive.copy(resetPushStrength > 0.1 ? colCobalt : colRed);
          v.bodyMat.emissiveIntensity =
            resetPushStrength > 0.1 ? resetPushStrength * 0.65 : slipFactor * pulse;
        } else if (resetPushStrength > 0.1 || resetStretchStrength > 0.1) {
          v.bodyMat.color.copy(colBoneNormal);
          v.archMat.color.copy(colArchNormal);
          v.bodyMat.emissive.copy(colCobalt);
          v.bodyMat.emissiveIntensity = (resetPushStrength + resetStretchStrength) * 0.16;
        } else {
          v.bodyMat.color.copy(colBoneNormal);
          v.archMat.color.copy(colArchNormal);
          v.bodyMat.emissiveIntensity = 0;
        }

        cordPoints.push(new THREE.Vector3(finalX, finalY, finalZ - 0.1));
      }

      // 2. 更新 23 块椎间盘（重点高亮腰椎 L4/L5、L5/S1 横向剪切力）
      for (let i = 0; i < discs.length; i++) {
        const d = discs[i];
        const vA = vertebrae[i].group.position;
        const vB = vertebrae[i + 1].group.position;
        d.mesh.position.set(
          (vA.x + vB.x) * 0.5,
          (vA.y + vB.y) * 0.5,
          (vA.z + vB.z) * 0.5 + 0.09,
        );

        const isLumbarDisc = i >= 21;
        if (isLumbarDisc && collapseFactor > 0.15) {
          const bulge = 1 + collapseFactor * (0.12 + Math.sin(elapsed * 5) * 0.03);
          d.mesh.scale.set(0.45 * bulge, 0.054 * (1 - collapseFactor * 0.12), 0.4 * bulge);
          d.mat.color.copy(colDiscNormal).lerp(colRed, collapseFactor * 0.9);
          d.mat.emissive.copy(colRed);
          d.mat.emissiveIntensity = collapseFactor * 0.65;
        } else {
          const region = vertebrae[i].region;
          const sf =
            region === 'C'
              ? 0.22 + (i / 6) * 0.04
              : region === 'T'
                ? 0.27 + ((i - 7) / 11) * 0.09
                : 0.39 + ((i - 19) / 4) * 0.06;
          d.mesh.scale.set(sf * 1.06, 0.058, sf * 0.9);
          d.mat.color.copy(colDiscNormal);
          d.mat.emissiveIntensity = 0;
        }
      }

      // 3. 更新脊髓神经束
      cordPoints.push(new THREE.Vector3(0, -2.65, -0.04));
      const newCurve = new THREE.CatmullRomCurve3(cordPoints);
      const nextCordGeo = new THREE.TubeGeometry(newCurve, 44, 0.064, 8, false);
      cordMesh.geometry.dispose();
      cordMesh.geometry = nextCordGeo;

      if (resetStretchStrength > 0.06 || resetPushStrength > 0.06) {
        cordMat.color.copy(colCobalt);
        cordMat.emissive.copy(colCordBlue);
        cordMat.emissiveIntensity = 1.1;
      } else {
        tmpColor.copy(colCordBlue).lerp(colRed, Math.min(1, slipFactor * 0.65 + collapseFactor * 0.5));
        cordMat.color.copy(tmpColor);
        cordMat.emissive.copy(tmpColor);
        cordMat.emissiveIntensity = 0.45 + slipFactor * 0.45;
      }

      // 4. 整块胸廓（12 对肋骨 + 胸骨）与双侧锁骨/肩胛骨自然温和联动
      const t6Pos = vertebrae[ROOT_SLIP_INDEX].group.position;
      ribcageGroup.position.set(
        t6Pos.x * 0.45,
        0.18 - collapseFactor * 0.13 + breathWave * 0.45,
        t6Pos.z * 0.35 - collapseFactor * 0.03,
      );
      ribcageGroup.rotation.set(
        collapseFactor * 0.08 - breathWave * 0.35, // 胸骨自然轻微下沉前倾
        collapseFactor * 0.06, // 胸廓轻度三维旋转
        collapseFactor * 0.04, // 轻度高低肩侧倾
      );
      ribcageGroup.scale.set(
        1 + breathWave - collapseFactor * 0.025,
        1 + breathWave * 0.6 - collapseFactor * 0.045,
        1 + breathWave * 1.4 - collapseFactor * 0.085, // 胸腔前后径自然轻度压缩
      );

      // 双侧锁骨与胸锁关节：自然微幅内扣下沉 + 轻微高低肩
      leftShoulderPivot.rotation.set(
        collapseFactor * 0.06,
        -collapseFactor * 0.14,
        -collapseFactor * 0.075,
      );
      rightShoulderPivot.rotation.set(
        collapseFactor * 0.045,
        collapseFactor * 0.12,
        collapseFactor * 0.028,
      );

      // 骨盆轻度代偿旋转倾斜
      pelvisGroup.rotation.set(
        collapseFactor * 0.035,
        -collapseFactor * 0.05,
        -collapseFactor * 0.035,
      );

      // 5. 力学指示箭头
      const showNoMuscle = !sim.isResetMode && slipFactor > 0.22 && collapseFactor < 0.55;
      const showCollapse = !sim.isResetMode && collapseFactor > 0.35;
      const showResetArrow = sim.isResetMode && resetPushStrength > 0.05;

      shearArrowFront.visible = showCollapse;
      shearArrowBack.visible = showCollapse;
      if (showCollapse) {
        const l5Pos = vertebrae[23].group.position;
        const pulse = Math.sin(elapsed * 6) * 0.08;
        shearArrowFront.position.set(l5Pos.x, l5Pos.y + 0.14, l5Pos.z + 0.32 + pulse);
        shearArrowBack.position.set(l5Pos.x, l5Pos.y - 0.12, l5Pos.z - 0.32 - pulse);
      }

      resetArrow.visible = showResetArrow;
      if (showResetArrow) {
        resetArrow.position.set(t6Pos.x, t6Pos.y + 0.1, t6Pos.z + 2.2 - resetPushStrength * 0.4);
      }

      // 6. 视角平滑过渡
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

      // 7. 医学图谱外拉细引线标注（文字胶囊固定停靠在左右边缘空白区，中央骨骼 100% 完整无遮挡）
      updateLeaderCallout(
        calloutForwardRef.current,
        lineForwardRef.current,
        dotForwardRef.current,
        new THREE.Vector3(t6Pos.x, t6Pos.y, t6Pos.z),
        showNoMuscle,
        'left',
        0.38,
      );

      const scWorld = new THREE.Vector3();
      leftShoulderPivot.getWorldPosition(scWorld);
      updateLeaderCallout(
        calloutClavicleRef.current,
        lineClavicleRef.current,
        dotClavicleRef.current,
        scWorld,
        showCollapse,
        'left',
        0.22,
      );

      const sternumWorld = new THREE.Vector3();
      sternumGroup.getWorldPosition(sternumWorld);
      updateLeaderCallout(
        calloutRibcageRef.current,
        lineRibcageRef.current,
        dotRibcageRef.current,
        sternumWorld,
        showCollapse,
        'right',
        0.48,
      );

      const l5Pos = vertebrae[23].group.position;
      updateLeaderCallout(
        calloutLumbarRef.current,
        lineLumbarRef.current,
        dotLumbarRef.current,
        new THREE.Vector3(l5Pos.x, l5Pos.y + 0.05, l5Pos.z),
        showCollapse,
        'left',
        0.78,
      );

      if (sim.isResetMode && calloutResetRef.current) {
        const nextLabel =
          resetStretchStrength > 0.05
            ? resetLabelsRef.current.stretch
            : resetDone
              ? resetLabelsRef.current.opened
              : resetLabelsRef.current.reset;
        if (calloutResetRef.current.textContent !== nextLabel) {
          calloutResetRef.current.textContent = nextLabel;
        }
      }
      updateLeaderCallout(
        calloutResetRef.current,
        lineResetRef.current,
        dotResetRef.current,
        sternumWorld,
        sim.isResetMode,
        'right',
        0.26,
      );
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
      iliumGeo.dispose();
      for (const g of ribGeometries) g.dispose();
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

      {/* 一屏同框主卡片：桌面端「左 7 列 3D 解剖视窗 + 右 5 列交互与实时解说」，整体等高 550px */}
      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4 dark:border-slate-800 dark:bg-[#111827]">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
          {/* 左侧：7 列 3D 医学解剖视窗（深色模式自动切换深邃医疗夜空蓝渐变） */}
          <div className="relative overflow-hidden rounded-2xl border border-[#93C5FD]/70 bg-gradient-to-b from-[#60A5FA] via-[#93C5FD] to-[#DBEAFE] lg:col-span-7 dark:border-blue-900/70 dark:from-[#0F172A] dark:via-[#172554] dark:to-[#1E3A8A]">
            {/* 顶部悬浮：左上角标注开关 + 右上角 4 视角快捷胶囊 */}
            <div className="absolute top-3 right-3 left-3 z-20 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                {webglOk && (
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
                {/* 医学图谱外拉细引线 + 边缘精简磨砂胶囊（拖动旋转时自动淡化至 20% 避让视线） */}
                <div
                  className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-200 ${
                    !showLabels ? 'opacity-0' : isDragging ? 'opacity-20' : 'opacity-100'
                  }`}
                >
                  <svg className="absolute inset-0 h-full w-full overflow-visible">
                    {/* 阶段 2 源头前移引线 */}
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

                    {/* 阶段 3 胸锁内扣引线 */}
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

                    {/* 阶段 3 胸廓微沉引线 */}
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

                    {/* 阶段 3 腰椎受压引线 */}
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

                    {/* 阶段 4 复位引线 */}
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

                  {/* 边缘停靠的精简半透明磨砂标签胶囊（深色模式自动转为深色磨砂胶囊） */}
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

          {/* 右侧：5 列交互控制与实时解说面板（桌面端与左侧 550px 等高对齐） */}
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

            {/* 3. 底部实时解说高亮框（紧贴阶段按钮下方，一屏直看无需滚动） */}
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

                {/* 身体症状/力学特征标签 */}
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
