import { useEffect } from "react";

const normalizeClass = (element) => String(element?.className || "");
const hasAny = (value, patterns) => patterns.some((pattern) => pattern.test(value));

const CHROME_SELECTOR = [
  "[data-wms-no-homogeneous]",
  "nav",
  "aside",
  "header",
  "footer",
  "[role='tablist']",
  "[data-sonner-toast]",
  ".sonner-toast",
].join(", ");

const clearMarkers = (element) => {
  if (!element?.dataset) return;
  delete element.dataset.wmsCard;
  delete element.dataset.wmsSquareCard;
  delete element.dataset.wmsModal;
};

const isInsideChrome = (element) => Boolean(element.closest?.(CHROME_SELECTOR));

const isCompactActionButton = (element) => {
  if (element.tagName !== "BUTTON" && element.tagName !== "A") return false;
  const cls = normalizeClass(element);
  if (element.dataset?.wmsIconLabel) return true;
  if (element.querySelector?.("svg") && String(element.innerText || element.textContent || "").trim().length <= 10) {
    return hasAny(cls, [/h-5/, /h-6/, /h-7/, /h-8/, /w-5/, /w-6/, /w-7/, /w-8/, /rounded-full/]);
  }
  return false;
};

const isLikelyContentArea = (element) =>
  Boolean(element.closest?.("main, .wms-content-viewport, [class*='flex-1'], [dir='rtl']"));

const isDarkBanner = (element) => {
  const cls = normalizeClass(element);
  return /bg-gradient-to-[lr]|bg-\[#06111d\]|bg-\[#071927\]|bg-\[#08111c\]|bg-\[#0b2332\]|bg-\[#0f3d50\]|bg-\[#123f59\]|bg-slate-8|bg-slate-9/.test(cls)
    && /from-\[#06111d\]|from-\[#071927\]|from-\[#08111c\]|from-\[#0b2332\]|via-\[#0b3f55\]|via-\[#0f172a\]|to-\[#005f73\]|to-\[#123f59\]|text-white/.test(cls);
};

const isSquareNavigationCard = (element) => {
  const cls = normalizeClass(element);
  const tag = element.tagName;
  if (!["BUTTON", "A"].includes(tag)) return false;
  if (isInsideChrome(element) || isCompactActionButton(element)) return false;

  const inGrid = Boolean(element.closest?.(".grid"));
  const hasIcon = Boolean(element.querySelector?.("svg"));
  const labelLength = String(element.innerText || element.textContent || "").trim().length;
  return inGrid && hasIcon && labelLength > 0 && /rounded|aspect-square|min-h-\[|shadow|border|bg-gradient|bg-white/.test(cls);
};

const isLikelyCard = (element) => {
  if (!element || isInsideChrome(element) || isCompactActionButton(element)) return false;
  if (!isLikelyContentArea(element)) return false;
  if (isDarkBanner(element)) return false;
  if (element.closest?.("table, thead, tbody, tr, td, th")) return false;
  if (element.querySelector?.("table")) return false;
  if (element.getAttribute?.("role") === "dialog") return false;

  const tag = element.tagName;
  if (!["DIV", "SECTION", "ARTICLE", "LI"].includes(tag)) return false;

  const cls = normalizeClass(element);
  if (/fixed\s+inset|absolute\s+inset|pointer-events-none|sr-only|blur-|backdrop/.test(cls)) return false;
  if (!/rounded|shadow|border|card|bg-white|bg-\[#fbf8f1\]|bg-\[#eef7f6\]/.test(cls)) return false;

  const ownText = String(element.innerText || element.textContent || "").trim();
  const hasUsefulContent = ownText.length > 0 || Boolean(element.querySelector?.("svg,img,table,input,textarea,select"));
  if (!hasUsefulContent) return false;

  // Avoid marking wrappers that only contain many other cards/buttons; mark the real cards inside.
  const directCardLikeChildren = Array.from(element.children || []).filter((child) => /rounded|shadow|border|bg-white|bg-\[#/.test(normalizeClass(child))).length;
  if (directCardLikeChildren >= 3 && !/p-\d|px-|py-/.test(cls)) return false;

  return true;
};

const isLikelyModal = (element) => {
  if (!element || isInsideChrome(element)) return false;
  if (element.getAttribute?.("role") === "dialog") return true;
  const cls = normalizeClass(element);
  const inOverlay = Boolean(element.closest?.(".fixed.inset-0, [class*='fixed'][class*='inset-0']"));
  if (!inOverlay) return false;
  return /bg-white|rounded|shadow-2xl|max-w-|w-\[|h-\[|max-h-/.test(cls) && /shadow|rounded/.test(cls);
};

const annotate = (root = document) => {
  root.querySelectorAll?.("[data-wms-card], [data-wms-square-card], [data-wms-modal]").forEach(clearMarkers);

  root.querySelectorAll?.("table").forEach((table) => {
    if (isInsideChrome(table)) return;
    table.dataset.wmsTable = "true";
    const parent = table.parentElement;
    if (parent && !isInsideChrome(parent)) parent.dataset.wmsTableWrap = "true";
  });

  root.querySelectorAll?.("div, section, article, button, a, li").forEach((element) => {
    if (isLikelyModal(element)) {
      element.dataset.wmsModal = "true";
      return;
    }

    if (isSquareNavigationCard(element)) {
      element.dataset.wmsSquareCard = "true";
      element.dataset.wmsCard = "true";
      return;
    }

    if (isLikelyCard(element)) {
      element.dataset.wmsCard = "true";
    }
  });
};

export default function useHomogeneousUiMarkers(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return undefined;

    const run = () => annotate(document);
    const frame = requestAnimationFrame(run);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          annotate(node);
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [enabled]);
}
