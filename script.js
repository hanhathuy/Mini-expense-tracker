const STORAGE_KEY = "personal-expense-tracker-transactions";
const THEME_STORAGE_KEY = "personal-expense-tracker-theme";
const LANGUAGE_STORAGE_KEY = "personal-expense-tracker-language";

const form = document.querySelector("#transaction-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const amountError = document.querySelector("#amount-error");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const list = document.querySelector("#transaction-list");
const resetTransactionsButton = document.querySelector("#reset-transactions");
const reportMonthSelect = document.querySelector("#report-month");
const exportReportButton = document.querySelector("#export-report");
const notice = document.querySelector("#notice");
const searchInput = document.querySelector("#search-input");
const typeFilter = document.querySelector("#type-filter");
const categoryFilter = document.querySelector("#category-filter");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const themeLabel = document.querySelector("#theme-label");
const languageSelect = document.querySelector("#language-select");
const chartNotice = document.querySelector("#chart-notice");
const chartCanvas = document.querySelector("#expense-chart");
const chartVisual = document.querySelector("#chart-visual");
const chartLegend = document.querySelector("#expense-legend");
const chartEmpty = document.querySelector("#chart-empty");

const EXPENSE_CATEGORIES = [
  { id: "expense_food", label: "Ăn uống" },
  { id: "expense_transport", label: "Di chuyển / Xăng xe" },
  { id: "expense_shopping", label: "Mua sắm" },
  { id: "expense_education", label: "Học tập / Sách vở" },
  { id: "expense_entertainment", label: "Giải trí / Du lịch" },
  { id: "expense_health", label: "Sức khỏe / Y tế" },
  { id: "expense_gifts", label: "Quà tặng" },
  { id: "expense_investment", label: "Đầu tư" },
  { id: "expense_savings", label: "Tiết kiệm" },
  { id: "expense_other", label: "Chi phí khác" },
];

const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#f43f5e", "#94a3b8"];

const INCOME_CATEGORIES = [
  { id: "income_salary", label: "Lương" },
  { id: "income_bonus", label: "Thưởng" },
  { id: "income_gift", label: "Được tặng / Lì xì" },
  { id: "income_other", label: "Thu nhập khác" },
];

const LEGACY_CATEGORIES = {
  food: "legacyFood",
  transport: "legacyTransport",
  education: "legacyEducation",
  other: "other",
};

const LEGACY_EXPENSE_CATEGORY_MAP = {
  food: "expense_food",
  transport: "expense_transport",
  education: "expense_education",
  other: "expense_other",
};

const CATEGORY_LABELS = Object.fromEntries([
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES,
  ...Object.entries(LEGACY_CATEGORIES).map(([id, label]) => ({ id, label })),
].map(({ id, label }) => [id, label]));

const TRANSLATIONS = {
  vi: {
    pageTitle: "Quản lý chi tiêu cá nhân",
    eyebrow: "Tài chính cá nhân",
    appTitle: "Quản lý chi tiêu",
    subtitle: "Theo dõi thu nhập và chi tiêu của bạn.",
    languageLabel: "Ngôn ngữ",
    totalIncome: "Tổng Thu",
    totalExpense: "Tổng Chi",
    balance: "Số dư hiện tại",
    monthBalance: "Số dư tháng",
    allMonthsBalance: "Số dư tất cả tháng",
    cumulativeBalance: "Tổng số dư lũy kế đến hết tháng đang xem",
    cumulativeAllMonths: "Tổng số dư lũy kế toàn bộ",
    summaryLabel: "Tổng quan tài chính",
    reportPeriod: "Kỳ báo cáo (Tháng/Năm)",
    allMonths: "Tất cả các tháng",
    exportReport: "Xuất báo cáo tháng",
    reportDate: "Ngày",
    reportName: "Tên khoản mục",
    reportType: "Loại",
    reportCategory: "Danh mục",
    reportAmount: "Số tiền (VNĐ)",
    chartTitle: "Tỷ lệ chi tiêu theo danh mục",
    chartDescription: "Biểu đồ chỉ tính các giao dịch Chi.",
    chartAria: "Biểu đồ tròn tỷ lệ chi tiêu theo danh mục",
    chartLegendAria: "Chú thích biểu đồ",
    chartEmpty: "Chưa có khoản chi để thống kê.",
    chartLoadError: "Không tải được thư viện biểu đồ. Hãy kiểm tra kết nối Internet và thử tải lại trang.",
    centerTotal: "Tổng chi",
    other: "Khác",
    addTransaction: "Thêm giao dịch",
    itemName: "Tên khoản mục",
    namePlaceholder: "Ví dụ: Ăn trưa",
    amount: "Số tiền (VNĐ)",
    amountPlaceholder: "Ví dụ: 3,000,000",
    transactionType: "Loại giao dịch",
    expense: "Chi",
    income: "Thu",
    category: "Danh mục",
    date: "Ngày",
    datePlaceholder: "DD/MM/YYYY",
    history: "Lịch sử giao dịch",
    searchByName: "Tìm theo tên",
    searchPlaceholder: "Nhập tên khoản mục",
    filterByType: "Lọc theo loại",
    filterByCategory: "Lọc theo danh mục",
    all: "Tất cả",
    allCategories: "Tất cả danh mục",
    noTransactions: "Chưa có giao dịch nào.",
    noMatches: "Không tìm thấy giao dịch phù hợp.",
    resetTransactions: "Xóa tất cả",
    confirmResetTransactions: "Bạn có chắc muốn xóa toàn bộ giao dịch không? Hành động này không thể hoàn tác.",
    delete: "Xóa",
    deleteTransaction: "Xóa giao dịch {name}",
    invalidDate: "Ngày không hợp lệ. Hãy nhập theo định dạng DD/MM/YYYY.",
    requiredName: "Vui lòng nhập tên khoản mục.",
    invalidAmount: "Vui lòng nhập số tiền lớn hơn 0.",
    loadTransactionsError: "Không thể đọc dữ liệu đã lưu. Vui lòng kiểm tra bộ nhớ trình duyệt.",
    corruptTransactions: "Phát hiện dữ liệu giao dịch bị lỗi. Đã sao lưu dữ liệu gốc và giữ lại các giao dịch hợp lệ.",
    backupTransactionsError: "Không thể sao lưu dữ liệu giao dịch bị lỗi. Các giao dịch hợp lệ vẫn được tải.",
    saveTransactionsError: "Không thể lưu dữ liệu. Hãy kiểm tra dung lượng hoặc quyền lưu trữ của trình duyệt.",
    loadThemeError: "Không thể tải tùy chọn giao diện đã lưu.",
    saveThemeError: "Không thể lưu tùy chọn giao diện trên trình duyệt này.",
    loadLanguageError: "Không thể tải tùy chọn ngôn ngữ đã lưu.",
    saveLanguageError: "Không thể lưu tùy chọn ngôn ngữ trên trình duyệt này.",
    switchToLight: "Chuyển sang giao diện sáng",
    switchToDark: "Chuyển sang giao diện tối",
    lightTheme: "Giao diện sáng",
    darkTheme: "Giao diện tối",
    legacyFood: "Ăn uống",
    legacyTransport: "Di chuyển",
    legacyEducation: "Học tập",
    expenseCategories: [
      "Ăn uống", "Di chuyển / Xăng xe", "Mua sắm", "Học tập / Sách vở",
      "Giải trí / Du lịch", "Sức khỏe / Y tế", "Quà tặng", "Đầu tư",
      "Tiết kiệm", "Chi phí khác",
    ],
    incomeCategories: ["Lương", "Thưởng", "Được tặng / Lì xì", "Thu nhập khác"],
  },
  en: {
    pageTitle: "Personal Expense Tracker",
    eyebrow: "Personal Finance",
    appTitle: "Expense Tracker",
    subtitle: "Keep track of your income and expenses.",
    languageLabel: "Language",
    totalIncome: "Total income",
    totalExpense: "Total expenses",
    balance: "Current balance",
    monthBalance: "Monthly balance",
    allMonthsBalance: "All-time balance",
    cumulativeBalance: "Cumulative balance through the selected month",
    cumulativeAllMonths: "Total cumulative balance",
    summaryLabel: "Financial summary",
    reportPeriod: "Report period (Month/Year)",
    allMonths: "All months",
    exportReport: "Export report",
    reportDate: "Date",
    reportName: "Item name",
    reportType: "Type",
    reportCategory: "Category",
    reportAmount: "Amount (VND)",
    chartTitle: "Expenses by category",
    chartDescription: "This chart includes expenses only.",
    chartAria: "Doughnut chart of expenses by category",
    chartLegendAria: "Chart legend",
    chartEmpty: "No expenses to display yet.",
    chartLoadError: "Could not load the chart library. Check your internet connection and reload the page.",
    centerTotal: "Total expenses",
    other: "Other",
    addTransaction: "Add transaction",
    itemName: "Item name",
    namePlaceholder: "e.g. Lunch",
    amount: "Amount (VND)",
    amountPlaceholder: "e.g. 3,000,000",
    transactionType: "Transaction type",
    expense: "Expense",
    income: "Income",
    category: "Category",
    date: "Date",
    datePlaceholder: "DD/MM/YYYY",
    history: "Transaction history",
    searchByName: "Search by name",
    searchPlaceholder: "Enter an item name",
    filterByType: "Filter by type",
    filterByCategory: "Filter by category",
    all: "All",
    allCategories: "All categories",
    noTransactions: "No transactions yet.",
    noMatches: "No matching transactions found.",
    resetTransactions: "Reset all",
    confirmResetTransactions: "Are you sure you want to delete all transactions? This action cannot be undone.",
    delete: "Delete",
    deleteTransaction: "Delete transaction: {name}",
    invalidDate: "Invalid date. Please use the DD/MM/YYYY format.",
    requiredName: "Enter an item name.",
    invalidAmount: "Enter an amount greater than zero.",
    loadTransactionsError: "Could not read saved data. Check your browser storage.",
    corruptTransactions: "Corrupted transaction data was found. The original data was backed up, and valid transactions were kept.",
    backupTransactionsError: "Could not back up corrupted transaction data. Valid transactions were still loaded.",
    saveTransactionsError: "Could not save data. Check available storage or browser permissions.",
    loadThemeError: "Could not load the saved theme preference.",
    saveThemeError: "Could not save the theme preference in this browser.",
    loadLanguageError: "Could not load the saved language preference.",
    saveLanguageError: "Could not save the language preference in this browser.",
    switchToLight: "Switch to light theme",
    switchToDark: "Switch to dark theme",
    lightTheme: "Light theme",
    darkTheme: "Dark theme",
    legacyFood: "Food",
    legacyTransport: "Transportation",
    legacyEducation: "Education",
    expenseCategories: [
      "Food & dining", "Transportation / fuel", "Shopping", "Education / books",
      "Entertainment / travel", "Health / medical", "Gifts", "Investments",
      "Savings", "Other expenses",
    ],
    incomeCategories: ["Salary", "Bonus", "Gifts / lucky money", "Other income"],
  },
};

let currentLanguage = "vi";
let moneyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function t(key) {
  return TRANSLATIONS[currentLanguage][key] || key;
}

function translateCategory(categoryId) {
  const expenseIndex = EXPENSE_CATEGORIES.findIndex((category) => category.id === categoryId);
  if (expenseIndex >= 0) return TRANSLATIONS[currentLanguage].expenseCategories[expenseIndex];

  const incomeIndex = INCOME_CATEGORIES.findIndex((category) => category.id === categoryId);
  if (incomeIndex >= 0) return TRANSLATIONS[currentLanguage].incomeCategories[incomeIndex];

  return t(LEGACY_CATEGORIES[categoryId] || "other");
}

const centerTotalPlugin = {
  id: "centerTotal",
  afterDraw(chart, args, options) {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;

    const centerX = (chartArea.left + chartArea.right) / 2;
    const centerY = (chartArea.top + chartArea.bottom) / 2;
    const maxWidth = (chartArea.right - chartArea.left) * 0.82;
    const formattedTotal = moneyFormatter.format(options.total);

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = getThemeValue("--text-muted");
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText(t("centerTotal"), centerX, centerY - 14, maxWidth);
    ctx.fillStyle = getThemeValue("--text");
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText(formattedTotal, centerX, centerY + 13, maxWidth);
    ctx.restore();
  },
};

let activeNoticeKey = "";
let activeAmountErrorKey = "";

function showNotice(messageKey) {
  activeNoticeKey = messageKey;
  notice.textContent = messageKey ? t(messageKey) : "";
  notice.hidden = !messageKey;
}

function showAmountError(messageKey) {
  activeAmountErrorKey = messageKey;
  amountError.textContent = t(messageKey);
  amountError.hidden = !messageKey;
  amountInput.setAttribute("aria-invalid", String(Boolean(messageKey)));
}

function formatAmountInput() {
  const value = amountInput.value;
  const cursorPosition = amountInput.selectionStart ?? value.length;
  const digitsBeforeCursor = value.slice(0, cursorPosition).replace(/\D/g, "").length;
  const negativeSignBeforeCursor = value.slice(0, cursorPosition).includes("-");
  const digits = value.replace(/\D/g, "");
  const formattedDigits = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const formatted = `${value.trimStart().startsWith("-") ? "-" : ""}${formattedDigits}`;

  amountInput.value = formatted;

  let nextCursorPosition = 0;
  let digitsSeen = 0;
  while (nextCursorPosition < formatted.length && digitsSeen < digitsBeforeCursor) {
    if (/\d/.test(formatted[nextCursorPosition])) digitsSeen++;
    nextCursorPosition++;
  }
  if (negativeSignBeforeCursor && nextCursorPosition === 0) nextCursorPosition = 1;
  amountInput.setSelectionRange(nextCursorPosition, nextCursorPosition);
}

function formatISODate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function isValidISODate(value) {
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

function loadTransactions() {
  let saved;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [];
  } catch (error) {
    console.error("Không thể đọc dữ liệu giao dịch:", error);
    showNotice("loadTransactionsError");
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(saved);
  } catch (error) {
    console.error("Dữ liệu giao dịch không phải JSON hợp lệ:", error);
    showNotice(
      backupCorruptTransactions(saved) ? "corruptTransactions" : "backupTransactionsError"
    );
    return [];
  }

  if (!Array.isArray(parsed)) {
    console.error("Dữ liệu giao dịch không phải một danh sách.");
    showNotice(
      backupCorruptTransactions(saved) ? "corruptTransactions" : "backupTransactionsError"
    );
    return [];
  }

  const validTransactions = parsed.filter((item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      Number.isFinite(item.amount) &&
      item.amount > 0 &&
      (item.type === "income" || item.type === "expense") &&
      (item.date === undefined || isValidISODate(item.date))
  );

  if (validTransactions.length !== parsed.length) {
    if (backupCorruptTransactions(saved)) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(validTransactions));
        showNotice("corruptTransactions");
      } catch (error) {
        console.error("Không thể lưu danh sách giao dịch đã làm sạch:", error);
        showNotice("saveTransactionsError");
      }
    } else {
      showNotice("backupTransactionsError");
    }
  }

  return validTransactions.map((item) => ({
      ...item,
      date: item.date || getLocalDate(),
      category: CATEGORY_LABELS[item.category]
        ? item.category
        : item.type === "income" ? "income_other" : "expense_other",
    }));
}

