import {
  CATEGORY_LABELS,
  LANGUAGE_STORAGE_KEY,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "./constants.js";
import { getLocalDate, isValidISODate } from "./utils.js";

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

export function loadTransactions(showNotice) {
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

export function saveTransactions(nextTransactions, showNotice) {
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

export function loadTheme(showNotice) {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("Không thể tải tùy chọn giao diện:", error);
    showNotice("loadThemeError");
    return "light";
  }
}

export function loadLanguage(showNotice) {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "en" ? "en" : "vi";
  } catch (error) {
    console.error("Could not load the saved language preference:", error);
    showNotice("loadLanguageError");
    return "vi";
  }
}

export function saveTheme(theme, showNotice) {
  return savePreference(
    THEME_STORAGE_KEY,
    theme,
    "saveThemeError",
    "Không thể lưu tùy chọn giao diện:",
    showNotice
  );
}

export function saveLanguage(language, showNotice) {
  return savePreference(
    LANGUAGE_STORAGE_KEY,
    language,
    "saveLanguageError",
    "Could not save language preference:",
    showNotice
  );
}

function savePreference(key, value, errorKey, errorMessage, showNotice) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error(errorMessage, error);
    showNotice(errorKey);
    return false;
  }
}
