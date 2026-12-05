import { Converter } from 'opencc-js';
import { DEMO_CLIENTS_SEED, DEMO_VISITS_SEED } from '../data/demoClinicData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ActionType,
  ClientProfile,
  ClientWithVisits,
  CreateClientInput,
  CreateVisitInput,
  VisitRecord,
} from '../types/clinic';

const DEMO_CLIENTS_KEY = 'abc_demo_clients_v1';
const DEMO_VISITS_KEY = 'abc_demo_visits_v1';
const DEMO_CHANNEL_NAME = 'abc_clinic_sync_channel';

const twToCn = Converter({ from: 'tw', to: 'cn' });

function normalizeName(name: string): string {
  return twToCn(name.trim()).replace(/\s+/g, '').toLowerCase();
}

function extractLast4Digits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.slice(-4);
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

export function recalculateSummary(visits: VisitRecord[]) {
  const totalVisits = visits.filter(
    (v) => v.actionType === 'deduct' || v.actionType === 'single',
  ).length;
  const remainingSessions = visits.reduce((sum, v) => sum + Number(v.sessionsDelta || 0), 0);
  const totalSpent = visits.reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const visitDates = visits
    .filter((v) => v.actionType === 'deduct' || v.actionType === 'single')
    .map((v) => v.visitDate)
    .sort((a, b) => b.localeCompare(a));

  const lastVisitDate = visitDates[0] ?? null;

  return {
    totalVisits,
    remainingSessions,
    totalSpent,
    lastVisitDate,
  };
}

