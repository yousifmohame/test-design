import React from "react";
import { Link2, Eye } from "lucide-react";
import AccessControl from "../../../../../components/AccessControl";
import { WmsModal, WmsTable, WmsActionButton, WmsBadge } from "../../../../../components/design";

export function LinkedTransactionsModal({ transaction, onClose }) {
  const linkedTxs = [
    {
      id: "1",
      code: "PTX-2040-99",
      type: "إصدار رخصة",
      date: "15 يناير 2025",
      status: "مكتملة",
    },
  ];

  const columns = [
    {
      key: "code",
      header: "رقم المعاملة",
      render: (tx) => <span className="font-mono font-black text-[#0f7490]">{tx.code}</span>,
    },
    { key: "type", header: "النوع" },
    {
      key: "status",
      header: "الحالة",
      render: (tx) => <WmsBadge tone="green">{tx.status}</WmsBadge>,
    },
    {
      key: "action",
      header: "فتح",
      render: () => (
        <AccessControl
          code="COMPONENTS_MODALS_MODALS_ACTION"
          permissionNumber={1133}
          name="عرض"
          moduleName="شاشة Modals"
          tabName="شاشة Modals"
          type="action"
          rangeStart={1133}
          rangeEnd={1133}
        >
          <WmsActionButton icon={Eye} variant="light" size="sm">عرض</WmsActionButton>
        </AccessControl>
      ),
    },
  ];

  return (
    <WmsModal
      open
      onClose={onClose}
      title="المعاملات المرتبطة بالمالك"
      subtitle={`${transaction.ownerFirstName || ""} ${transaction.ownerLastName || ""}`.trim() || "مالك غير محدد"}
      icon={Link2}
      className="wms-transactions-linked-modal"
    >
      <WmsTable
        columns={columns}
        data={linkedTxs}
        rowKey="id"
        empty="لا توجد معاملات مرتبطة"
      />
    </WmsModal>
  );
}