function backupCorruptTransactions(rawData) {
  try {
    let timestamp = Date.now();
    let backupKey = `${STORAGE_KEY}_backup_${timestamp}`;
    while (localStorage.getItem(backupKey) !== null) {
      timestamp++;
      backupKey = `${STORAGE_KEY}_backup_${timestamp}`;
    }
    localStorage.setItem(backupKey, rawData);
    return true;
  } catch (error) {
    console.error("Không thể sao lưu dữ liệu giao dịch bị lỗi:", error);
    return false;
  }
}

function saveTransactions(nextTransactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTransactions));
    showNotice("");
    return true;
  } catch (error) {
    console.error("Không thể lưu dữ liệu giao dịch:", error);
    showNotice("saveTransactionsError");
    return false;
  }
}

function getReportTransactions() {
  if (reportMonth === "all") return transactions;
  return transactions.filter((item) => item.date.slice(0, 7) === reportMonth);
}

function updateReportMonthOptions() {
  const selectedMonth = reportMonthSelect.value || reportMonth;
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

  reportMonthSelect.replaceChildren(new Option(t("allMonths"), "all"));
  for (const month of months) {
    const [year, monthNumber] = month.split("-").map(Number);
    const option = new Option(
      new Intl.DateTimeFormat(currentLanguage === "en" ? "en-US" : "vi-VN", {
        month: "long",
        year: "numeric",
      }).format(new Date(year, monthNumber - 1, 1)),
      month
    );
    reportMonthSelect.append(option);
  }

  reportMonth = selectedMonth === "all" || months.includes(selectedMonth)
    ? selectedMonth
    : getCurrentMonth();
  reportMonthSelect.value = reportMonth;
}

