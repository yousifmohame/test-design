import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  XCircle,
  CheckCircle2,
  FileText,
  UserCheck,
  Loader2,
  Clock,
  ShieldAlert,
  FileSearch,
  User,
  Link as LinkIcon,
  ShieldCheck,
  History,
  ExternalLink,
  Hash,
} from "lucide-react";
import api from "../../api/axios";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import FileViewerModal from "../FilesExplorer/modals/FileViewerModal";
import { getFullUrl } from "../../utils/urlUtils";
import AccessControl from "../../components/AccessControl";
import {
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsCard,
  WmsStatCard,
  WmsActionButton,
  WmsBadge,
} from "../../components/design";

const PERMISSION_CODE = "PAGES_OPERATIONSSUPERVISOR_OPERATIONSSUPERVISORSCREEN_ACTION";
const PERMISSION_META = {
  moduleName: "مشرف العمليات",
  tabName: "مشرف العمليات",
  type: "action",
  rangeStart: 824,
  rangeEnd: 829,
};

const formatDate = (value, withTime = false) => {
  if (!value) return "غير محدد";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "غير محدد";
  return withTime ? date.toLocaleString("ar-SA") : date.toLocaleDateString("ar-SA");
};

export default function OperationsSupervisorScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewingFile, setViewingFile] = useState(null);

  const { data: pendingDocs = [], isLoading } = useQuery({
    queryKey: ["pending-approvals"],
    queryFn: async () => {
      const res = await api.get("/documentation/pending");
      return res.data.data;
    },
  });

  const handleApprove = async () => {
    if (!selectedDoc) return;
    setIsProcessing(true);
    const toastId = toast.loading("جاري اعتماد المستند...");
    try {
      await api.put(`/documentation/${selectedDoc.id}/final-approve`);
      toast.success("تم اعتماد المستند وأصبح سارياً ✅", { id: toastId });
      setSelectedDoc(null);
      queryClient.invalidateQueries(["pending-approvals"]);
      queryClient.invalidateQueries(["documentation-logs"]);
    } catch (error) {
      toast.error("فشل في اعتماد المستند", { id: toastId });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedDoc) return;
    if (!rejectReason.trim()) return toast.error("يرجى كتابة سبب الرفض");

    setIsProcessing(true);
    const toastId = toast.loading("جاري رفض المستند...");
    try {
      await api.put(`/documentation/${selectedDoc.id}/reject`, {
        reason: rejectReason,
      });
      toast.success("تم رفض المستند بنجاح ❌", { id: toastId });
      setSelectedDoc(null);
      setShowRejectInput(false);
      setRejectReason("");
      queryClient.invalidateQueries(["pending-approvals"]);
      queryClient.invalidateQueries(["documentation-logs"]);
    } catch (error) {
      toast.error("فشل في رفض المستند", { id: toastId });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleViewFile = (doc) => {
    const extension = doc.fileUrl ? doc.fileUrl.split(".").pop().toLowerCase() : "";
    setViewingFile({
      url: getFullUrl(doc.fileUrl),
      name: doc.name,
      extension,
      size: 0,
    });
  };

  const heroActions = (
    <>
      <WmsBadge tone="gold">
        <Clock className="h-3.5 w-3.5" /> {pendingDocs.length} طلبات معلقة
      </WmsBadge>
      <WmsBadge tone="light">
        <User className="h-3.5 w-3.5" /> {user?.name || "مدير النظام"}
      </WmsBadge>
    </>
  );

  return (
    <WmsPage className="wms-ops-compact" dir="rtl">
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          title="مشرف العمليات والاعتمادات"
          subtitle="مراجعة المستندات المعلقة واتخاذ قرار الاعتماد أو الرفض قبل تفعيلها النهائي."
          eyebrow="مركز الاعتماد النهائي"
          screenCode="18"
          icon={UserCheck}
          actions={heroActions}
        />

        <div className="wms-ops-stats-grid">
          <WmsStatCard
            label="طلبات معلقة"
            value={pendingDocs.length}
            icon={ShieldAlert}
            tone="gold"
            trendLabel="تحتاج إلى قرار"
          />
          <WmsStatCard
            label="المستند المحدد"
            value={selectedDoc ? "جاهز" : "لا يوجد"}
            icon={FileSearch}
            tone={selectedDoc ? "teal" : "blue"}
            trendLabel={selectedDoc ? selectedDoc.serialNumber : "اختر مستنداً من القائمة"}
          />
          <WmsStatCard
            label="حالة الصندوق"
            value={isLoading ? "تحميل" : pendingDocs.length ? "نشط" : "فارغ"}
            icon={CheckCircle2}
            tone={pendingDocs.length ? "rose" : "green"}
            trendLabel={pendingDocs.length ? "يوجد عمل مطلوب" : "لا توجد مهام معلقة"}
          />
        </div>

        <div className="wms-ops-layout">
          <WmsSection
            title="بانتظار قرارك"
            subtitle="قائمة المستندات التي تحتاج إلى اعتماد نهائي."
            icon={ShieldAlert}
            tone="gold"
            className="wms-ops-queue-section"
            bodyClassName="wms-ops-queue-body"
          >
            {isLoading ? (
              <div className="wms-ops-state-card">
                <Loader2 className="h-6 w-6 animate-spin" />
                <strong>جاري تحميل الطلبات...</strong>
              </div>
            ) : pendingDocs.length === 0 ? (
              <div className="wms-ops-state-card wms-ops-state-card--success">
                <CheckCircle2 className="h-9 w-9" />
                <strong>صندوق الاعتمادات فارغ</strong>
                <span>عمل رائع! تم إنجاز كافة المهام.</span>
              </div>
            ) : (
              <div className="wms-ops-request-list">
                {pendingDocs.map((doc) => (
                  <AccessControl
                    key={doc.id}
                    code={PERMISSION_CODE}
                    permissionNumber={824}
                    name="معلق"
                    {...PERMISSION_META}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoc(doc);
                        setShowRejectInput(false);
                        setRejectReason("");
                      }}
                      className={`wms-ops-request-card ${selectedDoc?.id === doc.id ? "is-active" : ""}`}
                    >
                      <div className="wms-ops-request-head">
                        <span>{doc.name}</span>
                        <WmsBadge tone="gold">معلق</WmsBadge>
                      </div>
                      <div className="wms-ops-request-meta">
                        <span><FileText className="h-3.5 w-3.5" /> {doc.type || "مستند"}</span>
                        <span><Hash className="h-3.5 w-3.5" /> {doc.serialNumber || "بدون رقم"}</span>
                      </div>
                      <div className="wms-ops-request-footer">
                        <span><User className="h-3 w-3" /> {doc.createdBy || "موظف"}</span>
                        <span><Clock className="h-3 w-3" /> {formatDate(doc.createdAt)}</span>
                      </div>
                    </button>
                  </AccessControl>
                ))}
              </div>
            )}
          </WmsSection>

          <WmsSection
            title={selectedDoc ? "تفاصيل المستند" : "مساحة المراجعة"}
            subtitle={selectedDoc ? "راجع الارتباطات، القيود، ومسار المستند قبل القرار." : "اختر مستنداً من القائمة لعرض تفاصيله."
            }
            icon={selectedDoc ? FileText : FileSearch}
            tone="blue"
            className="wms-ops-detail-section"
            bodyClassName="wms-ops-detail-body"
          >
            {!selectedDoc ? (
              <div className="wms-ops-empty-state">
                <div className="wms-ops-empty-icon">
                  <FileSearch className="h-10 w-10" />
                </div>
                <strong>اختر مستنداً للمراجعة</strong>
                <span>انقر على أي طلب من القائمة لعرض تفاصيله واعتماده.</span>
              </div>
            ) : (
              <div className="wms-ops-selected-stack">
                <WmsCard tone="blue" className="wms-ops-document-card">
                  <div className="wms-ops-document-head">
                    <div>
                      <h3>{selectedDoc.name}</h3>
                      <p><Hash className="h-4 w-4" /> {selectedDoc.serialNumber}</p>
                    </div>
                    <AccessControl
                      code={PERMISSION_CODE}
                      permissionNumber={825}
                      name="معاينة المستند"
                      {...PERMISSION_META}
                    >
                      <WmsActionButton
                        icon={ExternalLink}
                        variant="light"
                        size="sm"
                        onClick={() => handleViewFile(selectedDoc)}
                      >
                        معاينة المستند
                      </WmsActionButton>
                    </AccessControl>
                  </div>
                </WmsCard>

                <div className="wms-ops-info-grid">
                  <WmsCard title="ارتباطات المستند" icon={LinkIcon} tone="teal" className="wms-ops-info-card">
                    <div className="wms-ops-info-list">
                      <div><span>نوع المستند</span><strong>{selectedDoc.type || "غير محدد"}</strong></div>
                      <div><span>رقم المعاملة</span><strong>{selectedDoc.transactionId || "غير مرتبط"}</strong></div>
                      <div><span>هوية العميل</span><strong>{selectedDoc.clientId || "غير مرتبط"}</strong></div>
                      <div><span>الطرف الثاني</span><strong>{selectedDoc.partyB || "غير محدد"}</strong></div>
                    </div>
                  </WmsCard>

                  <WmsCard title="قيود الأمان المطبقة" icon={ShieldCheck} tone="green" className="wms-ops-info-card">
                    <div className="wms-ops-info-list">
                      <div>
                        <span>التحقق العام</span>
                        <WmsBadge tone={selectedDoc.isVerifiable ? "green" : "rose"}>
                          {selectedDoc.isVerifiable ? "مسموح للعامة" : "محظور"}
                        </WmsBadge>
                      </div>
                      <div><span>الحد الأقصى للفتح</span><strong>{selectedDoc.maxViews ? `${selectedDoc.maxViews} مرات فقط` : "غير محدود"}</strong></div>
                      <div><span>تاريخ الصلاحية</span><strong>{selectedDoc.expiryDate ? formatDate(selectedDoc.expiryDate) : "دائمة"}</strong></div>
                    </div>
                  </WmsCard>
                </div>

                <WmsCard title="مسار المستند" icon={History} tone="gold" className="wms-ops-timeline-card">
                  <div className="wms-ops-timeline">
                    <div className="wms-ops-timeline-step is-done">
                      <span><CheckCircle2 className="h-4 w-4" /></span>
                      <strong>إنشاء وتوثيق</strong>
                      <small>{formatDate(selectedDoc.createdAt, true)}</small>
                    </div>
                    <div className="wms-ops-timeline-line" />
                    <div className="wms-ops-timeline-step is-current">
                      <span><Clock className="h-4 w-4" /></span>
                      <strong>بانتظار الاعتماد</strong>
                      <small>قرار المشرف مطلوب</small>
                    </div>
                    <div className="wms-ops-timeline-line is-muted" />
                    <div className="wms-ops-timeline-step is-muted">
                      <span><ShieldCheck className="h-4 w-4" /></span>
                      <strong>معتمد نهائياً</strong>
                      <small>بعد الموافقة</small>
                    </div>
                  </div>
                </WmsCard>

                <div className="wms-ops-decision-panel">
                  {showRejectInput ? (
                    <div className="wms-ops-reject-box">
                      <label><XCircle className="h-4 w-4" /> سبب الرفض إلزامي</label>
                      <input
                        type="text"
                        placeholder="اكتب سبب الرفض ليظهر للموظف في السجل..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleReject()}
                        autoFocus
                      />
                      <div className="wms-ops-decision-actions">
                        <AccessControl
                          code={PERMISSION_CODE}
                          permissionNumber={826}
                          name="تأكيد الرفض والإلغاء"
                          {...PERMISSION_META}
                        >
                          <WmsActionButton
                            icon={isProcessing ? Loader2 : XCircle}
                            variant="danger"
                            size="md"
                            loading={isProcessing}
                            onClick={handleReject}
                            disabled={isProcessing}
                          >
                            تأكيد الرفض والإلغاء
                          </WmsActionButton>
                        </AccessControl>
                        <AccessControl
                          code={PERMISSION_CODE}
                          permissionNumber={827}
                          name="تراجع"
                          {...PERMISSION_META}
                        >
                          <WmsActionButton
                            variant="light"
                            size="md"
                            onClick={() => setShowRejectInput(false)}
                          >
                            تراجع
                          </WmsActionButton>
                        </AccessControl>
                      </div>
                    </div>
                  ) : (
                    <div className="wms-ops-decision-actions">
                      <AccessControl
                        code={PERMISSION_CODE}
                        permissionNumber={828}
                        name="الموافقة واعتماد الوثيقة"
                        {...PERMISSION_META}
                      >
                        <WmsActionButton
                          icon={isProcessing ? Loader2 : CheckCircle2}
                          variant="teal"
                          size="lg"
                          loading={isProcessing}
                          onClick={handleApprove}
                          disabled={isProcessing}
                          className="wms-ops-approve-btn"
                        >
                          الموافقة واعتماد الوثيقة
                        </WmsActionButton>
                      </AccessControl>
                      <AccessControl
                        code={PERMISSION_CODE}
                        permissionNumber={829}
                        name="رفض الطلب"
                        {...PERMISSION_META}
                      >
                        <WmsActionButton
                          icon={XCircle}
                          variant="danger"
                          size="lg"
                          onClick={() => setShowRejectInput(true)}
                          disabled={isProcessing}
                        >
                          رفض الطلب
                        </WmsActionButton>
                      </AccessControl>
                    </div>
                  )}
                </div>
              </div>
            )}
          </WmsSection>
        </div>
      </div>

      {viewingFile && <FileViewerModal file={viewingFile} onClose={() => setViewingFile(null)} />}
    </WmsPage>
  );
}
