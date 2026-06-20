import React, { useMemo } from "react";
import { FolderOpen, User, Clock, Trash2, AlertOctagon, Loader2, RotateCcw } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "../../../../../api/axios";
import { getFileIcon, getFileColor, formatFileSize } from "../../utils";
import { useAuth } from "../../../../../context/AuthContext";
import AccessControl from "../../../../../components/AccessControl";
import { WmsModal, WmsActionButton, WmsBadge } from "../../../../../components/design";

export default function TrashModal({ onClose }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const currentUser = user?.name || (user?.firstName ? `${user.firstName} ${user.lastName}` : "مدير النظام");

  const { data: trashData, isLoading } = useQuery({
    queryKey: ["trash-items"],
    queryFn: async () => {
      const res = await api.get("/files/trash");
      return res.data;
    },
  });

  const deletedItems = useMemo(() => {
    if (!trashData) return [];
    const folders = (trashData.folders || []).map((f) => ({ ...f, _type: "folder" }));
    const files = (trashData.files || []).map((f) => ({ ...f, _type: "file" }));
    return [...folders, ...files].sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
  }, [trashData]);

  const restoreMutation = useMutation({
    mutationFn: async ({ id, type }) => {
      const payload = {
        folderIds: type === "folder" ? [id] : [],
        fileIds: type === "file" ? [id] : [],
        restoredBy: currentUser,
      };
      return await api.post("/files/restore", payload);
    },
    onSuccess: () => {
      toast.success("تم استعادة العنصر بنجاح");
      queryClient.invalidateQueries(["trash-items"]);
      queryClient.invalidateQueries(["folder-contents"]);
    },
    onError: (err) => toast.error(err.response?.data?.message || "فشل في الاستعادة"),
  });

  const permanentDeleteMutation = useMutation({
    mutationFn: async ({ id, type }) => {
      const payload = {
        folderIds: type === "folder" ? [id] : [],
        fileIds: type === "file" ? [id] : [],
        deletedBy: currentUser,
      };
      return await api.post("/files/permanent-delete", payload);
    },
    onSuccess: () => {
      toast.success("تم الحذف النهائي بنجاح");
      queryClient.invalidateQueries(["trash-items"]);
    },
    onError: (err) => toast.error(err.response?.data?.message || "فشل في الحذف النهائي"),
  });

  return (
    <WmsModal
      open
      onClose={onClose}
      title="سلة المحذوفات"
      subtitle="الملفات والمجلدات المحذوفة مؤقتاً"
      icon={Trash2}
      className="wms-transactions-trash-modal"
      footer={
        <>
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
            <AlertOctagon className="h-4 w-4 text-amber-500" />
            <span>العناصر المحذوفة نهائياً لا يمكن استعادتها أبداً.</span>
          </div>
          <WmsActionButton variant="light" size="sm" onClick={onClose}>إغلاق</WmsActionButton>
        </>
      }
    >
      <div className="mb-3 flex justify-end">
        <WmsBadge tone="rose">{deletedItems.length} عناصر</WmsBadge>
      </div>

      {isLoading ? (
        <div className="transactions-trash-empty">
          <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
          <p>جاري جلب المحذوفات...</p>
        </div>
      ) : deletedItems.length === 0 ? (
        <div className="transactions-trash-empty">
          <div className="transactions-trash-empty__icon"><Trash2 className="h-10 w-10" /></div>
          <p>سلة المحذوفات فارغة</p>
          <span>لا توجد ملفات أو مجلدات محذوفة حالياً.</span>
        </div>
      ) : (
        <div className="transactions-trash-list">
          {deletedItems.map((item) => {
            const isFolder = item._type === "folder";
            const IconComponent = isFolder ? FolderOpen : getFileIcon(item.extension);
            const iconColor = isFolder ? "#B45309" : getFileColor(item.extension);
            const isDeleting = permanentDeleteMutation.isPending && permanentDeleteMutation.variables?.id === item.id;
            const isRestoring = restoreMutation.isPending && restoreMutation.variables?.id === item.id;

            return (
              <div key={item.id} className="transactions-trash-row">
                <div className="transactions-trash-row__icon">
                  <IconComponent size={24} color={iconColor} className={isFolder ? "fill-amber-200" : ""} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="truncate text-[12px] font-black text-slate-800" dir="ltr">
                      {item.originalName || item.name}
                    </div>
                    {!isFolder ? <WmsBadge tone="light">{formatFileSize(item.size)}</WmsBadge> : null}
                  </div>

                  <div className="transactions-trash-row__meta">
                    <span><User size={12} /> {item.deletedBy || "—"}</span>
                    <span><Clock size={12} /> {item.deletedAt ? new Date(item.deletedAt).toLocaleString("ar-EG") : "—"}</span>
                    {item.transaction ? <span>المعاملة: {item.transaction.transactionCode}</span> : null}
                  </div>
                </div>

                <div className="transactions-trash-row__actions">
                  <AccessControl
                    code="COMPONENTS_MODALS_TRASHMODAL_ACTION"
                    permissionNumber={1134}
                    name="استعادة"
                    moduleName="شاشة TrashModal"
                    tabName="شاشة TrashModal"
                    type="action"
                    rangeStart={1134}
                    rangeEnd={1135}
                  >
                    <WmsActionButton
                      icon={RotateCcw}
                      variant="teal"
                      size="sm"
                      loading={isRestoring}
                      disabled={isRestoring || isDeleting}
                      onClick={() => restoreMutation.mutate({ id: item.id, type: item._type })}
                    >
                      استعادة
                    </WmsActionButton>
                  </AccessControl>

                  <AccessControl
                    code="COMPONENTS_MODALS_TRASHMODAL_ACTION"
                    permissionNumber={1135}
                    name="حذف نهائي"
                    moduleName="شاشة TrashModal"
                    tabName="شاشة TrashModal"
                    type="action"
                    rangeStart={1134}
                    rangeEnd={1135}
                  >
                    <WmsActionButton
                      icon={Trash2}
                      variant="danger"
                      size="sm"
                      loading={isDeleting}
                      disabled={isRestoring || isDeleting}
                      onClick={() => {
                        if (window.confirm("تحذير: سيتم حذف هذا العنصر نهائياً ولن تتمكن من استعادته. هل أنت متأكد؟")) {
                          permanentDeleteMutation.mutate({ id: item.id, type: item._type });
                        }
                      }}
                    >
                      حذف نهائي
                    </WmsActionButton>
                  </AccessControl>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </WmsModal>
  );
}
