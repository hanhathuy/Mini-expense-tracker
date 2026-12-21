const STORAGE_KEY = "personal-expense-tracker-transactions";
const THEME_STORAGE_KEY = "personal-expense-tracker-theme";

const form = document.querySelector("#transaction-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const dateInput = document.querySelector("#date");
const list = document.querySelector("#transaction-list");
const notice = document.querySelector("#notice");
const searchInput = document.querySelector("#search-input");
const typeFilter = document.querySelector("#type-filter");
const categoryFilter = document.querySelector("#category-filter");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const themeLabel = document.querySelector("#theme-label");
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
  food: "Ăn uống",
  transport: "Di chuyển",
  education: "Học tập",
  other: "Khác",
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

const moneyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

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
    ctx.fillText("Tổng chi", centerX, centerY - 14, maxWidth);
    ctx.fillStyle = getThemeValue("--text");
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText(formattedTotal, centerX, centerY + 13, maxWidth);
    ctx.restore();
  },
};

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = !message;
}

function formatAmountInput() {
  const value = amountInput.value;
  const cursorPosition = amountInput.selectionStart ?? value.length;
  const digitsBeforeCursor = value.slice(0, cursorPosition).replace(/\D/g, "").length;
  const digits = value.replace(/\D/g, "");
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  amountInput.value = formatted;

  let nextCursorPosition = 0;
  let digitsSeen = 0;
  while (nextCursorPosition < formatted.length && digitsSeen < digitsBeforeCursor) {
    if (/\d/.test(formatted[nextCursorPosition])) digitsSeen++;
    nextCursorPosition++;
  }
  amountInput.setSelectionRange(nextCursorPosition, nextCursorPosition);
}

function formatDateInput() {
  const value = dateInput.value;
  const cursorPosition = dateInput.selectionStart ?? value.length;
  const digitsBeforeCursor = value.slice(0, cursorPosition).replace(/\D/g, "").length;
  const digits = value.replace(/\D/g, "").slice(0, 8);
  let formatted = digits.slice(0, 2);

  if (digits.length > 2) formatted += `/${digits.slice(2, 4)}`;
  if (digits.length > 4) formatted += `/${digits.slice(4, 8)}`;

  dateInput.value = formatted;

  let nextCursorPosition = 0;
  let digitsSeen = 0;
  while (nextCursorPosition < formatted.length && digitsSeen < digitsBeforeCursor) {
    if (/\d/.test(formatted[nextCursorPosition])) digitsSeen++;
    nextCursorPosition++;
  }
  dateInput.setSelectionRange(nextCursorPosition, nextCursorPosition);
}

function formatISODate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function parseDateInput(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;

  const [, day, month, year] = match;
  const parsedDate = new Date(0);
  parsedDate.setHours(0, 0, 0, 0);
  parsedDate.setFullYear(Number(year), Number(month) - 1, Number(day));

  if (
    parsedDate.getFullYear() !== Number(year) ||
    parsedDate.getMonth() !== Number(month) - 1 ||
    parsedDate.getDate() !== Number(day)
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
}

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [];

    const parsed = JSON.parse(saved);
    const valid = Array.isArray(parsed) && parsed.every((item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      Number.isFinite(item.amount) &&
      item.amount > 0 &&
      (item.type === "income" || item.type === "expense") &&
      typeof item.date === "string"
    );

    if (!valid) throw new Error("Dữ liệu giao dịch không hợp lệ.");
    return parsed.map((item) => ({
      ...item,
      category: CATEGORY_LABELS[item.category]
        ? item.category
        : item.type === "income" ? "income_other" : "expense_other",
    }));
  } catch (error) {
    console.error("Không thể tải dữ liệu giao dịch:", error);
    showNotice("Không thể đọc dữ liệu đã lưu. Vui lòng kiểm tra bộ nhớ trình duyệt.");
    return [];
  }
}

function saveTransactions(nextTransactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTransactions));
    showNotice("");
    return true;
  } catch (error) {
    console.error("Không thể lưu dữ liệu giao dịch:", error);
    showNotice("Không thể lưu dữ liệu. Hãy kiểm tra dung lượng hoặc quyền lưu trữ của trình duyệt.");
    return false;
  }
}

function renderSummary() {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  document.querySelector("#total-income").textContent = moneyFormatter.format(income);
  document.querySelector("#total-expense").textContent = moneyFormatter.format(expense);
  document.querySelector("#current-balance").textContent = moneyFormatter.format(income - expense);
}

