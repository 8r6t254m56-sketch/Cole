import { Check, Copy, Download, MapPin, Clock, X, MessageCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { contactConfig, practitionerProfile } from '../data/siteContent';
import { useI18n } from '../i18n/I18nContext';

interface WeChatContactModalProps {
  open: boolean;
  onClose: () => void;
}

export function WeChatContactModal({ open, onClose }: WeChatContactModalProps) {
  const { t, tc } = useI18n();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopyWechat = async () => {
    const id = contactConfig.wechatId;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(id);
      } else {
        throw new Error('Fallback copy');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = id;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, id.length);
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#0047AB]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">{t('modalContactTitle')}</h3>
              <p className="text-xs text-[#475569]">{t('modalContactSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-[#64748B] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 主理康复师身份认证提示 */}
        <div className="mb-3 flex items-center gap-2 rounded-2xl bg-[#EFF6FF] px-3.5 py-2.5 text-xs font-semibold text-[#0047AB] ring-1 ring-[#BFDBFE]/80">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB]" />
          <span className="leading-snug">{tc(practitionerProfile.modalIdentity)}</span>
        </div>

        {/* 二维码区：使用真实 <img> 标签确保微信内置浏览器可长按识别 */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-center">
          <div className="mx-auto mb-3 inline-block rounded-2xl bg-white p-3 shadow-xs ring-1 ring-[#E2E8F0]">
            <img
              src={contactConfig.wechatQrPath}
              alt="WeChat QR Code"
              className="h-44 w-44 rounded-lg object-contain select-none sm:h-48 sm:w-48"
            />
          </div>
          <p className="text-xs font-semibold text-[#0047AB]">{t('qrHintWechat')}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#475569]">{t('qrHintExternal')}</p>

          <div className="mt-3 flex justify-center">
            <a
              href={contactConfig.wechatQrPath}
              download="ABC-WeChat-QR.png"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0047AB] transition hover:bg-[#EFF6FF]"
            >
              <Download className="h-3.5 w-3.5" />
              {t('btnSaveQr')}
            </a>
          </div>
        </div>

        {/* 一键复制微信号 */}
        <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-medium text-[#64748B]">{t('labelWechatId')}</span>
              <p className="font-mono text-base font-bold tracking-wide text-[#0F172A]">
                {contactConfig.wechatId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyWechat}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                copied
                  ? 'bg-[#0047AB] text-white'
                  : 'bg-[#EFF6FF] text-[#0047AB] hover:bg-[#DBEAFE]'
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? t('copiedSuccess') : t('btnCopyWechat')}
            </button>
          </div>
          {contactConfig.bookingTip && tc(contactConfig.bookingTip) && (
            <p className="mt-2.5 rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs text-[#334155] ring-1 ring-[#E2E8F0]/70">
              {tc(contactConfig.bookingTip)}
            </p>
          )}
        </div>

        {/* 营业时间与地点说明 */}
        <div className="mt-3 space-y-1.5 px-1 text-xs text-[#475569]">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            <span>
              <strong className="font-medium text-[#0F172A]">{t('labelHours')}：</strong>
              {tc(contactConfig.businessHours)}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            <span>
              <strong className="font-medium text-[#0F172A]">{t('labelLocation')}：</strong>
              {tc(contactConfig.studioAddress)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
