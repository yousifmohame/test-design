import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  History,
  Loader2,
  Search,
  Trash2,
  User,
} from "lucide-react";
import api from "../../../api/axios";
import { toast } from "sonner";
import { useAuth } from "../../../context/AuthContext";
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

const registryPermission = {
  code: "ELECTRONICDOCUMENTATION_SCREENS_REGISTRYMODAL_ACTION",
  moduleName: "شاشة RegistryModal",
  tabName: "شاشة RegistryModal",
  type: "action",
  rangeStart: 538,
  rangeEnd: 540,
};

function StatusBadge({ status }) {
  if (status === "VALID") {
    return (
      <WmsBadge tone="green">
        <CheckCircle2 className="h-3 w-3" /> معتمد ساري
      </WmsBadge>
    );
  }

  if (status === "REVOKED") {
    return (
      <WmsBadge tone="rose">
        <Ban className="h-3 w-3" /> تم الإبطال
      </WmsBadge>
    );
  }

  if (status === "PENDING_APPROVAL") {
    return (
      <WmsBadge tone="gold">
        <Loader2 className="h-3 w-3 animate-spin" /> قيد المراجعة
      </WmsBadge>
    );
  }

  return <WmsBadge tone="light">{status || "غير محدد"}</WmsBadge>;
}

export default function RegistryModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [viewingFile, setViewingFile] = useState(null);

  const { data: records = [], isLoading } = useQuery({
    queryKey: ["doc-registry", search, type],
    queryFn: async () => {
      const res = await api.get("/documentation/registry", { params: { search, type } });
      return res.data.data;
    },
    enabled: isOpen,
  });

  const handleRevoke = async (id) => {
    if (!window.confirm("إجراء أمني: هل أنت متأكد من إبطال وإلغاء هذه الوثيقة؟")) return;
    const toastId = toast.loading("جاري إبطال الوثيقة...");
    try {
      await api.put(`/documentation/${id}/revoke`);
      toast.success("تم إبطال الوثيقة بنجاح", { id: toastId });
      queryClient.invalidateQueries(["doc-registry"]);
      queryClient.invalidateQueries(["documentation-logs"]);
    } catch (e) {
      toast.error("فشل الإجراء", { id: toastId });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("⚠️ تحذير خطير: هل أنت متأكد من حذف هذا السجل نهائياً من قاعدة البيانات؟ (لا يمكن التراجع)")) return;
    const toastId = toast.loading("جاري الحذف النهائي...");
    try {
      await api.delete(`/documentation/${id}`);
      toast.success("تم حذف السجل نهائياً", { id: toastId });
      queryClient.invalidateQueries(["doc-registry"]);
      queryClient.invalidateQueries(["documentation-logs"]);
    } catch (e) {
      toast.error("فشل الحذف. قد لا تملك الصلاحية الكافية.", { id: toastId });
    }
  };

  const handleViewFile = (row) => {
    const extension = row.fileUrl ? row.fileUrl.split(".").pop().toLowerCase() : "";
    setViewingFile({
      url: getFullUrl(row.fileUrl),
      name: row.name || "مستند موثق",
      extension,
      size: 0,
    });
  };

  const columns = useMemo(
    () => [
      {
        key: "document",
        header: "المستند وتاريخ الإنشاء",
        render: (row) => (
          <div className="wms-electronic-doc-cell">
            <span className={`wms-electronic-file-icon ${row.status === "VALID" ? "is-valid" : row.status === "REVOKED" ? "is-revoked" : ""}`}>
              <FileText className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="wms-electronic-doc-title" title={row.name}>{row.name}</p>
              <p className="wms-electronic-doc-meta">
                <Clock className="h-3 w-3" /> {row.createdAt ? new Date(row.createdAt).toLocaleString("ar-SA") : "-"}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "partyB",
        header: "الطرف الثاني",
        render: (row) => <span className="wms-electronic-muted-text">{row.partyB || "غير محدد"}</span>,
      },
      {
        key: "verificationToken",
        header: "السيريال / التوكن",
        render: (row) => (
          <div className="flex flex-col items-start gap-1">
            <code className="wms-electronic-token">{row.verificationToken}</code>
            <code className="wms-electronic-serial">{row.serialNumber}</code>
          </div>
        ),
      },
      {
        key: "status",
        header: "الحالة",
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "actions",
        header: "إجراءات",
        render: (row) => (
          <div className="wms-electronic-actions">
            <AccessControl {...registryPermission} permissionNumber={538} name="معاينة الملف">
              <WmsActionButton icon={Eye} variant="light" size="sm" onClick={() => handleViewFile(row)}>
                عرض
              </WmsActionButton>
            </AccessControl>
            {row.status === "VALID" && (
              <AccessControl {...registryPermission} permissionNumber={539} name="إبطال الوثيقة أمنياً">
                <WmsActionButton icon={AlertTriangle} variant="gold" size="sm" onClick={() => handleRevoke(row.id)}>
                  إبطال
                </WmsActionButton>
              </AccessControl>
            )}
            <AccessControl {...registryPermission} permissionNumber={540} name="حذف نهائي">
              <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={() => handleDelete(row.id)}>
                حذف
              </WmsActionButton>
            </AccessControl>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <>
      <WmsModal
        open={isOpen}
        onClose={onClose}
        title="الأرشيف المركزي وسجل الوثائق"
        subtitle={`الموظف الحالي: ${user?.name || "مدير النظام"} · إدارة وحذف السجلات`}
        icon={History}
        className="wms-electronic-modal wms-electronic-modal--wide"
      >
        <div className="wms-electronic-toolbar">
          <div className="wms-electronic-search">
            <Search className="h-4 w-4" />
            <input
              type="text"
              placeholder="البحث باسم المستند، السيريال، أو الطرف الثاني..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select value={type} onChange={(event) => setType(event.target.value)} className="wms-electronic-select">
            <option value="ALL">كل الأنواع</option>
            <option value="CONTRACT">عقود</option>
            <option value="INVOICE">فواتير</option>
            <option value="EXTERNAL">مستندات خارجية</option>
          </select>
          <WmsBadge tone="blue">
            <User className="h-3 w-3" /> {records.length} سجل
          </WmsBadge>
        </div>

        {isLoading ? (
          <div className="wms-electronic-empty-state">
            <Loader2 className="h-9 w-9 animate-spin" />
            <p>جاري جلب الأرشيف...</p>
          </div>
        ) : (
          <WmsTable
            columns={columns}
            data={records}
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
