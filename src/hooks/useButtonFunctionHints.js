import { useEffect } from "react";

const normalize = (value = "") =>
  String(value)
    .replace(/\s+/g, " ")
    .replace(/[\u200e\u200f]/g, "")
    .trim();

const LABEL_RULES = [
  { match: /حذف|delete|إزالة|ازالة|trash/i, label: "حذف" },
  { match: /تعديل|تحرير|edit|pencil/i, label: "تعديل" },
  { match: /عرض|تفاصيل|معاينة|open|view|eye/i, label: "عرض" },
  { match: /نسخ|copy|duplicate/i, label: "نسخ" },
  { match: /حفظ|save/i, label: "حفظ" },
  { match: /إضافة|اضافة|جديد|new|add|plus/i, label: "إضافة" },
  { match: /بحث|search/i, label: "بحث" },
  { match: /طباعة|print/i, label: "طباعة" },
  { match: /تصدير|export/i, label: "تصدير" },
  { match: /استيراد|import/i, label: "استيراد" },
  { match: /إرسال|ارسال|send/i, label: "إرسال" },
  { match: /رفع|upload/i, label: "رفع" },
  { match: /تحميل|download/i, label: "تحميل" },
  { match: /إغلاق|اغلاق|close|×/i, label: "إغلاق" },
  { match: /رجوع|عودة|back/i, label: "رجوع" },
  { match: /موافقة|اعتماد|approve/i, label: "اعتماد" },
  { match: /رفض|reject/i, label: "رفض" },
  { match: /تحديث|refresh|reload/i, label: "تحديث" },
  { match: /صلاحيات|أدوار|ادوار|permission|role/i, label: "صلاحيات" },
];

const getButtonText = (button) => normalize(button.innerText || button.textContent || "");

const getRawLabel = (button) =>
  normalize(
    button.getAttribute("data-action-label") ||
      button.getAttribute("aria-label") ||
      button.getAttribute("title") ||
      button.dataset?.label ||
      "",
  );

const toShortActionLabel = (value) => {
  const label = normalize(value);
  if (!label) return "";

  const rule = LABEL_RULES.find((item) => item.match.test(label));
  if (rule) return rule.label;

  // Avoid showing long explanatory texts generated previously.
  if (label.length > 18) return "";
  return label;
};

const isIconOnlyButton = (button) => {
  const text = getButtonText(button);
  if (text.length > 0) return false;

  // Only transform compact/icon action buttons, not large cards or navigation boxes.
  const rect = button.getBoundingClientRect?.();
  if (rect && rect.width > 0 && rect.height > 0) {
    if (rect.width > 90 || rect.height > 52) return false;
  }

  return Boolean(button.querySelector?.("svg"));
};

const annotateButtons = (root = document) => {
  root.querySelectorAll?.("button").forEach((button) => {
    const rawLabel = getRawLabel(button);
    const shortLabel = toShortActionLabel(rawLabel);

    // Remove old tooltip behavior completely.
    button.removeAttribute("data-wms-help");

    if (isIconOnlyButton(button) && shortLabel) {
      button.dataset.wmsIconLabel = shortLabel;
      button.setAttribute("aria-label", rawLabel || shortLabel);
      if (!button.getAttribute("title")) button.setAttribute("title", rawLabel || shortLabel);
    } else {
      button.removeAttribute("data-wms-icon-label");
    }
  });
};

export default function useButtonFunctionHints(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return undefined;

    annotateButtons(document);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.tagName === "BUTTON") annotateButtons(node.parentElement || document);
          else annotateButtons(node);
        });
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [enabled]);
}
