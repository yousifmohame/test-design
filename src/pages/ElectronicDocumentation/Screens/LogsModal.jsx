import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Download,
  Eye,
  FileText,
  Fingerprint,
  Loader2,
  Printer,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import api from "../../../api/axios";
import { toast } from "sonner";
import FileViewerModal from "../../FilesExplorer/modals/FileViewerModal";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsModal, WmsTable } from "../../../components/design";

export const getFullUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  let fixedUrl = url;
  if (url.startsWith("/uploads/")) fixedUrl = `/api${url}`;
  const baseUrl = "https://details-worksystem1.com";
  return `${baseUrl}${fixedUrl}`;
};

const logsPermission = {
  code: "ELECTRONICDOCUMENTATION_SCREENS_LOGSMODAL_ACTION",
  moduleName: "شاشة LogsModal",
  tabName: "شاشة LogsModal",
  type: "action",
  rangeStart: 534,
  rangeEnd: 537,
};

export default function LogsModal({ isOpen, onClose }) {
  const [search, setSearch] = useState("");
  const [viewingFile, setViewingFile] = useState(null);

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["documentation-logs", search],
    queryFn: async () => {
      const res = await api.get("/documentation/logs", { params: { search } });
      return res.data.data;
    },
    enabled: isOpen,
  });

  const logAction = async (recordId, action, details) => {
    if (!recordId) return;
    try {
      await api.post("/documentation/logs/action", { recordId, action, details });
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrint = (log) => {
    logAction(log.record?.id, "PRINTED", "تمت طباعة الوثيقة");
    const printWindow = window.open(getFullUrl(log.record.fileUrl), "_blank");
    if (printWindow) {
      printWindow.onload = () => printWindow.print();
    }
  };

  const handleDownload = (log) => {
    logAction(log.record?.id, "DOWNLOADED", "تم تحميل الوثيقة");
    const link = document.createElement("a");
    link.href = getFullUrl(log.record.fileUrl);
    link.download = log.record.name || "Document.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSend = (log) => {
    toast.success("تم فتح نافذة إرسال الوثيقة للعميل");
    logAction(log.record?.id, "SHARED", "تم إرسال الوثيقة للعميل");
  };

  const handleViewFile = (log) => {
    logAction(log.record?.id, "VIEWED", "تم استعراض الملف داخل النظام");
    const extension = log.record.fileUrl ? log.record.fileUrl.split(".").pop().toLowerCase() : "";
    setViewingFile({
      url: getFullUrl(log.record.fileUrl),
      name: log.record.name,
      extension,
      size: 0,
    });
  };

  const translateAction = (action) => {
    switch (action) {
      case "SUBMITTED_FOR_APPROVAL":
        return { text: "طلب اعتماد", tone: "gold", icon: Loader2 };
      case "APPROVED":
      case "DOCUMENTED":
        return { text: action === "APPROVED" ? "تم الاعتماد" : "تم التوثيق", tone: "green", icon: ShieldCheck };
      case "REJECTED":
        return { text: "تم الرفض", tone: "rose", icon: X };
      case "REVOKED":
        return { text: "إبطال", tone: "rose", icon: AlertCircle };
      case "VIEWED":
        return { text: "تمت المشاهدة", tone: "blue", icon: Eye };
      case "PRINTED":
        return { text: "تمت الطباعة", tone: "slate", icon: Printer };
      case "DOWNLOADED":
        return { text: "تم التحميل", tone: "light", icon: Download };
      case "SHARED":
        return { text: "تم الإرسال", tone: "teal", icon: Send };
      case "VERIFIED":
        return { text: "تم التحقق (QR)", tone: "green", icon: Search };
      case "DELETED":
        return { text: "تم الحذف", tone: "rose", icon: Trash2 };
      default:
        return { text: action || "-", tone: "slate", icon: FileText };
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "date",
        header: "التاريخ",
        render: (log) => <span className="wms-electronic-date">{new Date(log.createdAt).toLocaleDateString("ar-SA")}</span>,
      },
      {
        key: "time",
        header: "الوقت",
        render: (log) => (
          <span className="wms-electronic-date">
            {new Date(log.createdAt).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        ),
      },
      {
        key: "employee",
        header: "الموظف",
        render: (log) => <span className="font-black text-slate-700">{log.employee?.name || "مدير النظام"}</span>,
      },
      {
        key: "action",
        header: "الحدث",
        render: (log) => {
          const actionData = translateAction(log.action);
          const Icon = actionData.icon;
          return (
            <WmsBadge tone={actionData.tone}>
              <Icon className="h-3 w-3" /> {actionData.text}
            </WmsBadge>
          );
        },
      },
      {
        key: "record",
        header: "الوثيقة / السريال",
        render: (log) => log.record ? (
          <div className="min-w-0">
            <p className="wms-electronic-doc-title" title={log.record.name}>{log.record.name}</p>
            <code className="wms-electronic-serial">{log.record.serialNumber}</code>
          </div>
        ) : <span className="wms-electronic-muted-text">-</span>,
      },
      {
        key: "actions",
        header: "الإجراءات",
        render: (log) => log.record?.fileUrl ? (
          <div className="wms-electronic-actions">
            <AccessControl {...logsPermission} permissionNumber={534} name="عرض الملف">
              <WmsActionButton icon={Eye} variant="light" size="sm" onClick={() => handleViewFile(log)}>عرض</WmsActionButton>
            </AccessControl>
            <AccessControl {...logsPermission} permissionNumber={535} name="طباعة">
              <WmsActionButton icon={Printer} variant="teal" size="sm" onClick={() => handlePrint(log)}>طباعة</WmsActionButton>
            </AccessControl>
            <AccessControl {...logsPermission} permissionNumber={536} name="تنزيل">
              <WmsActionButton icon={Download} variant="primary" size="sm" onClick={() => handleDownload(log)}>تنزيل</WmsActionButton>
            </AccessControl>
            <AccessControl {...logsPermission} permissionNumber={537} name="إرسال للعميل">
              <WmsActionButton icon={Send} variant="gold" size="sm" onClick={() => handleSend(log)}>إرسال</WmsActionButton>
            </AccessControl>
          </div>
        ) : <span className="wms-electronic-muted-text">لا يوجد ملف</span>,
      },
    ],
    []
  );

  return (
    <>
      <WmsModal
        open={isOpen}
        onClose={onClose}
        title="سجل عمليات التوثيق"
        subtitle="Audit Trail · تتبع المشاهدة، الطباعة، التحميل، الإرسال والاعتماد"
        icon={Fingerprint}
        className="wms-electronic-modal wms-electronic-modal--wide"
      >
        <div className="wms-electronic-toolbar">
          <div className="wms-electronic-search">
            <Search className="h-4 w-4" />
            <input
              type="text"
              placeholder="بحث بالسريال أو اسم الوثيقة..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <WmsBadge tone="blue">{logs.length} عملية</WmsBadge>
        </div>

        {isLoading ? (
          <div className="wms-electronic-empty-state">
            <Loader2 className="h-9 w-9 animate-spin" />
            <p>جاري تحميل سجل العمليات...</p>
          </div>
        ) : (
          <WmsTable
            columns={columns}
            data={logs}
            rowKey="id"
            empty="لا توجد سجلات مطابقة"
            className="wms-electronic-table"
          />
        )}
      </WmsModal>

      {viewingFile && <FileViewerModal file={viewingFile} onClose={() => setViewingFile(null)} />}
    </>
  );
}
