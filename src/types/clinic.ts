export type ActionType = 'deduct' | 'recharge' | 'single';
export type BreakdownSide = 'left' | 'right' | null;
export type CurrencyCode = 'CNY' | 'HKD';
export type PostureViewType = 'lateral' | 'anterior' | 'posterior';

export interface PostureComparisonRecord {
  id: string;
  clientId: string;
  /** 评估日期 YYYY-MM-DD */
  recordDate: string;
  /** 视图方向：lateral 侧面 | anterior 正面 | posterior 背面 */
  viewType: PostureViewType;
  /** 合成对比图公开访问 URL（来自 posture-comparisons 桶） */
  comparisonImageUrl: string;
  /** 核心角度变化 JSON 数据（如头前倾角、骨盆倾角、高低肩差值等） */
  metricsJson: Record<string, unknown>;
  /** 评估说明/备注 */
  notes: string;
  createdAt: string; // ISO string
}

export interface CreatePostureComparisonInput {
  clientId: string;
  recordDate: string;
  viewType: PostureViewType;
  file: File;
  notes?: string;
  metricsJson?: Record<string, unknown>;
}

export interface VisitRecord {
  id: string;
  clientId: string;
  visitDate: string; // YYYY-MM-DD
  actionType: ActionType;
  /** 堂数变动：扣减为负数（如 -1），充值为正数（如 +10），单次消费为 0 */
  sessionsDelta: number;
  /** 本次消费金额 */
  amount: number;
  /** 支付币种：CNY（人民币）| HKD（港币） */
  currency: CurrencyCode;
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
  /** 客户常用结算币种 */
  currency: CurrencyCode;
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
  postureComparisons: PostureComparisonRecord[];
}

export type InitialPurchaseMode = 'single' | 'package';

export interface CreateClientInput {
  name: string;
  phone: string;
  /** 首次消费类型：single（单次体验/单次消费）| package（购买疗程套餐） */
  initialPurchaseMode: InitialPurchaseMode;
  initialSessions: number;
  initialAmount: number;
  currency: CurrencyCode;
  /** 购买疗程时，是否当天同步完成第 1 次矫正（扣减 1 堂） */
  deductFirstSessionToday?: boolean;
  initialBreakdownSide: BreakdownSide;
  notes: string;
  /** 建档时的本次矫正改善与给客户的留言（将写入首条到访/消费记录，客户可在「我的档案」中看到） */
  firstVisitNotes?: string;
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
  currency: CurrencyCode;
  breakdownSide: BreakdownSide;
  notes: string;
}