function renderSummary() {
  const reportTransactions = getReportTransactions();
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

  document.querySelector("#total-income").textContent = moneyFormatter.format(income);
  document.querySelector("#total-expense").textContent = moneyFormatter.format(expense);
  document.querySelector("#current-balance").textContent = moneyFormatter.format(income - expense);
  document.querySelector("#cumulative-balance").textContent = moneyFormatter.format(cumulativeBalance);
  document.querySelector("#balance-heading").textContent = t(
    reportMonth === "all" ? "allMonthsBalance" : "monthBalance"
  );
  document.querySelector("#cumulative-label").textContent = t(
    reportMonth === "all" ? "cumulativeAllMonths" : "cumulativeBalance"
  );
}

function renderExpenseChart() {
  if (typeof Chart === "undefined") {
    chartNotice.textContent = t("chartLoadError");
    chartNotice.hidden = false;
    chartVisual.hidden = true;
    chartLegend.hidden = true;
    chartEmpty.hidden = true;
    return;
  }

  chartNotice.hidden = true;

  const reportTransactions = getReportTransactions();
  const expenses = EXPENSE_CATEGORIES
    .map((category) => ({
      ...category,
      amount: reportTransactions
        .filter((item) => item.type === "expense" && getExpenseCategoryId(item) === category.id)
        .reduce((sum, item) => sum + item.amount, 0),
    }))
    .filter((category) => category.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const totalExpense = expenses.reduce((sum, category) => sum + category.amount, 0);

  chartVisual.hidden = expenses.length === 0;
  chartLegend.hidden = expenses.length === 0;
  chartEmpty.hidden = expenses.length > 0;
  chartLegend.replaceChildren();

  if (expenses.length === 0) return;

  const chartItems = expenses.length > 5
    ? [
      ...expenses.slice(0, 4).map((category, index) => ({
        ...category,
        color: CHART_COLORS[index],
      })),
      {
        id: "chart_other",
        label: t("other"),
        amount: expenses.slice(4).reduce((sum, category) => sum + category.amount, 0),
        color: CHART_COLORS[4],
      },
    ]
    : expenses.map((category, index) => ({
      ...category,
      color: CHART_COLORS[index],
    }));

  for (const item of chartItems) {
    const legendItem = document.createElement("li");
    legendItem.className = "expense-legend-item";

    const swatch = document.createElement("span");
    swatch.className = "legend-swatch";
    swatch.style.backgroundColor = item.color;
    swatch.setAttribute("aria-hidden", "true");

    const copy = document.createElement("span");
    copy.className = "legend-copy";

    const label = document.createElement("span");
    label.className = "legend-label";
    label.textContent = item.id === "chart_other" ? t("other") : translateCategory(item.id);

    const detail = document.createElement("span");
    detail.className = "legend-detail";
    detail.textContent = `${moneyFormatter.format(item.amount)} · ${(item.amount / totalExpense * 100).toFixed(1)}%`;

    copy.append(label, detail);
    legendItem.append(swatch, copy);
    chartLegend.append(legendItem);
  }

  const data = {
    labels: chartItems.map((item) => item.id === "chart_other" ? t("other") : translateCategory(item.id)),
    datasets: [{
      data: chartItems.map((item) => item.amount),
      backgroundColor: chartItems.map((item) => item.color),
      borderColor: getThemeValue("--surface"),
      borderWidth: 2,
      hoverOffset: 5,
    }],
  };

  if (expenseChart) {
    expenseChart.data = data;
    expenseChart.options.plugins.centerTotal.total = totalExpense;
    expenseChart.update();
    return;
  }

  expenseChart = new Chart(chartCanvas, {
    type: "doughnut",
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: getThemeValue("--surface"),
          titleColor: getThemeValue("--text"),
          bodyColor: getThemeValue("--text-secondary"),
          borderColor: getThemeValue("--border"),
          borderWidth: 1,
          padding: 10,
          titleFont: { weight: "700" },
          bodyFont: { weight: "600" },
          callbacks: {
            label(context) {
              const total = context.dataset.data.reduce((sum, amount) => sum + amount, 0);
              const percentage = total > 0 ? (context.raw / total * 100).toFixed(1) : "0.0";
              return `${moneyFormatter.format(context.raw)} · ${percentage}%`;
            },
          },
        },
        centerTotal: {
          total: totalExpense,
        },
      },
    },
    plugins: [centerTotalPlugin],
  });
}

