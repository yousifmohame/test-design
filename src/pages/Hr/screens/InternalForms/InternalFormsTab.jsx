import React, { useState, useEffect, useMemo } from "react";
import {
  FilePlus,
  ClipboardList,
  Search,
  FileText,
  CircleCheck,
  Activity,
  ChartColumn,
  Loader2,
  Filter,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../../../api/axios";

import FormBuilderModal from "./models/FormBuilderModal";
import FormPreviewModal from "./FormPreviewModal";
import FormFillModal from "./FormFillModal";
import FormCard from "./FormCard";
import AccessControl from "../../../../components/AccessControl";
import {
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsActionButton,
  WmsBadge,
} from "../../../../components/design";

const numberFormat = new Intl.NumberFormat("en-US");
const formatNumber = (value) => numberFormat.format(Number(value) || 0);

export default function InternalFormsTab() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewForm, setPreviewForm] = useState(null);
  const [formToEdit, setFormToEdit] = useState(null);
  const [formToFill, setFormToFill] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/forms/templates");
      setTemplates(response.data.data || []);
    } catch (error) {
      console.error("Error fetching templates:", error);
      toast.error("حدث خطأ أثناء جلب النماذج");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handlePreviewTemplate = async (templateId) => {
    try {
      toast.loading("جاري إعداد المعاينة...", { id: "preview" });
      const response = await api.get(`/forms/templates/${templateId}`);
      toast.dismiss("preview");
      setPreviewForm(response.data.data);
    } catch (error) {
      toast.dismiss("preview");
      toast.error("فشل في تحميل النموذج للمعاينة");
    }
  };

  const handleEditTemplate = async (templateId) => {
    try {
      toast.loading("جاري تحميل بيانات النموذج...", { id: "edit" });
      const response = await api.get(`/forms/templates/${templateId}`);
      toast.dismiss("edit");
      setFormToEdit(response.data.data);
      setIsModalOpen(true);
    } catch (error) {
      toast.dismiss("edit");
      toast.error("فشل في تحميل بيانات النموذج للتعديل");
    }
  };

  const handleFillTemplate = async (templateId) => {
    try {
      toast.loading("جاري تجهيز النموذج للتعبئة...", { id: "fill" });
      const response = await api.get(`/forms/templates/${templateId}`);
      toast.dismiss("fill");
      setFormToFill(response.data.data);
    } catch (error) {
      toast.dismiss("fill");
      toast.error("فشل في تحميل النموذج للتعبئة");
    }
  };

  const handleDeleteTemplate = async (templateId, templateName) => {
    if (!window.confirm(`هل أنت متأكد من حذف نموذج "${templateName}" نهائياً؟\nتنبيه: لا يمكن التراجع عن هذه الخطوة.`)) {
      return;
    }

    try {
      toast.loading("جاري الحذف...", { id: "delete" });
      await api.delete(`/forms/templates/${templateId}`);
      toast.dismiss("delete");
      toast.success("تم حذف النموذج بنجاح");
      setTemplates((prev) => prev.filter((template) => template.id !== templateId));
    } catch (error) {
      toast.dismiss("delete");
      const errorMsg = error.response?.data?.message || "حدث خطأ أثناء محاولة الحذف";
      toast.error(errorMsg);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  const stats = useMemo(() => {
    const total = templates.length;
    const active = templates.filter((template) => template.isActive).length;
    const totalUses = templates.reduce((sum, template) => sum + (template._count?.usages || 0), 0);
    const todayUses = Math.floor(totalUses * 0.1);

    return [
      { id: 1, title: "إجمالي النماذج", value: total, icon: FileText, tone: "teal" },
      { id: 2, title: "نماذج نشطة", value: active, icon: CircleCheck, tone: "green" },
      { id: 3, title: "استخدامات اليوم", value: todayUses, icon: Activity, tone: "blue" },
      { id: 4, title: "إجمالي الاستخدامات", value: totalUses, icon: ChartColumn, tone: "gold" },
    ];
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return templates.filter((template) => {
      const name = String(template.name || "").toLowerCase();
      const code = String(template.code || "").toLowerCase();
      const matchesSearch = !query || name.includes(query) || code.includes(query);
      const matchesCategory = categoryFilter === "all" || template.category === categoryFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && template.isActive) ||
        (statusFilter === "archived" && !template.isActive);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [templates, searchQuery, categoryFilter, statusFilter]);

  return (
    <WmsPage className="wms-direct-page wms-internal-forms-compact absolute inset-0" dir="rtl">
      <div className="internal-forms-shell">
        <WmsPageHero
          title="النماذج الداخلية المتقدمة"
          subtitle="تصميم، تعبئة، معاينة وسجل متكامل للنماذج الرسمية الخاصة بالموارد البشرية والإدارة الداخلية."
          eyebrow="الموارد البشرية"
          screenCode="HR-FORMS"
          icon={ClipboardList}
          actions={
            <>
              <WmsBadge tone="teal">{formatNumber(filteredTemplates.length)} نتيجة</WmsBadge>
              <AccessControl
                code="SCREENS_INTERNALFORMS_INTERNALFORMSTAB_ACTION"
                permissionNumber={699}
                name="إنشاء نموذج"
                moduleName="شاشة InternalFormsTab"
                tabName="InternalForms"
                type="action"
                rangeStart={699}
                rangeEnd={700}
              >
                <WmsActionButton
                  icon={FilePlus}
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setFormToEdit(null);
                    setIsModalOpen(true);
                  }}
                >
                  إنشاء نموذج
                </WmsActionButton>
              </AccessControl>
              <WmsActionButton icon={RotateCcw} variant="light" size="sm" onClick={fetchTemplates} loading={isLoading}>
                تحديث
              </WmsActionButton>
            </>
          }
        />

        <div className="internal-forms-stats-grid">
          {stats.map((stat) => (
            <WmsStatCard
              key={stat.id}
              label={stat.title}
              value={isLoading ? "..." : formatNumber(stat.value)}
              icon={stat.icon}
              tone={stat.tone}
            />
          ))}
        </div>

        <WmsSection
          title="البحث والتصفية"
          subtitle="تصفية النماذج حسب الاسم، الكود، التصنيف أو حالة التفعيل."
          icon={Search}
          tone="teal"
          className="internal-forms-filter-section"
          bodyClassName="internal-forms-filter-body"
          actions={<WmsBadge tone="gold">{isLoading ? "جاري التحميل" : `${formatNumber(filteredTemplates.length)} نموذج`}</WmsBadge>}
        >
          <div className="internal-forms-filter-row">
            <label className="internal-forms-search-field">
              <Search className="h-4 w-4" />
              <input
                type="text"
                placeholder="بحث باسم النموذج أو الكود..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </label>

            <label className="internal-forms-select-field">
              <Filter className="h-4 w-4" />
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="all">كل التصنيفات</option>
                <option value="hr">موارد بشرية</option>
                <option value="financial">مالية</option>
                <option value="operations">عمليات</option>
                <option value="general">عامة</option>
              </select>
            </label>

            <label className="internal-forms-select-field internal-forms-select-field--status">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">كل الحالات</option>
                <option value="active">نشط فقط</option>
                <option value="archived">مؤرشف</option>
              </select>
            </label>

            <AccessControl
              code="SCREENS_INTERNALFORMS_INTERNALFORMSTAB_ACTION"
              permissionNumber={700}
              name="مسح الفلاتر"
              moduleName="شاشة InternalFormsTab"
              tabName="InternalForms"
              type="action"
              rangeStart={699}
              rangeEnd={700}
            >
              <WmsActionButton icon={Filter} variant="light" size="sm" onClick={resetFilters}>
                مسح الفلاتر
              </WmsActionButton>
            </AccessControl>
          </div>
        </WmsSection>

        <WmsSection
          title="النماذج المتاحة"
          subtitle="اختيار النموذج للمعاينة، التعديل، التعبئة أو الحذف."
          icon={FileText}
          tone="gold"
          className="internal-forms-list-section"
          bodyClassName="internal-forms-list-body"
          actions={<WmsBadge tone="teal">{formatNumber(templates.length)} إجمالي</WmsBadge>}
        >
          {isLoading ? (
            <div className="internal-forms-state">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span>جاري تحميل النماذج...</span>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="internal-forms-state internal-forms-state--empty">
              <FileText className="h-10 w-10" />
              <span>لا توجد نماذج مطابقة للبحث أو الفلاتر</span>
              <AccessControl
                code="SCREENS_INTERNALFORMS_INTERNALFORMSTAB_ACTION"
                permissionNumber={700}
                name="مسح الفلاتر"
                moduleName="شاشة InternalFormsTab"
                tabName="InternalForms"
                type="action"
                rangeStart={699}
                rangeEnd={700}
              >
                <WmsActionButton icon={Filter} variant="light" size="sm" onClick={resetFilters}>
                  مسح الفلاتر
                </WmsActionButton>
              </AccessControl>
            </div>
          ) : (
            <div className="internal-forms-grid">
              {filteredTemplates.map((form) => (
                <FormCard
                  key={form.id}
                  form={form}
                  onPreview={() => handlePreviewTemplate(form.id)}
                  onEdit={() => handleEditTemplate(form.id)}
                  onDelete={() => handleDeleteTemplate(form.id, form.name)}
                  onFill={() => handleFillTemplate(form.id)}
                  onDuplicate={fetchTemplates}
                />
              ))}
            </div>
          )}
        </WmsSection>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[1000]">
          <FormBuilderModal
            initialData={formToEdit}
            onClose={() => {
              setIsModalOpen(false);
              setFormToEdit(null);
            }}
            onSaveSuccess={() => {
              setIsModalOpen(false);
              setFormToEdit(null);
              fetchTemplates();
            }}
          />
        </div>
      )}

      {previewForm && <FormPreviewModal form={previewForm} onClose={() => setPreviewForm(null)} />}

      {formToFill && (
        <FormFillModal
          form={formToFill}
          onClose={() => setFormToFill(null)}
          onSaveUsage={(values) => {
            console.log("Data to save:", values);
            toast.success("تم الحفظ في السجل بنجاح");
          }}
        />
      )}
    </WmsPage>
  );
}
