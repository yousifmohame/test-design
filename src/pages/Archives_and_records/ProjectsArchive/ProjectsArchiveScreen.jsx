import React, { useState, useEffect } from "react";
import {
  FolderArchive,
  RefreshCw,
  ArrowDownToLine,
  Plus,
  Search,
  Eye,
  Layers,
  Loader2,
  Trash2,
  PenLine,
  MapPin,
  AlertTriangle,
  FileWarning,
  ListChecks,
  XCircle,
  Clock,
  ShieldCheck,
  Database,
} from "lucide-react";
import axios from "../../../api/axios";
import AddReferenceProjectModal from "./models/AddReferenceProjectModal";
import ReferenceDetailsModal from "./ReferenceDetails/ReferenceDetailsModal";
import * as XLSX from "xlsx";
import AccessControl from "../../../components/AccessControl";
import {
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsActionButton,
  WmsBadge,
  WmsTable,
} from "../../../components/design";

export default function ProjectsArchiveScreen() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("/archived-projects");
      if (response.data.success) {
        setProjects(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching archived projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openProjectDetails = id => setSelectedProjectId(id);

  const handleDelete = async (id, e) => {
    e?.stopPropagation?.();
    if (!window.confirm("هل أنت متأكد من حذف هذا الملف نهائياً؟ سيتم مسح كافة الأوراق الخاصة به.")) return;
    setIsDeleting(true);
    try {
      await axios.delete(`/archived-projects/${id}`);
      setProjects(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      alert("حدث خطأ أثناء محاولة الحذف. تأكد من اتصالك بالإنترنت.");
    } finally {
      setIsDeleting(false);
    }
  };

  const isProjectDuplicate = notes => notes && notes.includes("⚠️");
  const getDuplicateWarning = notes => {
    if (!isProjectDuplicate(notes)) return null;
    return "تنبيه: هذا المشروع قد يكون مكرراً وموجوداً في النظام مسبقاً!";
  };

  const getClientName = project =>
    typeof project.client?.name === "object" ? project.client?.name?.ar || "" : project.client?.name || "";

  const formatDate = value => (value ? new Date(value).toLocaleDateString("en-GB") : "-");

  const stats = {
    total: projects.length,
    needsReview: projects.filter(p => p.aiStatus === "completed").length,
    failed: projects.filter(p => p.aiStatus === "failed").length,
    duplicates: projects.filter(p => isProjectDuplicate(p.archiveNotes)).length,
    processing: projects.filter(p => p.aiStatus === "pending" || p.aiStatus === "processing").length,
  };

  const filteredProjects = projects.filter(p => {
    const clientName = getClientName(p);
    const term = searchTerm.trim();
    const matchesSearch =
      !term ||
      (p.title && p.title.includes(term)) ||
      (p.archiveCode && p.archiveCode.includes(term)) ||
      clientName.includes(term) ||
      (p.licenseNumber && p.licenseNumber.includes(term));

    if (!matchesSearch) return false;
    if (activeFilter === "all") return true;
    if (activeFilter === "failed") return p.aiStatus === "failed";
    if (activeFilter === "duplicates") return isProjectDuplicate(p.archiveNotes);
    if (activeFilter === "review") return p.aiStatus === "completed";
    if (activeFilter === "processing") return p.aiStatus === "pending" || p.aiStatus === "processing";
    return true;
  });

  const handleExportExcel = () => {
    const exportData = filteredProjects.map(p => ({
      "الرقم الموحد": p.archiveCode || "-",
      "اسم المشروع": p.title || "-",
      "اسم المالك": typeof p.client?.name === "object" ? p.client?.name?.ar : p.client?.name || "غير محدد",
      "نوع المشروع": p.projectType || "-",
      "رقم الرخصة": p.licenseNumber || "-",
      "تاريخ الرخصة": p.licenseIssueDate ? new Date(p.licenseIssueDate).toLocaleDateString("en-GB") : "-",
      "رقم الصك": p.deedNumber || "-",
      الحي: p.district?.name || "-",
      المدينة: p.city || "-",
      "الشارع الرئيسي": p.mainStreet || "-",
      "رقم المخطط": p.planNumber || "-",
      "المساحة (م2)": p.totalArea || 0,
      "عدد المرفقات": p._count?.files || 0,
      "حالة الملف":
        p.aiStatus === "completed" ? "يحتاج مراجعة" :
        p.aiStatus === "approved" ? "معتمد" :
        p.aiStatus === "failed" ? "فشل" : "جاري المعالجة",
      "تاريخ الأرشفة": new Date(p.createdAt).toLocaleDateString("en-GB"),
    }));

    if (exportData.length === 0) return alert("لا توجد بيانات لتصديرها!");

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    if (!worksheet["!views"]) worksheet["!views"] = [];
    worksheet["!views"].push({ rightToLeft: true });
    worksheet["!cols"] = [
      { wch: 15 }, { wch: 35 }, { wch: 25 }, { wch: 15 }, { wch: 15 },
      { wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 12 }, { wch: 25 },
      { wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 15 }, { wch: 15 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "أرشيف المشاريع");
    XLSX.writeFile(workbook, `Archive_Export_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const filterButtons = [
    { id: "all", label: "الكل", count: stats.total, icon: Database, tone: "blue", permissionNumber: 281 },
    { id: "review", label: "تحتاج مراجعة", count: stats.needsReview, icon: ListChecks, tone: "gold", permissionNumber: 282 },
    { id: "processing", label: "قيد القراءة", count: stats.processing, icon: Clock, tone: "teal", permissionNumber: 283 },
    { id: "duplicates", label: "مكررة", count: stats.duplicates, icon: FileWarning, tone: "rose", permissionNumber: 284 },
    { id: "failed", label: "فشل", count: stats.failed, icon: XCircle, tone: "rose", permissionNumber: 285 },
  ];

  const renderStatus = project => {
    if (project.aiStatus === "completed") {
      return <span className="wms-projects-status wms-projects-status--review"><ListChecks size={13} /> يحتاج مراجعة</span>;
    }
    if (project.aiStatus === "approved") {
      return <span className="wms-projects-status wms-projects-status--approved"><ShieldCheck size={13} /> معتمد</span>;
    }
    if (project.aiStatus === "failed") {
      return <span className="wms-projects-status wms-projects-status--failed"><XCircle size={13} /> فشل</span>;
    }
    return <span className="wms-projects-status wms-projects-status--processing"><Loader2 size={13} className="animate-spin" /> جاري القراءة</span>;
  };

  const columns = [
    {
      key: "archiveCode",
      header: "رقم الملف",
      render: project => <span className="wms-projects-code">{project.archiveCode || "-"}</span>,
    },
    {
      key: "title",
      header: "اسم المشروع",
      render: project => {
        const warningMsg = getDuplicateWarning(project.archiveNotes);
        return (
          <button type="button" onClick={() => openProjectDetails(project.id)} className="wms-projects-title-cell" title={project.title || "بدون اسم"}>
            {warningMsg ? <AlertTriangle size={14} className="text-orange-500 shrink-0" title={warningMsg} /> : null}
            <span>{project.title || "بدون اسم"}</span>
            <Eye size={14} className="text-slate-400 shrink-0" />
          </button>
        );
      },
    },
    {
      key: "owner",
      header: "المالك",
      render: project => <span className="text-slate-700">{getClientName(project) || "غير محدد"}</span>,
    },
    {
      key: "license",
      header: "الرخصة وتاريخها",
      render: project => (
        <div className="wms-projects-cell-stack">
          <strong>{project.licenseNumber || "لم يتم تسجيل رخصة"}</strong>
          <span>{formatDate(project.licenseIssueDate)}</span>
        </div>
      ),
    },
    {
      key: "location",
      header: "الموقع",
      render: project => (
        <span className="wms-projects-location"><MapPin size={13} /> {project.district?.name || project.city || "غير محدد"}</span>
      ),
    },
    {
      key: "files",
      header: "المرفقات",
      render: project => <span className="wms-projects-files"><Layers size={13} /> {project._count?.files || 0}</span>,
    },
    {
      key: "status",
      header: "حالة الملف",
      render: renderStatus,
    },
    {
      key: "actions",
      header: "إجراءات",
      render: project => (
        <div className="wms-projects-actions">
          <AccessControl code={"ARCHIVES_AND_RECORDS_PROJECTSARCHIVE_PROJECTSARCHIVESCREEN_ACTION"} permissionNumber={289} name={"افتح للتعديل والمراجعة"} moduleName={"أرشيف المشاريع"} tabName={"أرشيف المشاريع"} type={"action"} rangeStart={281} rangeEnd={290}>
            <WmsActionButton icon={PenLine} variant="light" size="sm" onClick={() => openProjectDetails(project.id)}>
              تعديل
            </WmsActionButton>
          </AccessControl>
          <AccessControl code={"ARCHIVES_AND_RECORDS_PROJECTSARCHIVE_PROJECTSARCHIVESCREEN_ACTION"} permissionNumber={290} name={"حذف الملف نهائياً"} moduleName={"أرشيف المشاريع"} tabName={"أرشيف المشاريع"} type={"action"} rangeStart={281} rangeEnd={290}>
            <WmsActionButton icon={Trash2} variant="danger" size="sm" disabled={isDeleting} onClick={e => handleDelete(project.id, e)}>
              حذف
            </WmsActionButton>
          </AccessControl>
        </div>
      ),
    },
  ];

  return (
    <WmsPage className="wms-projects-archive-compact wms-page-archives-and-records-projectsarchive-projectsarchivescreen" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          title="أرشيف المشاريع"
          subtitle="مركز موحد لإدارة ملفات المشاريع المقروءة آلياً، مراجعة التكرارات، واعتماد بيانات الأرشفة بنفس هوية النظام."
          eyebrow="الأرشيف والسجلات"
          screenCode="281–290"
          icon={FolderArchive}
          actions={(
            <>
              <AccessControl code={"ARCHIVES_AND_RECORDS_PROJECTSARCHIVE_PROJECTSARCHIVESCREEN_ACTION"} permissionNumber={286} name={"تحديث البيانات"} moduleName={"أرشيف المشاريع"} tabName={"أرشيف المشاريع"} type={"action"} rangeStart={281} rangeEnd={290}>
                <WmsActionButton icon={RefreshCw} variant="light" size="sm" loading={isLoading} onClick={fetchProjects}>
                  تحديث
                </WmsActionButton>
              </AccessControl>
              <AccessControl code={"ARCHIVES_AND_RECORDS_PROJECTSARCHIVE_PROJECTSARCHIVESCREEN_ACTION"} permissionNumber={287} name={"تصدير إلى Excel"} moduleName={"أرشيف المشاريع"} tabName={"أرشيف المشاريع"} type={"action"} rangeStart={281} rangeEnd={290}>
                <WmsActionButton icon={ArrowDownToLine} variant="gold" size="sm" onClick={handleExportExcel}>
                  تصدير
                </WmsActionButton>
              </AccessControl>
              <AccessControl code={"ARCHIVES_AND_RECORDS_PROJECTSARCHIVE_PROJECTSARCHIVESCREEN_ACTION"} permissionNumber={288} name={"إضافة ملفات"} moduleName={"أرشيف المشاريع"} tabName={"أرشيف المشاريع"} type={"action"} rangeStart={281} rangeEnd={290}>
                <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={() => setIsAddModalOpen(true)}>
                  إضافة ملفات
                </WmsActionButton>
              </AccessControl>
            </>
          )}
        />

        <div className="wms-ds-grid wms-ds-grid--4 wms-projects-stats">
          <WmsStatCard label="إجمالي ملفات المشاريع" value={stats.total} icon={FolderArchive} trendLabel={`${filteredProjects.length} نتيجة معروضة`} tone="teal" />
          <WmsStatCard label="تحتاج مراجعة" value={stats.needsReview} icon={ListChecks} trendLabel="جاهزة للتدقيق والاعتماد" tone="gold" />
          <WmsStatCard label="قيد القراءة الآلية" value={stats.processing} icon={Clock} trendLabel="ملفات تحت المعالجة" tone="blue" />
          <WmsStatCard label="ملفات مكررة محتملة" value={stats.duplicates} icon={FileWarning} trendLabel="تحتاج تحققاً قبل الاعتماد" tone="rose" />
        </div>

        <WmsSection
          title="بحث وتصفية الأرشيف"
          subtitle="تحكم سريع في عرض الملفات حسب الحالة، التكرار، أو نتائج القراءة الآلية بدون تضخيم مساحة الصفحة."
          icon={Search}
          tone="gold"
          actions={<WmsBadge tone="blue">{filteredProjects.length} نتيجة</WmsBadge>}
        >
          <div className="wms-projects-toolbar">
            <label className="wms-projects-search-field">
              <Search size={15} />
              <input
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="ابحث بالاسم، الرخصة، المالك أو رقم الملف..."
              />
            </label>

            <div className="wms-projects-filter-row">
              {filterButtons.map(filter => {
                const Icon = filter.icon;
                const isActive = activeFilter === filter.id;
                return (
                  <AccessControl key={filter.id} code={"ARCHIVES_AND_RECORDS_PROJECTSARCHIVE_PROJECTSARCHIVESCREEN_ACTION"} permissionNumber={filter.permissionNumber} name={filter.label} moduleName={"أرشيف المشاريع"} tabName={"أرشيف المشاريع"} type={"action"} rangeStart={281} rangeEnd={290}>
                    <button
                      type="button"
                      onClick={() => setActiveFilter(filter.id)}
                      className={`wms-projects-filter-pill ${isActive ? "wms-projects-filter-pill--active" : ""}`.trim()}
                    >
                      <Icon size={13} />
                      <span>{filter.label}</span>
                      <b>{filter.count}</b>
                    </button>
                  </AccessControl>
                );
              })}
            </div>
          </div>
        </WmsSection>

        <WmsSection
          title="جدول ملفات المشاريع"
          subtitle="عرض مختصر للملفات مع إجراءات المراجعة، التعديل والحذف."
          icon={Layers}
          tone="teal"
          className="wms-projects-table-section"
        >
          {isLoading ? (
            <div className="wms-projects-state-card">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span>جاري إحضار الملفات... يرجى الانتظار</span>
            </div>
          ) : (
            <WmsTable
              className="wms-projects-table"
              columns={columns}
              data={filteredProjects}
              rowKey="id"
              empty={activeFilter !== "all" || searchTerm !== "" ? "لا يوجد أي ملف يطابق بحثك أو الفلتر المحدد." : "مكتبة المشاريع فارغة. يمكنك البدء بإضافة مشاريع جديدة."}
            />
          )}
        </WmsSection>
      </div>

      {isAddModalOpen && (
        <AddReferenceProjectModal
          isOpen={isAddModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
            fetchProjects();
          }}
        />
      )}

      {!!selectedProjectId && (
        <ReferenceDetailsModal
          projectId={selectedProjectId}
          isOpen={!!selectedProjectId}
          onClose={() => {
            setSelectedProjectId(null);
            fetchProjects();
          }}
        />
      )}
    </WmsPage>
  );
}
