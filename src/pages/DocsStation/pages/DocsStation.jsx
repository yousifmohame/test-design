import React, { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import {
  Clock,
  FileText,
  FolderOpen,
  Grid3X3,
  List,
  Loader2,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
} from "lucide-react";
import DocumentSettingsModal from "../models/DocumentSettingsModal";
import AccessControl from "../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsModal,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../../components/design";

const DOCUMENT_CATEGORIES = [
  { id: "all", name: "جميع القوالب", icon: FolderOpen },
  { id: "contracts", name: "العقود", icon: FileText },
  { id: "reports", name: "التقارير", icon: FileText },
  { id: "certificates", name: "الشهادات", icon: FileText },
  { id: "letters", name: "الخطابات", icon: FileText },
  { id: "forms", name: "النماذج", icon: FileText },
];

const getCategoryLabel = (categoryId) => {
  return DOCUMENT_CATEGORIES.find((category) => category.id === categoryId)?.name || categoryId || "غير مصنف";
};

export default function DocumentCenterScreen() {
  const [catalogSearch, setCatalogSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [selectedTemplateTitle, setSelectedTemplateTitle] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/doc-templates");
      const data = Array.isArray(res.data) ? res.data : [];
      setTemplates(data);
      setPreviewTemplate((current) => current || data[0] || null);
    } catch (error) {
      console.error("Error fetching templates:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const filteredTemplates = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();
    return templates.filter((doc) => {
      const matchesSearch =
        !query ||
        doc.title?.toLowerCase().includes(query) ||
        doc.code?.toLowerCase().includes(query) ||
        doc.category?.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === "all" || doc.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [templates, catalogSearch, selectedCategory]);

  const stats = useMemo(() => {
    const uniqueCategories = new Set(templates.map((doc) => doc.category).filter(Boolean));
    return {
      total: templates.length,
      filtered: filteredTemplates.length,
      favorites: favorites.length,
      categories: uniqueCategories.size,
    };
  }, [templates, filteredTemplates.length, favorites.length]);

  const handleDeleteTemplate = async (event, id) => {
    event.stopPropagation();
    if (!window.confirm("هل أنت متأكد من حذف هذا القالب؟")) return;

    try {
      await api.delete(`/doc-templates/${id}`);
      fetchTemplates();
      if (previewTemplate?.id === id) setPreviewTemplate(null);
    } catch (error) {
      alert("خطأ أثناء الحذف");
    }
  };

  const openSettingsModal = (event, template = null) => {
    if (event) event.stopPropagation();
    setSelectedTemplateId(template?.id || null);
    setSelectedTemplateTitle(template?.title || "مستند جديد");
    setIsModalOpen(true);
  };

  const toggleFavorite = (event, templateId) => {
    event.stopPropagation();
    setFavorites((prev) =>
      prev.includes(templateId) ? prev.filter((id) => id !== templateId) : [...prev, templateId]
    );
  };

  const openPreview = (doc) => {
    setPreviewTemplate(doc);
    setIsPreviewOpen(true);
  };

  const TemplateCard = ({ doc, isCompact = false }) => {
    const isFavorite = favorites.includes(doc.id);
    const isActive = previewTemplate?.id === doc.id;

    return (
      <WmsCard
        onClick={() => openPreview(doc)}
        tone={isActive ? "teal" : "blue"}
        className={`wms-template-card-compact ${isCompact ? "wms-template-card-compact--row" : ""} ${
          isActive ? "wms-template-card-compact--active" : ""
        }`}
      >
        <div className="wms-template-card-compact__top">
          <div className="wms-template-card-compact__icon">
            <FileText className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1 text-right">
            <h4 className="wms-template-card-compact__title">{doc.title || "قالب بدون عنوان"}</h4>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <WmsBadge tone="teal">{doc.code || "بدون رمز"}</WmsBadge>
              {doc.category ? <WmsBadge tone="gold">{getCategoryLabel(doc.category)}</WmsBadge> : null}
            </div>
          </div>
        </div>

        <div className="wms-template-card-compact__meta">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {doc.updatedAt ? new Date(doc.updatedAt).toLocaleDateString("ar-SA") : "غير محدد"}
          </span>
          <span>{doc.securityLevel || "عام"}</span>
        </div>

        <div className="wms-template-card-compact__actions">
          <AccessControl
            code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
            permissionNumber={506}
            name="إضافة للمفضلة"
            moduleName="شاشة DocsStation"
            tabName="شاشة DocsStation"
            type="action"
            rangeStart={506}
            rangeEnd={516}
          >
            <WmsActionButton
              icon={Star}
              variant={isFavorite ? "gold" : "light"}
              size="sm"
              onClick={(event) => toggleFavorite(event, doc.id)}
            >
              {isFavorite ? "مفضل" : "تفضيل"}
            </WmsActionButton>
          </AccessControl>

          <AccessControl
            code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
            permissionNumber={507}
            name="إعدادات القالب"
            moduleName="شاشة DocsStation"
            tabName="شاشة DocsStation"
            type="action"
            rangeStart={506}
            rangeEnd={516}
          >
            <WmsActionButton icon={Settings} variant="light" size="sm" onClick={(event) => openSettingsModal(event, doc)}>
              تعديل
            </WmsActionButton>
          </AccessControl>

          <AccessControl
            code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
            permissionNumber={508}
            name="حذف القالب"
            moduleName="شاشة DocsStation"
            tabName="شاشة DocsStation"
            type="action"
            rangeStart={506}
            rangeEnd={516}
          >
            <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={(event) => handleDeleteTemplate(event, doc.id)}>
              حذف
            </WmsActionButton>
          </AccessControl>
        </div>
      </WmsCard>
    );
  };

  return (
    <WmsPage className="wms-docs-types-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          title="أنواع المستندات والقوالب"
          subtitle="إدارة قوالب المستندات، تصنيفها، مراجعة خصائصها، وتجهيزها للاستخدام داخل النظام."
          eyebrow="محطة المستندات"
          screenCode="DOC-TYPES"
          icon={FileText}
          actions={
            <AccessControl
              code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
              permissionNumber={512}
              name="قالب جديد"
              moduleName="شاشة DocsStation"
              tabName="شاشة DocsStation"
              type="action"
              rangeStart={506}
              rangeEnd={516}
            >
              <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={(event) => openSettingsModal(event)}>
                قالب جديد
              </WmsActionButton>
            </AccessControl>
          }
        />

        <div className="grid grid-cols-1 gap-2 xl:grid-cols-4">
          <WmsStatCard label="إجمالي القوالب" value={stats.total} icon={FileText} tone="blue" trendLabel="كل القوالب المسجلة" />
          <WmsStatCard label="نتائج العرض" value={stats.filtered} icon={Search} tone="teal" trendLabel="حسب البحث والفئة" />
          <WmsStatCard label="المفضلة" value={stats.favorites} icon={Star} tone="gold" trendLabel="قوالب مثبتة للعمل السريع" />
          <WmsStatCard label="التصنيفات" value={stats.categories} icon={FolderOpen} tone="slate" trendLabel="تصنيفات مستخدمة فعلياً" />
        </div>

        <WmsSection
          title="كتالوج القوالب"
          subtitle="فلترة سريعة حسب الفئة مع بحث مباشر باسم القالب أو الرمز."
          icon={FolderOpen}
          actions={
            <div className="flex items-center gap-1 rounded-xl border border-[#e8ddc8] bg-[#fffdf8] p-1">
              <AccessControl
                code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
                permissionNumber={510}
                name="عرض شبكة"
                moduleName="شاشة DocsStation"
                tabName="شاشة DocsStation"
                type="action"
                rangeStart={506}
                rangeEnd={516}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`wms-docs-view-toggle ${viewMode === "grid" ? "is-active" : ""}`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
              </AccessControl>
              <AccessControl
                code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
                permissionNumber={511}
                name="عرض قائمة"
                moduleName="شاشة DocsStation"
                tabName="شاشة DocsStation"
                type="action"
                rangeStart={506}
                rangeEnd={516}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`wms-docs-view-toggle ${viewMode === "list" ? "is-active" : ""}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </AccessControl>
            </div>
          }
          bodyClassName="wms-docs-types-body"
        >
          <aside className="wms-docs-types-sidebar">
            <div className="wms-docs-types-search">
              <Search className="h-4 w-4" />
              <input
                type="text"
                placeholder="ابحث باسم القالب أو الرمز..."
                value={catalogSearch}
                onChange={(event) => setCatalogSearch(event.target.value)}
              />
            </div>

            <div className="wms-docs-types-categories">
              {DOCUMENT_CATEGORIES.map((category, index) => {
                const Icon = category.icon;
                const isActive = selectedCategory === category.id;
                return (
                  <AccessControl
                    key={category.id}
                    code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
                    permissionNumber={509}
                    name={`تصنيف ${category.name}`}
                    moduleName="شاشة DocsStation"
                    tabName="شاشة DocsStation"
                    type="action"
                    rangeStart={506}
                    rangeEnd={516}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category.id)}
                      className={`wms-docs-category-button ${isActive ? "is-active" : ""}`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{category.name}</span>
                      <small>{category.id === "all" ? templates.length : templates.filter((doc) => doc.category === category.id).length}</small>
                    </button>
                  </AccessControl>
                );
              })}
            </div>
          </aside>

          <main className="wms-docs-types-results">
            {isLoading ? (
              <div className="wms-docs-empty-state">
                <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
                <strong>جاري تحميل القوالب...</strong>
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="wms-docs-empty-state">
                <FileText className="h-10 w-10 text-[#c5983c]" />
                <strong>لا توجد قوالب مطابقة</strong>
                <span>{catalogSearch || selectedCategory !== "all" ? "جرّب تغيير البحث أو التصنيف." : "ابدأ بإضافة أول قالب للمستندات."}</span>
                {!catalogSearch && selectedCategory === "all" ? (
                  <AccessControl
                    code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
                    permissionNumber={513}
                    name="إضافة قالب جديد"
                    moduleName="شاشة DocsStation"
                    tabName="شاشة DocsStation"
                    type="action"
                    rangeStart={506}
                    rangeEnd={516}
                  >
                    <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={(event) => openSettingsModal(event)}>
                      إضافة قالب جديد
                    </WmsActionButton>
                  </AccessControl>
                ) : null}
              </div>
            ) : (
              <div className={viewMode === "grid" ? "wms-docs-template-grid" : "wms-docs-template-list"}>
                {filteredTemplates.map((doc) => (
                  <TemplateCard key={doc.id} doc={doc} isCompact={viewMode === "list"} />
                ))}
              </div>
            )}
          </main>
        </WmsSection>
      </div>

      {isModalOpen && (
        <DocumentSettingsModal
          isOpen={isModalOpen}
          templateId={selectedTemplateId}
          documentTitle={selectedTemplateTitle}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchTemplates}
        />
      )}

      <WmsModal
        open={isPreviewOpen && Boolean(previewTemplate)}
        onClose={() => setIsPreviewOpen(false)}
        title={previewTemplate?.title || "معاينة القالب"}
        subtitle="معاينة مختصرة لخصائص القالب قبل التعديل أو الاستخدام."
        icon={FileText}
        className="wms-template-preview-modal"
      >
        {previewTemplate ? (
          <div className="wms-template-preview">
            <div className="wms-template-preview__toolbar">
              <div className="flex flex-wrap items-center gap-2">
                <WmsBadge tone="teal">{previewTemplate.code || "بدون رمز"}</WmsBadge>
                <WmsBadge tone="gold">{getCategoryLabel(previewTemplate.category)}</WmsBadge>
                <WmsBadge tone="slate">{previewTemplate.securityLevel || "عام"}</WmsBadge>
                <WmsBadge tone="blue">{previewTemplate.pageSize || "A4"}</WmsBadge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AccessControl
                  code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
                  permissionNumber={515}
                  name="تعديل القالب"
                  moduleName="شاشة DocsStation"
                  tabName="شاشة DocsStation"
                  type="action"
                  rangeStart={506}
                  rangeEnd={516}
                >
                  <WmsActionButton icon={Settings} variant="primary" size="sm" onClick={(event) => openSettingsModal(event, previewTemplate)}>
                    تعديل القالب
                  </WmsActionButton>
                </AccessControl>
                <AccessControl
                  code="DOCSSTATION_PAGES_DOCSSTATION_ACTION"
                  permissionNumber={516}
                  name="إنشاء مستند"
                  moduleName="شاشة DocsStation"
                  tabName="شاشة DocsStation"
                  type="action"
                  rangeStart={506}
                  rangeEnd={516}
                >
                  <WmsActionButton icon={Plus} variant="light" size="sm">
                    إنشاء مستند
                  </WmsActionButton>
                </AccessControl>
              </div>
            </div>

            <div className="wms-template-preview__paper">
              <header>
                <div>
                  <span>نموذج مستند</span>
                  <h3>{previewTemplate.title}</h3>
                </div>
                <div className="wms-template-preview__paper-icon">
                  <FileText className="h-8 w-8" />
                </div>
              </header>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="wms-template-preview__info">
                  <span>مستوى الأمان</span>
                  <strong>{previewTemplate.securityLevel || "عام"}</strong>
                </div>
                <div className="wms-template-preview__info">
                  <span>حجم الصفحة</span>
                  <strong>{previewTemplate.pageSize || "A4"}</strong>
                </div>
              </div>

              <div className="wms-template-preview__lines" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        ) : null}
      </WmsModal>
    </WmsPage>
  );
}
