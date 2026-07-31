export type Tab = 'dashboard' | 'activity' | 'cards' | 'insights' | 'manage' | 'settings';

export type Category = {
  id: string;
  name: string;
  icon: string;
  budget?: number;
  tags?: string[];
  group?: 'Essential' | 'Leisure' | 'Savings';
};

export type Transaction = {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  date: string;
  category: string;
  icon: string;
  type: 'income' | 'expense';
  account?: string;
  isRecurring?: boolean;
};

export type CreditCardInfo = {
  id: string;
  name: string;
  balance: number;
  dueAmount: number;
  dueDate: string;
  billingCycleDay: number;
  limit: number;
};
