import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  Clock,
  Eye,
  FilePenLine,
  FileText,
  Filter,
  Loader2,
  PieChart,
  Play,
  Plus,
  Search,
  Settings,
  Snowflake,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../api/axios";
import AccessControl from "../../components/AccessControl";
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
} from "../../components/design";
import CreateContractModal from "./modelss/CreateContractModal";
import { generateContractPdf } from "./utils/contractExporter";

const contractManagementAccess = {
  code: "PAGES_CONTRACTSMANAGEMENT_CONTRACTSMANAGEMENTSCREEN_ACTION",
  moduleName: "إدارة العقود",
  tabName: "إدارة العقود",
  type: "action",
  rangeStart: 453,
  rangeEnd: 462,
};

const contractManagementActions = {
  create: { ...contractManagementAccess, permissionNumber: 453, name: "إنشاء عقد" },
  contractsTab: { ...contractManagementAccess, permissionNumber: 454, name: "العقود" },
  templatesTab: { ...contractManagementAccess, permissionNumber: 455, name: "نماذج العقود" },
  settingsTab: { ...contractManagementAccess, permissionNumber: 456, name: "الإعدادات" },
  preview: { ...contractManagementAccess, permissionNumber: 457, name: "عرض وطباعة" },
  edit: { ...contractManagementAccess, permissionNumber: 458, name: "تعديل العقد" },
  activate: { ...contractManagementAccess, permissionNumber: 459, name: "تنشيط العقد" },
  freeze: { ...contractManagementAccess, permissionNumber: 460, name: "تجميد العقد" },
  delete: { ...contractManagementAccess, permissionNumber: 461, name: "حذف العقد" },
  confirmFreeze: { ...contractManagementAccess, permissionNumber: 462, name: "تأكيد التجميد" },
};

