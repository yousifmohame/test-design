import { useEffect } from "react";

/**
 * Runtime design normalizer.
 * Conservative version:
 * - It normalizes legacy pages visually.
 * - It does NOT transform small buttons/filters/badges/search boxes into section cards.
 * - Decorative top stripes are reserved for true large section cards only.
 */
const CHROME_SELECTOR = [
  "[data-wms-no-homogeneous]",
  "aside",
  "nav",
  "header",
  "footer",
  "[role='tablist']",
  "[data-sonner-toast]",
  ".sonner-toast",
  ".wms-system-chrome",
].join(", ");

const textOf = (el) => String(el?.innerText || el?.textContent || "").replace(/\s+/g, " ").trim();
const clsOf = (el) => String(el?.className || "");

const isInsideChrome = (el) => Boolean(el?.closest?.(CHROME_SELECTOR));
const isInsideTable = (el) => Boolean(el?.closest?.("table, thead, tbody, tr, td, th"));
const isInsideFormControl = (el) => Boolean(el?.closest?.("input, textarea, select, option"));
const isInteractive = (el) => Boolean(el?.matches?.("button,a,[role='button'],input,textarea,select") || el?.closest?.("button,a,[role='button']"));

const rectOf = (el) => el?.getBoundingClientRect?.() || null;
const isVisible = (el) => {
  const r = rectOf(el);
  return !r || (r.width > 0 && r.height > 0);
};

const inferTone = (label = "") => {
  const text = String(label || "").trim();
  if (/حذف|إزالة|ازالة|delete|remove/i.test(text)) return "danger";
  if (/تعديل|تحرير|edit|update/i.test(text)) return "edit";
  if (/عرض|فتح|معاينة|تفاصيل|open|view|preview/i.test(text)) return "view";
  if (/نسخ|copy|duplicate/i.test(text)) return "copy";
  if (/حفظ|اعتماد|save|approve/i.test(text)) return "save";
  if (/إضافة|اضافة|جديد|new|add/i.test(text)) return "add";
  if (/بحث|search/i.test(text)) return "search";
  if (/تصدير|تحميل|download|export/i.test(text)) return "export";
  if (/إرسال|ارسال|send/i.test(text)) return "send";
  if (/إلغاء|الغاء|cancel/i.test(text)) return "cancel";
  return "default";
};