function getExpenseCategoryId(transaction) {
  if (EXPENSE_CATEGORIES.some((category) => category.id === transaction.category)) {
    return transaction.category;
  }
  return LEGACY_EXPENSE_CATEGORY_MAP[transaction.category] || "expense_other";
}

function getCategoryLabel(categoryId) {
  return CATEGORY_LABELS[categoryId]
    ? translateCategory(categoryId)
    : t("other");
}

function getTransactionCategoryLabel(transaction) {
  return getCategoryLabel(
    transaction.type === "expense"
      ? getExpenseCategoryId(transaction)
      : transaction.category
  );
}

function getTransactionFilterCategoryId(transaction) {
  if (transaction.type === "expense") return getExpenseCategoryId(transaction);
  return LEGACY_CATEGORIES[transaction.category]
    ? `legacy-income-${transaction.category}`
    : transaction.category;
}

function populateTransactionCategories() {
  const categoriesForType = typeInput.value === "income"
    ? INCOME_CATEGORIES
    : EXPENSE_CATEGORIES;
  const selectedCategory = categoryInput.value;
  categoryInput.replaceChildren();

  for (const category of categoriesForType) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.id.startsWith("legacy-")
      ? category.label
      : translateCategory(category.id);
    categoryInput.append(option);
  }

  if (categoriesForType.some((category) => category.id === selectedCategory)) {
    categoryInput.value = selectedCategory;
  } else {
    categoryInput.value = categoriesForType[0].id;
  }
}

