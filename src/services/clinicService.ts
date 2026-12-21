import { Converter } from 'opencc-js';
import { DEMO_CLIENTS_SEED, DEMO_VISITS_SEED } from '../data/demoClinicData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { compressPostureImage } from '../utils/imageCompressor';
import type {
  ActionType,
  BreakdownSide,
  ClientProfile,
  ClientWithVisits,
  CreateClientInput,
  CreatePostureComparisonInput,
  CreateVisitInput,
  CurrencyCode,
  PostureComparisonRecord,
  PostureViewType,
  UpdateClientInput,
  VisitRecord,
} from '../types/clinic';

const DEMO_CLIENTS_KEY = 'abc_demo_clients_v1';
const DEMO_VISITS_KEY = 'abc_demo_visits_v1';
const DEMO_POSTURE_KEY = 'abc_demo_posture_v1';
const DEMO_CHANNEL_NAME = 'abc_clinic_sync_channel';
const POSTURE_BUCKET = 'posture-comparisons';

const twToCn = Converter({ from: 'tw', to: 'cn' });

function normalizeName(name: string): string {
  return twToCn(name.trim()).replace(/\s+/g, '').toLowerCase();
}

function extractLast4Digits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.slice(-4);
}

function normalizeBreakdownSide(value: string | null | undefined): BreakdownSide {
  if (value === 'left' || value === 'right') return value;
  return null;
}

function normalizeCurrency(value: string | null | undefined): CurrencyCode {
  return value === 'HKD' ? 'HKD' : 'CNY';
}

function normalizePostureViewType(value: string | null | undefined): PostureViewType {
  if (value === 'anterior' || value === 'posterior' || value === 'lateral') return value;
  return 'lateral';
}

interface DbPostureComparisonRow {
  id: string;
  client_id: string;
  record_date: string;
  view_type: string;
  comparison_image_url: string;
  metrics_json: Record<string, unknown> | null;
  notes: string | null;
  created_at: string;
}

function mapPostureComparisonRow(row: DbPostureComparisonRow): PostureComparisonRecord {
  return {
    id: row.id,
    clientId: row.client_id,
    recordDate: row.record_date,
    viewType: normalizePostureViewType(row.view_type),
    comparisonImageUrl: row.comparison_image_url,
    metricsJson: row.metrics_json && typeof row.metrics_json === 'object' ? row.metrics_json : {},
    notes: row.notes ?? '',
    createdAt: row.created_at,
  };
}

function sortPostureDesc(list: PostureComparisonRecord[]): PostureComparisonRecord[] {
  return [...list].sort((a, b) => {
    const dateDiff = b.recordDate.localeCompare(a.recordDate);
    if (dateDiff !== 0) return dateDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function readDemoPostures(): PostureComparisonRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DEMO_POSTURE_KEY);
    if (!raw) return [];
    return (JSON.parse(raw) as PostureComparisonRecord[]).map((p) => ({
      ...p,
      viewType: normalizePostureViewType(p.viewType),
      metricsJson: p.metricsJson ?? {},
      notes: p.notes ?? '',
    }));
  } catch {
    return [];
  }
}

function writeDemoPostures(list: PostureComparisonRecord[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_POSTURE_KEY, JSON.stringify(list));
  try {
    const bc = new BroadcastChannel(DEMO_CHANNEL_NAME);
    bc.postMessage({ type: 'CLINIC_UPDATED', at: Date.now() });
    bc.close();
  } catch {
    // ignore
  }
}

function extractStoragePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${POSTURE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = url.slice(idx + marker.length).split('?')[0];
  return decodeURIComponent(rawPath) || null;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(blob);
  });
}