const isLikelyModal = (el) => {
  if (!el || isInsideChrome(el)) return false;
  if (el.getAttribute?.("role") === "dialog") return true;
  const cls = clsOf(el);
  const inOverlay = Boolean(el.closest?.(".fixed.inset-0, [class*='fixed'][class*='inset-0']"));
  return inOverlay && /bg-white|rounded|shadow|max-w-|w-\[|h-\[|max-h-/.test(cls);
};

const isLikelyHeader = (el) => {
  if (!el || isInsideChrome(el) || isInsideTable(el) || isInteractive(el)) return false;
  const cls = clsOf(el);
  const hasTitle = Boolean(el.querySelector?.("h1,h2,h3"));
  const hasActions = Boolean(el.querySelector?.("button,a,input,select"));
  const isTopBar = /sticky|top-|bg-gradient|from-\[|bg-\[#|shadow|border|rounded/.test(cls);
  const r = rectOf(el);
  if (r && r.height < 42) return false;
  return hasTitle && (hasActions || isTopBar);
};

const isSmallControlLike = (el) => {
  const r = rectOf(el);
  const cls = clsOf(el);
  if (!r) return false;

  if (r.height <= 72) return true;
  if (r.width <= 120) return true;

  const text = textOf(el);
  const hasOnlySmallText = text.length > 0 && text.length <= 32;
  const hasButton = Boolean(el.querySelector?.("button,a,[role='button']"));
  const hasForm = Boolean(el.querySelector?.("input,textarea,select"));
  if (hasOnlySmallText && (hasButton || hasForm) && r.height <= 96) return true;

  if (/h-6|h-7|h-8|h-9|h-10|min-h-\[24px\]|min-h-\[28px\]|min-h-\[32px\]|min-h-\[36px\]|w-6|w-7|w-8|w-9|w-10/.test(cls)) return true;

  return false;
};

const isGenericPanel = (el) => {
  if (!el || isInsideChrome(el) || isInsideTable(el) || isLikelyModal(el) || isInteractive(el)) return false;
  if (!el.closest?.(".wms-content-viewport, [role='dialog'], .fixed.inset-0")) return false;

  const tag = el.tagName;
  if (!["DIV", "SECTION", "ARTICLE", "LI", "FORM", "MAIN"].includes(tag)) return false;

  const cls = clsOf(el);
  if (/fixed\s+inset|absolute\s+inset|pointer-events-none|sr-only|backdrop/.test(cls)) return false;
  if (!/rounded|shadow|border|bg-white|bg-gray|bg-slate|bg-zinc|bg-neutral|bg-stone|card|panel/.test(cls)) return false;

  const text = textOf(el);
  const hasUsefulContent = text.length > 0 || Boolean(el.querySelector?.("svg,img,input,textarea,select,button,a,table"));
  if (!hasUsefulContent) return false;

  return true;
};

const isSectionCard = (el) => {
  if (!isGenericPanel(el)) return false;
  if (isSmallControlLike(el)) return false;

  const r = rectOf(el);
  if (r) {
    if (r.width < 150 || r.height < 118) return false;
    if (r.height > window.innerHeight * 0.84 && r.width > window.innerWidth * 0.55) return false;
  }

  const cls = clsOf(el);
  const hasCardClass = /card|panel|rounded-\[|rounded-2xl|rounded-3xl|shadow|border/.test(cls);
  const hasCardContent = Boolean(el.querySelector?.("h1,h2,h3,h4,svg,img,[data-wms-badge],p"));
  if (!hasCardClass || !hasCardContent) return false;

  // Avoid marking toolbars/search/filter rows as decorative cards.
  const controls = el.querySelectorAll?.("button,a,input,select,textarea,[role='button']").length || 0;
  const titleCount = el.querySelectorAll?.("h1,h2,h3,h4").length || 0;
  if (controls >= 3 && titleCount === 0) return false;

  // Avoid wrappers that only contain many real cards.
  const directCardLikeChildren = Array.from(el.children || []).filter((child) =>
    /rounded|shadow|border|bg-white|bg-gray|bg-slate|bg-\[#/.test(clsOf(child))
  ).length;
  if (directCardLikeChildren >= 3 && !/p-\d|px-|py-/.test(cls)) return false;

  return true;
};

const clearOverMarkedElements = (root) => {
  root.querySelectorAll?.("[data-wms-section-card], [data-wms-card], [data-wms-page-toolbar], [data-wms-badge]").forEach((el) => {
    delete el.dataset.wmsSectionCard;
    delete el.dataset.wmsCard;
    delete el.dataset.wmsPageToolbar;
    delete el.dataset.wmsBadge;
  });
};

const enhanceTables = (root) => {
  root.querySelectorAll?.(".wms-content-viewport table, [role='dialog'] table").forEach((table) => {
    if (isInsideChrome(table)) return;
    table.dataset.wmsEnhancedTable = "true";
    const wrap = table.parentElement;
    if (wrap && !isInsideChrome(wrap)) wrap.dataset.wmsTableWrap = "true";
  });
};

const enhanceButtons = (root) => {
  root.querySelectorAll?.(".wms-content-viewport button, .wms-content-viewport a[role='button'], [role='dialog'] button, [role='dialog'] a[role='button']").forEach((button) => {
    if (isInsideChrome(button) || isInsideFormControl(button) || button.classList.contains("wms-copy-cell-btn")) return;
    const label = textOf(button) || button.getAttribute("title") || button.getAttribute("aria-label") || "";
    if (!label && !button.querySelector?.("svg")) return;
    button.dataset.wmsDesignButton = "true";
    button.dataset.wmsTone = button.dataset.wmsTone || inferTone(label);
  });
};

const enhanceCards = (root) => {
  const selector = ".wms-content-viewport div, .wms-content-viewport section, .wms-content-viewport article, .wms-content-viewport li, .wms-content-viewport form, [role='dialog'] div, [role='dialog'] section, [role='dialog'] article, [role='dialog'] form";
  root.querySelectorAll?.(selector).forEach((el) => {
    if (!isVisible(el)) return;

    if (isLikelyHeader(el)) {
      el.dataset.wmsPageToolbar = "true";
      return;
    }

    if (isSectionCard(el)) {
      el.dataset.wmsCard = "true";
      el.dataset.wmsSectionCard = "true";
      return;
    }

    if (isGenericPanel(el) && !isSmallControlLike(el)) {
      el.dataset.wmsCard = "true";
    }
  });
};

const enhanceModals = (root) => {
  root.querySelectorAll?.("[role='dialog'], .fixed.inset-0 > div, [class*='fixed'][class*='inset-0'] > div").forEach((el) => {
    if (isLikelyModal(el)) el.dataset.wmsModal = "true";
  });

  root.querySelectorAll?.(".fixed.inset-0, [class*='fixed'][class*='inset-0']").forEach((el) => {
    if (!isInsideChrome(el)) el.dataset.wmsOverlay = "true";
  });
};

const enhanceBadges = (root) => {
  root.querySelectorAll?.(".wms-content-viewport span, .wms-content-viewport div, [role='dialog'] span, [role='dialog'] div").forEach((el) => {
    if (isInsideChrome(el) || isInsideTable(el) || isInteractive(el)) return;
    const cls = clsOf(el);
    const t = textOf(el);
    const r = rectOf(el);
    const small = r ? r.height <= 34 && r.width <= 180 : true;
    if (small && t && t.length <= 28 && /rounded-full|rounded-xl|rounded-2xl/.test(cls) && /bg-|border/.test(cls)) {
      el.dataset.wmsBadge = "true";
    }
  });
};

const run = (root = document) => {
  clearOverMarkedElements(root);
  enhanceModals(root);
  enhanceTables(root);
  enhanceButtons(root);
  enhanceCards(root);
  enhanceBadges(root);
};

export default function useDesignHomogenizer(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return undefined;

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => run(document));
    };

    schedule();

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "role", "open"],
    });

    window.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("load", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [enabled]);
}
