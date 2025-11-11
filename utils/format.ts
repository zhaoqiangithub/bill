import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2)}`;
};

export const formatDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'MM月dd日', { locale: zhCN });
  } catch (error) {
    return dateString;
  }
};

export const formatDateTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'yyyy-MM-dd HH:mm', { locale: zhCN });
  } catch (error) {
    return dateString;
  }
};
