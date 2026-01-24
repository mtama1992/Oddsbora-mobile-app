export interface User {
  id: string;
  email: string;
  username?: string;
  phone?: string;
  role?: 'user' | 'admin' | 'super_admin';
  created_at: string;
}

export interface Prediction {
  id: string;
  title: string;
  description: string;
  category: string;
  odds: number;
  status: 'active' | 'closed' | 'settled';
  outcome?: 'yes' | 'no';
  total_yes_bets: number;
  total_no_bets: number;
  created_at: string;
  closes_at: string;
}

export interface Bet {
  id: string;
  user_id: string;
  prediction_id: string;
  amount: number;
  position: 'yes' | 'no';
  odds: number;
  status: 'pending' | 'won' | 'lost' | 'refunded';
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  amount: number;
  type: 'deposit' | 'withdrawal';
  status: 'pending' | 'completed' | 'failed';
  payment_method: string;
  transaction_id?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  prediction_id: string;
  message: string;
  created_at: string;
  user?: {
    username: string;
  };
}

export interface UserStats {
  total_bets: number;
  total_wagered: number;
  total_won: number;
  win_rate: number;
  current_balance: number;
}
