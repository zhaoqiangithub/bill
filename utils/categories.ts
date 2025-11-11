import { LucideIcon } from 'lucide-react-native';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', name: '餐饮', icon: 'UtensilsCrossed', color: '#ff6b6b' },
  { id: 'transport', name: '交通', icon: 'Car', color: '#4dabf7' },
  { id: 'shopping', name: '购物', icon: 'ShoppingBag', color: '#f06595' },
  { id: 'entertainment', name: '娱乐', icon: 'Gamepad2', color: '#69db7c' },
  { id: 'medical', name: '医疗', icon: 'HeartPulse', color: '#ff8787' },
  { id: 'education', name: '教育', icon: 'GraduationCap', color: '#9775fa' },
  { id: 'utilities', name: '水电煤', icon: 'Zap', color: '#ffa94d' },
  { id: 'housing', name: '住房', icon: 'Home', color: '#74c0fc' },
  { id: 'travel', name: '旅行', icon: 'Plane', color: '#63e6be' },
  { id: 'other', name: '其他', icon: 'MoreHorizontal', color: '#adb5bd' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: '工资', icon: 'Briefcase', color: '#51cf66' },
  { id: 'bonus', name: '奖金', icon: 'Gift', color: '#339af0' },
  { id: 'investment', name: '投资', icon: 'TrendingUp', color: '#20c997' },
  { id: 'freelance', name: '兼职', icon: 'Laptop', color: '#845ef7' },
  { id: 'gift', name: '礼金', icon: 'Heart', color: '#f06595' },
  { id: 'other', name: '其他', icon: 'MoreHorizontal', color: '#adb5bd' },
];

export const getCategoryByName = (name: string): Category | undefined => {
  const expense = EXPENSE_CATEGORIES.find((c) => c.name === name);
  const income = INCOME_CATEGORIES.find((c) => c.name === name);
  return expense || income;
};

export const getCategoriesByType = (type: 'income' | 'expense'): Category[] => {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
};
