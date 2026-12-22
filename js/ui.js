import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  LEGACY_CATEGORIES,
} from "./constants.js";
import {
  formatISODate,
  formatMoney,
  getCurrentMonth,
  getReportTransactions,
  getTransactionCategoryLabel,
  getTransactionFilterCategoryId,
  t,
  translateCategory,
} from "./utils.js";

export const elements = {
  form: document.querySelector("#transaction-form"),
  nameInput: document.querySelector("#name"),
  amountInput: document.querySelector("#amount"),
  amountError: document.querySelector("#amount-error"),
  typeInput: document.querySelector("#type"),
  categoryInput: document.querySelector("#category"),
  dateInput: document.querySelector("#date"),
  list: document.querySelector("#transaction-list"),
  resetTransactionsButton: document.querySelector("#reset-transactions"),
  reportMonthSelect: document.querySelector("#report-month"),
  exportReportButton: document.querySelector("#export-report"),
  notice: document.querySelector("#notice"),
  searchInput: document.querySelector("#search-input"),
  typeFilter: document.querySelector("#type-filter"),
  categoryFilter: document.querySelector("#category-filter"),
  themeToggle: document.querySelector("#theme-toggle"),
  themeIcon: document.querySelector("#theme-icon"),
  themeLabel: document.querySelector("#theme-label"),
  languageSelect: document.querySelector("#language-select"),
  installButton: document.querySelector("#installBtn"),
};

let currentLanguage = "vi";
let activeNoticeKey = "";
let activeAmountErrorKey = "";

export function showNotice(messageKey) {
  activeNoticeKey = messageKey;
  elements.notice.textContent = messageKey ? t(currentLanguage, messageKey) : "";
  elements.notice.hidden = !messageKey;
}

export function showAmountError(messageKey) {
  activeAmountErrorKey = messageKey;
  elements.amountError.textContent = messageKey ? t(currentLanguage, messageKey) : "";
  elements.amountError.hidden = !messageKey;
  elements.amountInput.setAttribute("aria-invalid", String(Boolean(messageKey)));
}

export function formatAmountInput() {
  const value = elements.amountInput.value;
  const cursorPosition = elements.amountInput.selectionStart ?? value.length;
  const digitsBeforeCursor = value.slice(0, cursorPosition).replace(/\D/g, "").length;
  const negativeSignBeforeCursor = value.slice(0, cursorPosition).includes("-");
  const digits = value.replace(/\D/g, "");
  const formattedDigits = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const formatted = `${value.trimStart().startsWith("-") ? "-" : ""}${formattedDigits}`;

  elements.amountInput.value = formatted;

  let nextCursorPosition = 0;
  let digitsSeen = 0;
  while (nextCursorPosition < formatted.length && digitsSeen < digitsBeforeCursor) {
    if (/\d/.test(formatted[nextCursorPosition])) digitsSeen++;
    nextCursorPosition++;
  }
  if (negativeSignBeforeCursor && nextCursorPosition === 0) nextCursorPosition = 1;
  elements.amountInput.setSelectionRange(nextCursorPosition, nextCursorPosition);
}

export function applyTranslations(language) {
  currentLanguage = language;
  document.documentElement.lang = currentLanguage;
  elements.languageSelect.value = currentLanguage;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(currentLanguage, element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(currentLanguage, element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(currentLanguage, element.dataset.i18nAria));
  });

  if (activeAmountErrorKey) showAmountError(activeAmountErrorKey);
  if (activeNoticeKey) showNotice(activeNoticeKey);
}

export function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  elements.themeToggle.setAttribute("aria-pressed", String(isDark));
  elements.themeToggle.setAttribute(
    "aria-label",
    isDark ? t(currentLanguage, "switchToLight") : t(currentLanguage, "switchToDark")
  );
  elements.themeIcon.textContent = isDark ? "☀️" : "🌙";
  elements.themeLabel.textContent = isDark
    ? t(currentLanguage, "lightTheme")
    : t(currentLanguage, "darkTheme");
  document.querySelector('meta[name="theme-color"]').content =
    isDark ? "#111827" : "#2563eb";
}

export function updateReportMonthOptions(transactions, selectedMonth) {
  const monthNumbers = [
    getCurrentMonth(),
    ...transactions.map((item) => item.date.slice(0, 7)),
    ...(selectedMonth !== "all" ? [selectedMonth] : []),
  ].map((month) => {
    const [year, monthNumber] = month.split("-").map(Number);
    return year * 12 + monthNumber - 1;
  });
  const earliest = Math.min(...monthNumbers);
  const latest = Math.max(...monthNumbers);
  const months = [];

  for (let monthNumber = latest; monthNumber >= earliest; monthNumber--) {
    const year = Math.floor(monthNumber / 12);
    const month = monthNumber % 12 + 1;
    months.push(`${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`);
  }

  elements.reportMonthSelect.replaceChildren(new Option(t(currentLanguage, "allMonths"), "all"));
  for (const month of months) {
    const [year, monthNumber] = month.split("-").map(Number);
    const option = new Option(
      new Intl.DateTimeFormat(currentLanguage === "en" ? "en-US" : "vi-VN", {
        month: "long",
        year: "numeric",
      }).format(new Date(year, monthNumber - 1, 1)),
      month
    );
    elements.reportMonthSelect.append(option);
  }

  const reportMonth = selectedMonth === "all" || months.includes(selectedMonth)
    ? selectedMonth
    : getCurrentMonth();
  elements.reportMonthSelect.value = reportMonth;
  return reportMonth;
}

