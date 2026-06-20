import React from "react";
import { History, Download, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "../../../api/axios";
import { formatFileSize, getFullUrl } from "../utils";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton, WmsModal, WmsTable } from "../../../components/design";

export default function SystemVersionsModal({ file, onClose }) {
  const { data: versions = [], isLoading } = useQuery({
    queryKey: ["system-file-versions", file.id],
    queryFn: async () => (await api.get(`/system-files/versions/${file.id}`)).data?.versions || [],
  });

  const columns = [
    { header: "الإصدار", key: "versionNumber", render: (row) => <strong className="wms-files-version">v{row.versionNumber}</strong> },
    { header: "تاريخ الرفع", key: "createdAt", render: (row) => <span className="wms-files-mono">{new Date(row.createdAt).toLocaleString("en-GB")}</span> },
    { header: "الحجم", key: "size", render: (row) => <span className="wms-files-mono">{formatFileSize(row.size)}</span> },
    { header: "بواسطة", key: "uploadedBy", render: (row) => <strong>{row.uploadedBy || "—"}</strong> },
    {
      header: "تحميل",
      key: "download",
      render: (row) => (
        <AccessControl code="FILESEXPLORER_MODALS_SYSTEMVERSIONSMODAL_ACTION" permissionNumber={618} name="تحميل الإصدار" moduleName="مركز الملفات" tabName="إصدارات الملفات" type="action" rangeStart={618} rangeEnd={618}>
          <WmsActionButton icon={Download} variant="light" size="sm" onClick={() => window.open(getFullUrl(row.url), "_blank")}>تحميل</WmsActionButton>
        </AccessControl>
      ),
    },
  ];

  return (
    <WmsModal
      open={true}
      onClose={onClose}
      title="الإصدارات السابقة للملف"
      subtitle={file.originalName || file.name}
      icon={History}
      className="wms-systemfiles-modal wms-systemfiles-versions-modal"
    >
      {isLoading ? (
        <div className="wms-systemfiles-loading"><Loader2 className="animate-spin" /> جاري تحميل الإصدارات...</div>
      ) : (
        <WmsTable columns={columns} data={versions} rowKey="id" empty="لا يوجد إصدارات سابقة لهذا الملف" className="wms-systemfiles-table" />
      )}
    </WmsModal>
  );
}
