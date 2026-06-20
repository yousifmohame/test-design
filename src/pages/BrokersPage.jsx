import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  Banknote,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe,
  Handshake,
  Loader2,
  Paperclip,
  Phone,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";

import api from "../api/axios";
import AccessControl from "../components/AccessControl";
import { AddPersonModal } from "../components/AddPersonModal";
import { usePrivacy } from "../context/PrivacyContext";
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
} from "../components/design";

const brokersAccess = {
  code: "PAGES_BROKERSPAGE_ACTION",
  moduleName: "الوسطاء",
  tabName: "الوسطاء",
  type: "action",
  rangeStart: 344,
  rangeEnd: 354,
};

const safeText = (val) => {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "object") {
    return val.ar || val.name || val.en || JSON.stringify(val);
  }
  return String(val);
};

const getPaymentMethodsLabel = (transferMethod) => {
  if (!transferMethod) return "—";
  if (Array.isArray(transferMethod)) {
    return transferMethod.filter(Boolean).join(" + ") || "—";
  }
  if (typeof transferMethod === "string") {
    const trimmed = transferMethod.trim();
    if (!trimmed || trimmed === "[]" || trimmed === "{}") return "—";
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean).join(" + ") || "—";
      }
      if (parsed && typeof parsed === "object") {
        const values = Object.values(parsed).filter(Boolean);
        return values.join(" + ") || "—";
      }
    } catch (error) {
      return trimmed;
    }
    return trimmed;
  }
  return String(transferMethod);
};

const formatTransferDetails = (details) => {
  if (!details || typeof details !== "object") return "—";
  const labels = {
    cashNote: "ملاحظة نقدية",
    bankName: "اسم البنك",
    accountNumber: "رقم الحساب",
    iban: "IBAN",
    transferNote: "ملاحظة التحويل",
  };
  const parts = Object.entries(details)
    .filter(([, value]) => value !== "" && value !== null && value !== undefined && value !== false)
    .map(([key, value]) => `${labels[key] || key}: ${value}`);
  return parts.length ? parts.join(" + ") : "—";
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("ar-SA");
};

const getAttachments = (person) => (Array.isArray(person?.attachments) ? person.attachments : []);

const DataCard = ({ label, value, icon: Icon, tone = "light", dir = "rtl" }) => (
  <WmsCard className="wms-brokers-data-card">
    <div className="wms-brokers-data-card__head">
      <span>{label}</span>
      {Icon ? <Icon className={`wms-brokers-data-card__icon wms-brokers-data-card__icon--${tone}`} /> : null}
    </div>
    <div className="wms-brokers-data-card__value" dir={dir} title={safeText(value)}>
      {safeText(value)}
    </div>
  </WmsCard>
);

const EmptyBlock = ({ icon: Icon = Archive, text }) => (
  <div className="wms-brokers-empty">
    <Icon className="h-8 w-8" />
    <span>{text}</span>
  </div>
);

const SimpleTable = ({ columns, rows, emptyText, renderRow }) => {
  const safeRows = Array.isArray(rows) ? rows : [];

  return (
    <div className="wms-brokers-simple-table">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {safeRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{emptyText}</td>
            </tr>
          ) : (
            safeRows.map(renderRow)
          )}
        </tbody>
      </table>
    </div>
  );
};