export default function ContractsManagementScreen() {
  const [activeTab, setActiveTab] = useState("contracts");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFreezeModalOpen, setIsFreezeModalOpen] = useState(false);
  const [contractToFreeze, setContractToFreeze] = useState(null);
  const [freezeReason, setFreezeReason] = useState("");
  const [isCreateContractOpen, setIsCreateContractOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const queryClient = useQueryClient();

  const {
    data: contractsData = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["advanced-contracts"],
    queryFn: async () => {
      const response = await api.get("/contracts-management");
      return response.data.data || response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/contracts-management/${id}`),
    onSuccess: () => {
      toast.success("تم حذف العقد بنجاح");
      queryClient.invalidateQueries(["advanced-contracts"]);
    },
    onError: () => toast.error("حدث خطأ أثناء الحذف"),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status, reason }) => {
      return await api.patch(`/contracts-management/${id}/status`, {
        status,
        freezeReason: reason,
      });
    },
    onSuccess: (data, variables) => {
      const action = variables.status === "مجمد" ? "تجميد" : "تحديث حالة";
      toast.success(`تم ${action} العقد بنجاح`);
      queryClient.invalidateQueries(["advanced-contracts"]);
      setIsFreezeModalOpen(false);
      setFreezeReason("");
      setContractToFreeze(null);
    },
    onError: () => toast.error("حدث خطأ أثناء تحديث حالة العقد"),
  });

  const filteredContracts = useMemo(() => {
    if (!Array.isArray(contractsData)) return [];
    if (!searchQuery.trim()) return contractsData;

    const lowerQuery = searchQuery.trim().toLowerCase();
    return contractsData.filter((contract) => {
      return (
        contract.code?.toLowerCase().includes(lowerQuery) ||
        contract.name?.toLowerCase().includes(lowerQuery) ||
        contract.partyB?.toLowerCase().includes(lowerQuery) ||
        contract.partyBDetails?.representant?.toLowerCase().includes(lowerQuery)
      );
    });
  }, [contractsData, searchQuery]);

  const stats = useMemo(() => {
    if (!Array.isArray(contractsData)) {
      return { total: 0, active: 0, draft: 0, frozen: 0, completed: 0 };
    }

    return {
      total: contractsData.length,
      active: contractsData.filter((contract) => contract.status === "نشط" || contract.status === "active").length,
      draft: contractsData.filter((contract) => contract.status === "مسودة" || contract.status === "draft").length,
      frozen: contractsData.filter((contract) => contract.status === "مجمد" || contract.status === "frozen").length,
      completed: contractsData.filter((contract) => contract.status === "مكتمل" || contract.status === "completed").length,
    };
  }, [contractsData]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("ar-SA", {
      style: "currency",
      currency: "SAR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "نشط":
        return <WmsBadge tone="green">نشط</WmsBadge>;
      case "draft":
      case "مسودة":
        return <WmsBadge tone="light">مسودة</WmsBadge>;
      case "completed":
      case "مكتمل":
        return <WmsBadge tone="teal">مكتمل</WmsBadge>;
      case "frozen":
      case "مجمد":
        return <WmsBadge tone="gold">مجمد</WmsBadge>;
      default:
        return <WmsBadge tone="light">{status || "غير محدد"}</WmsBadge>;
    }
  };

  const handleCreateNew = () => {
    setSelectedContract(null);
    setIsCreateContractOpen(true);
  };

  const handleEditContract = (contract) => {
    try {
      setSelectedContract({ ...contract });
      setIsCreateContractOpen(true);
    } catch (error) {
      console.error("Contract edit failed:", error);
      toast.error("تعذر فتح نافذة التعديل");
    }
  };

  const handlePreviewContract = (contract) => {
    try {
      generateContractPdf(contract);
    } catch (error) {
      console.error("Contract preview failed:", error);
      toast.error("تعذر فتح معاينة العقد");
    }
  };

  const handleFreezeClick = (contract) => {
    setContractToFreeze(contract);
    setFreezeReason("");
    setIsFreezeModalOpen(true);
  };

  const handleStatusChange = (contract, newStatus) => {
    statusMutation.mutate({ id: contract.id, status: newStatus });
  };

  const handleDeleteContract = (contract) => {
    if (window.confirm("حذف العقد؟")) {
      deleteMutation.mutate(contract.id);
    }
  };

  const tableColumns = [
    {
      header: "رقم العقد",
      key: "code",
      render: (contract) => <span className="wms-contracts-code">{contract.code || "—"}</span>,
    },
    {
      header: "اسم المشروع",
      key: "name",
      render: (contract) => {
        const isFrozen = contract.status === "مجمد" || contract.status === "frozen";
        return (
          <div className="wms-contracts-project-cell">
            <strong>{contract.name || "بدون اسم"}</strong>
            {isFrozen && contract.projectDetails?.freezeReason ? (
              <small>سبب التجميد: {contract.projectDetails.freezeReason}</small>
            ) : null}
          </div>
        );
      },
    },
    {
      header: "العميل",
      key: "partyB",
      render: (contract) => contract.partyBDetails?.representant || contract.partyB || "غير محدد",
    },
    {
      header: "النوع",
      key: "type",
      render: (contract) => <WmsBadge tone="light">{contract.type || "غير محدد"}</WmsBadge>,
    },
    {
      header: "القيمة",
      key: "contractValue",
      render: (contract) => <span className="wms-contracts-value">{formatCurrency(contract.contractValue)}</span>,
    },
    {
      header: "الحالة",
      key: "status",
      render: (contract) => getStatusBadge(contract.status),
    },
    {
      header: "إجراءات",
      key: "actions",
      render: (contract) => {
        const isFrozen = contract.status === "مجمد" || contract.status === "frozen";
        return (
          <div className="wms-contracts-row-actions">
            <AccessControl {...contractManagementActions.preview}>
              <WmsActionButton size="sm" variant="light" icon={Eye} onClick={() => handlePreviewContract(contract)}>
                عرض
              </WmsActionButton>
            </AccessControl>

            {!isFrozen ? (
              <AccessControl {...contractManagementActions.edit}>
                <WmsActionButton size="sm" variant="gold" icon={FilePenLine} onClick={() => handleEditContract(contract)}>
                  تعديل
                </WmsActionButton>
              </AccessControl>
            ) : (
              <AccessControl {...contractManagementActions.activate}>
                <WmsActionButton size="sm" variant="teal" icon={Play} onClick={() => handleStatusChange(contract, "نشط")}>
                  تنشيط
                </WmsActionButton>
              </AccessControl>
            )}

            {!isFrozen ? (
              <AccessControl {...contractManagementActions.freeze}>
                <WmsActionButton size="sm" variant="light" icon={Snowflake} onClick={() => handleFreezeClick(contract)}>
                  تجميد
                </WmsActionButton>
              </AccessControl>
            ) : null}

            <AccessControl {...contractManagementActions.delete}>
              <WmsActionButton size="sm" variant="danger" icon={Trash2} onClick={() => handleDeleteContract(contract)}>
                حذف
              </WmsActionButton>
            </AccessControl>
          </div>
        );
      },
    },
  ];

  const renderTabContent = () => {
    if (activeTab === "templates") {
      return (
        <WmsSection
          title="نماذج العقود"
          subtitle="مكتبة نماذج العقود الجاهزة للاستخدام عند إنشاء أو تعديل العقود."
          icon={BookOpen}
          tone="gold"
        >
          <WmsCard title="مكتبة النماذج" subtitle="استخدم زر إنشاء عقد لاختيار النموذج المناسب عند إضافة أو تعديل العقد." icon={BookOpen} tone="gold">
            <p className="wms-contracts-empty-note">لا توجد نماذج إضافية معروضة حالياً. يمكن استخدام زر إنشاء عقد لاختيار النموذج المناسب.</p>
          </WmsCard>
        </WmsSection>
      );
    }

    if (activeTab === "settings") {
      return (
        <WmsSection
          title="إعدادات العقود"
          subtitle="خيارات إعدادات العقود والقوالب وسير الاعتماد."
          icon={Settings}
          tone="blue"
        >
          <WmsCard title="إعدادات تشغيلية" subtitle="القواعد، الصلاحيات، وحالات العقود مرتبطة حالياً بالإجراءات الموجودة في الجدول." icon={Settings} tone="blue">
            <p className="wms-contracts-empty-note">تم الحفاظ على الصلاحيات الحالية لكل إجراء داخل الصفحة.</p>
          </WmsCard>
        </WmsSection>
      );
    }

    return (
      <WmsSection
        title="سجل العقود"
        subtitle="بحث سريع وجدول موحد لإدارة العقود، التعديل، الطباعة، التجميد والتنشيط."
        icon={FileText}
        tone="teal"
        actions={<WmsBadge tone="light">{filteredContracts.length} نتيجة</WmsBadge>}
        bodyClassName="wms-contracts-table-section"
      >
        <div className="wms-contracts-toolbar">
          <label className="wms-contracts-search" aria-label="بحث في العقود">
            <Search className="h-4 w-4" />
            <input
              type="text"
              placeholder="ابحث برقم العقد، اسم المشروع أو العميل..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>
          <WmsBadge tone="gold">النتائج: {filteredContracts.length}</WmsBadge>
        </div>

        {isLoading ? (
          <div className="wms-contracts-state">
            <Loader2 className="h-7 w-7 animate-spin" />
            <span>جاري تحميل العقود...</span>
          </div>
        ) : isError ? (
          <div className="wms-contracts-state wms-contracts-state--error">
            <AlertCircle className="h-8 w-8" />
            <span>فشل الاتصال بالخادم</span>
          </div>
        ) : (
          <WmsTable columns={tableColumns} data={filteredContracts} rowKey="id" empty="لا توجد عقود" />
        )}
      </WmsSection>
    );
  };

  return (
    <WmsPage className="wms-contracts-management-compact h-full overflow-y-auto custom-scrollbar" dir="rtl">
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={FilePenLine}
          eyebrow="مركز العقود"
          title="إدارة العقود"
          subtitle="مركز موحد لمتابعة العقود القانونية والمالية مع البحث، الطباعة، التعديل، التجميد والتنشيط ضمن واجهة مدمجة وواضحة."
          screenCode="CM-453"
          actions={
            <AccessControl {...contractManagementActions.create}>
              <WmsActionButton icon={Plus} variant="primary" onClick={handleCreateNew}>
                إنشاء عقد
              </WmsActionButton>
            </AccessControl>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي العقود" value={stats.total} icon={PieChart} tone="blue" trendLabel="كل العقود المسجلة" />
          <WmsStatCard label="العقود النشطة" value={stats.active} icon={CheckCircle} tone="green" trendLabel="جاهزة للتنفيذ" />
          <WmsStatCard label="المسودات" value={stats.draft} icon={Clock} tone="gold" trendLabel="تحتاج مراجعة" />
          <WmsStatCard label="العقود المجمدة" value={stats.frozen} icon={Snowflake} tone="teal" trendLabel={`${stats.completed} مكتملة`} />
        </div>

        <div className="wms-contracts-tabs wms-ds-tabs" role="tablist" aria-label="تبويبات إدارة العقود">
          <AccessControl {...contractManagementActions.contractsTab}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "contracts"}
              onClick={() => setActiveTab("contracts")}
              className={`wms-ds-tab ${activeTab === "contracts" ? "wms-ds-tab--active" : ""}`.trim()}
            >
              <FileText className="h-4 w-4" />
              <span>العقود</span>
              <small>{contractsData.length}</small>
            </button>
          </AccessControl>
          <AccessControl {...contractManagementActions.templatesTab}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "templates"}
              onClick={() => setActiveTab("templates")}
              className={`wms-ds-tab ${activeTab === "templates" ? "wms-ds-tab--active" : ""}`.trim()}
            >
              <BookOpen className="h-4 w-4" />
              <span>نماذج العقود</span>
            </button>
          </AccessControl>
          <AccessControl {...contractManagementActions.settingsTab}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
              className={`wms-ds-tab ${activeTab === "settings" ? "wms-ds-tab--active" : ""}`.trim()}
            >
              <Settings className="h-4 w-4" />
              <span>الإعدادات</span>
            </button>
          </AccessControl>
        </div>

        <WmsCard className="wms-contracts-filter-note" tone="gold">
          <div className="wms-contracts-filter-note__content">
            <Filter className="h-4 w-4" />
            <span>الواجهة الجديدة أكثر ضغطاً وتعرض الجدول والإجراءات الأساسية بدون الهيدر الداكن القديم أو المساحات الكبيرة.</span>
          </div>
        </WmsCard>

        {renderTabContent()}
      </div>

      <WmsModal
        open={isFreezeModalOpen}
        onClose={() => {
          setIsFreezeModalOpen(false);
          setFreezeReason("");
        }}
        title="تجميد العقد"
        subtitle={`يرجى إدخال سبب تجميد عقد ${contractToFreeze?.name || ""} للرجوع إليه لاحقاً.`}
        icon={Snowflake}
        className="wms-contracts-freeze-modal"
        footer={
          <div className="wms-contracts-modal-actions">
            <WmsActionButton
              variant="light"
              onClick={() => {
                setIsFreezeModalOpen(false);
                setFreezeReason("");
              }}
            >
              إلغاء
            </WmsActionButton>
            <AccessControl {...contractManagementActions.confirmFreeze}>
              <WmsActionButton
                variant="primary"
                icon={Snowflake}
                disabled={!freezeReason.trim() || statusMutation.isPending || !contractToFreeze?.id}
                loading={statusMutation.isPending}
                onClick={() =>
                  statusMutation.mutate({
                    id: contractToFreeze.id,
                    status: "مجمد",
                    reason: freezeReason,
                  })
                }
              >
                تأكيد التجميد
              </WmsActionButton>
            </AccessControl>
          </div>
        }
      >
        <textarea
          value={freezeReason}
          onChange={(event) => setFreezeReason(event.target.value)}
          placeholder="مثال: بناءً على طلب المالك بتعليق الأعمال..."
          className="wms-contracts-freeze-textarea"
          autoFocus
        />
      </WmsModal>

      {isCreateContractOpen ? (
        <CreateContractModal
          initialData={selectedContract}
          onCancel={() => {
            setIsCreateContractOpen(false);
            setSelectedContract(null);
          }}
          onSave={() => {
            queryClient.invalidateQueries(["advanced-contracts"]);
            setIsCreateContractOpen(false);
            setSelectedContract(null);
          }}
        />
      ) : null}
    </WmsPage>
  );
}
