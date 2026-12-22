import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  LEGACY_CATEGORIES,
  LEGACY_EXPENSE_CATEGORY_MAP,
  TRANSLATIONS,
} from "./constants.js";

const moneyFormatters = {
  vi: new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }),
  en: new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }),
};

export function t(language, key) {
  return TRANSLATIONS[language][key] || key;
}

export function formatMoney(amount, language) {
  const formatted = moneyFormatters[language].format(amount);
  return language === "vi" ? formatted.replace(/\s?₫$/u, " đ") : formatted;
}

export function translateCategory(categoryId, language) {
  const expenseIndex = EXPENSE_CATEGORIES.findIndex((category) => category.id === categoryId);
  if (expenseIndex >= 0) return TRANSLATIONS[language].expenseCategories[expenseIndex];

  const incomeIndex = INCOME_CATEGORIES.findIndex((category) => category.id === categoryId);
  if (incomeIndex >= 0) return TRANSLATIONS[language].incomeCategories[incomeIndex];

  return t(language, LEGACY_CATEGORIES[categoryId] || "other");
}

export function formatISODate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

export function isValidISODate(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, year, month, day] = match;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
  return date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day);
}

export function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function getCurrentMonth() {
  return getLocalDate().slice(0, 7);
}

export function getReportTransactions(transactions, reportMonth) {
  if (reportMonth === "all") return transactions;
  return transactions.filter((item) => item.date.slice(0, 7) === reportMonth);
}

export function getReportTotals(transactions, reportMonth) {
  const reportTransactions = getReportTransactions(transactions, reportMonth);
  const income = reportTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = reportTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const cumulativeBalance = transactions
    .filter((item) => reportMonth === "all" || item.date.slice(0, 7) <= reportMonth)
    .reduce((balance, item) =>
      balance + (item.type === "income" ? item.amount : -item.amount), 0);

  return {
    income,
    expense,
    balance: income - expense,
    cumulativeBalance,
  };
}

export function getExpenseCategoryId(transaction) {
  if (EXPENSE_CATEGORIES.some((category) => category.id === transaction.category)) {
    return transaction.category;
  }
  return LEGACY_EXPENSE_CATEGORY_MAP[transaction.category] || "expense_other";
}

export function getTransactionCategoryLabel(transaction, language) {
  const categoryId = transaction.type === "expense"
    ? getExpenseCategoryId(transaction)
    : transaction.category;
  return translateCategory(categoryId, language);
}

export function getTransactionFilterCategoryId(transaction) {
  if (transaction.type === "expense") return getExpenseCategoryId(transaction);
  return LEGACY_CATEGORIES[transaction.category]
    ? `legacy-income-${transaction.category}`
    : transaction.category;
}

export function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
