import type { TimelineStep } from '../data/siteContent';

export function HeroAlignmentIllustration() {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full"
      aria-hidden="true"
    >
      <rect width="320" height="220" rx="20" className="fill-[#EFF6FF] dark:fill-slate-800/80" />
      <circle cx="255" cy="52" r="46" className="fill-[#BFDBFE] opacity-60 dark:fill-blue-900/40" />
      <circle cx="64" cy="175" r="38" className="fill-[#E2E8F0] opacity-70 dark:fill-slate-700/50" />

      {/* 左侧：代偿歪斜示意图 */}
      <g transform="translate(34, 24)">
        <rect width="108" height="172" rx="14" className="fill-white stroke-[#E2E8F0] dark:fill-slate-900 dark:stroke-slate-700" />
        <line x1="54" y1="26" x2="54" y2="144" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
        <circle cx="62" cy="40" r="10" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
        <path d="M31 64 L79 54" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
        <path
          d="M57 58 C64 78, 42 98, 59 116"
          stroke="#B45309"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M35 121 L73 111" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="20" y="142" width="68" height="18" rx="9" fill="#FEF3C7" />
        <text x="54" y="154" textAnchor="middle" fill="#92400E" fontSize="9.5" fontWeight="600">
          Shift / Stress
        </text>
      </g>

      {/* 中间轻柔引导箭头 */}
      <path
        d="M150 110 H170 M165 104 L171 110 L165 116"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 右侧：ABC 结构归位平衡图 */}
      <g transform="translate(178, 24)">
        <rect width="108" height="172" rx="14" strokeWidth="1.5" className="fill-white stroke-[#93C5FD] dark:fill-slate-900 dark:stroke-blue-700" />
        <line x1="54" y1="24" x2="54" y2="140" stroke="#2563EB" strokeDasharray="3 3" strokeWidth="1.5" opacity="0.45" />
        <circle cx="54" cy="39" r="10" fill="#DBEAFE" stroke="#0047AB" strokeWidth="2" />
        <path d="M30 60 H78" stroke="#0047AB" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M54 54 V116" stroke="#0047AB" strokeWidth="3" strokeLinecap="round" />
        <circle cx="54" cy="70" r="2.6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <circle cx="54" cy="84" r="2.6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <circle cx="54" cy="98" r="2.6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <path d="M34 116 H74" stroke="#0047AB" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="20" y="142" width="68" height="18" rx="9" fill="#EFF6FF" />
        <text x="54" y="154" textAnchor="middle" fill="#0047AB" fontSize="9.5" fontWeight="600">
          ABC™ Aligned
        </text>
      </g>
    </svg>
  );
}

export function TimelineStepIllustration({ type }: { type: TimelineStep['illustrationType'] }) {
  if (type === 'assessment') {
    return (
      <svg viewBox="0 0 120 84" fill="none" className="h-20 w-28 shrink-0" aria-hidden="true">
        <rect width="120" height="84" rx="12" className="fill-[#EFF6FF] dark:fill-slate-800" />
        <line x1="60" y1="12" x2="60" y2="72" stroke="#60A5FA" strokeDasharray="3 3" strokeWidth="1.5" />
        <circle cx="60" cy="24" r="7" stroke="#0047AB" strokeWidth="2" fill="#FFFFFF" />
        <path d="M40 38 H80" stroke="#0047AB" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M44 58 H76" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="76" cy="58" r="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
      </svg>
    );
  }
  if (type === 'adjustment') {
    return (
      <svg viewBox="0 0 120 84" fill="none" className="h-20 w-28 shrink-0" aria-hidden="true">
        <rect width="120" height="84" rx="12" className="fill-[#EFF6FF] dark:fill-slate-800" />
        <path d="M36 52 C48 34, 72 34, 84 52" stroke="#0047AB" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="34" r="8" fill="#DBEAFE" stroke="#0047AB" strokeWidth="2" />
        <path d="M46 22 Q60 14 74 22" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M40 64 H80" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'recheck') {
    return (
      <svg viewBox="0 0 120 84" fill="none" className="h-20 w-28 shrink-0" aria-hidden="true">
        <rect width="120" height="84" rx="12" className="fill-[#EFF6FF] dark:fill-slate-800" />
        <circle cx="60" cy="42" r="22" fill="#FFFFFF" stroke="#0047AB" strokeWidth="2" />
        <path
          d="M50 42 L57 49 L71 35"
          stroke="#2563EB"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 84" fill="none" className="h-20 w-28 shrink-0" aria-hidden="true">
      <rect width="120" height="84" rx="12" className="fill-[#F1F5F9] dark:fill-slate-800" />
      <rect x="30" y="20" width="60" height="44" rx="8" strokeWidth="1.8" className="fill-white stroke-[#CBD5E1] dark:fill-slate-900 dark:stroke-slate-600" />
      <path d="M42 34 H78 M42 43 H72 M42 52 H64" stroke="#0047AB" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