export default function BrokersPage() {
  const queryClient = useQueryClient();
  const { maskAmount } = usePrivacy();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterAgreement, setFilterAgreement] = useState("all");
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [activeTab, setActiveTab] = useState("data");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editingPerson, setEditingPerson] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const { data: brokersList = [], isLoading } = useQuery({
    queryKey: ["brokers-directory"],
    queryFn: async () => {
      const res = await api.get("/persons");
      const allPersons = res.data?.data || [];
      return allPersons.filter((p) => p.role === "وسيط" || p.role === "وسيط المكتب الهندسي");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/persons/${id}`),
    onSuccess: () => {
      toast.success("تم الحذف بنجاح");
      queryClient.invalidateQueries(["brokers-directory"]);
      if (selectedPerson) setSelectedPerson(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || "حدث خطأ"),
  });

  const removeAttachmentMutation = useMutation({
    mutationFn: async ({ id, fileUrl }) => {
      const res = await api.put(`/persons/${id}/attachments/remove`, { fileUrl });
      return res.data;
    },
    onSuccess: (res) => {
      toast.success("تم حذف المرفق بنجاح");
      queryClient.invalidateQueries(["brokers-directory"]);
      if (selectedPerson) {
        setSelectedPerson((prev) => ({
          ...prev,
          attachments: res.data?.attachments || prev.attachments,
        }));
      }
    },
  });

  const filteredData = useMemo(
    () =>
      brokersList.filter((p) => {
        const name = safeText(p.name);
        const phone = safeText(p.phone);
        const matchSearch = !searchQuery || name.includes(searchQuery) || phone.includes(searchQuery);
        const matchAgreement = filterAgreement === "all" || p.agreementType === filterAgreement;
        return matchSearch && matchAgreement;
      }),
    [brokersList, searchQuery, filterAgreement]
  );

  const stats = useMemo(
    () => ({
      total: brokersList.length,
      filtered: filteredData.length,
      percentage: brokersList.filter((person) => person.agreementType === "نسبة").length,
      fixed: brokersList.filter((person) => person.agreementType === "مبلغ ثابت").length,
    }),
    [brokersList, filteredData]
  );

  const closePreview = () => {
    if (previewData) URL.revokeObjectURL(previewData.url);
    setPreviewData(null);
  };

  const handleViewAttachment = async (event, attachmentUrl) => {
    event.stopPropagation();
    if (!attachmentUrl) return;
    setIsPreviewLoading(true);
    try {
      const response = await api.get(attachmentUrl, { responseType: "blob" });
      const contentType = response.headers["content-type"];
      setPreviewData({
        url: URL.createObjectURL(response.data),
        isPdf: contentType?.includes("pdf") || attachmentUrl.toLowerCase().endsWith(".pdf"),
      });
    } catch (error) {
      toast.error("فشل في تحميل المرفق.");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const openAddModal = () => {
    setModalMode("add");
    setEditingPerson(null);
    setIsAddOpen(true);
  };

  const openEditModal = (person) => {
    setModalMode("edit");
    setEditingPerson(person);
    setIsAddOpen(true);
  };

  const tabs = [
    { id: "data", label: "بيانات الوسيط", icon: User },
    { id: "transactions", label: "المعاملات", icon: FileText },
    { id: "settlements", label: "التسويات", icon: Handshake },
    { id: "collections", label: "التحصيلات", icon: Wallet },
    { id: "disbursements", label: "المنصرفات", icon: Receipt },
    { id: "attachments", label: "المرفقات", icon: Paperclip },
  ];

  const columns = [
    {
      key: "name",
      header: "اسم الوسيط",
      render: (row) => (
        <div className="wms-brokers-person-cell">
          <span className="wms-brokers-person-cell__icon">
            <User className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="wms-brokers-person-cell__name">{safeText(row.name)}</div>
            {row.role === "وسيط المكتب الهندسي" ? <WmsBadge tone="teal">مكتب هندسي</WmsBadge> : null}
          </div>
        </div>
      ),
    },
    { key: "phone", header: "الجوال", render: (row) => <span dir="ltr">{safeText(row.phone)}</span> },
    {
      key: "agreementType",
      header: "نوع الاتفاق",
      render: (row) => <WmsBadge tone="gold">{safeText(row.agreementType)}</WmsBadge>,
    },
    {
      key: "transferMethod",
      header: "طرق الدفع",
      render: (row) => <span className="wms-brokers-muted-cell">{getPaymentMethodsLabel(row.transferMethod)}</span>,
    },
    {
      key: "actions",
      header: "إجراءات",
      render: (row) => (
        <div className="wms-brokers-row-actions">
          <AccessControl permissionNumber={349} name="عرض التفاصيل" {...brokersAccess}>
            <button
              type="button"
              className="wms-brokers-mini-action wms-brokers-mini-action--teal"
              onClick={() => {
                setSelectedPerson(row);
                setActiveTab("data");
              }}
            >
              <Eye className="h-3 w-3" />
              عرض
            </button>
          </AccessControl>

          <AccessControl permissionNumber={350} name="تعديل" {...brokersAccess}>
            <button type="button" className="wms-brokers-mini-action wms-brokers-mini-action--gold" onClick={() => openEditModal(row)}>
              <Edit3 className="h-3 w-3" />
              تعديل
            </button>
          </AccessControl>

          <AccessControl permissionNumber={351} name="حذف" {...brokersAccess}>
            <button
              type="button"
              className="wms-brokers-mini-action wms-brokers-mini-action--rose"
              onClick={() => {
                if (window.confirm("متأكد من حذف الوسيط؟")) {
                  deleteMutation.mutate(row.id);
                }
              }}
            >
              <Trash2 className="h-3 w-3" />
              حذف
            </button>
          </AccessControl>
        </div>
      ),
    },
  ];

  return (
    <>
      <WmsPage className="wms-brokers-compact">
        <div className="wms-ds-stack">
          <WmsPageHero
            icon={Handshake}
            eyebrow="دليل الوسطاء والمسوقين"
            title="سجل الوسطاء والمسوقين"
            subtitle={`${filteredData.length} نتيجة معروضة من أصل ${brokersList.length} وسيط مسجل في النظام.`}
            screenCode="BROKERS"
            actions={
              <>
                <AccessControl permissionNumber={344} name="رجوع" {...brokersAccess}>
                  <WmsActionButton icon={ChevronRight} variant="light" onClick={() => window.history.back()}>
                    رجوع
                  </WmsActionButton>
                </AccessControl>
                <AccessControl permissionNumber={345} name="تسجيل وسيط جديد" {...brokersAccess}>
                  <WmsActionButton icon={Plus} variant="gold" onClick={openAddModal}>
                    وسيط جديد
                  </WmsActionButton>
                </AccessControl>
              </>
            }
          />

          <div className="wms-ds-grid wms-ds-grid--4">
            <WmsStatCard icon={Handshake} label="إجمالي الوسطاء" value={stats.total} tone="blue" />
            <WmsStatCard icon={Search} label="نتائج البحث" value={stats.filtered} tone="teal" />
            <WmsStatCard icon={Wallet} label="اتفاق نسبة" value={stats.percentage} tone="gold" />
            <WmsStatCard icon={Banknote} label="مبلغ ثابت" value={stats.fixed} tone="green" />
          </div>

          <WmsSection icon={Search} title="البحث والتصفية" subtitle="فلترة الوسطاء حسب الاسم أو الجوال أو نوع الاتفاق المالي." tone="gold">
            <div className="wms-brokers-filters">
              <label className="wms-brokers-search-field">
                <Search className="h-4 w-4" />
                <input
                  type="text"
                  placeholder="بحث بالاسم أو الجوال..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>

              <div className="wms-brokers-filter-buttons" aria-label="نوع الاتفاق المالي">
                <span>نوع الاتفاق المالي</span>
                <AccessControl permissionNumber={346} name="الكل" {...brokersAccess}>
                  <button type="button" className={filterAgreement === "all" ? "is-active" : ""} onClick={() => setFilterAgreement("all")}>
                    الكل
                  </button>
                </AccessControl>
                <AccessControl permissionNumber={347} name="نسبة مئوية" {...brokersAccess}>
                  <button type="button" className={filterAgreement === "نسبة" ? "is-active" : ""} onClick={() => setFilterAgreement("نسبة")}>
                    نسبة مئوية
                  </button>
                </AccessControl>
                <AccessControl permissionNumber={348} name="مبلغ ثابت" {...brokersAccess}>
                  <button type="button" className={filterAgreement === "مبلغ ثابت" ? "is-active" : ""} onClick={() => setFilterAgreement("مبلغ ثابت")}>
                    مبلغ ثابت
                  </button>
                </AccessControl>
              </div>
            </div>
          </WmsSection>

          <WmsSection icon={FileText} title="قائمة الوسطاء" subtitle="عرض مختصر للوسطاء مع إمكانية فتح التفاصيل أو التعديل أو الحذف." tone="blue">
            {isLoading ? (
              <div className="wms-brokers-loading">
                <Loader2 className="h-7 w-7 animate-spin" />
                <span>جاري تحميل الوسطاء...</span>
              </div>
            ) : (
              <WmsTable
                className="wms-brokers-table"
                columns={columns}
                data={filteredData}
                empty={<EmptyBlock text="لا يوجد وسطاء مطابقون للفلاتر الحالية" />}
              />
            )}
          </WmsSection>
        </div>
      </WmsPage>

      {isAddOpen ? (
        <AddPersonModal type="وسيط" mode={modalMode} personData={editingPerson} onClose={() => setIsAddOpen(false)} />
      ) : null}

      {selectedPerson ? (
        <WmsModal
          open
          icon={User}
          title={safeText(selectedPerson.name)}
          subtitle={`ملف الوسيط · ${safeText(selectedPerson.phone)}`}
          onClose={() => setSelectedPerson(null)}
          className="wms-brokers-modal"
        >
          <div className="wms-brokers-tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? "is-active" : ""}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "data" ? (
            <div className="wms-brokers-modal-grid">
              <DataCard label="رقم الجوال" value={selectedPerson.phone} icon={Phone} tone="teal" dir="ltr" />
              <DataCard label="نوع الاتفاق" value={selectedPerson.agreementType} icon={Handshake} tone="gold" />
              <DataCard label="الدولة" value={selectedPerson.country || "غير محدد"} icon={Globe} tone="green" />
              <DataCard label="رقم الهوية" value={selectedPerson.idNumber || "غير محدد"} icon={ShieldCheck} tone="blue" dir="ltr" />

              <WmsCard className="wms-brokers-wide-card">
                <div className="wms-brokers-card-title">
                  <Banknote className="h-4 w-4" />
                  طرق الدفع والاستلام المفضلة
                </div>
                <div className="wms-brokers-card-value">{getPaymentMethodsLabel(selectedPerson.transferMethod)}</div>
                {formatTransferDetails(selectedPerson.transferDetails) !== "—" ? (
                  <p className="wms-brokers-note">{formatTransferDetails(selectedPerson.transferDetails)}</p>
                ) : null}
              </WmsCard>

              <WmsCard className="wms-brokers-wide-card">
                <div className="wms-brokers-card-title">ملاحظات مسجلة</div>
                <p className="wms-brokers-note">{selectedPerson.notes || "لا توجد ملاحظات."}</p>
              </WmsCard>
            </div>
          ) : null}

          {activeTab === "transactions" ? (
            <SimpleTable
              columns={["المرجع", "النوع", "الدور", "الأتعاب", "التاريخ"]}
              emptyText="لا توجد معاملات مرتبطة"
              rows={selectedPerson.brokeredTransactions}
              renderRow={(tx) => (
                <tr key={tx.id}>
                  <td>{tx.transactionCode}</td>
                  <td>{tx.category || "عامة"}</td>
                  <td>مسوق أساسي</td>
                  <td>—</td>
                  <td>{formatDate(tx.createdAt)}</td>
                </tr>
              )}
            />
          ) : null}

          {activeTab === "settlements" ? (
            <SimpleTable
              columns={["التاريخ", "المبلغ", "المصدر", "الحالة"]}
              emptyText="لا توجد تسويات مالية"
              rows={selectedPerson.settlementsTarget}
              renderRow={(settlement) => (
                <tr key={settlement.id}>
                  <td>{formatDate(settlement.createdAt)}</td>
                  <td>{maskAmount ? maskAmount(settlement.amount) : `${Number(settlement.amount || 0).toLocaleString()} ر.س`}</td>
                  <td>{settlement.source || "—"}</td>
                  <td><WmsBadge tone="green">{settlement.status || "—"}</WmsBadge></td>
                </tr>
              )}
            />
          ) : null}

          {activeTab === "collections" ? (
            <SimpleTable
              columns={["التاريخ", "المبلغ", "المرجع", "الطريقة"]}
              emptyText="لا توجد تحصيلات مسجلة"
              rows={selectedPerson.paymentsCollected}
              renderRow={(payment) => (
                <tr key={payment.id}>
                  <td>{formatDate(payment.date)}</td>
                  <td>{maskAmount ? maskAmount(payment.amount) : `${Number(payment.amount || 0).toLocaleString()} ر.س`}</td>
                  <td>{payment.periodRef || "—"}</td>
                  <td>{payment.method || "—"}</td>
                </tr>
              )}
            />
          ) : null}

          {activeTab === "disbursements" ? (
            <SimpleTable
              columns={["التاريخ", "المبلغ", "السبب/النوع", "ملاحظات"]}
              emptyText="لا توجد منصرفات أو سلف"
              rows={selectedPerson.disbursements}
              renderRow={(item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>{maskAmount ? maskAmount(item.amount) : `${Number(item.amount || 0).toLocaleString()} ر.س`}</td>
                  <td>{item.type || "—"}</td>
                  <td>{item.notes || "—"}</td>
                </tr>
              )}
            />
          ) : null}

          {activeTab === "attachments" ? (
            <div className="wms-brokers-attachments">
              {getAttachments(selectedPerson).length === 0 ? (
                <EmptyBlock icon={Paperclip} text="لا توجد مرفقات محفوظة" />
              ) : (
                getAttachments(selectedPerson).map((file, index) => (
                  <WmsCard key={`${file.url || file.name}-${index}`} className="wms-brokers-attachment-card">
                    <div className="wms-brokers-attachment-card__icon">
                      <FileText className="h-5 w-5" />
                    </div>
                    <span title={file.name}>{file.name}</span>
                    <div className="wms-brokers-attachment-card__actions">
                      <AccessControl permissionNumber={353} name="معاينة" {...brokersAccess}>
                        <button type="button" onClick={(event) => handleViewAttachment(event, file.url)}>
                          معاينة
                        </button>
                      </AccessControl>
                      <AccessControl permissionNumber={354} name="حذف" {...brokersAccess}>
                        <button
                          type="button"
                          className="is-danger"
                          onClick={() => {
                            if (window.confirm("هل تريد حذف المرفق؟")) {
                              removeAttachmentMutation.mutate({ id: selectedPerson.id, fileUrl: file.url });
                            }
                          }}
                        >
                          حذف
                        </button>
                      </AccessControl>
                    </div>
                  </WmsCard>
                ))
              )}
            </div>
          ) : null}
        </WmsModal>
      ) : null}

      {isPreviewLoading ? (
        <div className="wms-brokers-preview-loading">
          <div>
            <Loader2 className="h-7 w-7 animate-spin" />
            <p>جاري تحميل المرفق...</p>
          </div>
        </div>
      ) : null}

      {previewData ? (
        <WmsModal open icon={Eye} title="معاينة المستند" subtitle="يمكنك عرض الملف أو تحميله من هذه النافذة." onClose={closePreview} className="wms-brokers-preview-modal">
          <div className="wms-brokers-preview-actions">
            <a href={previewData.url} download>
              <Download className="h-4 w-4" />
              تحميل
            </a>
            <button type="button" onClick={closePreview}>
              <X className="h-4 w-4" />
              إغلاق
            </button>
          </div>
          <div className="wms-brokers-preview-frame">
            {previewData.isPdf ? (
              <iframe src={previewData.url} title="PDF Preview" />
            ) : (
              <img src={previewData.url} alt="مرفق" />
            )}
          </div>
        </WmsModal>
      ) : null}
    </>
  );
}
