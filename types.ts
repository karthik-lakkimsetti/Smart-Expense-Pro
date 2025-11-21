export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  salary?: number;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: Category;
  date: string; // ISO string
  note: string;
}

export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Shopping = 'Shopping',
  Bills = 'Bills',
  Entertainment = 'Entertainment',
  Health = 'Health',
  Other = 'Other'
}

export interface AuthState {
  user: User | null;
  loading: boolean;
}

export interface ChartData {
  name: string;
  value: number;
  color?: string;
}