function updateCategoryFilter() {
  const selectedCategory = categoryFilter.value;
  const selectedType = typeFilter.value;
  const groups = selectedType === "all"
    ? [
      { type: "expense",       label: t("expense"), categories: EXPENSE_CATEGORIES },
      { type: "income",       label: t("income"), categories: INCOME_CATEGORIES },
    ]
    : [{
      type: selectedType,
      label: selectedType === "income" ? t("income") : t("expense"),
      categories: selectedType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES,
    }];

  categoryFilter.replaceChildren(new Option(t("allCategories"), "all"));

  for (const group of groups) {
    const legacyOptions = group.type === "income"
      ? [...new Set(
        getReportTransactions()
          .filter((item) => item.type === group.type && LEGACY_CATEGORIES[item.category])
          .map((item) => item.category)
      )].map((id) => ({
        id: `legacy-income-${id}`,
        label: t(LEGACY_CATEGORIES[id]),
      }))
      : [];

    const optionGroup = document.createElement("optgroup");
    optionGroup.label = group.label;
    for (const category of [...group.categories, ...legacyOptions]) {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.id.startsWith("legacy-")
        ? category.label
        : translateCategory(category.id);
      optionGroup.append(option);
    }
    categoryFilter.append(optionGroup);
  }

  const stillAvailable = [...categoryFilter.options]
    .some((option) => option.value === selectedCategory);
  categoryFilter.value = stillAvailable ? selectedCategory : "all";
}

