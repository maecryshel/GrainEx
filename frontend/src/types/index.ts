// ─── Grain Index ──────────────────────────────────────────────────────────────
export interface GrainIndex {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume: number;
  marketCap: number;
  high24h: number;
  low24h: number;
  unit: string;
  emoji: string;
  description: string;
  color: string;
  // Real-world fields
  globalProductionMT: number;       // million metric tons
  topProducers: string[];            // top 3 countries
  topConsumers: string[];
  calorieDensity: number;            // kcal per 100g
  peopleReliant: string;             // "3.5 billion"
  supplyRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  seasonalPeak: string;              // e.g. "Jun–Aug"
  faoFoodSecurityFlag: boolean;      // flagged by FAO as food security commodity
}

export interface PricePoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type TimeFilter = '1D' | '7D' | '1M' | '3M' | '1Y';

// ─── Supply & Demand ──────────────────────────────────────────────────────────
export interface SupplyDemandData {
  grainId: string;
  year: number;
  productionMT: number;
  consumptionMT: number;
  stocksMT: number;
  tradeFlowMT: number;
  stockToUseRatio: number;           // key food security indicator
}

// ─── Weather Risk ─────────────────────────────────────────────────────────────
export type WeatherSeverity = 'NORMAL' | 'WATCH' | 'WARNING' | 'CRITICAL';

export interface WeatherRiskEvent {
  id: string;
  grainId: string;
  region: string;
  country: string;
  eventType: 'DROUGHT' | 'FLOOD' | 'FROST' | 'HEATWAVE' | 'PEST' | 'NORMAL';
  severity: WeatherSeverity;
  impactPercent: number;             // estimated yield impact %
  description: string;
  startDate: string;
  affectedAreaHa: number;            // hectares
}

// ─── Price Alert ──────────────────────────────────────────────────────────────
export type AlertCondition = 'ABOVE' | 'BELOW' | 'CHANGE_PCT';

export interface PriceAlert {
  id: string;
  grainId: string;
  grainSymbol: string;
  condition: AlertCondition;
  targetPrice: number;
  triggered: boolean;
  triggeredAt?: number;
  createdAt: number;
  note?: string;
}

// ─── Global Trade Flow ────────────────────────────────────────────────────────
export interface TradeFlow {
  country: string;
  role: 'EXPORTER' | 'IMPORTER';
  volumeMT: number;
  sharePercent: number;
  flag: string;
}

// ─── Portfolio ────────────────────────────────────────────────────────────────
export interface Holding {
  grainId: string;
  quantity: number;
  avgBuyPrice: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
}

export interface Portfolio {
  cashBalance: number;
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  holdings: Holding[];
}

// ─── Trade ────────────────────────────────────────────────────────────────────
export type TradeType = 'BUY' | 'SELL';
export type OrderStatus = 'FILLED' | 'PENDING' | 'CANCELLED';

export interface Trade {
  id: string;
  grainId: string;
  grainSymbol: string;
  grainName: string;
  type: TradeType;
  quantity: number;
  price: number;
  total: number;
  fee: number;
  status: OrderStatus;
  timestamp: number;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── Notification ─────────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  type: 'trade' | 'alert' | 'system' | 'weather' | 'supply';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

// ─── Chart ────────────────────────────────────────────────────────────────────
export interface ChartDataPoint {
  time: string;
  price: number;
  volume?: number;
}

// ─── Market News ─────────────────────────────────────────────────────────────
export interface MarketNewsItem {
  id: string;
  headline: string;
  summary: string;
  source: string;
  grainIds: string[];
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  timestamp: number;
  region: string;
}
