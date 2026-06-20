import { useEffect } from "react";
import { toast } from "sonner";

const IMPORTANT_HEADER_RE = /رقم|رقم\s*المعاملة|كود|رمز|الرمز|عنوان|اسم|المنشئ|آخر\s*تعديل|الموظف|الموظفين|العميل|المكتب|البريد|الايميل|الإيميل|الجوال|الهاتف|الهوية|السجل|الرخصة|الملف|الرابط|المستخدم|الحي|المدينة|المنطقة|title|name|phone|mobile|email|code|id|number|transaction|client|employee|user|office|link/i;
const IGNORE_TEXT_RE = /^[-–—\s•.]+$/;
const ACTION_RE = {
  view: /فتح|عرض|معاينة|تفاصيل|open|view|preview/i,
  copy: /نسخ|copy|duplicate/i,
  edit: /تعديل|تحرير|edit|update/i,
  delete: /حذف|إزالة|ازالة|delete|remove/i,
  notes: /ملاحظات|تعليق|comments?|notes?/i,
  options: /خيارات|المزيد|إجراء|actions?|options?|menu/i,
  complete: /إنهاء|اكمال|إكمال|إنجاز|اعتماد|إغلاق|مكتمل|finish|complete|done|close/i,
  pin: /تثبيت|إلغاء\s*التثبيت|pin|unpin/i,
  raise: /رفع|up|promote/i,
  lower: /خفض|down|demote/i,
  save: /حفظ|save/i,
};

const COPY_ICON = `
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="9" y="9" width="13" height="13" rx="2"></rect>
  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
</svg>`;

const cleanText = (value) => String(value || "").replace(/\s+/g, " ").trim();

const inferActionType = (label) => {
  const text = cleanText(label);
  if (!text) return "";
  for (const [type, regex] of Object.entries(ACTION_RE)) {
    if (regex.test(text)) return type;
  }
  return "";
};

const fallbackCopy = (value) => {
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "true");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(area);
  }
};

const copyValue = async (value, label) => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    } else {
      fallbackCopy(value);
    }
    toast.success(label ? `تم نسخ ${label}` : "تم النسخ");
  } catch {
    try {
      fallbackCopy(value);
      toast.success(label ? `تم نسخ ${label}` : "تم النسخ");
    } catch {
      toast.error("تعذر النسخ");
    }
  }
};

const extractPlainCellText = (cell) => {
  if (!cell) return "";
  const clone = cell.cloneNode(true);
  clone.querySelectorAll("button, a, svg, img, input, textarea, select, .wms-copy-cell-btn").forEach((node) => node.remove());
  return cleanText(clone.textContent || clone.innerText || "");
};

const isImportantHeader = (headerText) => IMPORTANT_HEADER_RE.test(cleanText(headerText));

const canCopyCell = (cell, headerText) => {
  if (!cell || !isImportantHeader(headerText)) return false;
  if (cell.querySelector("input,textarea,select")) return false;

  const interactiveElements = Array.from(cell.querySelectorAll("button,a,[role='button']"))
    .filter((el) => !el.classList.contains("wms-copy-cell-btn"));
  if (interactiveElements.length > 0) return false;

  const value = extractPlainCellText(cell);
  if (!value || value.length < 3 || IGNORE_TEXT_RE.test(value)) return false;
  return true;
};

const enhanceActionControls = (cell) => {
  const controls = Array.from(cell.querySelectorAll("button, a[role='button'], a[href]"))
    .filter((el) => !el.classList.contains("wms-copy-cell-btn"));

  if (controls.length === 0) {
    delete cell.dataset.wmsActionsCell;
    return;
  }

  cell.dataset.wmsActionsCell = "true";

  controls.forEach((control) => {
    const label = cleanText(
      control.getAttribute("aria-label")
      || control.getAttribute("title")
      || control.innerText
      || control.textContent,
    );
    const actionType = inferActionType(label);
    if (actionType) {
      control.dataset.wmsActionType = actionType;
    }
  });
};

const ensureCopyButton = (cell, headerText) => {
  const existing = cell.querySelector(":scope > .wms-copy-cell-btn");

  if (!canCopyCell(cell, headerText)) {
    delete cell.dataset.wmsCopyable;
    delete cell.dataset.wmsCopyValue;
    if (existing) existing.remove();
    return;
  }

  const value = extractPlainCellText(cell);
  cell.dataset.wmsCopyable = "true";
  cell.dataset.wmsCopyValue = value;
  cell.dataset.wmsCopyLabel = cleanText(headerText) || "المحتوى";

  if (existing) {
    existing.setAttribute("title", `نسخ ${cell.dataset.wmsCopyLabel}`);
    return;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "wms-copy-cell-btn";
  button.innerHTML = COPY_ICON;
  button.setAttribute("title", `نسخ ${cell.dataset.wmsCopyLabel}`);
  button.setAttribute("aria-label", `نسخ ${cell.dataset.wmsCopyLabel}`);
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    copyValue(cell.dataset.wmsCopyValue || value, cell.dataset.wmsCopyLabel);
  });
  cell.appendChild(button);
};

const getHeaderTexts = (table) => {
  const explicitHeaders = Array.from(table.querySelectorAll("thead tr:last-child th"));
  if (explicitHeaders.length) return explicitHeaders.map((th) => cleanText(th.textContent));

  const firstRow = table.querySelector("tr");
  if (!firstRow) return [];
  return Array.from(firstRow.children).map((cell) => cleanText(cell.textContent));
};

const enhanceTables = (root = document) => {
  const tables = root.querySelectorAll?.(".wms-content-viewport table, [role='dialog'] table");
  tables?.forEach((table) => {
    const headerTexts = getHeaderTexts(table);
    table.dataset.wmsEnhancedTable = "true";

    const rows = Array.from(table.querySelectorAll("tbody tr"));
    rows.forEach((row) => {
      const cells = Array.from(row.children).filter((cell) => cell.tagName === "TD");
      cells.forEach((cell, cellIndex) => {
        const headerText = headerTexts[cellIndex] || "";
        enhanceActionControls(cell);
        ensureCopyButton(cell, headerText);
      });
    });
  });
};

export default function useSmartTableEnhancer(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return undefined;

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => enhanceTables(document));
    };

    schedule();

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "title", "aria-label"],
    });

    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, [enabled]);
}
