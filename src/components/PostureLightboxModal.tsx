import { Calendar, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import type { PostureComparisonRecord, PostureViewType } from '../types/clinic';
import { NoteChipsDisplay } from './NoteChipsDisplay';

export function getPostureViewLabelKey(viewType: PostureViewType) {
  if (viewType === 'anterior') return 'postureViewAnterior' as const;
  if (viewType === 'posterior') return 'postureViewPosterior' as const;
  return 'postureViewLateral' as const;
}

interface PostureLightboxModalProps {
  record: PostureComparisonRecord | null;
  onClose: () => void;
}

export function PostureLightboxModal({ record, onClose }: PostureLightboxModalProps) {
  const { t } = useI18n();
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!record) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  const handleZoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.4).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.4).toFixed(2))));
  const handleReset = () => setZoom(1);

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-slate-950/92 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* 顶部工具栏 */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/75 px-4 py-3 text-white sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0047AB] px-2.5 py-1 text-xs font-bold text-white">
            {t(getPostureViewLabelKey(record.viewType))}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-200">
            <Calendar className="h-3.5 w-3.5 text-blue-400" />
            {record.recordDate}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="cursor-pointer rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-xs font-bold text-slate-200">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 3}
            aria-label="Zoom in"
            className="cursor-pointer rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset zoom"
              className="cursor-pointer rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ml-1 cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 高清图像缩放滚动区（支持触屏双指缩放与滚动平移） */}
      <div
        className="flex flex-1 items-center justify-center overflow-auto p-3 sm:p-6"
        style={{ touchAction: 'pinch-zoom pan-x pan-y' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={record.comparisonImageUrl}
          alt={`${record.recordDate} ${t(getPostureViewLabelKey(record.viewType))}`}
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => (z > 1 ? 1 : 1.8));
          }}
          style={{
            width: zoom === 1 ? 'auto' : `${Math.round(zoom * 100)}%`,
            maxHeight: zoom === 1 ? '76dvh' : 'none',
            maxWidth: zoom === 1 ? '100%' : 'none',
          }}
          className="cursor-zoom-in rounded-2xl object-contain shadow-2xl transition-all duration-200 select-none"
        />
      </div>

      {/* 底部备注与操作提示 */}
      <div
        className="shrink-0 border-t border-white/10 bg-slate-950/80 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-white sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        {record.notes && (
          <div className="mb-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-100">
            <NoteChipsDisplay notes={record.notes} compact />
          </div>
        )}
        <p className="text-center text-[11px] text-slate-400">{t('postureLightboxZoomHint')}</p>
      </div>
    </div>
  );
}