function sortVisitsDesc(visits: VisitRecord[]): VisitRecord[] {
  return [...visits].sort((a, b) => {
    const dateDiff = b.visitDate.localeCompare(a.visitDate);
    if (dateDiff !== 0) return dateDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/* ============================================================================
 * Demo Mode Storage Helpers (localStorage + BroadcastChannel)
 * ========================================================================== */
function readDemoClients(): ClientProfile[] {
  if (typeof window === 'undefined') return DEMO_CLIENTS_SEED;
  try {
    const raw = window.localStorage.getItem(DEMO_CLIENTS_KEY);
    if (!raw) {
      window.localStorage.setItem(DEMO_CLIENTS_KEY, JSON.stringify(DEMO_CLIENTS_SEED));
      return DEMO_CLIENTS_SEED;
    }
    return JSON.parse(raw) as ClientProfile[];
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
    return JSON.parse(raw) as VisitRecord[];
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
    // Safari older WebView fallback: storage event handles cross-tab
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
    notes: row.notes ?? '',
    createdAt: row.created_at,
  };
}

async function syncClientAggregatesInSupabase(clientId: string): Promise<ClientProfile> {
  if (!supabase) throw new Error('Supabase client is not initialized');

  const { data: visitRows, error: visitsError } = await supabase
    .from('visit_records')
    .select('*')
    .eq('client_id', clientId);

  if (visitsError) throw visitsError;

  const visits = ((visitRows ?? []) as DbVisitRow[]).map(mapVisitRow);
  const summary = recalculateSummary(visits);

  const { data: updatedRow, error: updateError } = await supabase
    .from('clients')
    .update({
      total_visits: summary.totalVisits,
      remaining_sessions: summary.remainingSessions,
      total_spent: summary.totalSpent,
      last_visit_date: summary.lastVisitDate,
      updated_at: new Date().toISOString(),
    })
    .eq('id', clientId)
    .select('*')
    .single();

  if (updateError) throw updateError;
  return mapClientRow(updatedRow as DbClientRow);
}

/* ============================================================================
 * Public Clinic Service API (Auto-switches Demo vs Supabase Cloud)
 * ========================================================================== */
export const clinicService = {
  isCloudMode(): boolean {
    return isSupabaseConfigured;
  },

  /** 客户端双因子核验登录：姓名（支持简繁自动兼容） + 手机号后 4 位 */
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

      const { data: visitRows, error: visitsError } = await supabase
        .from('visit_records')
        .select('*')
        .eq('client_id', matchedRow.id)
        .order('visit_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (visitsError) throw visitsError;
      return {
        client: mapClientRow(matchedRow),
        visits: ((visitRows ?? []) as DbVisitRow[]).map(mapVisitRow),
      };
    }

    // Demo mode
    const clients = readDemoClients();
    const matched = clients.find(
      (c) => c.phoneLast4 === cleanLast4 && normalizeName(c.name) === targetName,
    );
    if (!matched) return null;

    const visits = sortVisitsDesc(readDemoVisits().filter((v) => v.clientId === matched.id));
    return { client: matched, visits };
  },

  /** 刷新指定客户的档案与历史记录 */
  async getClientWithVisits(clientId: string): Promise<ClientWithVisits | null> {
    if (isSupabaseConfigured && supabase) {
      const { data: clientRow, error: clientError } = await supabase
        .from('clients')
        .select('*')
        .eq('id', clientId)
        .maybeSingle();

      if (clientError) throw clientError;
      if (!clientRow) return null;

      const { data: visitRows, error: visitsError } = await supabase
        .from('visit_records')
        .select('*')
        .eq('client_id', clientId)
        .order('visit_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (visitsError) throw visitsError;
      return {
        client: mapClientRow(clientRow as DbClientRow),
        visits: ((visitRows ?? []) as DbVisitRow[]).map(mapVisitRow),
      };
    }

    const client = readDemoClients().find((c) => c.id === clientId);
    if (!client) return null;
    const visits = sortVisitsDesc(readDemoVisits().filter((v) => v.clientId === clientId));
    return { client, visits };
  },

  /** 管理员：获取全部客户列表 */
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

  /** 管理员：新增客户（若填入初始堂数或金额，自动生成一条初始购课记录确保明细一致） */
  async createClient(input: CreateClientInput): Promise<ClientProfile> {
    const cleanPhone = input.phone.trim();
    const phoneLast4 = extractLast4Digits(cleanPhone);
    if (phoneLast4.length !== 4) {
      throw new Error('INVALID_PHONE');
    }

    const initSessions = Math.max(0, Math.round(Number(input.initialSessions || 0)));
    const initAmount = Math.max(0, Number(input.initialAmount || 0));
    const nowIso = new Date().toISOString();
    const today = getTodayDateString();

    if (isSupabaseConfigured && supabase) {
      const { data: createdRow, error: insertError } = await supabase
        .from('clients')
        .insert({
          name: input.name.trim(),
          phone: cleanPhone,
          phone_last4: phoneLast4,
          total_visits: 0,
          remaining_sessions: initSessions,
          total_spent: initAmount,
          notes: input.notes.trim(),
          last_visit_date: null,
          created_at: nowIso,
          updated_at: nowIso,
        })
        .select('*')
        .single();

      if (insertError) throw insertError;
      const client = mapClientRow(createdRow as DbClientRow);

      if (initSessions > 0 || initAmount > 0) {
        const { error: visitError } = await supabase.from('visit_records').insert({
          client_id: client.id,
          visit_date: today,
          action_type: 'recharge',
          sessions_delta: initSessions,
          amount: initAmount,
          notes: '初始购课建档',
          created_at: nowIso,
        });
        if (visitError) throw visitError;
      }

      return client;
    }

    // Demo mode
    const clientId = generateId('client');
    const newClient: ClientProfile = {
      id: clientId,
      name: input.name.trim(),
      phone: cleanPhone,
      phoneLast4,
      totalVisits: 0,
      remainingSessions: initSessions,
      totalSpent: initAmount,
      notes: input.notes.trim(),
      lastVisitDate: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const clients = [newClient, ...readDemoClients()];
    const visits = [...readDemoVisits()];

    if (initSessions > 0 || initAmount > 0) {
      visits.unshift({
        id: generateId('visit'),
        clientId,
        visitDate: today,
        actionType: 'recharge',
        sessionsDelta: initSessions,
        amount: initAmount,
        notes: '初始购课建档',
        createdAt: nowIso,
      });
    }

    writeDemoStore(clients, visits);
    return newClient;
  },

  /** 管理员：快捷录入消费/到访记录并自动重算客户统计 */
  async addVisitRecord(input: CreateVisitInput): Promise<ClientProfile> {
    const nowIso = new Date().toISOString();

    if (isSupabaseConfigured && supabase) {
      const { error: insertError } = await supabase.from('visit_records').insert({
        client_id: input.clientId,
        visit_date: input.visitDate,
        action_type: input.actionType,
        sessions_delta: Math.round(Number(input.sessionsDelta || 0)),
        amount: Math.max(0, Number(input.amount || 0)),
        notes: input.notes.trim(),
        created_at: nowIso,
      });
      if (insertError) throw insertError;
      return syncClientAggregatesInSupabase(input.clientId);
    }

    // Demo mode
    const clients = readDemoClients();
    const visits = readDemoVisits();

    const newVisit: VisitRecord = {
      id: generateId('visit'),
      clientId: input.clientId,
      visitDate: input.visitDate,
      actionType: input.actionType,
      sessionsDelta: Math.round(Number(input.sessionsDelta || 0)),
      amount: Math.max(0, Number(input.amount || 0)),
      notes: input.notes.trim(),
      createdAt: nowIso,
    };

    const nextVisits = [newVisit, ...visits];
    const clientVisits = nextVisits.filter((v) => v.clientId === input.clientId);
    const summary = recalculateSummary(clientVisits);

    let updatedClient: ClientProfile | null = null;
    const nextClients = clients.map((c) => {
      if (c.id !== input.clientId) return c;
      updatedClient = {
        ...c,
        ...summary,
        updatedAt: nowIso,
      };
      return updatedClient;
    });

    if (!updatedClient) {
      throw new Error('CLIENT_NOT_FOUND');
    }

    writeDemoStore(nextClients, nextVisits);
    return updatedClient;
  },

  /** 管理员：删除误录的到访记录并重算统计 */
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
    const summary = recalculateSummary(clientVisits);

    let updatedClient: ClientProfile | null = null;
    const nextClients = clients.map((c) => {
      if (c.id !== clientId) return c;
      updatedClient = {
        ...c,
        ...summary,
        updatedAt: nowIso,
      };
      return updatedClient;
    });

    if (!updatedClient) {
      throw new Error('CLIENT_NOT_FOUND');
    }

    writeDemoStore(nextClients, nextVisits);
    return updatedClient;
  },

  /** 管理员：删除客户 */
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

  /** 实时监听客户档案变更（Supabase Realtime 或演示模式跨标签同步） */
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
        .subscribe();

      return () => {
        void supabase?.removeChannel(channel);
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === DEMO_CLIENTS_KEY || e.key === DEMO_VISITS_KEY) {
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