function getThemeValue(property) {
  return getComputedStyle(document.documentElement).getPropertyValue(property).trim();
}

function updateChartTheme() {
  if (!expenseChart) return;

  expenseChart.data.datasets[0].borderColor = getThemeValue("--surface");
  expenseChart.options.plugins.tooltip.backgroundColor = getThemeValue("--surface");
  expenseChart.options.plugins.tooltip.titleColor = getThemeValue("--text");
  expenseChart.options.plugins.tooltip.bodyColor = getThemeValue("--text-secondary");
  expenseChart.options.plugins.tooltip.borderColor = getThemeValue("--border");
  expenseChart.update();
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? t("switchToLight") : t("switchToDark")
  );
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeLabel.textContent = isDark ? t("lightTheme") : t("darkTheme");
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#111827" : "#f5f7fb";
  updateChartTheme();
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("Không thể tải tùy chọn giao diện:", error);
    showNotice("loadThemeError");
    return "light";
  }
}

function loadLanguage() {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "en" ? "en" : "vi";
  } catch (error) {
    console.error("Could not load language preference:", error);
    showNotice("loadLanguageError");
    return "vi";
  }
}

function applyLanguage(language) {
  currentLanguage = language === "en" ? "en" : "vi";
  document.documentElement.lang = currentLanguage;
  languageSelect.value = currentLanguage;
  moneyFormatter = new Intl.NumberFormat(currentLanguage === "en" ? "en-US" : "vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  });

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  });

  if (activeAmountErrorKey) showAmountError(activeAmountErrorKey);
  applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  updateReportMonthOptions();
  populateTransactionCategories();
  updateCategoryFilter();
  if (activeNoticeKey) showNotice(activeNoticeKey);
  render();
}

