import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Cloud,
  Database,
  History,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CLIENT_NOTE_TAG_CATEGORIES,
  VISIT_QUICK_NOTE_TAGS,
  type ClientTagCategory,
} from '../data/adminQuickTags';
import { useI18n } from '../i18n/I18nContext';
import {
  clinicService,
  getTodayDateString,
  resetDemoData,
} from '../services/clinicService';
import type {
  ActionType,
  BreakdownSide,
  ClientProfile,
  ClientWithVisits,
  CurrencyCode,
  InitialPurchaseMode,
} from '../types/clinic';

const ADMIN_SESSION_KEY = 'abc_admin_unlocked_v1';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD?.trim() || 'ts167018';

function splitNoteTokens(text: string): string[] {
  return text
    .split(/[、,，;；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function toggleTagInText(current: string, tag: string): string {
  const tokens = splitNoteTokens(current);
  const existsIdx = tokens.findIndex((item) => item === tag);
  if (existsIdx >= 0) {
    tokens.splice(existsIdx, 1);
  } else {
    tokens.push(tag);
  }
  return tokens.join('、');
}

function hasTagInText(current: string, tag: string): boolean {
  return splitNoteTokens(current).includes(tag);
}

interface AdminPortalProps {
  onBackToSite: () => void;
}

export function AdminPortal({ onBackToSite }: AdminPortalProps) {
  const { t, convertText, formatCurrency } = useI18n();
  const isCloud = clinicService.isCloudMode();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const [showAddClient, setShowAddClient] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientProfile | null>(null);
  const [quickRecordClientId, setQuickRecordClientId] = useState<string | null>(null);
  const [showQuickRecordModal, setShowQuickRecordModal] = useState(false);
  const [detailProfile, setDetailProfile] = useState<ClientWithVisits | null>(null);

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPurchaseMode, setNewPurchaseMode] = useState<InitialPurchaseMode>('single');
  const [newCurrency, setNewCurrency] = useState<CurrencyCode>('CNY');
  const [newInitSessions, setNewInitSessions] = useState('10');
  const [newInitAmount, setNewInitAmount] = useState('580');
  const [newDeductFirstToday, setNewDeductFirstToday] = useState(true);
  const [newInitSide, setNewInitSide] = useState<BreakdownSide>(null);
  const [newNotes, setNewNotes] = useState('');
  const [activeTagCat, setActiveTagCat] = useState<ClientTagCategory['id']>('posture');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit client form states
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editInitSide, setEditInitSide] = useState<BreakdownSide>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editTagCat, setEditTagCat] = useState<ClientTagCategory['id']>('posture');

  const [recordDate, setRecordDate] = useState(getTodayDateString());
  const [recordAction, setRecordAction] = useState<ActionType>('deduct');
  const [recordDelta, setRecordDelta] = useState('-1');
  const [recordAmount, setRecordAmount] = useState('0');
  const [recordCurrency, setRecordCurrency] = useState<CurrencyCode>('CNY');
  const [recordSide, setRecordSide] = useState<BreakdownSide>(null);
  const [recordNotes, setRecordNotes] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 2800);
  };

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const list = await clinicService.listClients();
      setClients(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) {
      void loadClients();
    }
  }, [unlocked, loadClients]);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSWORD) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setUnlocked(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError(t('adminPasswordWrong'));
    }
  };

  const handleLock = () => {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setUnlocked(false);
  };

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.phoneLast4.includes(q),
    );
  }, [clients, searchQuery]);

  const kpiStats = useMemo(() => {
    return {
      totalClients: clients.length,
      totalVisits: clients.reduce((sum, c) => sum + c.totalVisits, 0),
      pendingSessions: clients.reduce((sum, c) => sum + Math.max(0, c.remainingSessions), 0),
    };
  }, [clients]);

  const openQuickRecordFor = (clientId?: string) => {
    const targetId = clientId || clients[0]?.id || '';
    const targetClient = clients.find((c) => c.id === targetId);
    setQuickRecordClientId(targetId);
    setRecordDate(getTodayDateString());
    setRecordAction('deduct');
    setRecordDelta('-1');
    setRecordAmount('0');
    setRecordCurrency(targetClient?.currency ?? 'CNY');
    setRecordSide(targetClient?.currentBreakdownSide ?? targetClient?.initialBreakdownSide ?? null);
    setRecordNotes('');
    setShowQuickRecordModal(true);
  };

  const openEditClientModal = (client: ClientProfile) => {
    setEditingClient(client);
    setEditName(client.name);
    setEditPhone(client.phone);
    setEditInitSide(client.initialBreakdownSide);
    setEditNotes(client.notes);
    setEditTagCat('posture');
    setFormError('');
  };

  const handleSaveEditClient = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    setFormError('');
    if (!editName.trim()) {
      setFormError(t('nameRequiredError'));
      return;
    }
    if (editPhone.replace(/\D/g, '').length < 4) {
      setFormError(t('phoneValidationError'));
      return;
    }
    setSubmitting(true);
    try {
      await clinicService.updateClientProfile(editingClient.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        initialBreakdownSide: editInitSide,
        notes: editNotes.trim(),
      });
      const editedId = editingClient.id;
      setEditingClient(null);
      await loadClients();
      if (detailProfile && detailProfile.client.id === editedId) {
        const refreshed = await clinicService.getClientWithVisits(editedId);
        setDetailProfile(refreshed);
      }
      showToast(t('saveSuccessToast'));
    } catch {
      setFormError(t('phoneValidationError'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleVisitSide = async (
    clientId: string,
    visitId: string,
    nextSide: BreakdownSide,
  ) => {
    await clinicService.updateVisitBreakdownSide(clientId, visitId, nextSide);
    const refreshed = await clinicService.getClientWithVisits(clientId);
    setDetailProfile(refreshed);
    await loadClients();
    showToast(t('saveSuccessToast'));
  };

  const formatSideShort = (side: BreakdownSide) => {
    if (side === 'left') return t('sideLeftShort');
    if (side === 'right') return t('sideRightShort');
    return t('sideUnsetShort');
  };

  const handleActionTypeChange = (nextType: ActionType) => {
    setRecordAction(nextType);
    if (nextType === 'deduct') {
      setRecordDelta('-1');
      setRecordAmount('0');
    } else if (nextType === 'recharge') {
      setRecordDelta('10');
      setRecordAmount('3800');
    } else {
      setRecordDelta('0');
      setRecordAmount('380');
    }
  };

  const handleCreateClient = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newName.trim()) {
      setFormError(t('nameRequiredError'));
      return;
    }
    const digits = newPhone.replace(/\D/g, '');
    if (digits.length < 4) {
      setFormError(t('phoneValidationError'));
      return;
    }

    setSubmitting(true);
    try {
      await clinicService.createClient({
        name: newName.trim(),
        phone: newPhone.trim(),
        initialPurchaseMode: newPurchaseMode,
        initialSessions: newPurchaseMode === 'single' ? 0 : Number(newInitSessions || 0),
        initialAmount: Number(newInitAmount || 0),
        currency: newCurrency,
        deductFirstSessionToday: newPurchaseMode === 'package' && newDeductFirstToday,
        initialBreakdownSide: newInitSide,
        notes: newNotes.trim(),
      });
      setShowAddClient(false);
      setNewName('');
      setNewPhone('');
      setNewPurchaseMode('single');
      setNewInitSessions('10');
      setNewInitAmount('580');
      setNewDeductFirstToday(true);
      setNewInitSide(null);
      setNewNotes('');
      await loadClients();
      showToast(t('saveSuccessToast'));
    } catch {
      setFormError(t('phoneValidationError'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveQuickRecord = async (e: FormEvent) => {
    e.preventDefault();
    if (!quickRecordClientId) return;

    setSubmitting(true);
    try {
      const parsedDelta = Number(recordDelta || 0);
      const signedDelta =
        recordAction === 'deduct'
          ? -Math.abs(parsedDelta)
          : recordAction === 'recharge'
            ? Math.abs(parsedDelta)
            : 0;

      await clinicService.addVisitRecord({
        clientId: quickRecordClientId,
        visitDate: recordDate,
        actionType: recordAction,
        sessionsDelta: signedDelta,
        amount: Math.max(0, Number(recordAmount || 0)),
        currency: recordCurrency,
        breakdownSide: recordSide,
        notes: recordNotes.trim(),
      });

      setShowQuickRecordModal(false);
      await loadClients();
      if (detailProfile && detailProfile.client.id === quickRecordClientId) {
        const refreshed = await clinicService.getClientWithVisits(quickRecordClientId);
        setDetailProfile(refreshed);
      }
      showToast(t('saveSuccessToast'));
    } finally {
      setSubmitting(false);
    }
  };

  const openClientDetails = async (clientId: string) => {
    const res = await clinicService.getClientWithVisits(clientId);
    setDetailProfile(res);
  };

  const handleDeleteVisit = async (clientId: string, visitId: string) => {
    await clinicService.deleteVisitRecord(clientId, visitId);
    const refreshed = await clinicService.getClientWithVisits(clientId);
    setDetailProfile(refreshed);
    await loadClients();
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!window.confirm(t('confirmDeleteClient'))) return;
    await clinicService.deleteClient(clientId);
    setDetailProfile(null);
    await loadClients();
  };

  const selectedClientForRecord = clients.find((c) => c.id === quickRecordClientId);
  const projectedStats = useMemo(() => {
    if (!selectedClientForRecord) return null;
    const rawDelta = Number(recordDelta || 0);
    const signedDelta =
      recordAction === 'deduct'
        ? -Math.abs(rawDelta)
        : recordAction === 'recharge'
          ? Math.abs(rawDelta)
          : 0;
    const visitsAdd = recordAction === 'deduct' || recordAction === 'single' ? 1 : 0;
    const amountAdd = Math.max(0, Number(recordAmount || 0));

    return {
      visits: selectedClientForRecord.totalVisits + visitsAdd,
      remaining: selectedClientForRecord.remainingSessions + signedDelta,
      spent: selectedClientForRecord.totalSpent + amountAdd,
    };
  }, [selectedClientForRecord, recordAction, recordDelta, recordAmount]);

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 pt-10 pb-24">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="mb-5 space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#0047AB]">
              <Lock className="h-6 w-6" />
            </div>
            <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
              {t('adminBadge')}
            </span>
            <h1 className="text-xl font-bold text-[#0F172A]">{t('adminTitle')}</h1>
            <p className="text-xs leading-relaxed text-[#475569]">{t('adminSubtitle')}</p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                {t('adminPasswordLabel')}
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={t('adminPasswordPlaceholder')}
                className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#0F172A] outline-none focus:border-[#0047AB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            {authError && (
              <div className="rounded-2xl bg-[#FEF2F2] px-3.5 py-2 text-xs text-[#B91C1C]">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-2xl bg-[#0047AB] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8]"
            >
              {t('btnAdminUnlock')}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0047AB]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToSite')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 pt-5 pb-20 sm:px-6 sm:pt-7">
      {toastMsg && (
        <div className="fixed top-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#93C5FD]" />
          {toastMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                isCloud ? 'bg-[#EFF6FF] text-[#0047AB]' : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              {isCloud ? <Cloud className="h-3 w-3" /> : <Database className="h-3 w-3" />}
              {isCloud ? t('cloudBadge') : t('demoBadge')}
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#0F172A] sm:text-xl">{t('adminTitle')}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isCloud && (
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                void loadClients();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('btnResetDemoData')}
            </button>
          )}
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0047AB] hover:bg-[#EFF6FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToSite')}
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#F1F5F9] px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#E2E8F0]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('btnLockAdmin')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setShowAddClient(true)}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-3.5 text-sm font-bold text-[#0047AB] shadow-2xs transition hover:bg-[#EFF6FF]"
        >
          <UserPlus className="h-4 w-4" />
          {t('btnAddClient')}
        </button>

        <button
          type="button"
          disabled={clients.length === 0}
          onClick={() => openQuickRecordFor()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0047AB] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {t('btnQuickRecordGlobal')}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-center shadow-2xs">
          <div className="text-[11px] text-[#64748B]">{t('kpiTotalClients')}</div>
          <div className="mt-0.5 text-xl font-extrabold text-[#0F172A]">
            {kpiStats.totalClients}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-center shadow-2xs">
          <div className="text-[11px] text-[#64748B]">{t('kpiTotalVisits')}</div>
          <div className="mt-0.5 text-xl font-extrabold text-[#0047AB]">
            {kpiStats.totalVisits}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-center shadow-2xs">
          <div className="text-[11px] text-[#64748B]">{t('kpiPendingSessions')}</div>
          <div className="mt-0.5 text-xl font-extrabold text-[#2563EB]">
            {kpiStats.pendingSessions}
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full rounded-2xl border border-[#CBD5E1] bg-white py-3 pr-4 pl-10 text-sm text-[#0F172A] outline-none transition focus:border-[#0047AB]"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-[#64748B]">Loading...</div>
      ) : filteredClients.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-xs text-[#64748B]">
          {t('noClientsFound')}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredClients.map((client) => (
            <article
              key={client.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {convertText(client.name)}
                    </h2>
                    <div className="mt-0.5 font-mono text-xs text-[#475569]">
                      {client.phone}{' '}
                      <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0047AB]">
                        #{client.phoneLast4}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#EFF6FF] px-3 py-1.5 text-right">
                    <div className="text-[10px] font-medium text-[#1D4ED8]">
                      {t('statRemainingSessions')}
                    </div>
                    <div className="text-base font-extrabold text-[#0047AB]">
                      {client.remainingSessions} {t('unitSessions')}
                    </div>
                  </div>
                </div>

                {/* 首次 / 最新身体崩塌侧双徽章 */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0047AB]">
                    <span>{t('badgeInitialBreakdown')}：</span>
                    <strong>{formatSideShort(client.initialBreakdownSide)}</strong>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      client.currentBreakdownSide &&
                      client.initialBreakdownSide &&
                      client.currentBreakdownSide !== client.initialBreakdownSide
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[#F1F5F9] text-[#334155]'
                    }`}
                  >
                    <span>{t('badgeLatestBreakdown')}：</span>
                    <strong>{formatSideShort(client.currentBreakdownSide)}</strong>
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-2xl bg-[#F8FAFC] p-2.5 text-center text-xs">
                  <div>
                    <div className="text-[10px] text-[#64748B]">{t('statTotalVisits')}</div>
                    <div className="font-bold text-[#0F172A]">
                      {client.totalVisits} {t('unitVisits')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#64748B]">{t('statTotalSpent')}</div>
                    <div className="font-bold text-[#0F172A]">
                      {formatCurrency(client.totalSpent, client.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#64748B]">{t('labelLastVisit')}</div>
                    <div className="font-semibold text-[#475569]">
                      {client.lastVisitDate || t('neverVisited')}
                    </div>
                  </div>
                </div>

                {client.notes && (
                  <p className="mt-2.5 line-clamp-2 text-xs text-[#475569]">
                    {convertText(client.notes)}
                  </p>
                )}
              </div>

              <div className="mt-3.5 flex items-center gap-2 border-t border-[#F1F5F9] pt-3">
                <button
                  type="button"
                  onClick={() => openQuickRecordFor(client.id)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0047AB] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
                >
                  <Check className="h-3.5 w-3.5" />
                  {t('btnQuickCheckIn')}
                </button>
                <button
                  type="button"
                  onClick={() => void openClientDetails(client.id)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-xs font-semibold text-[#1E293B] transition hover:bg-[#F8FAFC]"
                >
                  <History className="h-3.5 w-3.5" />
                  {t('btnViewDetails')}
                </button>
                <button
                  type="button"
                  onClick={() => openEditClientModal(client)}
                  title={t('btnEditClient')}
                  aria-label={t('btnEditClient')}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-2.5 text-[#0047AB] transition hover:bg-[#DBEAFE]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteClient(client.id)}
                  title={t('btnDeleteClient')}
                  aria-label={t('btnDeleteClient')}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-2.5 text-[#B91C1C] transition hover:bg-[#FEE2E2]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 模态框 1：新增客户 */}
      {showAddClient && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setShowAddClient(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗顶部固定标题栏 */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#F1F5F9] px-5 py-4 sm:px-6">
              <h2 className="text-lg font-bold text-[#0F172A]">{t('addClientTitle')}</h2>
              <button
                type="button"
                onClick={() => setShowAddClient(false)}
                className="cursor-pointer rounded-full p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="flex min-h-0 flex-1 flex-col">
              {/* 可滚动内容区 */}
              <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4 sm:px-6">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldFullName')}
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldPhoneFull')}
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="13800138000"
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0047AB]"
                  />
                </div>

                {/* 本次消费类型：单次体验 vs 购买疗程套餐 */}
                <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                      {t('fieldInitialPurchaseMode')}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNewPurchaseMode('single');
                          if (newInitAmount === '3800') setNewInitAmount('580');
                        }}
                        className={`cursor-pointer rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                          newPurchaseMode === 'single'
                            ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-2xs'
                            : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                        }`}
                      >
                        {t('purchaseModeSingle')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewPurchaseMode('package');
                          if (newInitAmount === '580') setNewInitAmount('3800');
                        }}
                        className={`cursor-pointer rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                          newPurchaseMode === 'package'
                            ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-2xs'
                            : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                        }`}
                      >
                        {t('purchaseModePackage')}
                      </button>
                    </div>
                  </div>

                  {/* 支付币种选择：人民币 vs 港币 */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                      {t('fieldCurrency')}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ['CNY', 'currencyCny'],
                          ['HKD', 'currencyHkd'],
                        ] as const
                      ).map(([code, labelKey]) => {
                        const active = newCurrency === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setNewCurrency(code)}
                            className={`cursor-pointer rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                              active
                                ? 'border-[#0047AB] bg-[#EFF6FF] text-[#0047AB] ring-1 ring-[#0047AB]'
                                : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                            }`}
                          >
                            {t(labelKey)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {newPurchaseMode === 'single' ? (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        {t('fieldInitialAmount')}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        value={newInitAmount}
                        onChange={(e) => setNewInitAmount(e.target.value)}
                        className="w-full rounded-2xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                      />
                      <p className="text-[11px] font-medium text-[#0047AB]">
                        ✦ {t('singlePurchaseHint')}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                            {t('fieldInitialSessions')}
                          </label>
                          <input
                            type="number"
                            min="1"
                            inputMode="numeric"
                            value={newInitSessions}
                            onChange={(e) => setNewInitSessions(e.target.value)}
                            className="w-full rounded-2xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                            {t('fieldInitialAmount')}
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={newInitAmount}
                            onChange={(e) => setNewInitAmount(e.target.value)}
                            className="w-full rounded-2xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                          />
                        </div>
                      </div>

                      <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-white px-3 py-2 text-xs text-[#334155] ring-1 ring-[#E2E8F0]">
                        <input
                          type="checkbox"
                          checked={newDeductFirstToday}
                          onChange={(e) => setNewDeductFirstToday(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#0047AB]"
                        />
                        <span className="leading-snug">{t('deductFirstSessionLabel')}</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* 首次身体崩塌侧单选按钮组 */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldInitialBreakdownSide')}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['left', 'sideLeftFull'],
                        ['right', 'sideRightFull'],
                        [null, 'sideUnset'],
                      ] as const
                    ).map(([val, labelKey]) => {
                      const active = newInitSide === val;
                      return (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => setNewInitSide(val)}
                          className={`cursor-pointer rounded-2xl border px-2 py-2.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-2xs'
                              : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                          }`}
                        >
                          {t(labelKey)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldBodyNotes')}
                  </label>
                  <textarea
                    rows={3}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder={t('placeholderBodyNotes')}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                  />

                  {/* 分类快捷点选标签区 */}
                  <div className="mt-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    {/* 横向 4 大分类切换栏 */}
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2">
                      {CLIENT_NOTE_TAG_CATEGORIES.map((cat) => {
                        const active = activeTagCat === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setActiveTagCat(cat.id)}
                            className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap transition ${
                              active
                                ? 'bg-[#0047AB] text-white shadow-2xs'
                                : 'bg-white text-[#475569] ring-1 ring-[#E2E8F0] hover:text-[#0047AB]'
                            }`}
                          >
                            {convertText(cat.label)}
                          </button>
                        );
                      })}
                    </div>

                    {/* 当前分类下的子分组与快捷胶囊标签 */}
                    <div className="space-y-2.5 pt-1">
                      {CLIENT_NOTE_TAG_CATEGORIES.find((c) => c.id === activeTagCat)?.subGroups.map(
                        (group) => (
                          <div key={group.groupLabel}>
                            <div className="mb-1 text-[10px] font-semibold text-[#64748B]">
                              {convertText(group.groupLabel)}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {group.tags.map((rawTag) => {
                                const displayTag = convertText(rawTag);
                                const selected = hasTagInText(newNotes, displayTag);
                                return (
                                  <button
                                    key={rawTag}
                                    type="button"
                                    onClick={() =>
                                      setNewNotes((prev) => toggleTagInText(prev, displayTag))
                                    }
                                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                                      selected
                                        ? 'bg-[#0047AB] text-white shadow-2xs'
                                        : 'bg-white text-[#334155] ring-1 ring-[#CBD5E1] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                                    }`}
                                  >
                                    {selected ? '✓ ' : '+ '}
                                    {displayTag}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                {formError && (
                  <div className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                    {formError}
                  </div>
                )}
              </div>

              {/* 底部固定保存按钮 */}
              <div className="shrink-0 border-t border-[#F1F5F9] bg-white px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-2xl bg-[#0047AB] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {t('btnSaveClient')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 模态框 2：快捷录入与存档 */}
      {showQuickRecordModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setShowQuickRecordModal(false)}
        >
          <div
            className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A]">{t('quickRecordTitle')}</h2>
              <button
                type="button"
                onClick={() => setShowQuickRecordModal(false)}
                className="cursor-pointer rounded-full p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickRecord} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {t('selectClientLabel')}
                </label>
                <select
                  value={quickRecordClientId ?? ''}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setQuickRecordClientId(nextId);
                    const c = clients.find((item) => item.id === nextId);
                    setRecordCurrency(c?.currency ?? 'CNY');
                    setRecordSide(c?.currentBreakdownSide ?? c?.initialBreakdownSide ?? null);
                  }}
                  className="w-full rounded-2xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] outline-none focus:border-[#0047AB]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {convertText(c.name)} (#{c.phoneLast4} · {c.remainingSessions}{' '}
                      {t('unitSessions')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {t('visitDateLabel')}
                </label>
                <input
                  type="date"
                  required
                  value={recordDate}
                  onChange={(e) => setRecordDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                />
              </div>

              {/* 本次身体崩塌侧单选（自动预选上次，支持解旋一键切换） */}
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                  <label className="text-xs font-semibold text-[#0F172A]">
                    {t('fieldVisitBreakdownSide')}
                  </label>
                  <span className="text-[10px] text-[#64748B]">{t('autoPreselectedHint')}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['left', 'sideLeftFull'],
                      ['right', 'sideRightFull'],
                      [null, 'sideUnset'],
                    ] as const
                  ).map(([val, labelKey]) => {
                    const active = recordSide === val;
                    return (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => setRecordSide(val)}
                        className={`cursor-pointer rounded-2xl border px-2 py-2.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-2xs'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                        }`}
                      >
                        {t(labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  {t('actionTypeLabel')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['deduct', 'optDeduct'],
                      ['recharge', 'optRecharge'],
                      ['single', 'optSingle'],
                    ] as const
                  ).map(([typeKey, labelKey]) => {
                    const active = recordAction === typeKey;
                    return (
                      <button
                        key={typeKey}
                        type="button"
                        onClick={() => handleActionTypeChange(typeKey)}
                        className={`cursor-pointer rounded-2xl border px-2 py-2.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#0047AB] bg-[#0047AB] text-white'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF6FF]'
                        }`}
                      >
                        {t(labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('sessionsChangeLabel')}
                  </label>
                  <input
                    type="number"
                    disabled={recordAction === 'single'}
                    value={recordAction === 'single' ? '0' : recordDelta}
                    onChange={(e) => setRecordDelta(e.target.value)}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB] disabled:bg-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('amountLabel')} ({recordCurrency === 'HKD' ? 'HK$' : '¥'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={recordAmount}
                    onChange={(e) => setRecordAmount(e.target.value)}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                  />
                </div>
              </div>

              {/* 本次支付币种选择：人民币 vs 港币 */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  {t('fieldCurrency')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['CNY', 'currencyCny'],
                      ['HKD', 'currencyHkd'],
                    ] as const
                  ).map(([code, labelKey]) => {
                    const active = recordCurrency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setRecordCurrency(code)}
                        className={`cursor-pointer rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                          active
                            ? 'border-[#0047AB] bg-[#EFF6FF] text-[#0047AB] ring-1 ring-[#0047AB]'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                        }`}
                      >
                        {t(labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {t('notesLabel')}
                </label>
                <textarea
                  rows={2}
                  value={recordNotes}
                  onChange={(e) => setRecordNotes(e.target.value)}
                  placeholder={t('notesPlaceholder')}
                  className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2 text-sm outline-none focus:border-[#0047AB]"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#64748B]">{t('quickTagsLabel')}</span>
                  {VISIT_QUICK_NOTE_TAGS.map((rawTag) => {
                    const displayTag = convertText(rawTag);
                    const selected = hasTagInText(recordNotes, displayTag);
                    return (
                      <button
                        key={rawTag}
                        type="button"
                        onClick={() =>
                          setRecordNotes((prev) => toggleTagInText(prev, displayTag))
                        }
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          selected
                            ? 'bg-[#0047AB] text-white shadow-2xs'
                            : 'bg-[#EFF6FF] text-[#0047AB] hover:bg-[#DBEAFE]'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {displayTag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {projectedStats && (
                <div className="rounded-2xl bg-[#EFF6FF]/70 px-3.5 py-2.5 text-xs">
                  <div className="font-semibold text-[#0047AB]">{t('previewAfterSave')}</div>
                  <div className="mt-1 flex flex-wrap gap-3 text-[#0F172A]">
                    <span>
                      {t('statTotalVisits')}: <strong>{projectedStats.visits}</strong>
                    </span>
                    <span>
                      {t('statRemainingSessions')}: <strong>{projectedStats.remaining}</strong>
                    </span>
                    <span>
                      {t('statTotalSpent')}:{' '}
                      <strong>
                        {formatCurrency(projectedStats.spent, selectedClientForRecord?.currency)}
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !quickRecordClientId}
                className="w-full cursor-pointer rounded-2xl bg-[#0047AB] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {t('btnSaveRecord')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 模态框 3：客户历史明细抽屉 */}
      {detailProfile && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setDetailProfile(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  {convertText(detailProfile.client.name)}
                </h2>
                <p className="font-mono text-xs text-[#64748B]">
                  {detailProfile.client.phone} (#{detailProfile.client.phoneLast4})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailProfile(null)}
                className="cursor-pointer rounded-full p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-semibold text-[#0047AB]">
                  {t('badgeInitialBreakdown')}：{formatSideShort(detailProfile.client.initialBreakdownSide)}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#1E293B] ring-1 ring-[#E2E8F0]">
                  {t('badgeLatestBreakdown')}：{formatSideShort(detailProfile.client.currentBreakdownSide)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => openEditClientModal(detailProfile.client)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0047AB] hover:underline"
              >
                <Pencil className="h-3 w-3" />
                {t('btnEditClient')}
              </button>
            </div>

            <div className="mb-4 space-y-2.5">
              {detailProfile.visits.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">{t('historyEmpty')}</p>
              ) : (
                (() => {
                  const chronoTreatmentIds = [...detailProfile.visits]
                    .filter((item) => item.actionType === 'deduct' || item.actionType === 'single')
                    .reverse()
                    .map((item) => item.id);

                  return detailProfile.visits.map((v) => {
                    const visitIdx = chronoTreatmentIds.indexOf(v.id);
                    const visitNumber = visitIdx >= 0 ? visitIdx + 1 : null;
                    return (
                      <div
                        key={v.id}
                        className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {visitNumber !== null && (
                              <span className="rounded-md bg-[#0047AB] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {t('visitOrdinalPrefix')}
                                {visitNumber}
                                {t('visitOrdinalSuffix')}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                              <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                              {v.visitDate}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {v.sessionsDelta !== 0 && (
                              <span className="font-bold text-[#0047AB]">
                                {v.sessionsDelta > 0 ? `+${v.sessionsDelta}` : v.sessionsDelta}{' '}
                                {t('unitSessions')}
                              </span>
                            )}
                            {v.amount > 0 && (
                              <span className="font-bold text-[#0F172A]">
                                {formatCurrency(v.amount, v.currency)}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteVisit(detailProfile.client.id, v.id)}
                              title={t('btnDeleteRecord')}
                              className="cursor-pointer rounded-lg p-1 text-[#B91C1C] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* 单条记录快捷切换崩塌侧（左 / 右） */}
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E2E8F0]/70 pt-2">
                          <span className="text-[11px] font-medium text-[#475569]">
                            {t('labelVisitBreakdown')}：
                            <strong className="text-[#0047AB]">
                              {formatSideShort(v.breakdownSide)}
                            </strong>
                          </span>
                          <div className="inline-flex items-center gap-1 rounded-full bg-white p-0.5 ring-1 ring-[#CBD5E1]">
                            <button
                              type="button"
                              onClick={() =>
                                void handleToggleVisitSide(
                                  detailProfile.client.id,
                                  v.id,
                                  v.breakdownSide === 'left' ? null : 'left',
                                )
                              }
                              className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                                v.breakdownSide === 'left'
                                  ? 'bg-[#0047AB] text-white'
                                  : 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                              }`}
                            >
                              {t('sideLeftShort')}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleToggleVisitSide(
                                  detailProfile.client.id,
                                  v.id,
                                  v.breakdownSide === 'right' ? null : 'right',
                                )
                              }
                              className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                                v.breakdownSide === 'right'
                                  ? 'bg-[#0047AB] text-white'
                                  : 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                              }`}
                            >
                              {t('sideRightShort')}
                            </button>
                          </div>
                        </div>

                        {v.notes && (
                          <p className="mt-1.5 leading-relaxed text-[#475569]">
                            {convertText(v.notes)}
                          </p>
                        )}
                      </div>
                    );
                  });
                })()
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-3">
              <button
                type="button"
                onClick={() => void handleDeleteClient(detailProfile.client.id)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t('btnDeleteClient')}
              </button>

              <button
                type="button"
                onClick={() => openQuickRecordFor(detailProfile.client.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0047AB] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                {t('btnQuickCheckIn')}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 模态框 4：编辑客户主档案（支持随时修改首次崩塌侧与体态备注） */}
      {editingClient && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setEditingClient(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#F1F5F9] px-5 py-4 sm:px-6">
              <h2 className="text-lg font-bold text-[#0F172A]">{t('editClientTitle')}</h2>
              <button
                type="button"
                onClick={() => setEditingClient(null)}
                className="cursor-pointer rounded-full p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditClient} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4 sm:px-6">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldFullName')}
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldPhoneFull')}
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0047AB]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldInitialBreakdownSide')}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['left', 'sideLeftFull'],
                        ['right', 'sideRightFull'],
                        [null, 'sideUnset'],
                      ] as const
                    ).map(([val, labelKey]) => {
                      const active = editInitSide === val;
                      return (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => setEditInitSide(val)}
                          className={`cursor-pointer rounded-2xl border px-2 py-2.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[#0047AB] bg-[#0047AB] text-white shadow-2xs'
                              : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                          }`}
                        >
                          {t(labelKey)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    {t('fieldBodyNotes')}
                  </label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder={t('placeholderBodyNotes')}
                    className="w-full rounded-2xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm outline-none focus:border-[#0047AB]"
                  />

                  <div className="mt-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2">
                      {CLIENT_NOTE_TAG_CATEGORIES.map((cat) => {
                        const active = editTagCat === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setEditTagCat(cat.id)}
                            className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap transition ${
                              active
                                ? 'bg-[#0047AB] text-white shadow-2xs'
                                : 'bg-white text-[#475569] ring-1 ring-[#E2E8F0] hover:text-[#0047AB]'
                            }`}
                          >
                            {convertText(cat.label)}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5 pt-1">
                      {CLIENT_NOTE_TAG_CATEGORIES.find((c) => c.id === editTagCat)?.subGroups.map(
                        (group) => (
                          <div key={group.groupLabel}>
                            <div className="mb-1 text-[10px] font-semibold text-[#64748B]">
                              {convertText(group.groupLabel)}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {group.tags.map((rawTag) => {
                                const displayTag = convertText(rawTag);
                                const selected = hasTagInText(editNotes, displayTag);
                                return (
                                  <button
                                    key={rawTag}
                                    type="button"
                                    onClick={() =>
                                      setEditNotes((prev) => toggleTagInText(prev, displayTag))
                                    }
                                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                                      selected
                                        ? 'bg-[#0047AB] text-white shadow-2xs'
                                        : 'bg-white text-[#334155] ring-1 ring-[#CBD5E1] hover:bg-[#EFF6FF] hover:text-[#0047AB]'
                                    }`}
                                  >
                                    {selected ? '✓ ' : '+ '}
                                    {displayTag}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                {formError && (
                  <div className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                    {formError}
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-[#F1F5F9] bg-white px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-2xl bg-[#0047AB] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {t('btnSaveChanges')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