export function renderSummary(totals, reportMonth) {
  document.querySelector("#total-income").textContent =
    formatMoney(totals.income, currentLanguage);
  document.querySelector("#total-expense").textContent =
    formatMoney(totals.expense, currentLanguage);
  document.querySelector("#current-balance").textContent =
    formatMoney(totals.balance, currentLanguage);
  document.querySelector("#cumulative-balance").textContent =
    formatMoney(totals.cumulativeBalance, currentLanguage);
  document.querySelector("#balance-heading").textContent = t(
    currentLanguage,
    reportMonth === "all" ? "allMonthsBalance" : "monthBalance"
  );
  document.querySelector("#cumulative-label").textContent = t(
    currentLanguage,
    reportMonth === "all" ? "cumulativeAllMonths" : "cumulativeBalance"
  );
}

export function populateTransactionCategories() {
  const categoriesForType = elements.typeInput.value === "income"
    ? INCOME_CATEGORIES
    : EXPENSE_CATEGORIES;
  const selectedCategory = elements.categoryInput.value;
  elements.categoryInput.replaceChildren();

  for (const category of categoriesForType) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = translateCategory(category.id, currentLanguage);
    elements.categoryInput.append(option);
  }

  elements.categoryInput.value = categoriesForType.some(
    (category) => category.id === selectedCategory
  )
    ? selectedCategory
    : categoriesForType[0].id;
}

export function updateCategoryFilter(transactions, reportMonth) {
  const selectedCategory = elements.categoryFilter.value;
  const selectedType = elements.typeFilter.value;
  const groups = selectedType === "all"
    ? [
      { type: "expense", label: t(currentLanguage, "expense"), categories: EXPENSE_CATEGORIES },
      { type: "income", label: t(currentLanguage, "income"), categories: INCOME_CATEGORIES },
    ]
    : [{
      type: selectedType,
      label: t(currentLanguage, selectedType === "income" ? "income" : "expense"),
      categories: selectedType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES,
    }];

  elements.categoryFilter.replaceChildren(
    new Option(t(currentLanguage, "allCategories"), "all")
  );

  for (const group of groups) {
    const legacyOptions = group.type === "income"
      ? [...new Set(
        getReportTransactions(transactions, reportMonth)
          .filter((item) => item.type === group.type && LEGACY_CATEGORIES[item.category])
          .map((item) => item.category)
      )].map((id) => ({
        id: `legacy-income-${id}`,
        label: t(currentLanguage, LEGACY_CATEGORIES[id]),
      }))
      : [];

    const optionGroup = document.createElement("optgroup");
    optionGroup.label = group.label;
    for (const category of [...group.categories, ...legacyOptions]) {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.id.startsWith("legacy-")
        ? category.label
        : translateCategory(category.id, currentLanguage);
      optionGroup.append(option);
    }
    elements.categoryFilter.append(optionGroup);
  }

  const stillAvailable = [...elements.categoryFilter.options]
    .some((option) => option.value === selectedCategory);
  elements.categoryFilter.value = stillAvailable ? selectedCategory : "all";
}

export function renderTransactions(transactions, reportMonth) {
  elements.list.replaceChildren();
  const reportTransactions = getReportTransactions(transactions, reportMonth);

  if (reportTransactions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t(currentLanguage, "noTransactions");
    elements.list.append(empty);
    return;
  }

  const searchTerm = elements.searchInput.value.trim().toLocaleLowerCase(currentLanguage);
  const selectedType = elements.typeFilter.value;
  const selectedCategory = elements.categoryFilter.value;
  const filtered = reportTransactions.filter((item) =>
    item.name.toLocaleLowerCase(currentLanguage).includes(searchTerm) &&
    (selectedType === "all" || item.type === selectedType) &&
    (selectedCategory === "all" ||
      getTransactionFilterCategoryId(item) === selectedCategory)
  );

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t(currentLanguage, "noMatches");
    elements.list.append(empty);
    return;
  }

  const sorted = filtered
    .map((transaction, index) => ({ transaction, index }))
    .sort((a, b) =>
      b.transaction.date.localeCompare(a.transaction.date) || b.index - a.index
    )
    .map(({ transaction }) => transaction);

  for (const transaction of sorted) {
    const row = document.createElement("article");
    row.className = "transaction-row";

    const details = document.createElement("div");
    const title = document.createElement("p");
    title.className = "transaction-name";
    title.textContent = transaction.name;

    const date = document.createElement("p");
    date.className = "transaction-date";
    date.textContent =
      `${formatISODate(transaction.date)} · ${getTransactionCategoryLabel(transaction, currentLanguage)}`;

    details.append(title, date);

    const amount = document.createElement("span");
    amount.className = `transaction-amount ${transaction.type}`;
    amount.textContent =
      `${transaction.type === "income" ? "+" : "−"}${formatMoney(transaction.amount, currentLanguage)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = t(currentLanguage, "delete");
    deleteButton.setAttribute(
      "aria-label",
      t(currentLanguage, "deleteTransaction").replace("{name}", transaction.name)
    );
    deleteButton.dataset.id = transaction.id;

    row.append(details, amount, deleteButton);
    elements.list.append(row);
  }
}
