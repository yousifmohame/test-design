import React from "react";
import { Activity, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "../../../api/axios";
import { WmsModal, WmsBadge } from "../../../components/design";

export default function SystemLogsModal({ file, onClose }) {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["system-file-logs", file.id],
    queryFn: async () => (await api.get(`/system-files/logs/${file.id}`)).data?.logs || [],
  });

  return (
    <WmsModal
      open={true}
      onClose={onClose}
      title="سجل حركات الملف"
      subtitle={file.originalName || file.name}
      icon={Activity}
      className="wms-systemfiles-modal wms-systemfiles-logs-modal"
    >
      {isLoading ? (
        <div className="wms-systemfiles-loading"><Loader2 className="animate-spin" /> جاري تحميل السجل...</div>
      ) : logs.length === 0 ? (
        <div className="wms-systemfiles-empty">لا توجد حركات مسجلة لهذا الملف</div>
      ) : (
        <div className="wms-systemfiles-timeline">
          {logs.map((log) => (
            <div key={log.id} className="wms-systemfiles-log-item">
              <div className="wms-systemfiles-log-icon"><Activity size={15} /></div>
              <div className="wms-systemfiles-log-card">
                <div className="wms-systemfiles-log-head">
                  <WmsBadge tone="teal">{log.action}</WmsBadge>
                  <span>{new Date(log.createdAt).toLocaleString("ar-EG")}</span>
                </div>
                <p>بواسطة: <strong>{log.performedBy}</strong></p>
                {log.ipAddress && <small>IP: {log.ipAddress}</small>}
              </div>
            </div>
          ))}
        </div>
      )}
    </WmsModal>
  );
}
