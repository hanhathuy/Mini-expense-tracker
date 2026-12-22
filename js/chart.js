import { CHART_COLORS, EXPENSE_CATEGORIES } from "./constants.js";
import {
  formatMoney,
  getExpenseCategoryId,
  t,
  translateCategory,
} from "./utils.js";

const chartNotice = document.querySelector("#chart-notice");
const chartCanvas = document.querySelector("#expense-chart");
const chartVisual = document.querySelector("#chart-visual");
const chartLegend = document.querySelector("#expense-legend");
const chartEmpty = document.querySelector("#chart-empty");

let expenseChart = null;
let currentLanguage = "vi";

function getThemeValue(property) {
  return getComputedStyle(document.documentElement).getPropertyValue(property).trim();
}

const centerTotalPlugin = {
  id: "centerTotal",
  afterDraw(chart, args, options) {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;

    const centerX = (chartArea.left + chartArea.right) / 2;
    const centerY = (chartArea.top + chartArea.bottom) / 2;
    const maxWidth = (chartArea.right - chartArea.left) * 0.82;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = getThemeValue("--text-muted");
    ctx.font = '500 12px "Times New Roman", Times, serif';
    ctx.fillText(t(currentLanguage, "centerTotal"), centerX, centerY - 14, maxWidth);
    ctx.fillStyle = getThemeValue("--text");
    ctx.font = '700 18px "Times New Roman", Times, serif';
    ctx.fillText(formatMoney(options.total, currentLanguage), centerX, centerY + 13, maxWidth);
    ctx.restore();
  },
};

export function renderExpenseChart(reportTransactions, language) {
  currentLanguage = language;
  if (typeof Chart === "undefined") {
    chartNotice.textContent = t(currentLanguage, "chartLoadError");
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
        label: t(currentLanguage, "other"),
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
    label.textContent = item.id === "chart_other"
      ? t(currentLanguage, "other")
      : translateCategory(item.id, currentLanguage);

    const detail = document.createElement("span");
    detail.className = "legend-detail";
    detail.textContent =
      `${formatMoney(item.amount, currentLanguage)} · ${(item.amount / totalExpense * 100).toFixed(1)}%`;

    copy.append(label, detail);
    legendItem.append(swatch, copy);
    chartLegend.append(legendItem);
  }

  const data = {
    labels: chartItems.map((item) => item.id === "chart_other"
      ? t(currentLanguage, "other")
      : translateCategory(item.id, currentLanguage)),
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
        legend: { display: false },
        tooltip: {
          backgroundColor: getThemeValue("--surface"),
          titleColor: getThemeValue("--text"),
          bodyColor: getThemeValue("--text-secondary"),
          borderColor: getThemeValue("--border"),
          borderWidth: 1,
          padding: 10,
          titleFont: { family: '"Times New Roman", Times, serif', weight: "700" },
          bodyFont: { family: '"Times New Roman", Times, serif', weight: "600" },
          callbacks: {
            label(context) {
              const total = context.dataset.data.reduce((sum, amount) => sum + amount, 0);
              const percentage = total > 0 ? (context.raw / total * 100).toFixed(1) : "0.0";
              return `${formatMoney(context.raw, currentLanguage)} · ${percentage}%`;
            },
          },
        },
        centerTotal: { total: totalExpense },
      },
    },
    plugins: [centerTotalPlugin],
  });
}

export function updateChartTheme() {
  if (!expenseChart) return;

  expenseChart.data.datasets[0].borderColor = getThemeValue("--surface");
  expenseChart.options.plugins.tooltip.backgroundColor = getThemeValue("--surface");
  expenseChart.options.plugins.tooltip.titleColor = getThemeValue("--text");
  expenseChart.options.plugins.tooltip.bodyColor = getThemeValue("--text-secondary");
  expenseChart.options.plugins.tooltip.borderColor = getThemeValue("--border");
  expenseChart.update();
}
