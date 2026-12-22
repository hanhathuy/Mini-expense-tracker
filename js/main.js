import { STORAGE_KEY } from "./constants.js";
import { renderExpenseChart, updateChartTheme } from "./chart.js";
import {
  createId,
  getCurrentMonth,
  getLocalDate,
  getReportTotals,
  getReportTransactions,
  getTransactionCategoryLabel,
  t,
} from "./utils.js";
import {
  loadLanguage,
  loadTheme,
  loadTransactions,
  saveLanguage,
  saveTheme,
  saveTransactions,
} from "./storage.js";
import {
  applyTheme,
  applyTranslations,
  elements,
  formatAmountInput,
  populateTransactionCategories,
  renderSummary,
  renderTransactions,
  showAmountError,
  showNotice,
  updateCategoryFilter,
  updateReportMonthOptions,
} from "./ui.js";

const {
  form,
  nameInput,
  amountInput,
  typeInput,
  categoryInput,
  dateInput,
  list,
  resetTransactionsButton,
  reportMonthSelect,
  exportReportButton,
  searchInput,
  typeFilter,
  categoryFilter,
  themeToggle,
  languageSelect,
  installButton,
} = elements;

let transactions = loadTransactions(showNotice);
let reportMonth = getCurrentMonth();
let currentLanguage = loadLanguage(showNotice);
let deferredInstallPrompt = null;

function refreshTransactionControls() {
  reportMonth = updateReportMonthOptions(transactions, reportMonth);
  updateCategoryFilter(transactions, reportMonth);
}

function render() {
  const reportTransactions = getReportTransactions(transactions, reportMonth);
  renderSummary(getReportTotals(transactions, reportMonth), reportMonth);
  renderExpenseChart(reportTransactions, currentLanguage);
  renderTransactions(transactions, reportMonth);
}

function exportReport() {
  const reportTransactions = getReportTransactions(transactions, reportMonth);
  const totals = getReportTotals(transactions, reportMonth);
  const escapeCsv = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const rows = [
    [translated("reportPeriod"), reportMonthSelect.selectedOptions[0].textContent],
    [translated("totalIncome"), totals.income],
    [translated("totalExpense"), totals.expense],
    [translated(reportMonth === "all" ? "allMonthsBalance" : "monthBalance"), totals.balance],
    [
      translated(reportMonth === "all" ? "cumulativeAllMonths" : "cumulativeBalance"),
      totals.cumulativeBalance,
    ],
    [],
    [
      translated("reportDate"),
      translated("reportName"),
      translated("reportType"),
      translated("reportCategory"),
      translated("reportAmount"),
    ],
    ...reportTransactions.map((transaction) => [
      transaction.date,
      transaction.name,
      translated(transaction.type),
      getTransactionCategoryLabel(transaction, currentLanguage),
      transaction.amount,
    ]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expense-report-${reportMonth}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function translated(key) {
  return t(currentLanguage, key);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const transaction = {
    id: createId(),
    name: nameInput.value.trim(),
    amount: Number(amountInput.value.replace(/,/g, "")),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
  };

  if (!transaction.name) {
    nameInput.setCustomValidity(translated("requiredName"));
    nameInput.reportValidity();
    return;
  }

  if (!Number.isSafeInteger(transaction.amount) || transaction.amount <= 0) {
    showAmountError("invalidAmount");
    amountInput.focus();
    return;
  }

  showAmountError("");
  const nextTransactions = [...transactions, transaction];
  if (!saveTransactions(nextTransactions, showNotice)) return;

  transactions = nextTransactions;
  form.reset();
  populateTransactionCategories();
  dateInput.value = getLocalDate();
  refreshTransactionControls();
  render();
  nameInput.focus();
});

amountInput.addEventListener("input", () => {
  formatAmountInput();
  const amount = Number(amountInput.value.replace(/,/g, ""));
  if (Number.isSafeInteger(amount) && amount > 0) showAmountError("");
});
nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  const nextTransactions = transactions.filter((item) => item.id !== button.dataset.id);
  if (nextTransactions.length === transactions.length) return;
  if (!saveTransactions(nextTransactions, showNotice)) return;

  transactions = nextTransactions;
  refreshTransactionControls();
  render();
});

resetTransactionsButton.addEventListener("click", () => {
  if (transactions.length === 0 || !window.confirm(translated("confirmResetTransactions"))) return;
  if (!saveTransactions([], showNotice)) return;

  transactions = [];
  searchInput.value = "";
  typeFilter.value = "all";
  categoryFilter.value = "all";
  refreshTransactionControls();
  render();
});

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;

  transactions = loadTransactions(showNotice);
  refreshTransactionControls();
  render();
});

reportMonthSelect.addEventListener("change", () => {
  reportMonth = reportMonthSelect.value;
  updateCategoryFilter(transactions, reportMonth);
  render();
});
exportReportButton.addEventListener("click", exportReport);

searchInput.addEventListener("input", () => renderTransactions(transactions, reportMonth));
typeInput.addEventListener("change", populateTransactionCategories);
typeFilter.addEventListener("change", () => {
  updateCategoryFilter(transactions, reportMonth);
  renderTransactions(transactions, reportMonth);
});
categoryFilter.addEventListener("change", () => renderTransactions(transactions, reportMonth));

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  updateChartTheme();
  saveTheme(nextTheme, showNotice);
});

languageSelect.addEventListener("change", () => {
  currentLanguage = languageSelect.value === "en" ? "en" : "vi";
  applyTranslations(currentLanguage);
  populateTransactionCategories();
  refreshTransactionControls();
  render();
  saveLanguage(currentLanguage, showNotice);
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.style.display = "inline-flex";
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;

  const installPrompt = deferredInstallPrompt;
  deferredInstallPrompt = null;
  installButton.style.display = "none";
  try {
    await installPrompt.prompt();
    await installPrompt.userChoice;
  } catch (error) {
    console.error("Không thể mở lời nhắc cài đặt ứng dụng:", error);
  }
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.style.display = "none";
});

applyTranslations(currentLanguage);
populateTransactionCategories();
refreshTransactionControls();
applyTheme(loadTheme(showNotice));
dateInput.value = getLocalDate();
render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .catch((error) => console.error("Không thể đăng ký Service Worker:", error));
}