function renderTransactions() {
  list.replaceChildren();

  const reportTransactions = getReportTransactions();
  if (reportTransactions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t("noTransactions");
    list.append(empty);
    return;
  }

  const searchTerm = searchInput.value.trim().toLocaleLowerCase(currentLanguage);
  const selectedType = typeFilter.value;
  const selectedCategory = categoryFilter.value;
  const filtered = reportTransactions.filter((item) =>
    item.name.toLocaleLowerCase(currentLanguage).includes(searchTerm) &&
    (selectedType === "all" || item.type === selectedType) &&
    (selectedCategory === "all" ||
      getTransactionFilterCategoryId(item) === selectedCategory)
  );

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t("noMatches");
    list.append(empty);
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
    date.textContent = `${formatISODate(transaction.date)} · ${getTransactionCategoryLabel(transaction)}`;

    details.append(title, date);

    const amount = document.createElement("span");
    amount.className = `transaction-amount ${transaction.type}`;
    amount.textContent = `${transaction.type === "income" ? "+" : "−"}${moneyFormatter.format(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = t("delete");
    deleteButton.setAttribute(
      "aria-label",
      t("deleteTransaction").replace("{name}", transaction.name)
    );
    deleteButton.dataset.id = transaction.id;

    row.append(details, amount, deleteButton);
    list.append(row);
  }
}

function render() {
  renderSummary();
  renderExpenseChart();
  renderTransactions();
}

function exportReport() {
  const reportTransactions = getReportTransactions();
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
  const escapeCsv = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const rows = [
    [t("reportPeriod"), reportMonthSelect.selectedOptions[0].textContent],
    [t("totalIncome"), income],
    [t("totalExpense"), expense],
    [t(reportMonth === "all" ? "allMonthsBalance" : "monthBalance"), income - expense],
    [t(reportMonth === "all" ? "cumulativeAllMonths" : "cumulativeBalance"), cumulativeBalance],
    [],
    [t("reportDate"), t("reportName"), t("reportType"), t("reportCategory"), t("reportAmount")],
    ...reportTransactions.map((transaction) => [
      transaction.date,
      transaction.name,
      t(transaction.type),
      getTransactionCategoryLabel(transaction),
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

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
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
    nameInput.setCustomValidity(t("requiredName"));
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
  if (!saveTransactions(nextTransactions)) return;

  transactions = nextTransactions;
  form.reset();
  populateTransactionCategories();
  dateInput.value = getLocalDate();
  updateReportMonthOptions();
  reportMonthSelect.value = reportMonth;
  updateCategoryFilter();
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
  if (!saveTransactions(nextTransactions)) return;

  transactions = nextTransactions;
  updateReportMonthOptions();
  updateCategoryFilter();
  render();
});

resetTransactionsButton.addEventListener("click", () => {
  if (transactions.length === 0 || !window.confirm(t("confirmResetTransactions"))) return;
  if (!saveTransactions([])) return;

  transactions = [];
  searchInput.value = "";
  typeFilter.value = "all";
  categoryFilter.value = "all";
  updateReportMonthOptions();
  updateCategoryFilter();
  render();
});

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;

  transactions = loadTransactions();
  updateReportMonthOptions();
  updateCategoryFilter();
  render();
});

reportMonthSelect.addEventListener("change", () => {
  reportMonth = reportMonthSelect.value;
  updateCategoryFilter();
  render();
});
exportReportButton.addEventListener("click", exportReport);

searchInput.addEventListener("input", renderTransactions);
typeInput.addEventListener("change", populateTransactionCategories);
typeFilter.addEventListener("change", () => {
  updateCategoryFilter();
  renderTransactions();
});
categoryFilter.addEventListener("change", renderTransactions);
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch (error) {
    console.error("Không thể lưu tùy chọn giao diện:", error);
    showNotice("saveThemeError");
  }
});

languageSelect.addEventListener("change", () => {
  const nextLanguage = languageSelect.value;
  applyLanguage(nextLanguage);

  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
  } catch (error) {
    console.error("Could not save language preference:", error);
    showNotice("saveLanguageError");
  }
});

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function getCurrentMonth() {
  return getLocalDate().slice(0, 7);
}

let transactions = loadTransactions();
let expenseChart = null;
let reportMonth = getCurrentMonth();
currentLanguage = loadLanguage();
updateReportMonthOptions();
populateTransactionCategories();
updateCategoryFilter();
applyTheme(loadTheme());
applyLanguage(currentLanguage);
dateInput.value = getLocalDate();
render();
