export type ActionType = 'deduct' | 'recharge' | 'single';
export type BreakdownSide = 'left' | 'right' | null;

export interface VisitRecord {
  id: string;
  clientId: string;
  visitDate: string; // YYYY-MM-DD
  actionType: ActionType;
  /** 堂数变动：扣减为负数（如 -1），充值为正数（如 +10），单次消费为 0 */
  sessionsDelta: number;
  /** 本次消费金额（元） */
  amount: number;
  /** 本次身体崩塌侧：left / right / null */
  breakdownSide: BreakdownSide;
  /** 本次矫正情况或日常叮嘱备注 */
  notes: string;
  createdAt: string; // ISO string
}

export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  phoneLast4: string;
  totalVisits: number;
  remainingSessions: number;
  totalSpent: number;
  /** 首次身体崩塌侧 */
  initialBreakdownSide: BreakdownSide;
  /** 当前最新身体崩塌侧 */
  currentBreakdownSide: BreakdownSide;
  notes: string;
  lastVisitDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientWithVisits {
  client: ClientProfile;
  visits: VisitRecord[];
}

export interface CreateClientInput {
  name: string;
  phone: string;
  initialSessions: number;
  initialAmount: number;
  initialBreakdownSide: BreakdownSide;
  notes: string;
}

export interface UpdateClientInput {
  name: string;
  phone: string;
  initialBreakdownSide: BreakdownSide;
  notes: string;
}

export interface CreateVisitInput {
  clientId: string;
  visitDate: string;
  actionType: ActionType;
  sessionsDelta: number;
  amount: number;
  breakdownSide: BreakdownSide;
  notes: string;
}
