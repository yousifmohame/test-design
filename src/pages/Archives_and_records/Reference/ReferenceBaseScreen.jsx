import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Brain,
  Download,
  Edit2,
  FileCheck2,
  FileText,
  Loader2,
  MoreVertical,
  Play,
  Plus,
  Search,
  Snowflake,
  Trash2,
} from "lucide-react";
import api from "../../../api/axios";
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
  WmsTable,
} from "../../../components/design";
import AddReferenceModal from "./Models/AddReferenceModal";
import ReferenceDetailsModal from "./Models/ReferenceDetailsModal";
import ModalUploadReferenceAi from "./Models/ModalUploadReferenceAi";

const getFullUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  let fixedUrl = url;
  if (url.startsWith("/uploads/")) fixedUrl = `/api${url}`;
  return `https://details-worksystem1.com${fixedUrl}`;
};

const toneByTheme = {
  purple: "purple",
  blue: "blue",
  amber: "gold",
  emerald: "green",
};

const analysisTone = (status) => {
  if (status === "محلل") return "green";
  if (status === "قيد التحليل") return "gold";
  return "light";
};

export default function ReferenceBaseScreen({
  fixedCategory,
  pageTitle,
  pageDescription,
  themeColor,
  HeaderIcon,
}) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAiUploadModalOpen, setIsAiUploadModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [documentToEdit, setDocumentToEdit] = useState(null);
  const [selectedDocumentId, setSelectedDocumentId] = useState(null);
  const [freezeModal, setFreezeModal] = useState({ isOpen: false, doc: null, reason: "" });

  const tone = toneByTheme[themeColor] || "blue";
  const HeroIcon = HeaderIcon || FileText;

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["reference-documents"],
    queryFn: async () => {
      const res = await api.get("/references");
      return res.data?.data || [];
    },
    refetchInterval: 5000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/references/${id}`),
    onSuccess: () => {
      toast.success("تم حذف المرجع بنجاح");
      queryClient.invalidateQueries({ queryKey: ["reference-documents"] });
    },
    onError: () => toast.error("فشل حذف المرجع"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }) => api.put(`/references/${id}/status`, { status, freezeReason: reason }),
    onSuccess: () => {
      toast.success("تم تحديث حالة المرجع بنجاح");
      queryClient.invalidateQueries({ queryKey: ["reference-documents"] });
      setFreezeModal({ isOpen: false, doc: null, reason: "" });
    },
    onError: () => toast.error("حدث خطأ أثناء تحديث الحالة"),
  });

  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesCategory = doc.category === fixedCategory;
      const matchesSearch =
        !query ||
        (doc.title || "").toLowerCase().includes(query) ||
        (doc.source || "").toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [documents, fixedCategory, searchQuery]);

  const selectedDocument = useMemo(() => {
    if (!selectedDocumentId) return null;
    return documents.find((doc) => doc.id === selectedDocumentId) || null;
  }, [documents, selectedDocumentId]);

  const categoryDocuments = useMemo(
    () => documents.filter((doc) => doc.category === fixedCategory),
    [documents, fixedCategory],
  );

  const stats = useMemo(() => {
    const analyzed = categoryDocuments.filter((doc) => doc.analysisStatus === "محلل").length;
    const analyzing = categoryDocuments.filter((doc) => doc.analysisStatus === "قيد التحليل").length;
    const frozen = categoryDocuments.filter((doc) => doc.status === "مجمد").length;
    return {
      total: categoryDocuments.length,
      visible: filteredDocuments.length,
      analyzed,
      analyzing,
      frozen,
    };
  }, [categoryDocuments, filteredDocuments.length]);

  const openEdit = (doc) => {
    setDocumentToEdit(doc);
    setIsAddModalOpen(true);
    setActiveMenuId(null);
  };

  const columns = [
    {
      key: "title",
      header: "العنوان",
      render: (doc) => (
        <button
          type="button"
          onClick={() => setSelectedDocumentId(doc.id)}
          className="text-right font-black text-[#123f59] hover:text-[#0e7490]"
          title={doc.title}
        >
          {doc.title || "—"}
        </button>
      ),
    },
    {
      key: "source",
      header: "الجهة المصدرة",
      render: (doc) => <span className="text-slate-600">{doc.source || "—"}</span>,
    },
    {
      key: "issueDate",
      header: "تاريخ الإصدار",
      render: (doc) => (
        <span className="font-mono text-[11px] text-slate-500">
          {doc.issueDate ? new Date(doc.issueDate).toLocaleDateString("en-GB") : "—"}
        </span>
      ),
    },
    {
      key: "analysisStatus",
      header: "التحليل",
      render: (doc) => <WmsBadge tone={analysisTone(doc.analysisStatus)}>{doc.analysisStatus || "غير محلل"}</WmsBadge>,
    },
    {
      key: "actions",
      header: "إجراءات",
      render: (doc) => {
        const isFrozen = doc.status === "مجمد";
        const firstFileUrl = doc.fileUrl ? getFullUrl(String(doc.fileUrl).split(",")[0]) : null;
        return (
          <div className="relative flex flex-wrap items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            {isFrozen ? <WmsBadge tone="light">مجمد</WmsBadge> : null}

            {firstFileUrl ? (
              <AccessControl
                code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                permissionNumber={336}
                name="تحميل"
                moduleName="المراجع"
                tabName="المراجع"
                type="action"
                rangeStart={334}
                rangeEnd={343}
              >
                <WmsActionButton icon={Download} size="sm" variant="light" onClick={() => window.open(firstFileUrl, "_blank")}>
                  تحميل
                </WmsActionButton>
              </AccessControl>
            ) : null}

            <AccessControl
              code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
              permissionNumber={337}
              name="إجراءات"
              moduleName="المراجع"
              tabName="المراجع"
              type="action"
              rangeStart={334}
              rangeEnd={343}
            >
              <WmsActionButton
                icon={MoreVertical}
                size="sm"
                variant="light"
                onClick={() => setActiveMenuId(activeMenuId === doc.id ? null : doc.id)}
              >
                إجراءات
              </WmsActionButton>
            </AccessControl>

            {activeMenuId === doc.id ? (
              <>
                <button type="button" className="fixed inset-0 z-10 cursor-default" onClick={() => setActiveMenuId(null)} />
                <div className="wms-reference-menu absolute left-0 top-full z-20 mt-2 w-44 rounded-2xl border border-[#e8ddc8] bg-white p-1.5 text-right shadow-2xl">
                  <AccessControl
                    code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                    permissionNumber={338}
                    name="تعديل المرجع"
                    moduleName="المراجع"
                    tabName="المراجع"
                    type="action"
                    rangeStart={334}
                    rangeEnd={343}
                  >
                    <button type="button" onClick={() => openEdit(doc)} className="wms-reference-menu__item">
                      <Edit2 size={14} /> تعديل المرجع
                    </button>
                  </AccessControl>

                  {doc.status === "نشط" ? (
                    <AccessControl
                      code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                      permissionNumber={339}
                      name="تجميد وإيقاف"
                      moduleName="المراجع"
                      tabName="المراجع"
                      type="action"
                      rangeStart={334}
                      rangeEnd={343}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setFreezeModal({ isOpen: true, doc, reason: "" });
                          setActiveMenuId(null);
                        }}
                        className="wms-reference-menu__item text-cyan-700"
                      >
                        <Snowflake size={14} /> تجميد وإيقاف
                      </button>
                    </AccessControl>
                  ) : (
                    <AccessControl
                      code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                      permissionNumber={340}
                      name="إعادة تنشيط"
                      moduleName="المراجع"
                      tabName="المراجع"
                      type="action"
                      rangeStart={334}
                      rangeEnd={343}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          statusMutation.mutate({ id: doc.id, status: "نشط", reason: "إعادة تنشيط" });
                          setActiveMenuId(null);
                        }}
                        className="wms-reference-menu__item text-emerald-700"
                      >
                        <Play size={14} /> إعادة تنشيط
                      </button>
                    </AccessControl>
                  )}

                  <div className="my-1 border-t border-slate-100" />

                  <AccessControl
                    code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                    permissionNumber={341}
                    name="حذف نهائي"
                    moduleName="المراجع"
                    tabName="المراجع"
                    type="action"
                    rangeStart={334}
                    rangeEnd={343}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("حذف المرجع نهائياً؟")) deleteMutation.mutate(doc.id);
                        setActiveMenuId(null);
                      }}
                      className="wms-reference-menu__item text-rose-600"
                    >
                      <Trash2 size={14} /> حذف نهائي
                    </button>
                  </AccessControl>
                </div>
              </>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <WmsPage className="wms-reference-base-compact">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="الأرشيف والسجلات"
          title={pageTitle}
          subtitle={`${pageDescription} · ${filteredDocuments.length} سجل ظاهر`}
          screenCode="REFERENCE"
          icon={HeroIcon}
          actions={(
            <>
              <AccessControl
                code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                permissionNumber={334}
                name="رفع وتحليل ذكي (AI)"
                moduleName="المراجع"
                tabName="المراجع"
                type="action"
                rangeStart={334}
                rangeEnd={343}
              >
                <WmsActionButton icon={Brain} variant="primary" onClick={() => setIsAiUploadModalOpen(true)}>
                  رفع وتحليل ذكي
                </WmsActionButton>
              </AccessControl>
              <AccessControl
                code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
                permissionNumber={335}
                name="إضافة يدوية"
                moduleName="المراجع"
                tabName="المراجع"
                type="action"
                rangeStart={334}
                rangeEnd={343}
              >
                <WmsActionButton
                  icon={Plus}
                  variant="gold"
                  onClick={() => {
                    setDocumentToEdit(null);
                    setIsAddModalOpen(true);
                  }}
                >
                  إضافة يدوية
                </WmsActionButton>
              </AccessControl>
            </>
          )}
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي السجلات" value={stats.total} icon={FileText} tone={tone} trendLabel="داخل التصنيف الحالي" />
          <WmsStatCard label="نتائج البحث" value={stats.visible} icon={Search} tone="blue" trendLabel="حسب الفلترة الحالية" />
          <WmsStatCard label="مراجع محللة" value={stats.analyzed} icon={FileCheck2} tone="green" trendLabel="جاهزة للاستخدام" />
          <WmsStatCard label="قيد المتابعة" value={stats.analyzing + stats.frozen} icon={Snowflake} tone="gold" trendLabel="تحليل أو تجميد" />
        </div>

        <WmsSection
          title="البحث والتحكم"
          subtitle="بحث سريع داخل العنوان أو الجهة المصدرة مع أزرار الإضافة والتحليل"
          icon={Search}
          tone={tone}
        >
          <div className="wms-reference-toolbar">
            <label className="wms-reference-search">
              <Search className="h-4 w-4 text-[#60738f]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={`ابحث في ${pageTitle}...`}
              />
            </label>
            <WmsBadge tone="light">التصنيف: {fixedCategory}</WmsBadge>
            {isLoading ? <WmsBadge tone="gold">تحديث مباشر...</WmsBadge> : <WmsBadge tone="green">محدث</WmsBadge>}
          </div>
        </WmsSection>

        <WmsSection title="قائمة المراجع" subtitle="اختر أي مرجع لفتح التفاصيل أو استخدم قائمة الإجراءات" icon={FileText} tone="blue">
          {isLoading ? (
            <WmsCard tone="blue" className="items-center justify-center py-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#123f59]" />
              <p className="text-sm font-black text-[#60738f]">جاري تحميل المراجع...</p>
            </WmsCard>
          ) : (
            <WmsTable
              columns={columns}
              data={filteredDocuments}
              rowKey="id"
              empty="لا توجد سجلات في هذا التصنيف."
              className="wms-reference-table"
            />
          )}
        </WmsSection>
      </div>

      {isAddModalOpen ? (
        <AddReferenceModal
          isOpen
          onClose={() => {
            setIsAddModalOpen(false);
            setDocumentToEdit(null);
          }}
          fixedCategory={fixedCategory}
          documentToEdit={documentToEdit}
        />
      ) : null}

      <ReferenceDetailsModal
        isOpen={!!selectedDocument}
        document={selectedDocument}
        onClose={() => setSelectedDocumentId(null)}
      />

      {isAiUploadModalOpen ? (
        <ModalUploadReferenceAi onClose={() => setIsAiUploadModalOpen(false)} fixedCategory={fixedCategory} />
      ) : null}

      <WmsModal
        open={freezeModal.isOpen}
        onClose={() => setFreezeModal({ isOpen: false, doc: null, reason: "" })}
        title="تأكيد تجميد المرجع"
        subtitle="سيتم إيقاف العمل بهذا المرجع ولن يتم تضمينه في التحليلات المستقبلية."
        icon={Snowflake}
        className="max-w-lg"
        footer={(
          <AccessControl
            code="ARCHIVES_AND_RECORDS_REFERENCE_REFERENCEBASESCREEN_ACTION"
            permissionNumber={343}
            name="عنصر إجراء رقم 343"
            moduleName="المراجع"
            tabName="المراجع"
            type="action"
            rangeStart={334}
            rangeEnd={343}
          >
            <WmsActionButton
              icon={Snowflake}
              variant="teal"
              loading={statusMutation.isPending}
              disabled={!freezeModal.reason.trim() || statusMutation.isPending}
              onClick={() => statusMutation.mutate({
                id: freezeModal.doc.id,
                status: "مجمد",
                reason: freezeModal.reason,
              })}
            >
              تأكيد التجميد وحفظ السجل
            </WmsActionButton>
          </AccessControl>
        )}
      >
        <textarea
          placeholder="مثال: تم صدور تعميم جديد يلغي هذا النظام..."
          value={freezeModal.reason}
          onChange={(event) => setFreezeModal({ ...freezeModal, reason: event.target.value })}
          className="min-h-[110px] w-full resize-none rounded-2xl border border-[#e8ddc8] bg-[#fbf8f1] p-3 text-sm font-bold text-[#123f59] outline-none focus:border-[#0e7490]"
        />
      </WmsModal>
    </WmsPage>
  );
}
