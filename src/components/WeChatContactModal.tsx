import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { contactConfig, practitionerProfile } from '../data/siteContent';
import { useI18n } from '../i18n/I18nContext';

type ContactChannel = 'wechat' | 'whatsapp' | 'instagram';

interface WeChatContactModalProps {
  open: boolean;
  onClose: () => void;
}

export function WeChatContactModal({ open, onClose }: WeChatContactModalProps) {
  const { t, tc } = useI18n();
  const [channel, setChannel] = useState<ContactChannel>('wechat');
  const [copiedKey, setCopiedKey] = useState<'wechat' | 'instagram' | null>(null);

  if (!open) return null;

  const copyText = async (value: string, key: 'wechat' | 'instagram') => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        throw new Error('Fallback copy');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, value.length);
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white dark:bg-[#111827] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3.5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-slate-100">{t('modalContactTitle')}</h3>
              <p className="text-xs text-[#475569] dark:text-slate-300">{t('modalContactSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-[#64748B] dark:text-slate-400 transition hover:bg-[#F1F5F9] dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 主理康复师身份认证提示 */}
        <div className="mb-3 flex items-center gap-2 rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 px-3.5 py-2.5 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA] ring-1 ring-[#BFDBFE]/80 dark:ring-blue-800/60">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
          <span className="leading-snug">{tc(practitionerProfile.modalIdentity)}</span>
        </div>

        {/* 三大联系方式切换栏：微信 | WhatsApp | Instagram */}
        <div
          role="tablist"
          aria-label="Contact channels"
          className="mb-3.5 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F1F5F9] dark:bg-slate-800 p-1"
        >
          {(
            [
              ['wechat', 'channelWechat'],
              ['whatsapp', 'channelWhatsapp'],
              ['instagram', 'channelInstagram'],
            ] as const
          ).map(([tabKey, labelKey]) => {
            const active = channel === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChannel(tabKey)}
                className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0047AB] text-white shadow-2xs'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0047AB] dark:hover:text-blue-400'
                }`}
              >
                {t(labelKey)}
              </button>
            );
          })}
        </div>

        {/* ================================================================
         * 1. 微信 WeChat 面板
         * ============================================================== */}
        {channel === 'wechat' && (
          <>
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 p-4 text-center">
              {/* 二维码外围强制保留纯白衬底，确保深色模式下手机长按与电脑扫码 100% 秒识别 */}
              <div className="mx-auto mb-3 inline-block rounded-xl bg-white p-3 shadow-xs ring-1 ring-[#E2E8F0] dark:ring-slate-700">
                <img
                  src={contactConfig.wechatQrPath}
                  alt="WeChat QR Code"
                  className="h-44 w-44 rounded-lg object-contain select-none sm:h-48 sm:w-48"
                />
              </div>
              <p className="text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">{t('qrHintWechat')}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#475569] dark:text-slate-300">
                {t('qrHintExternal')}
              </p>
              <div className="mt-3 flex justify-center">
                <a
                  href={contactConfig.wechatQrPath}
                  download="ABC-WeChat-QR.png"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] dark:border-blue-800/60 bg-white dark:bg-[#111827] px-3.5 py-1.5 text-xs font-medium text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t('btnSaveQr')}
                </a>
              </div>
            </div>

            <div className="mt-3.5 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                    {t('labelWechatId')}
                  </span>
                  <p className="font-mono text-base font-bold tracking-wide text-[#0F172A] dark:text-slate-100">
                    {contactConfig.wechatId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(contactConfig.wechatId, 'wechat')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    copiedKey === 'wechat'
                      ? 'bg-[#0047AB] text-white'
                      : 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA] hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60'
                  }`}
                >
                  {copiedKey === 'wechat' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copiedKey === 'wechat' ? t('copiedSuccess') : t('btnCopyWechat')}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ================================================================
         * 2. WhatsApp 面板
         * ============================================================== */}
        {channel === 'whatsapp' && (
          <div className="space-y-3.5">
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 p-4 text-center">
              {contactConfig.whatsappQrPath && (
                <div className="mx-auto mb-3 inline-block rounded-xl bg-white p-3 shadow-xs ring-1 ring-[#E2E8F0] dark:ring-slate-700">
                  <img
                    src={contactConfig.whatsappQrPath}
                    alt="WhatsApp QR Code"
                    className="h-44 w-44 rounded-lg object-contain select-none sm:h-48 sm:w-48"
                  />
                </div>
              )}
              <p className="text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">{t('qrHintWhatsapp')}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {contactConfig.whatsappQrPath && (
                  <a
                    href={contactConfig.whatsappQrPath}
                    download="ABC-WhatsApp-QR.png"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] dark:border-blue-800/60 bg-white dark:bg-[#111827] px-3.5 py-1.5 text-xs font-medium text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t('btnSaveQr')}
                  </a>
                )}
              </div>
            </div>

            {contactConfig.whatsappUrl && (
              <a
                href={contactConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#16A34A] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t('btnOpenWhatsapp')}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-85" />
              </a>
            )}
          </div>
        )}

        {/* ================================================================
         * 3. Instagram 面板
         * ============================================================== */}
        {channel === 'instagram' && (
          <div className="space-y-3.5">
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 p-4 text-center">
              {contactConfig.instagramQrPath && (
                <div className="mx-auto mb-3 inline-block rounded-xl bg-white p-3 shadow-xs ring-1 ring-[#E2E8F0] dark:ring-slate-700">
                  <img
                    src={contactConfig.instagramQrPath}
                    alt="Instagram QR Code"
                    className="h-44 w-44 rounded-lg object-contain select-none sm:h-48 sm:w-48"
                  />
                </div>
              )}
              <p className="text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">{t('qrHintInstagram')}</p>
              <div className="mt-3 flex justify-center">
                {contactConfig.instagramQrPath && (
                  <a
                    href={contactConfig.instagramQrPath}
                    download="ABC-Instagram-QR.png"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] dark:border-blue-800/60 bg-white dark:bg-[#111827] px-3.5 py-1.5 text-xs font-medium text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t('btnSaveQr')}
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">Instagram</span>
                  <p className="font-mono text-base font-bold tracking-wide text-[#0F172A] dark:text-slate-100">
                    {contactConfig.instagramHandle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(contactConfig.instagramHandle ?? '@abc_cole', 'instagram')
                  }
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    copiedKey === 'instagram'
                      ? 'bg-[#0047AB] text-white'
                      : 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA] hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60'
                  }`}
                >
                  {copiedKey === 'instagram' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === 'instagram' ? t('copiedHandleSuccess') : t('btnCopyInstagram')}
                </button>
              </div>
            </div>

            {contactConfig.instagramUrl && (
              <a
                href={contactConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0047AB] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
              >
                <span>{t('btnOpenInstagram')}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-85" />
              </a>
            )}
          </div>
        )}

        {/* 营业时间与地点说明 */}
        <div className="mt-3.5 space-y-1.5 px-1 text-xs text-[#475569] dark:text-slate-300">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
            <span>
              <strong className="font-medium text-[#0F172A] dark:text-slate-100">{t('labelHours')}：</strong>
              {tc(contactConfig.businessHours)}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-blue-400" />
            <span>
              <strong className="font-medium text-[#0F172A] dark:text-slate-100">{t('labelLocation')}：</strong>
              {tc(contactConfig.studioAddress)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