function renderExpenseChart() {
  if (typeof Chart === "undefined") {
    chartNotice.textContent = "Không tải được thư viện biểu đồ. Hãy kiểm tra kết nối Internet và thử tải lại trang.";
    chartNotice.hidden = false;
    chartVisual.hidden = true;
    chartLegend.hidden = true;
    chartEmpty.hidden = true;
    return;
  }

  chartNotice.hidden = true;

  const expenses = EXPENSE_CATEGORIES
    .map((category) => ({
      ...category,
      amount: transactions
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
        label: "Khác",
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
    label.textContent = item.label;

    const detail = document.createElement("span");
    detail.className = "legend-detail";
    detail.textContent = `${moneyFormatter.format(item.amount)} · ${(item.amount / totalExpense * 100).toFixed(1)}%`;

    copy.append(label, detail);
    legendItem.append(swatch, copy);
    chartLegend.append(legendItem);
  }

  const data = {
    labels: chartItems.map((item) => item.label),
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
  return CATEGORY_LABELS[categoryId] || "Khác";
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
    option.textContent = category.label;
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
      { type: "expense", label: "Chi", categories: EXPENSE_CATEGORIES },
      { type: "income", label: "Thu", categories: INCOME_CATEGORIES },
    ]
    : [{
      type: selectedType,
      label: selectedType === "income" ? "Thu" : "Chi",
      categories: selectedType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES,
    }];

  categoryFilter.replaceChildren(new Option("Tất cả danh mục", "all"));

  for (const group of groups) {
    const legacyOptions = group.type === "income"
      ? [...new Set(
        transactions
          .filter((item) => item.type === group.type && LEGACY_CATEGORIES[item.category])
          .map((item) => item.category)
      )].map((id) => ({
        id: `legacy-income-${id}`,
        label: LEGACY_CATEGORIES[id],
      }))
      : [];

    const optionGroup = document.createElement("optgroup");
    optionGroup.label = group.label;
    for (const category of [...group.categories, ...legacyOptions]) {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.label;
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
    isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
  );
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeLabel.textContent = isDark ? "Giao diện sáng" : "Giao diện tối";
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#111827" : "#f5f7fb";
  updateChartTheme();
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("Không thể tải tùy chọn giao diện:", error);
    showNotice("Không thể tải tùy chọn giao diện đã lưu.");
    return "light";
  }
}

function renderTransactions() {
  list.replaceChildren();

  if (transactions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Chưa có giao dịch nào.";
    list.append(empty);
    return;
  }

  const searchTerm = searchInput.value.trim().toLocaleLowerCase("vi");
  const selectedType = typeFilter.value;
  const selectedCategory = categoryFilter.value;
  const filtered = transactions.filter((item) =>
    item.name.toLocaleLowerCase("vi").includes(searchTerm) &&
    (selectedType === "all" || item.type === selectedType) &&
    (selectedCategory === "all" ||
      getTransactionFilterCategoryId(item) === selectedCategory)
  );

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Không tìm thấy giao dịch phù hợp.";
    list.append(empty);
    return;
  }

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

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
    deleteButton.textContent = "Xóa";
    deleteButton.setAttribute("aria-label", `Xóa giao dịch ${transaction.name}`);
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

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.reportValidity()) return;

  const transactionDate = parseDateInput(dateInput.value);
  if (!transactionDate) {
    dateInput.setCustomValidity("Ngày không hợp lệ. Hãy nhập theo định dạng DD/MM/YYYY.");
    dateInput.reportValidity();
    return;
  }

  const transaction = {
    id: createId(),
    name: nameInput.value.trim(),
    amount: Number(amountInput.value.replace(/,/g, "")),
    type: typeInput.value,
    category: categoryInput.value,
    date: transactionDate,
  };

  if (!transaction.name || !Number.isSafeInteger(transaction.amount) || transaction.amount <= 0) {
    showNotice("Vui lòng nhập tên khoản mục và số tiền hợp lệ.");
    return;
  }

  const nextTransactions = [...transactions, transaction];
  if (!saveTransactions(nextTransactions)) return;

  transactions = nextTransactions;
  form.reset();
  populateTransactionCategories();
  dateInput.value = formatISODate(getLocalDate());
  render();
  nameInput.focus();
});

amountInput.addEventListener("input", formatAmountInput);
dateInput.addEventListener("input", () => {
  dateInput.setCustomValidity("");
  formatDateInput();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  const nextTransactions = transactions.filter((item) => item.id !== button.dataset.id);
  if (nextTransactions.length === transactions.length) return;
  if (!saveTransactions(nextTransactions)) return;

  transactions = nextTransactions;
  render();
});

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
    showNotice("Không thể lưu tùy chọn giao diện trên trình duyệt này.");
  }
});

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

let transactions = loadTransactions();
let expenseChart = null;
populateTransactionCategories();
updateCategoryFilter();
applyTheme(loadTheme());
dateInput.value = formatISODate(getLocalDate());
render();
