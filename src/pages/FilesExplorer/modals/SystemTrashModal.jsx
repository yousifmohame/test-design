import React, { useMemo } from "react";
import { Trash2, FolderOpen, File, RotateCcw, AlertOctagon, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "../../../api/axios";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsModal, WmsTable } from "../../../components/design";

export default function SystemTrashModal({ onClose, currentUser }) {
  const queryClient = useQueryClient();
  const { data: trashData, isLoading } = useQuery({
    queryKey: ["system-trash-items"],
    queryFn: async () => (await api.get("/system-files/trash")).data?.data || { folders: [], files: [] },
  });

  const deletedItems = useMemo(() => {
    if (!trashData) return [];
    return [
      ...(trashData.folders || []).map((item) => ({ ...item, _type: "folder" })),
      ...(trashData.files || []).map((item) => ({ ...item, _type: "file" })),
    ].sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
  }, [trashData]);

  const restoreMutation = useMutation({
    mutationFn: async ({ id, type }) => api.post("/system-files/restore", {
      folderIds: type === "folder" ? [id] : [],
      fileIds: type === "file" ? [id] : [],
      restoredBy: currentUser,
    }),
    onSuccess: () => {
      toast.success("تم الاستعادة بنجاح");
      queryClient.invalidateQueries(["system-trash-items"]);
      queryClient.invalidateQueries(["system-files"]);
    },
  });

  const permanentDeleteMutation = useMutation({
    mutationFn: async ({ id, type }) => api.post("/system-files/permanent-delete", {
      folderIds: type === "folder" ? [id] : [],
      fileIds: type === "file" ? [id] : [],
      deletedBy: currentUser,
    }),
    onSuccess: () => {
      toast.success("تم الحذف النهائي بنجاح");
      queryClient.invalidateQueries(["system-trash-items"]);
    },
  });

  const columns = [
    {
      header: "العنصر",
      key: "name",
      render: (item) => (
        <div className="wms-files-list-name">
          <div className={`wms-files-list-icon ${item._type === "folder" ? "bg-amber-50 text-amber-500" : "bg-slate-50 text-slate-500"}`}>
            {item._type === "folder" ? <FolderOpen size={18} /> : <File size={18} />}
          </div>
          <div className="min-w-0">
            <strong className="wms-files-list-title">{item.originalName || item.name}</strong>
            <div className="mt-1"><WmsBadge tone={item._type === "folder" ? "gold" : "light"}>{item._type === "folder" ? "مجلد" : "ملف"}</WmsBadge></div>
          </div>
        </div>
      ),
    },
    { header: "حذف بواسطة", key: "deletedBy", render: (item) => <WmsBadge tone="rose">{item.deletedBy || "النظام"}</WmsBadge> },
    { header: "تاريخ الحذف", key: "deletedAt", render: (item) => <span className="wms-files-mono">{new Date(item.deletedAt).toLocaleString("ar-EG")}</span> },
    {
      header: "إجراءات",
      key: "actions",
      render: (item) => (
        <div className="wms-files-actions">
          <AccessControl code="FILESEXPLORER_MODALS_SYSTEMTRASHMODAL_ACTION" permissionNumber={616} name="استعادة" moduleName="مركز الملفات" tabName="سلة المحذوفات" type="action" rangeStart={616} rangeEnd={617}>
            <WmsActionButton icon={RotateCcw} variant="teal" size="sm" loading={restoreMutation.isPending} onClick={() => restoreMutation.mutate({ id: item.id, type: item._type })}>استعادة</WmsActionButton>
          </AccessControl>
          <AccessControl code="FILESEXPLORER_MODALS_SYSTEMTRASHMODAL_ACTION" permissionNumber={617} name="حذف نهائي" moduleName="مركز الملفات" tabName="سلة المحذوفات" type="action" rangeStart={616} rangeEnd={617}>
            <WmsActionButton icon={Trash2} variant="danger" size="sm" loading={permanentDeleteMutation.isPending} onClick={() => {
              if (window.confirm("حذف نهائي لا رجعة فيه؟")) permanentDeleteMutation.mutate({ id: item.id, type: item._type });
            }}>حذف نهائي</WmsActionButton>
          </AccessControl>
        </div>
      ),
    },
  ];

  return (
    <WmsModal
      open={true}
      onClose={onClose}
      title="سلة المحذوفات المركزية"
      subtitle="ملفات ومجلدات النظام المحذوفة مؤقتاً"
      icon={Trash2}
      className="wms-systemfiles-modal wms-systemfiles-trash-modal"
      footer={<div className="wms-systemfiles-warning"><AlertOctagon size={16} /><span>العناصر المحذوفة نهائياً لا يمكن استعادتها أبداً.</span></div>}
    >
      {isLoading ? (
        <div className="wms-systemfiles-loading"><Loader2 className="animate-spin" /> جاري تحميل سلة المحذوفات...</div>
      ) : (
        <WmsTable columns={columns} data={deletedItems} rowKey="id" empty="سلة المحذوفات فارغة" className="wms-systemfiles-table" />
      )}
    </WmsModal>
  );
}
