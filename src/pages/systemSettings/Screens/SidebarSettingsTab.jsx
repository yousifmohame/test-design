import React, { useState, useEffect } from "react";
import api from "../../../api/axios";
import { toast } from "sonner";
import { useAppStore } from "../../../stores/useAppStore";
import { DEFAULT_MENU_CATEGORIES } from "../../../constants/menuConstants";
import {
  ChevronDown,
  ChevronUp,
  Edit2,
  LayoutTemplate,
  ListOrdered,
  Save,
} from "lucide-react";
import AccessControl from "../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../../components/design";

const permissionProps = {
  code: "SYSTEMSETTINGS_SCREENS_SIDEBARSETTINGSTAB_ACTION",
  moduleName: "إعدادات القائمة الجانبية",
  tabName: "SidebarSettings",
  type: "action",
  rangeStart: 1259,
  rangeEnd: 1264,
};

export default function SidebarSettingsTab() {
  const [isSaving, setIsSaving] = useState(false);
  const [isMenuSaving, setIsMenuSaving] = useState(false);
  const { sidebarConfig, setSidebarConfig } = useAppStore();
  const [localSidebar, setLocalSidebar] = useState({
    bgColor: "#293241",
    textColor: "#cbd5e1",
    activeColor: "#2563eb",
    width: 280,
    logoUrl: "/logo.jpeg",
    categoryOrder: [],
    itemOrder: {},
    customLabels: {},
  });
  const [modalSidebarData, setModalSidebarData] = useState({
    logoUrl: "/logo.jpeg",
    categoryOrder: [],
    itemOrder: {},
    customLabels: {},
  });

  useEffect(() => {
    if (sidebarConfig) {
      const updated = {
        bgColor: sidebarConfig.bgColor || "#293241",
        textColor: sidebarConfig.textColor || "#cbd5e1",
        activeColor: sidebarConfig.activeColor || "#2563eb",
        width: sidebarConfig.width || 280,
        logoUrl: sidebarConfig.logoUrl || "/logo.jpeg",
        categoryOrder:
          sidebarConfig.categoryOrder?.length > 0
            ? sidebarConfig.categoryOrder
            : DEFAULT_MENU_CATEGORIES.map((c) => c.id),
        itemOrder: sidebarConfig.itemOrder || {},
        customLabels: sidebarConfig.customLabels || {},
      };
      setLocalSidebar(updated);
      setModalSidebarData({
        logoUrl: updated.logoUrl,
        categoryOrder: [...updated.categoryOrder],
        itemOrder: { ...updated.itemOrder },
        customLabels: { ...updated.customLabels },
      });
    }
  }, [sidebarConfig]);

  const saveSidebarSettings = async () => {
    setIsSaving(true);
    try {
      const res = await api.put("/settings/sidebar", localSidebar);
      setSidebarConfig(res.data);
      toast.success("تم تطبيق إعدادات المظهر بنجاح ✨");
    } catch (error) {
      toast.error(error.response?.data?.error || "حدث خطأ أثناء حفظ الإعدادات");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLabelChange = (id, newLabel) =>
    setModalSidebarData((prev) => ({
      ...prev,
      customLabels: { ...prev.customLabels, [id]: newLabel },
    }));

  const moveCategory = (categoryId, direction) => {
    setModalSidebarData((prev) => {
      const newOrder = [...prev.categoryOrder];
      const index = newOrder.indexOf(categoryId);
      if (index === -1) return prev;
      if (direction === "up" && index > 0) {
        [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      } else if (direction === "down" && index < newOrder.length - 1) {
        [newOrder[index + 1], newOrder[index]] = [newOrder[index], newOrder[index + 1]];
      }
      return { ...prev, categoryOrder: newOrder };
    });
  };

  const moveItem = (categoryId, itemId, direction) => {
    setModalSidebarData((prev) => {
      const categoryConfig = DEFAULT_MENU_CATEGORIES.find((c) => c.id === categoryId);
      if (!categoryConfig) return prev;
      const currentOrder = prev.itemOrder[categoryId] || categoryConfig.items.map((i) => i.id);
      const index = currentOrder.indexOf(itemId);
      if (index === -1) return prev;
      const newOrder = [...currentOrder];
      if (direction === "up" && index > 0) {
        [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      } else if (direction === "down" && index < newOrder.length - 1) {
        [newOrder[index + 1], newOrder[index]] = [newOrder[index], newOrder[index + 1]];
      }
      return { ...prev, itemOrder: { ...prev.itemOrder, [categoryId]: newOrder } };
    });
  };

  const sortedCategories = [...DEFAULT_MENU_CATEGORIES].sort((a, b) => {
    let indexA = modalSidebarData.categoryOrder.indexOf(a.id);
    let indexB = modalSidebarData.categoryOrder.indexOf(b.id);
    if (indexA === -1) indexA = 999;
    if (indexB === -1) indexB = 999;
    return indexA - indexB;
  });

  const getSortedItems = (category) => {
    const order = modalSidebarData.itemOrder[category.id] || category.items.map((i) => i.id);
    return [...category.items].sort((a, b) => {
      let indexA = order.indexOf(a.id);
      let indexB = order.indexOf(b.id);
      if (indexA === -1) indexA = 999;
      if (indexB === -1) indexB = 999;
      return indexA - indexB;
    });
  };

  const saveMenuModalChanges = async () => {
    setIsMenuSaving(true);
    try {
      const updatedSidebar = {
        ...localSidebar,
        logoUrl: modalSidebarData.logoUrl,
        categoryOrder: modalSidebarData.categoryOrder,
        itemOrder: modalSidebarData.itemOrder,
        customLabels: modalSidebarData.customLabels,
      };
      const res = await api.put("/settings/sidebar", updatedSidebar);
      setLocalSidebar(res.data);
      setSidebarConfig(res.data);
      toast.success("تم حفظ الهيكلة وترتيب الشاشات بنجاح 🎉");
    } catch (error) {
      toast.error("حدث خطأ أثناء الحفظ");
    } finally {
      setIsMenuSaving(false);
    }
  };

  return (
    <WmsPage className="wms-system-settings-compact wms-sidebar-settings-compact h-full overflow-y-auto custom-scrollbar" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="إعدادات النظام"
          title="الهيكلة وترتيب القوائم"
          subtitle="إعادة تسمية الشاشات وترتيب الأقسام والصفحات مباشرة من نفس اللوحة بشكل خفيف ومناسب للشاشات 15–18 بوصة."
          screenCode="SIDEBAR"
          icon={LayoutTemplate}
          actions={
            <>
              <AccessControl permissionNumber={1263} name="حفظ إعدادات العرض" {...permissionProps}>
                <WmsActionButton icon={Save} variant="light" loading={isSaving} onClick={saveSidebarSettings}>
                  حفظ العرض
                </WmsActionButton>
              </AccessControl>
              <AccessControl permissionNumber={1264} name="حفظ التعديلات الشاملة" {...permissionProps}>
                <WmsActionButton icon={Save} variant="gold" loading={isMenuSaving} onClick={saveMenuModalChanges}>
                  حفظ الكل
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsStatCard
            label="الأقسام الرئيسية"
            value={sortedCategories.length}
            icon={ListOrdered}
            tone="teal"
            trendLabel="مرتبة حسب إعدادات السايدبار"
          />
          <WmsStatCard
            label="الشاشات الداخلية"
            value={DEFAULT_MENU_CATEGORIES.reduce((sum, category) => sum + category.items.length, 0)}
            icon={LayoutTemplate}
            tone="blue"
            trendLabel="قابلة لإعادة التسمية"
          />
          <WmsStatCard
            label="عرض القائمة"
            value={`${localSidebar.width}px`}
            icon={Edit2}
            tone="gold"
            trendLabel="يحفظ ضمن إعدادات العرض"
          />
        </div>

        <WmsSection
          title="تخصيص الهيكلة"
          subtitle="استخدم أسهم الترتيب وحقول الأسماء لتوحيد شكل القائمة الجانبية بدون تغيير منطق النظام."
          icon={ListOrdered}
          tone="teal"
          actions={<WmsBadge tone="gold">{sortedCategories.length} أقسام</WmsBadge>}
        >
          <div className="sidebar-settings-list">
            {sortedCategories.map((category, catIndex) => (
              <WmsCard key={category.id} title={modalSidebarData.customLabels[category.id] ?? category.title} icon={category.icon} tone="teal" className="sidebar-settings-category-card">
                <div className="sidebar-settings-category-head">
                  <div className="sidebar-settings-order-actions">
                    <AccessControl permissionNumber={1259} name="ترتيب القسم للأعلى" {...permissionProps}>
                      <WmsActionButton icon={ChevronUp} variant="light" size="sm" onClick={() => moveCategory(category.id, "up")} disabled={catIndex === 0}>
                        أعلى
                      </WmsActionButton>
                    </AccessControl>
                    <AccessControl permissionNumber={1260} name="ترتيب القسم للأسفل" {...permissionProps}>
                      <WmsActionButton icon={ChevronDown} variant="light" size="sm" onClick={() => moveCategory(category.id, "down")} disabled={catIndex === sortedCategories.length - 1}>
                        أسفل
                      </WmsActionButton>
                    </AccessControl>
                  </div>
                  <input
                    type="text"
                    value={modalSidebarData.customLabels[category.id] ?? category.title}
                    onChange={(e) => handleLabelChange(category.id, e.target.value)}
                    className="wms-compact-input sidebar-settings-category-input"
                  />
                </div>

                <div className="sidebar-settings-items-grid">
                  {getSortedItems(category).map((item, itemIndex, arr) => (
                    <div key={item.id} className="sidebar-settings-item-row">
                      <div className="sidebar-settings-item-actions">
                        <AccessControl permissionNumber={1261} name="ترتيب الشاشة للأعلى" {...permissionProps}>
                          <button type="button" onClick={() => moveItem(category.id, item.id, "up")} disabled={itemIndex === 0} className="sidebar-settings-mini-action">
                            <ChevronUp size={12} />
                          </button>
                        </AccessControl>
                        <AccessControl permissionNumber={1262} name="ترتيب الشاشة للأسفل" {...permissionProps}>
                          <button type="button" onClick={() => moveItem(category.id, item.id, "down")} disabled={itemIndex === arr.length - 1} className="sidebar-settings-mini-action">
                            <ChevronDown size={12} />
                          </button>
                        </AccessControl>
                      </div>
                      <Edit2 size={12} className="text-slate-400" />
                      <input
                        type="text"
                        value={modalSidebarData.customLabels[item.id] ?? item.label}
                        onChange={(e) => handleLabelChange(item.id, e.target.value)}
                        className="sidebar-settings-item-input"
                      />
                    </div>
                  ))}
                </div>
              </WmsCard>
            ))}
          </div>
        </WmsSection>
      </div>
    </WmsPage>
  );
}