async function fetchPostureComparisonsSafe(clientId: string): Promise<PostureComparisonRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('posture_comparisons')
        .select('*')
        .eq('client_id', clientId)
        .order('record_date', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) {
        // 若尚未在 Supabase 运行建表 SQL，优雅降级返回空数组，不阻断档案浏览
        console.warn('posture_comparisons query skipped:', error.message);
        return [];
      }
      return ((data ?? []) as DbPostureComparisonRow[]).map(mapPostureComparisonRow);
    } catch {
      return [];
    }
  }
  return sortPostureDesc(readDemoPostures().filter((p) => p.clientId === clientId));
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sortVisitsDesc(visits: VisitRecord[]): VisitRecord[] {
  return [...visits].sort((a, b) => {
    const dateDiff = b.visitDate.localeCompare(a.visitDate);
    if (dateDiff !== 0) return dateDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function recalculateSummary(
  visits: VisitRecord[],
  initialBreakdownSide: BreakdownSide = null,
) {
  const sorted = sortVisitsDesc(visits);
  const totalVisits = sorted.filter(
    (v) => v.actionType === 'deduct' || v.actionType === 'single',
  ).length;
  const remainingSessions = sorted.reduce((sum, v) => sum + Number(v.sessionsDelta || 0), 0);
  const totalSpent = sorted.reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const visitDates = sorted
    .filter((v) => v.actionType === 'deduct' || v.actionType === 'single')
    .map((v) => v.visitDate);

  const lastVisitDate = visitDates[0] ?? null;

  const latestSideRecord = sorted.find((v) => v.breakdownSide === 'left' || v.breakdownSide === 'right');
  const currentBreakdownSide: BreakdownSide = latestSideRecord?.breakdownSide ?? initialBreakdownSide;

  return {
    totalVisits,
    remainingSessions,
    totalSpent,
    lastVisitDate,
    currentBreakdownSide,
  };
}

/* ============================================================================
 * Demo Mode Storage Helpers
 * ========================================================================== */
function readDemoClients(): ClientProfile[] {
  if (typeof window === 'undefined') return DEMO_CLIENTS_SEED;
  try {
    const raw = window.localStorage.getItem(DEMO_CLIENTS_KEY);
    if (!raw) {
      window.localStorage.setItem(DEMO_CLIENTS_KEY, JSON.stringify(DEMO_CLIENTS_SEED));
      return DEMO_CLIENTS_SEED;
    }
    return (JSON.parse(raw) as ClientProfile[]).map((c) => ({
      ...c,
      currency: normalizeCurrency(c.currency),
      initialBreakdownSide: normalizeBreakdownSide(c.initialBreakdownSide),
      currentBreakdownSide: normalizeBreakdownSide(c.currentBreakdownSide),
    }));
  } catch {
    return DEMO_CLIENTS_SEED;
  }
}

function readDemoVisits(): VisitRecord[] {
  if (typeof window === 'undefined') return DEMO_VISITS_SEED;
  try {
    const raw = window.localStorage.getItem(DEMO_VISITS_KEY);
    if (!raw) {
      window.localStorage.setItem(DEMO_VISITS_KEY, JSON.stringify(DEMO_VISITS_SEED));
      return DEMO_VISITS_SEED;
    }
    return (JSON.parse(raw) as VisitRecord[]).map((v) => ({
      ...v,
      currency: normalizeCurrency(v.currency),
      breakdownSide: normalizeBreakdownSide(v.breakdownSide),
    }));
  } catch {
    return DEMO_VISITS_SEED;
  }
}

function writeDemoStore(clients: ClientProfile[], visits: VisitRecord[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_CLIENTS_KEY, JSON.stringify(clients));
  window.localStorage.setItem(DEMO_VISITS_KEY, JSON.stringify(visits));
  try {
    const ch = new BroadcastChannel(DEMO_CHANNEL_NAME);
    ch.postMessage({ type: 'updated', ts: Date.now() });
    ch.close();
  } catch {
    // storage event handles cross-tab fallback
  }
}

export function resetDemoData(): void {
  if (typeof window === 'undefined') return;
  writeDemoStore(DEMO_CLIENTS_SEED, DEMO_VISITS_SEED);
}

/* ============================================================================
 * Supabase Row Mappers
 * ========================================================================== */
interface DbClientRow {
  id: string;
  name: string;
  phone: string;
  phone_last4: string;
  total_visits: number;
  remaining_sessions: number;
  total_spent: number | string;
  currency?: string | null;
  initial_breakdown_side?: string | null;
  current_breakdown_side?: string | null;
  notes: string | null;
  last_visit_date: string | null;
  created_at: string;
  updated_at: string;
}

interface DbVisitRow {
  id: string;
  client_id: string;
  visit_date: string;
  action_type: ActionType;
  sessions_delta: number;
  amount: number | string;
  currency?: string | null;
  breakdown_side?: string | null;
  notes: string | null;
  created_at: string;
}

function mapClientRow(row: DbClientRow): ClientProfile {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    phoneLast4: row.phone_last4,
    totalVisits: Number(row.total_visits ?? 0),
    remainingSessions: Number(row.remaining_sessions ?? 0),
    totalSpent: Number(row.total_spent ?? 0),
    currency: normalizeCurrency(row.currency),
    initialBreakdownSide: normalizeBreakdownSide(row.initial_breakdown_side),
    currentBreakdownSide: normalizeBreakdownSide(row.current_breakdown_side),
    notes: row.notes ?? '',
    lastVisitDate: row.last_visit_date ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapVisitRow(row: DbVisitRow): VisitRecord {
  return {
    id: row.id,
    clientId: row.client_id,
    visitDate: row.visit_date,
    actionType: row.action_type,
    sessionsDelta: Number(row.sessions_delta ?? 0),
    amount: Number(row.amount ?? 0),
    currency: normalizeCurrency(row.currency),
    breakdownSide: normalizeBreakdownSide(row.breakdown_side),
    notes: row.notes ?? '',
    createdAt: row.created_at,
  };
}

async function syncClientAggregatesInSupabase(
  clientId: string,
  overrideInitialSide?: BreakdownSide,
): Promise<ClientProfile> {
  if (!supabase) throw new Error('Supabase client is not initialized');

  let initialSide: BreakdownSide = overrideInitialSide ?? null;
  if (overrideInitialSide === undefined) {
    const { data: existingClient, error: fetchError } = await supabase
      .from('clients')
      .select('initial_breakdown_side')
      .eq('id', clientId)
      .single();
    if (fetchError) throw fetchError;
    initialSide = normalizeBreakdownSide(
      (existingClient as { initial_breakdown_side?: string | null })?.initial_breakdown_side,
    );
  }

  const { data: visitRows, error: visitsError } = await supabase
    .from('visit_records')
    .select('*')
    .eq('client_id', clientId);

  if (visitsError) throw visitsError;

  const visits = ((visitRows ?? []) as DbVisitRow[]).map(mapVisitRow);
  const summary = recalculateSummary(visits, initialSide);

  const { data: updatedRow, error: updateError } = await supabase
    .from('clients')
    .update({
      total_visits: summary.totalVisits,
      remaining_sessions: summary.remainingSessions,
      total_spent: summary.totalSpent,
      last_visit_date: summary.lastVisitDate,
      current_breakdown_side: summary.currentBreakdownSide,
      updated_at: new Date().toISOString(),
    })
    .eq('id', clientId)
    .select('*')
    .single();

  if (updateError) throw updateError;
  return mapClientRow(updatedRow as DbClientRow);
}

/* ============================================================================
 * Public Clinic Service API
 * ========================================================================== */
export const clinicService = {
  isCloudMode(): boolean {
    return isSupabaseConfigured;
  },

  async verifyClientLogin(name: string, last4: string): Promise<ClientWithVisits | null> {
    const cleanLast4 = last4.replace(/\D/g, '').slice(-4);
    const targetName = normalizeName(name);
    if (!targetName || cleanLast4.length !== 4) return null;

    if (isSupabaseConfigured && supabase) {
      const { data: candidates, error } = await supabase
        .from('clients')
        .select('*')
        .eq('phone_last4', cleanLast4);

      if (error) throw error;
      const matchedRow = ((candidates ?? []) as DbClientRow[]).find(
        (row) => normalizeName(row.name) === targetName,
      );
      if (!matchedRow) return null;

      const [{ data: visitRows, error: visitsError }, postureComparisons] = await Promise.all([
        supabase
          .from('visit_records')
          .select('*')
          .eq('client_id', matchedRow.id)
          .order('visit_date', { ascending: false })
          .order('created_at', { ascending: false }),
        fetchPostureComparisonsSafe(matchedRow.id),
      ]);

      if (visitsError) throw visitsError;
      return {
        client: mapClientRow(matchedRow),
        visits: ((visitRows ?? []) as DbVisitRow[]).map(mapVisitRow),
        postureComparisons,
      };
    }

    const clients = readDemoClients();
    const matched = clients.find(
      (c) => c.phoneLast4 === cleanLast4 && normalizeName(c.name) === targetName,
    );
    if (!matched) return null;

    const visits = sortVisitsDesc(readDemoVisits().filter((v) => v.clientId === matched.id));
    const postureComparisons = sortPostureDesc(
      readDemoPostures().filter((p) => p.clientId === matched.id),
    );
    return { client: matched, visits, postureComparisons };
  },

  async getClientWithVisits(clientId: string): Promise<ClientWithVisits | null> {
    if (isSupabaseConfigured && supabase) {
      const { data: clientRow, error: clientError } = await supabase
        .from('clients')
        .select('*')
        .eq('id', clientId)
        .maybeSingle();

      if (clientError) throw clientError;
      if (!clientRow) return null;

      const [{ data: visitRows, error: visitsError }, postureComparisons] = await Promise.all([
        supabase
          .from('visit_records')
          .select('*')
          .eq('client_id', clientId)
          .order('visit_date', { ascending: false })
          .order('created_at', { ascending: false }),
        fetchPostureComparisonsSafe(clientId),
      ]);

      if (visitsError) throw visitsError;
      return {
        client: mapClientRow(clientRow as DbClientRow),
        visits: ((visitRows ?? []) as DbVisitRow[]).map(mapVisitRow),
        postureComparisons,
      };
    }

    const client = readDemoClients().find((c) => c.id === clientId);
    if (!client) return null;
    const visits = sortVisitsDesc(readDemoVisits().filter((v) => v.clientId === clientId));
    const postureComparisons = sortPostureDesc(
      readDemoPostures().filter((p) => p.clientId === clientId),
    );
    return { client, visits, postureComparisons };
  },

  async listPostureComparisons(clientId: string): Promise<PostureComparisonRecord[]> {
    return fetchPostureComparisonsSafe(clientId);
  },

  async uploadPostureComparison(
    input: CreatePostureComparisonInput,
  ): Promise<PostureComparisonRecord> {
    const compressed = await compressPostureImage(input.file, 250 * 1024, 1800);
    const nowIso = new Date().toISOString();
    const recordDate = input.recordDate || getTodayDateString();
    const viewType = normalizePostureViewType(input.viewType);
    const notes = (input.notes ?? '').trim();
    const metricsJson = input.metricsJson ?? {};

    if (isSupabaseConfigured && supabase) {
      const storagePath = `${input.clientId}/${recordDate}_${viewType}_${Date.now()}.${compressed.ext}`;
      const { error: uploadError } = await supabase.storage
        .from(POSTURE_BUCKET)
        .upload(storagePath, compressed.blob, {
          contentType: compressed.contentType,
          cacheControl: '31536000',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(POSTURE_BUCKET).getPublicUrl(storagePath);

      const { data: insertedRow, error: insertError } = await supabase
        .from('posture_comparisons')
        .insert({
          client_id: input.clientId,
          record_date: recordDate,
          view_type: viewType,
          comparison_image_url: publicUrl,
          metrics_json: metricsJson,
          notes,
          created_at: nowIso,
        })
        .select('*')
        .single();

      if (insertError) throw insertError;
      return mapPostureComparisonRow(insertedRow as DbPostureComparisonRow);
    }

    const dataUrl = await blobToDataUrl(compressed.blob);
    const record: PostureComparisonRecord = {
      id: generateId('posture'),
      clientId: input.clientId,
      recordDate,
      viewType,
      comparisonImageUrl: dataUrl,
      metricsJson,
      notes,
      createdAt: nowIso,
    };
    const nextList = [record, ...readDemoPostures()];
    writeDemoPostures(nextList);
    return record;
  },

  async deletePostureComparison(id: string, imageUrl?: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error: deleteError } = await supabase
        .from('posture_comparisons')
        .delete()
        .eq('id', id);
      if (deleteError) throw deleteError;

      if (imageUrl) {
        const storagePath = extractStoragePathFromPublicUrl(imageUrl);
        if (storagePath) {
          await supabase.storage.from(POSTURE_BUCKET).remove([storagePath]);
        }
      }
      return;
    }

    const nextList = readDemoPostures().filter((p) => p.id !== id);
    writeDemoPostures(nextList);
  },

  async listClients(): Promise<ClientProfile[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return ((data ?? []) as DbClientRow[]).map(mapClientRow);
    }

    return [...readDemoClients()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async createClient(input: CreateClientInput): Promise<ClientProfile> {
    const cleanPhone = input.phone.trim();
    const phoneLast4 = extractLast4Digits(cleanPhone);
    if (phoneLast4.length !== 4) {
      throw new Error('INVALID_PHONE');
    }

    const mode = input.initialPurchaseMode ?? 'package';
    const initAmount = Math.max(0, Number(input.initialAmount || 0));
    const currency = normalizeCurrency(input.currency);
    const initSide = normalizeBreakdownSide(input.initialBreakdownSide);
    const nowIso = new Date().toISOString();
    const today = getTodayDateString();

    const isSingle = mode === 'single';
    const rawPackageSessions = Math.max(0, Math.round(Number(input.initialSessions || 0)));
    const deductFirstToday = !isSingle && Boolean(input.deductFirstSessionToday) && rawPackageSessions > 0;

    const initialTotalVisits = isSingle || deductFirstToday ? 1 : 0;
    const initialRemainingSessions = isSingle
      ? 0
      : Math.max(0, rawPackageSessions - (deductFirstToday ? 1 : 0));
    const initialLastVisitDate = isSingle || deductFirstToday ? today : null;

    if (isSupabaseConfigured && supabase) {
      const { data: createdRow, error: insertError } = await supabase
        .from('clients')
        .insert({
          name: input.name.trim(),
          phone: cleanPhone,
          phone_last4: phoneLast4,
          total_visits: initialTotalVisits,
          remaining_sessions: initialRemainingSessions,
          total_spent: initAmount,
          currency,
          initial_breakdown_side: initSide,
          current_breakdown_side: initSide,
          notes: input.notes.trim(),
          last_visit_date: initialLastVisitDate,
          created_at: nowIso,
          updated_at: nowIso,
        })
        .select('*')
        .single();

      if (insertError) throw insertError;
      const client = mapClientRow(createdRow as DbClientRow);

      const customFirstNote = (input.firstVisitNotes ?? '').trim();

      if (isSingle) {
        const { error: visitError } = await supabase.from('visit_records').insert({
          client_id: client.id,
          visit_date: today,
          action_type: 'single',
          sessions_delta: 0,
          amount: initAmount,
          currency,
          breakdown_side: initSide,
          notes: customFirstNote || '首次单次体验消费',
          created_at: nowIso,
        });
        if (visitError) throw visitError;
      } else {
        if (rawPackageSessions > 0 || initAmount > 0 || (!deductFirstToday && customFirstNote)) {
          const { error: rechargeError } = await supabase.from('visit_records').insert({
            client_id: client.id,
            visit_date: today,
            action_type: 'recharge',
            sessions_delta: rawPackageSessions,
            amount: initAmount,
            currency,
            breakdown_side: null,
            notes: !deductFirstToday && customFirstNote
              ? customFirstNote
              : `初始购买 ${rawPackageSessions} 堂疗程建档`,
            created_at: nowIso,
          });
          if (rechargeError) throw rechargeError;
        }
        if (deductFirstToday) {
          const deductIso = new Date(Date.now() + 1000).toISOString();
          const { error: deductError } = await supabase.from('visit_records').insert({
            client_id: client.id,
            visit_date: today,
            action_type: 'deduct',
            sessions_delta: -1,
            amount: 0,
            currency,
            breakdown_side: initSide,
            notes: customFirstNote || '第 1 次结构矫正',
            created_at: deductIso,
          });
          if (deductError) throw deductError;
        }
      }

      return client;
    }

    const clientId = generateId('client');
    const newClient: ClientProfile = {
      id: clientId,
      name: input.name.trim(),
      phone: cleanPhone,
      phoneLast4,
      totalVisits: initialTotalVisits,
      remainingSessions: initialRemainingSessions,
      totalSpent: initAmount,
      currency,
      initialBreakdownSide: initSide,
      currentBreakdownSide: initSide,
      notes: input.notes.trim(),
      lastVisitDate: initialLastVisitDate,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const clients = [newClient, ...readDemoClients()];
    const visits = [...readDemoVisits()];

    const customFirstNote = (input.firstVisitNotes ?? '').trim();

    if (isSingle) {
      visits.unshift({
        id: generateId('visit'),
        clientId,
        visitDate: today,
        actionType: 'single',
        sessionsDelta: 0,
        amount: initAmount,
        currency,
        breakdownSide: initSide,
        notes: customFirstNote || '首次单次体验消费',
        createdAt: nowIso,
      });
    } else {
      if (rawPackageSessions > 0 || initAmount > 0 || (!deductFirstToday && customFirstNote)) {
        visits.unshift({
          id: generateId('visit'),
          clientId,
          visitDate: today,
          actionType: 'recharge',
          sessionsDelta: rawPackageSessions,
          amount: initAmount,
          currency,
          breakdownSide: null,
          notes: !deductFirstToday && customFirstNote
            ? customFirstNote
            : `初始购买 ${rawPackageSessions} 堂疗程建档`,
          createdAt: nowIso,
        });
      }
      if (deductFirstToday) {
        visits.unshift({
          id: generateId('visit'),
          clientId,
          visitDate: today,
          actionType: 'deduct',
          sessionsDelta: -1,
          amount: 0,
          currency,
          breakdownSide: initSide,
          notes: customFirstNote || '第 1 次结构矫正',
          createdAt: new Date(Date.now() + 1000).toISOString(),
        });
      }
    }

    writeDemoStore(clients, visits);
    return newClient;
  },

  /** 管理员：编辑客户主档案信息（姓名、手机、首次身体崩塌侧、体态备注） */
  async updateClientProfile(clientId: string, input: UpdateClientInput): Promise<ClientProfile> {
    const cleanPhone = input.phone.trim();
    const phoneLast4 = extractLast4Digits(cleanPhone);
    if (phoneLast4.length !== 4) {
      throw new Error('INVALID_PHONE');
    }
    const nextInitSide = normalizeBreakdownSide(input.initialBreakdownSide);
    const nowIso = new Date().toISOString();

    if (isSupabaseConfigured && supabase) {
      const { error: updateError } = await supabase
        .from('clients')
        .update({
          name: input.name.trim(),
          phone: cleanPhone,
          phone_last4: phoneLast4,
          initial_breakdown_side: nextInitSide,
          notes: input.notes.trim(),
          updated_at: nowIso,
        })
        .eq('id', clientId);

      if (updateError) throw updateError;
      return syncClientAggregatesInSupabase(clientId, nextInitSide);
    }

    const clients = readDemoClients();
    const visits = readDemoVisits();
    const clientVisits = visits.filter((v) => v.clientId === clientId);
    const summary = recalculateSummary(clientVisits, nextInitSide);

    let updatedClient: ClientProfile | null = null;
    const nextClients = clients.map((c) => {
      if (c.id !== clientId) return c;
      updatedClient = {
        ...c,
        name: input.name.trim(),
        phone: cleanPhone,
        phoneLast4,
        initialBreakdownSide: nextInitSide,
        notes: input.notes.trim(),
        ...summary,
        updatedAt: nowIso,
      };
      return updatedClient;
    });

    if (!updatedClient) throw new Error('CLIENT_NOT_FOUND');
    writeDemoStore(nextClients, visits);
    return updatedClient;
  },

  async addVisitRecord(input: CreateVisitInput): Promise<ClientProfile> {
    const nowIso = new Date().toISOString();
    const side = normalizeBreakdownSide(input.breakdownSide);
    const currency = normalizeCurrency(input.currency);

    if (isSupabaseConfigured && supabase) {
      const { error: insertError } = await supabase.from('visit_records').insert({
        client_id: input.clientId,
        visit_date: input.visitDate,
        action_type: input.actionType,
        sessions_delta: Math.round(Number(input.sessionsDelta || 0)),
        amount: Math.max(0, Number(input.amount || 0)),
        currency,
        breakdown_side: side,
        notes: input.notes.trim(),
        created_at: nowIso,
      });
      if (insertError) throw insertError;
      return syncClientAggregatesInSupabase(input.clientId);
    }

    const clients = readDemoClients();
    const visits = readDemoVisits();

    const newVisit: VisitRecord = {
      id: generateId('visit'),
      clientId: input.clientId,
      visitDate: input.visitDate,
      actionType: input.actionType,
      sessionsDelta: Math.round(Number(input.sessionsDelta || 0)),
      amount: Math.max(0, Number(input.amount || 0)),
      currency,
      breakdownSide: side,
      notes: input.notes.trim(),
      createdAt: nowIso,
    };

    const nextVisits = [newVisit, ...visits];
    const clientVisits = nextVisits.filter((v) => v.clientId === input.clientId);

    let updatedClient: ClientProfile | null = null;
    const nextClients = clients.map((c) => {
      if (c.id !== input.clientId) return c;
      const summary = recalculateSummary(clientVisits, c.initialBreakdownSide);
      updatedClient = {
        ...c,
        ...summary,
        updatedAt: nowIso,
      };
      return updatedClient;
    });

    if (!updatedClient) throw new Error('CLIENT_NOT_FOUND');
    writeDemoStore(nextClients, nextVisits);
    return updatedClient;
  },

  /** 管理员：随时修改/切换任意一次历史到访记录的身体崩塌侧（左 ⇄ 右）并同步客户最新崩塌侧 */
  async updateVisitBreakdownSide(
    clientId: string,
    visitId: string,
    nextSide: BreakdownSide,
  ): Promise<ClientProfile> {
    const side = normalizeBreakdownSide(nextSide);
    const nowIso = new Date().toISOString();

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('visit_records')
        .update({ breakdown_side: side })
        .eq('id', visitId);
      if (error) throw error;
      return syncClientAggregatesInSupabase(clientId);
    }

    const clients = readDemoClients();
    const nextVisits = readDemoVisits().map((v) =>
      v.id === visitId ? { ...v, breakdownSide: side } : v,
    );
    const clientVisits = nextVisits.filter((v) => v.clientId === clientId);

    let updatedClient: ClientProfile | null = null;
    const nextClients = clients.map((c) => {
      if (c.id !== clientId) return c;
      const summary = recalculateSummary(clientVisits, c.initialBreakdownSide);
      updatedClient = {
        ...c,
        ...summary,
        updatedAt: nowIso,
      };
      return updatedClient;
    });

    if (!updatedClient) throw new Error('CLIENT_NOT_FOUND');
    writeDemoStore(nextClients, nextVisits);
    return updatedClient;
  },

  async deleteVisitRecord(clientId: string, visitId: string): Promise<ClientProfile> {
    const nowIso = new Date().toISOString();

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('visit_records').delete().eq('id', visitId);
      if (error) throw error;
      return syncClientAggregatesInSupabase(clientId);
    }

    const clients = readDemoClients();
    const nextVisits = readDemoVisits().filter((v) => v.id !== visitId);
    const clientVisits = nextVisits.filter((v) => v.clientId === clientId);

    let updatedClient: ClientProfile | null = null;
    const nextClients = clients.map((c) => {
      if (c.id !== clientId) return c;
      const summary = recalculateSummary(clientVisits, c.initialBreakdownSide);
      updatedClient = {
        ...c,
        ...summary,
        updatedAt: nowIso,
      };
      return updatedClient;
    });

    if (!updatedClient) throw new Error('CLIENT_NOT_FOUND');
    writeDemoStore(nextClients, nextVisits);
    return updatedClient;
  },

  async deleteClient(clientId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('clients').delete().eq('id', clientId);
      if (error) throw error;
      return;
    }

    const nextClients = readDemoClients().filter((c) => c.id !== clientId);
    const nextVisits = readDemoVisits().filter((v) => v.clientId !== clientId);
    writeDemoStore(nextClients, nextVisits);
  },

  subscribeToClientUpdates(clientId: string, onChange: () => void): () => void {
    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel(`client-live-${clientId}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'clients', filter: `id=eq.${clientId}` },
          onChange,
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'visit_records', filter: `client_id=eq.${clientId}` },
          onChange,
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'posture_comparisons',
            filter: `client_id=eq.${clientId}`,
          },
          onChange,
        )
        .subscribe();

      return () => {
        void supabase?.removeChannel(channel);
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === DEMO_CLIENTS_KEY || e.key === DEMO_VISITS_KEY || e.key === DEMO_POSTURE_KEY) {
        onChange();
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(DEMO_CHANNEL_NAME);
      bc.onmessage = () => onChange();
    } catch {
      bc = null;
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      bc?.close();
    };
  },
};
