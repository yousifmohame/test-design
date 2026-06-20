import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllClients, updateClient } from "../../../api/clientApi";
import { Edit, Loader2, Save, ShieldAlert, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import AccessControl from "../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsModal,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../../../components/design";

const getClientName = (client) => client.name?.ar || client.name?.firstName || client.name?.en || "غير محدد";

const ClientsRatingsPanel = () => {
  const queryClient = useQueryClient();
  const [editingClient, setEditingClient] = useState(null);
  const [editForm, setEditForm] = useState({
    grade: "",
    category: "",
    secretRating: 50,
    riskTier: "LOW",
  });

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: () => getAllClients({}),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateClient(data.id, data.payload),
    onSuccess: () => {
      queryClient.invalidateQueries(["clients"]);
      setEditingClient(null);
      toast.success("تم تحديث تقييم وتصنيف العميل بنجاح");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "حدث خطأ أثناء التحديث");
    },
  });

  const handleEditClick = (client) => {
    setEditingClient(client);
    setEditForm({
      grade: client.grade || "ج",
      category: client.category || "عادي",
      secretRating: client.secretRating || 50,
      riskTier: client.riskTier || "LOW",
    });
  };

  const handleSave = () => {
    if (!editingClient) return;
    updateMutation.mutate({
      id: editingClient.id,
      payload: {
        grade: editForm.grade,
        category: editForm.category,
        secretRating: parseInt(editForm.secretRating, 10),
        riskTier: editForm.riskTier,
      },
    });
  };

  const stats = useMemo(
    () => ({
      gradeA: clients.filter((c) => c.grade === "A" || c.grade === "أ").length,
      gradeB: clients.filter((c) => c.grade === "B" || c.grade === "ب").length,
      gradeC: clients.filter((c) => c.grade === "C" || c.grade === "ج").length,
      gradeD: clients.filter((c) => c.grade === "D" || c.grade === "د").length,
    }),
    [clients]
  );

  const getRiskBadge = (riskTier) => {
    switch (riskTier?.toUpperCase()) {
      case "LOW":
        return <WmsBadge tone="green">منخفض</WmsBadge>;
      case "MEDIUM":
        return <WmsBadge tone="gold">متوسط</WmsBadge>;
      case "HIGH":
        return <WmsBadge tone="rose">مرتفع</WmsBadge>;
      default:
        return <WmsBadge tone="light">غير محدد</WmsBadge>;
    }
  };

  const getGradeFullText = (grade) => {
    if (grade === "A" || grade === "أ") return <WmsBadge tone="green">A — ممتاز</WmsBadge>;
    if (grade === "B" || grade === "ب") return <WmsBadge tone="teal">B — جيد</WmsBadge>;
    if (grade === "C" || grade === "ج") return <WmsBadge tone="gold">C — مقبول</WmsBadge>;
    if (grade === "D" || grade === "د") return <WmsBadge tone="rose">D — متعثر</WmsBadge>;
    return <WmsBadge tone="light">غير مقيّم</WmsBadge>;
  };

  const columns = useMemo(
    () => [
      {
        key: "client",
        header: "العميل",
        render: (client) => (
          <div>
            <div className="text-xs font-black text-[#123f59]">{getClientName(client)}</div>
            <div className="mt-0.5 font-mono text-[10px] font-bold text-[#60738f]">{client.clientCode}</div>
          </div>
        ),
      },
      { key: "grade", header: "التقييم", render: (client) => getGradeFullText(client.grade) },
      { key: "category", header: "الأهمية", render: (client) => <span className="text-xs font-black text-[#0e7490]">{client.category || "عادي"}</span> },
      {
        key: "secretRating",
        header: "مؤشر الالتزام",
        render: (client) => (
          <span className="font-mono text-xs font-black text-[#123f59]">
            {client.secretRating || 50} <span className="text-[10px] text-[#8da0bb]">/ 100</span>
          </span>
        ),
      },
      { key: "riskTier", header: "المخاطرة", render: (client) => getRiskBadge(client.riskTier) },
      {
        key: "actions",
        header: "إجراء",
        render: (client) => (
          <AccessControl
            code="CLIENTS_SCREENS_CLIENTSRATINGSPANEL_ACTION"
            permissionNumber={383}
            name="تعديل التصنيف"
            moduleName="تقييمات العملاء"
            tabName="تقييمات العملاء"
            type="action"
            rangeStart={383}
            rangeEnd={384}
          >
            <WmsActionButton icon={Edit} variant="light" size="sm" onClick={() => handleEditClick(client)}>
              تعديل
            </WmsActionButton>
          </AccessControl>
        ),
      },
    ],
    []
  );

  if (isLoading) {
    return (
      <WmsPage className="wms-clients-compact grid h-full place-items-center" dir="rtl">
        <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
      </WmsPage>
    );
  }

  return (
    <WmsPage className="wms-clients-compact h-full overflow-y-auto custom-scrollbar" dir="rtl">
      <div className="wms-ds-stack wms-ds-page__inner">
        <WmsPageHero
          eyebrow="مركز العملاء"
          title="تقييمات وتصنيفات العملاء"
          subtitle="متابعة درجات العملاء، فئة الأهمية، مؤشر الالتزام ومستوى المخاطرة داخل جدول موحد ومضغوط."
          icon={Star}
          screenCode="CLT-RATE"
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="A — ممتاز" value={stats.gradeA} icon={Trophy} tone="green" trendLabel="عملاء مميزون" />
          <WmsStatCard label="B — جيد" value={stats.gradeB} icon={Star} tone="teal" trendLabel="تعامل مستقر" />
          <WmsStatCard label="C — مقبول" value={stats.gradeC} icon={ShieldAlert} tone="gold" trendLabel="متابعة عادية" />
          <WmsStatCard label="D — متعثر" value={stats.gradeD} icon={ShieldAlert} tone="rose" trendLabel="يحتاج متابعة" />
        </div>

        <WmsSection
          title="جدول التصنيفات"
          subtitle="كل إجراءات التعديل داخل أزرار النظام الموحدة مع نافذة تعديل قابلة للتمرير."
          icon={Star}
          tone="blue"
          actions={<WmsBadge tone="gold">{clients.length} عميل</WmsBadge>}
        >
          <WmsTable columns={columns} data={clients} rowKey="id" empty="لا توجد بيانات عملاء لعرضها" />
        </WmsSection>
      </div>

      <WmsModal
        open={Boolean(editingClient)}
        onClose={() => setEditingClient(null)}
        title="تعديل تصنيف العميل"
        subtitle={editingClient ? `${getClientName(editingClient)} (${editingClient.clientCode})` : ""}
        icon={Star}
        className="wms-clients-small-modal"
        footer={
          <>
            <AccessControl
              code="CLIENTS_SCREENS_CLIENTSRATINGSPANEL_ACTION"
              permissionNumber={384}
              name="حفظ التعديلات"
              moduleName="تقييمات العملاء"
              tabName="تقييمات العملاء"
              type="action"
              rangeStart={383}
              rangeEnd={384}
            >
              <WmsActionButton icon={Save} variant="primary" loading={updateMutation.isPending} onClick={handleSave}>
                حفظ التعديلات
              </WmsActionButton>
            </AccessControl>
            <WmsActionButton variant="light" onClick={() => setEditingClient(null)}>
              إلغاء
            </WmsActionButton>
          </>
        }
      >
        <div className="wms-clients-form-grid">
          <label className="wms-field-label">
            <span>التقييم Grade</span>
            <select value={editForm.grade} onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })}>
              <option value="أ">A — ممتاز</option>
              <option value="ب">B — جيد</option>
              <option value="ج">C — مقبول</option>
              <option value="د">D — متعثر</option>
            </select>
          </label>

          <label className="wms-field-label">
            <span>فئة الأهمية Category</span>
            <select value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
              <option value="VIP">VIP - كبار العملاء</option>
              <option value="مهم">مهم</option>
              <option value="عادي">عادي</option>
            </select>
          </label>

          <label className="wms-field-label">
            <span>مستوى المخاطرة Risk Tier</span>
            <select value={editForm.riskTier} onChange={(e) => setEditForm({ ...editForm, riskTier: e.target.value })}>
              <option value="LOW">منخفض</option>
              <option value="MEDIUM">متوسط</option>
              <option value="HIGH">مرتفع</option>
            </select>
          </label>

          <label className="wms-field-label">
            <span>مؤشر الالتزام الداخلي 0 - 100</span>
            <input
              type="number"
              min="0"
              max="100"
              value={editForm.secretRating}
              onChange={(e) => setEditForm({ ...editForm, secretRating: e.target.value })}
              dir="ltr"
            />
          </label>
        </div>
      </WmsModal>
    </WmsPage>
  );
};

export default ClientsRatingsPanel;
