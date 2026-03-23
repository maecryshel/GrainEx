// Domain models (Database-aligned)

export interface UserModel {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface PortfolioModel {
  id: string;
  user_id: string;
  cash_balance: number;
  created_at: Date;
  updated_at: Date;
}

export interface HoldingModel {
  id: string;
  portfolio_id: string;
  grain_id: string;
  quantity: number;
  avg_buy_price: number;
  created_at: Date;
  updated_at: Date;
}

export interface TradeModel {
  id: string;
  user_id: string;
  grain_id: string;
  grain_symbol: string;
  grain_name: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  fee: number;
  status: 'FILLED' | 'PENDING' | 'CANCELLED';
  created_at: Date;
}

export interface PriceSnapshotModel {
  id: string;
  grain_id: string;
  price: number;
  volume: number;
  recorded_at: Date;
}

// API DTOs
export interface RegisterDTO { name: string; email: string; password: string; }
export interface LoginDTO { email: string; password: string; }
export interface ExecuteTradeDTO { grainId: string; type: 'BUY' | 'SELL'; quantity: number; }

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}
