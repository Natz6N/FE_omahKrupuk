// Utility functions untuk formatting data

export const formatCurrency = (amount, locale = 'id-ID', currency = 'IDR') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatNumber = (number, locale = 'id-ID') => {
  return new Intl.NumberFormat(locale).format(number);
};

export const formatDate = (date, locale = 'id-ID') => {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
};

export const formatDateOnly = (date, locale = 'id-ID') => {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(date));
};

export const generateTransactionCode = () => {
  const now = new Date();
  const year = now.getFullYear().toString().substr(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const time = Date.now().toString().substr(-4);
  
  return `TRX${year}${month}${day}${time}`;
};

export const calculateProfit = (sellPrice, buyPrice, quantity = 1) => {
  return (sellPrice - buyPrice) * quantity;
};

export const calculateProfitMargin = (sellPrice, buyPrice) => {
  if (buyPrice === 0) return 0;
  return ((sellPrice - buyPrice) / buyPrice) * 100;
};

export const isLowStock = (currentStock, minStock = 10) => {
  return currentStock <= minStock;
};

export const isExpired = (expiredDate) => {
  if (!expiredDate) return false;
  return new Date(expiredDate) <= new Date();
};

export const isNearExpiry = (expiredDate, daysBeforeExpiry = 30) => {
  if (!expiredDate) return false;
  const expiry = new Date(expiredDate);
  const today = new Date();
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= daysBeforeExpiry && diffDays > 0;
};