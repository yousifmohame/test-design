import { useEffect } from "react";

const ACCENTS = [
  "linear-gradient(90deg,#7c3aed,#3b82f6,#06b6d4)",
  "linear-gradient(90deg,#0ea5e9,#14b8a6,#10b981)",
  "linear-gradient(90deg,#10b981,#84cc16,#f59e0b)",
  "linear-gradient(90deg,#f97316,#f59e0b,#eab308)",
  "linear-gradient(90deg,#f43f5e,#ec4899,#8b5cf6)",
  "linear-gradient(90deg,#2563eb,#0ea5e9,#22c55e)",
];

const DARK_RE = /(force-dark-header|wms-header-clean|wms-modal-header-clean|dashboard-quick-panel|bg-\[#06111d\]|bg-\[#071927\]|bg-\[#08111c\]|bg-\[#0b2332\]|bg-\[#083646\]|bg-\[#0f3d50\]|bg-\[#123f59\]|bg-slate-(700|800|900|950)|bg-gray-(700|800|900|950)|bg-zinc-(700|800|900|950)|bg-neutral-(700|800|900|950)|bg-stone-(700|800|900|950)|bg-(blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber)-(600|700|800|900|950)|from-\[#06111d\]|from-\[#071927\]|from-\[#08111c\]|from-\[#0b2332\]|via-\[#0b3f55\]|via-\[#0f172a\]|to-\[#005f73\]|to-\[#123f59\]|from-(slate|gray|zinc|neutral|stone|blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber)-(600|700|800|900|950)|via-(slate|gray|zinc|neutral|stone|blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber)-(600|700|800|900|950)|to-(slate|gray|zinc|neutral|stone|blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber)-(600|700|800|900|950))/;
const LIGHT_RE = /(wms-card-clean|wms-modal-clean|bg-white|bg-\[#fbf8f1\]|bg-\[#eef7f6\]|bg-\[#f8efe0\]|bg-\[#f7fbfd\]|bg-\[#eef5f7\]|bg-slate-(50|100)|bg-gray-(50|100)|bg-zinc-(50|100)|bg-neutral-(50|100)|bg-stone-(50|100)|bg-(blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber|yellow)-(50|100)|from-white|via-white|to-white|from-\[#fbf8f1\]|via-\[#fbf8f1\]|to-\[#eef7f6\]|from-(slate|gray|zinc|neutral|stone|blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber|yellow)-(50|100)|via-(slate|gray|zinc|neutral|stone|blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber|yellow)-(50|100)|to-(slate|gray|zinc|neutral|stone|blue|cyan|teal|emerald|green|red|rose|purple|violet|indigo|orange|amber|yellow)-(50|100))/;

const cls = (el) => String(el?.className || "");
const text = (el) => String(el?.innerText || el?.textContent || "").replace(/\s+/g, " ").trim();

const isVisible = (el) => {
  const r = el.getBoundingClientRect?.();
  return !r || (r.width > 0 && r.height > 0);
};

const isInsideSystemChrome = (el) =>
  Boolean(el.closest?.("[data-wms-no-homogeneous], nav, aside, header, footer, [role='tablist'], .wms-system-chrome"));

const isInTable = (el) => Boolean(el.closest?.("table, thead, tbody, tr, td, th"));

const isInDarkSurface = (el) => {
  let n = el;
  while (n && n !== document.body) {
    if (DARK_RE.test(cls(n))) return true;
    n = n.parentElement;
  }
  return false;
};

const isCompact = (el) => {
  const c = cls(el);
  if (/\b(h-\[|h-5|h-6|h-7|h-8|h-9|h-10|min-h-\[24px\]|min-h-\[30px\]|min-h-\[44px\]|min-h-\[54px\])/.test(c)) return true;
  const r = el.getBoundingClientRect?.();
  if (r && r.width && r.height) return r.height < 66 || r.width < 115;
  return false;
};

const looksLikeCard = (el) => {
  const c = cls(el);
  const t = text(el);
  const hasIcon = Boolean(el.querySelector?.("svg"));
  const hasTitle = Boolean(el.querySelector?.("h1,h2,h3,h4") || t.length >= 5);
  const inGrid = Boolean(el.closest?.(".wms-content-viewport") && el.parentElement && /grid|grid-cols/.test(cls(el.parentElement)));
  const cardClass = /(aspect-square|min-h-\[|rounded-\[|rounded-2xl|rounded-3xl|shadow|border)/.test(c);
  return inGrid && hasIcon && hasTitle && cardClass;
};

const shouldMarkCard = (el) => {
  if (!el?.matches?.("button,a,div")) return false;
  if (!isVisible(el)) return false;
  if (isInTable(el)) return false;
  if (isInsideSystemChrome(el)) return false;
  if (el.closest?.("[role='dialog'], .fixed.inset-0")) return false;
  if (el.getAttribute("role") === "tab") return false;
  if (el.dataset.wmsIconLabel) return false;
  if (isCompact(el)) return false;
  if (isInDarkSurface(el) && el.matches("button,a")) return false;
  return looksLikeCard(el);
};

const parseRgb = (value, minAlpha = 0.05) => {
  if (!value || value === "transparent") return null;
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const parts = match[1].split(",").map((p) => Number.parseFloat(p.trim()));
  if (parts.length < 3) return null;
  if (parts.length === 4 && parts[3] < minAlpha) return null;
  return { r: parts[0], g: parts[1], b: parts[2] };
};

const luminance = ({ r, g, b }) => {
  const conv = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
};

const contrast = (a, b) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const high = Math.max(l1, l2);
  const low = Math.min(l1, l2);
  return (high + 0.05) / (low + 0.05);
};

const effectiveBackground = (el) => {
  let n = el;
  while (n && n !== document.documentElement) {
    const st = getComputedStyle(n);
    // Ignore translucent utility backgrounds such as bg-white/10. In that
    // case the real readable surface is usually the parent dark/light panel.
    const bg = parseRgb(st.backgroundColor, 0.75);
    if (bg) return bg;
    const hasGradient = st.backgroundImage && st.backgroundImage !== "none";
    if (hasGradient || DARK_RE.test(cls(n)) || LIGHT_RE.test(cls(n))) {
      if (DARK_RE.test(cls(n))) return { r: 18, g: 63, b: 89 };
      if (LIGHT_RE.test(cls(n))) return { r: 255, g: 255, b: 255 };
    }
    n = n.parentElement;
  }
  return { r: 246, g: 243, b: 236 };
};

const hasDirectText = (el) =>
  Array.from(el.childNodes || []).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0);

const shouldCheckText = (el) => {
  if (!el || !isVisible(el)) return false;
  if (el.matches?.("svg,path,img,input,textarea,select,option,script,style")) return false;
  if (!el.closest?.(".wms-content-viewport, [role='dialog'], .fixed.inset-0")) return false;
  if (isInsideSystemChrome(el)) return false;
  const t = text(el);
  if (!t || t.length > 260) return false;
  if (el.children?.length > 0 && !hasDirectText(el) && !el.matches("h1,h2,h3,h4,p,span,label,button,td,th,a")) return false;
  return true;
};

const fixContrast = (root = document) => {
  const nodes = root.querySelectorAll?.(".wms-content-viewport h1,.wms-content-viewport h2,.wms-content-viewport h3,.wms-content-viewport h4,.wms-content-viewport p,.wms-content-viewport span,.wms-content-viewport label,.wms-content-viewport button,.wms-content-viewport a,.wms-content-viewport td,.wms-content-viewport th,.wms-content-viewport div,[role='dialog'] h1,[role='dialog'] h2,[role='dialog'] h3,[role='dialog'] h4,[role='dialog'] p,[role='dialog'] span,[role='dialog'] label,[role='dialog'] button,[role='dialog'] a,[role='dialog'] td,[role='dialog'] th,[role='dialog'] div");
  nodes?.forEach((el) => {
    if (!shouldCheckText(el)) return;
    const st = getComputedStyle(el);
    const fg = parseRgb(st.color);
    if (!fg) return;
    const bg = effectiveBackground(el);
    const ratio = contrast(fg, bg);
    if (ratio >= 4.5) return;

    const bgLum = luminance(bg);
    const newColor = bgLum < 0.46 ? "#ffffff" : "#123f59";
    el.style.setProperty("color", newColor, "important");
    el.dataset.wmsContrastFixed = bgLum < 0.46 ? "light" : "dark";
  });
};

const markSurfaces = (root = document) => {
  const setClass = (el, className, enabled) => {
    if (enabled && !el.classList.contains(className)) el.classList.add(className);
    if (!enabled && el.classList.contains(className)) el.classList.remove(className);
  };

  root.querySelectorAll?.("[class*='bg-'],[class*='from-'],[class*='via-'],[class*='to-'],.wms-dark-surface,.wms-light-surface,.wms-dark-toolbar").forEach((el) => {
    const c = cls(el);
    const isDark = DARK_RE.test(c);
    const isLight = !isDark && LIGHT_RE.test(c);
    const isToolbar = isDark && Boolean(el.querySelector?.("button,a"));

    setClass(el, "wms-dark-surface", isDark);
    setClass(el, "wms-light-surface", isLight);
    setClass(el, "wms-dark-toolbar", isToolbar);
  });
};

const markCards = (root = document) => {
  root.querySelectorAll?.(".wms-design-nav-card").forEach((el) => {
    if (!shouldMarkCard(el)) {
      el.classList.remove("wms-design-nav-card");
      el.style.removeProperty("--wms-card-accent");
    }
  });

  const candidates = root.querySelectorAll?.(".wms-content-viewport .grid > button,.wms-content-viewport .grid > a,.wms-content-viewport .grid > div,.wms-content-viewport .grid > div > button,.wms-content-viewport .grid > div > a,.wms-content-viewport [class*='grid-cols'] > button,.wms-content-viewport [class*='grid-cols'] > a,.wms-content-viewport [class*='grid-cols'] > div,.wms-content-viewport [class*='grid-cols'] > div > button,.wms-content-viewport [class*='grid-cols'] > div > a");
  let i = 0;
  candidates?.forEach((el) => {
    if (!shouldMarkCard(el)) return;
    el.classList.add("wms-design-nav-card");
    if (!el.style.getPropertyValue("--wms-card-accent")) {
      el.style.setProperty("--wms-card-accent", ACCENTS[i % ACCENTS.length]);
    }
    i += 1;
  });
};

const markModals = (root = document) => {
  root.querySelectorAll?.("[role='dialog'],.fixed.inset-0 > [class*='bg-white'],[class*='fixed'][class*='inset-0'] > [class*='bg-white']").forEach((el) => {
    el.classList.add("wms-design-modal");
  });
};

const run = (root = document) => {
  markSurfaces(root);
  markCards(root);
  markModals(root);
  fixContrast(root);
};

export default function useSafeDesignSystem(enabled = true) {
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
      attributeFilter: ["class", "style", "open"],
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
