import {
  Activity,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardList,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
  ZoomIn,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { clinicService } from '../services/clinicService';
import { useI18n } from '../i18n/I18nContext';
import type { ActionType, ClientWithVisits, PostureComparisonRecord } from '../types/clinic';
import { NoteChipsDisplay } from './NoteChipsDisplay';
import { getPostureViewLabelKey, PostureLightboxModal } from './PostureLightboxModal';

const CLIENT_SESSION_KEY = 'abc_client_archive_session_id';

/**
 * 按客户真实号码的地区格式与位数进行星号打码，仅保留最后 4 位（若有 +区号 则保留区号前缀与原有空格/分隔符）：
 * - 香港 8 位（90291882） -> **** 1882
 * - 大陆 11 位（15819176059） -> *** **** 6059
 * - 英国（+44 7971 160378） -> +44 **** **0378
 * - 美国（+1 (415) 555-2671） -> +1 (***) ***-2671
 */
function formatMaskedPhone(phone: string | undefined, fallbackLast4: string): string {
  const raw = (phone ?? '').trim();
  if (!raw) return `**** ${fallbackLast4}`;

  const totalDigits = (raw.match(/\d/g) ?? []).length;
  if (totalDigits <= 4) return raw;

  // 若是纯数字（不含空格/连字符/+区号），按常见地区位数优雅分组打码
  if (/^\d+$/.test(raw)) {
    const last4 = raw.slice(-4);
    if (raw.length === 8) return `**** ${last4}`; // 香港 / 澳门 8 位
    if (raw.length === 11) return `*** **** ${last4}`; // 大陆 11 位
    if (raw.length === 10) return `*** *** ${last4}`; // 美加 / 台湾 10 位
    return `${'*'.repeat(raw.length - 4)} ${last4}`;
  }

  // 含国际区号（+XX）或空格/短横线/括号：保留原始排版与区号前缀，仅对中间数字打码，保留末 4 位数字
  let prefixDigitCount = 0;
  const countryCodeMatch = raw.match(/^\+\d{1,3}(?=[\s\-()])/);
  if (countryCodeMatch) {
    prefixDigitCount = (countryCodeMatch[0].match(/\d/g) ?? []).length;
  }

  // 保证至少保留末尾 4 位，且不会把区号算进末 4 位里
  const revealStartDigitIdx = Math.max(prefixDigitCount, totalDigits - 4);
  let digitIdx = 0;
  let result = '';

  for (const ch of raw) {
    if (/\d/.test(ch)) {
      const keep = digitIdx < prefixDigitCount || digitIdx >= revealStartDigitIdx;
      result += keep ? ch : '*';
      digitIdx += 1;
    } else {
      result += ch;
    }
  }

  return result;
}

export function ClientArchive() {
  const { t, convertText, formatCurrency } = useI18n();
  const [nameInput, setNameInput] = useState('');
  const [last4Input, setLast4Input] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [profile, setProfile] = useState<ClientWithVisits | null>(null);
  const [lightboxPosture, setLightboxPosture] = useState<PostureComparisonRecord | null>(null);

  const isCloud = clinicService.isCloudMode();

  const refreshActiveProfile = useCallback(async (clientId: string, silent = true) => {
    if (!silent) setRefreshing(true);
    try {
      const latest = await clinicService.getClientWithVisits(clientId);
      if (latest) {
        setProfile(latest);
      }
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const savedId = window.sessionStorage.getItem(CLIENT_SESSION_KEY);
    if (savedId) {
      void refreshActiveProfile(savedId, true);
    }
  }, [refreshActiveProfile]);

  useEffect(() => {
    if (!profile?.client.id) return;
    const clientId = profile.client.id;

    const unsubscribe = clinicService.subscribeToClientUpdates(clientId, () => {
      void refreshActiveProfile(clientId, true);
    });

    const handleFocus = () => {
      void refreshActiveProfile(clientId, true);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleFocus);
    };
  }, [profile?.client.id, refreshActiveProfile]);

  const performLogin = async (name: string, last4: string) => {
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await clinicService.verifyClientLogin(name, last4);
      if (!res) {
        setErrorMsg(t('loginMismatchError'));
        return;
      }
      setProfile(res);
      window.sessionStorage.setItem(CLIENT_SESSION_KEY, res.client.id);
    } catch {
      setErrorMsg(t('loginMismatchError'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void performLogin(nameInput, last4Input);
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(CLIENT_SESSION_KEY);
    setProfile(null);
    setNameInput('');
    setLast4Input('');
    setErrorMsg('');
  };

  const getActionBadge = (action: ActionType) => {
    if (action === 'deduct') {
      return {
        label: t('actionDeduct'),
        cls: 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#0047AB] dark:text-[#60A5FA]',
      };
    }
    if (action === 'recharge') {
      return {
        label: t('actionRecharge'),
        cls: 'bg-[#FEF3C7] text-[#92400E] dark:text-amber-300',
      };
    }
    return {
      label: t('actionSingle'),
      cls: 'bg-[#F1F5F9] dark:bg-slate-800 text-[#334155] dark:text-slate-300',
    };
  };

  if (!profile) {
    return (
      <div className="mx-auto max-w-md px-4 pt-6 pb-24 sm:pt-8">
        <div className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 shadow-xs">
          <div className="mb-5 space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
              {t('portalBadge')}
            </span>
            <h1 className="text-xl font-bold text-[#0F172A] dark:text-slate-100">{t('portalTitle')}</h1>
            <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">{t('portalSubtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                {t('fieldClientName')}
              </label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t('placeholderClientName')}
                className="w-full rounded-2xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 px-4 py-3 text-sm text-[#0F172A] dark:text-slate-100 outline-none transition focus:border-[#0047AB] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 dark:bg-[#111827] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                {t('fieldPhoneLast4')}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={4}
                required
                value={last4Input}
                onChange={(e) => setLast4Input(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t('placeholderPhoneLast4')}
                className="w-full rounded-2xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 px-4 py-3 font-mono text-base tracking-[0.25em] text-[#0F172A] dark:text-slate-100 outline-none transition focus:border-[#0047AB] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 dark:bg-[#111827] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            {errorMsg && (
              <div className="rounded-2xl border border-[#FECACA] dark:border-red-900/60 bg-[#FEF2F2] dark:bg-red-950/50 px-3.5 py-2.5 text-xs leading-relaxed text-[#B91C1C] dark:text-red-400">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !nameInput.trim() || last4Input.length !== 4}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0047AB] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserCheck className="h-4 w-4" />
              {loading ? t('verifying') : t('btnViewArchive')}
            </button>
          </form>

          {!isCloud && (
            <div className="mt-5 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                <Sparkles className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                {t('demoAccountsHintTitle')}
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { name: '陈思琪', last4: '6824' },
                  { name: '林志远', last4: '3190' },
                ].map((demo) => (
                  <button
                    key={demo.last4}
                    type="button"
                    onClick={() => {
                      setNameInput(demo.name);
                      setLast4Input(demo.last4);
                      void performLogin(demo.name, demo.last4);
                    }}
                    className="cursor-pointer rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:text-slate-100 transition hover:border-[#2563EB] hover:text-[#0047AB] dark:hover:text-blue-400"
                  >
                    {convertText(demo.name)} · {demo.last4}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const { client, visits, postureComparisons = [] } = profile;

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pt-5 pb-24 sm:px-6 sm:pt-7">
      <section className="rounded-3xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#0047AB] dark:text-[#60A5FA]">
              <CheckCircle2 className="h-3 w-3 text-[#2563EB] dark:text-blue-400" />
              {t('clientWelcome')}
            </span>
            <h1 className="mt-1.5 text-xl font-bold text-[#0F172A] dark:text-slate-100">
              {convertText(client.name)}
            </h1>
            <p className="font-mono text-xs text-[#64748B] dark:text-slate-400">
              {formatMaskedPhone(client.phone, client.phoneLast4)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshActiveProfile(client.id, false)}
              disabled={refreshing}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-[#0047AB] dark:text-[#60A5FA] transition hover:bg-[#EFF6FF] dark:hover:bg-blue-950/60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              {t('btnRefreshRecord')}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] px-3 py-1.5 text-xs font-medium text-[#475569] dark:text-slate-300 transition hover:bg-[#F1F5F9] dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t('btnSwitchAccount')}
            </button>
          </div>
        </div>

        {/* 3 个核心统计卡片 */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 p-3 text-center ring-1 ring-[#E2E8F0]/80 sm:p-4">
            <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#111827] text-[#0047AB] dark:text-[#60A5FA] shadow-2xs">
              <Activity className="h-4 w-4" />
            </div>
            <div className="text-[11px] text-[#475569] dark:text-slate-300">{t('statTotalVisits')}</div>
            <div className="mt-0.5 text-xl font-extrabold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
              {client.totalVisits}
              <span className="ml-0.5 text-xs font-medium text-[#64748B] dark:text-slate-400">
                {Math.abs(client.totalVisits) === 1 ? t('unitVisitSingular') : t('unitVisits')}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#0047AB] to-[#1D4ED8] p-3 text-center text-white shadow-xs sm:p-4">
            <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div className="text-[11px] text-[#DBEAFE]">{t('statRemainingSessions')}</div>
            <div className="mt-0.5 text-xl font-extrabold sm:text-2xl">
              {client.remainingSessions}
              <span className="ml-0.5 text-xs font-medium text-[#DBEAFE]">
                {Math.abs(client.remainingSessions) === 1 ? t('unitSessionSingular') : t('unitSessions')}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 p-3 text-center ring-1 ring-[#E2E8F0]/80 sm:p-4">
            <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#111827] text-[#2563EB] dark:text-blue-400 shadow-2xs">
              <Wallet className="h-4 w-4" />
            </div>
            <div className="text-[11px] text-[#475569] dark:text-slate-300">{t('statTotalSpent')}</div>
            <div className="mt-0.5 text-lg font-extrabold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
              {formatCurrency(client.totalSpent, client.currency)}
            </div>
          </div>
        </div>

        {client.notes && (
          <div className="mt-4 space-y-2 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 px-3.5 py-3 ring-1 ring-[#E2E8F0] dark:ring-slate-700/80">
            <div className="text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">{t('labelBodyFocus')}：</div>
            <NoteChipsDisplay notes={client.notes} />
          </div>
        )}

        <p className="mt-3 text-center text-[11px] text-[#64748B] dark:text-slate-400">{t('realtimeHint')}</p>
      </section>

      {/* 体态改善对比档案（仅当客户名下有对比图时展示，无图时优雅隐藏） */}
      {postureComparisons.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2 px-1">
            <div>
              <h2 className="inline-flex items-center gap-1.5 text-base font-bold text-[#0F172A] dark:text-slate-100">
                <Camera className="h-4 w-4 text-[#0047AB] dark:text-blue-400" />
                <span>{t('postureProgressTitle')}</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                {t('postureProgressSubtitle')}
              </p>
            </div>
            <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#0047AB] dark:bg-blue-950/60 dark:text-blue-300">
              {postureComparisons.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {postureComparisons.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxPosture(item)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-left shadow-2xs transition hover:border-[#0047AB] hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-blue-500"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] dark:bg-slate-900">
                  <img
                    src={item.comparisonImageUrl}
                    alt={`${item.recordDate} ${t(getPostureViewLabelKey(item.viewType))}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-full bg-[#0047AB]/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs backdrop-blur-xs">
                    {t(getPostureViewLabelKey(item.viewType))}
                  </span>
                  <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur-xs transition group-hover:bg-[#0047AB]">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </div>

                <div className="space-y-1.5 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                    <Calendar className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                    <span>{item.recordDate}</span>
                  </div>
                  {item.notes && <NoteChipsDisplay notes={item.notes} compact />}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-slate-100">{t('historyTitle')}</h2>
          <span className="text-xs text-[#64748B] dark:text-slate-400">
            {visits.length} {visits.length === 1 ? t('unitVisitSingular') : t('unitVisits')}
          </span>
        </div>

        {visits.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#111827] p-8 text-center text-xs text-[#64748B] dark:text-slate-400">
            {t('historyEmpty')}
          </div>
        ) : (
          <div className="space-y-2.5">
            {visits.map((v) => {
              const badge = getActionBadge(v.actionType);
              return (
                <article
                  key={v.id}
                  className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111827] p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                        <Calendar className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" />
                        {v.visitDate}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {v.breakdownSide && (
                        <span className="rounded-full bg-[#F1F5F9] dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-[#334155] dark:text-slate-300">
                          {t('labelClientEvalSide')}：
                          {v.breakdownSide === 'left' ? t('sideLeftShort') : t('sideRightShort')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 text-xs font-bold">
                      {v.sessionsDelta !== 0 && (
                        <span
                          className={
                            v.sessionsDelta > 0 ? 'text-[#B45309]' : 'text-[#0047AB] dark:text-[#60A5FA]'
                          }
                        >
                          {v.sessionsDelta > 0 ? `+${v.sessionsDelta}` : v.sessionsDelta}{' '}
                          {Math.abs(v.sessionsDelta) === 1 ? t('unitSessionSingular') : t('unitSessions')}
                        </span>
                      )}
                      {v.amount > 0 && (
                        <span className="text-[#0F172A] dark:text-slate-100">{formatCurrency(v.amount, v.currency)}</span>
                      )}
                    </div>
                  </div>

                  {v.notes && (
                    <div className="mt-2.5 space-y-1.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 px-3 py-2.5">
                      <div className="text-xs font-semibold text-[#0047AB] dark:text-[#60A5FA]">
                        {t('labelTherapistReminder')}：
                      </div>
                      <NoteChipsDisplay notes={v.notes} compact />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <PostureLightboxModal
        record={lightboxPosture}
        onClose={() => setLightboxPosture(null)}
      />
    </div>
  );
}
