import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "../../api/axios";
import {
  AlertTriangle,
  Building,
  Calendar,
  DollarSign,
  Edit3,
  FileText,
  ListChecks,
  Loader2,
  Printer,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import { WmsActionButton, WmsBadge, WmsModal, WmsStatCard, WmsTable } from "../../components/design";

const STATUS_CONFIG = {
  DRAFT: { label: "مسودة", tone: "light" },
  PENDING_APPROVAL: { label: "تحت المراجعة", tone: "blue" },
  APPROVED: { label: "معتمد", tone: "green" },
  SENT: { label: "بانتظار توقيع المالك", tone: "gold" },
  REJECTED: { label: "مرفوض", tone: "red" },
  ACCEPTED: { label: "مقبول", tone: "green" },
  PARTIALLY_PAID: { label: "مسدد جزئياً", tone: "gold" },
  CANCELLED: { label: "ملغى", tone: "red" },
};

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString("ar-SA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getClientName = (client) => {
  if (!client?.name) return "عميل غير محدد";
  if (typeof client.name === "object") return client.name.ar || client.name.en || "عميل غير محدد";
  return client.name;
};

export default function QuotationDetailsModal({ isOpen, onClose, quotationId, onPrint, onEdit }) {
  const {
    data: quote,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["quotation-detail-modal", quotationId],
    queryFn: async () => {
      const res = await axios.get(`/quotations/${quotationId}`);
      return res.data.data;
    },
    enabled: !!quotationId && isOpen,
  });

  const status = STATUS_CONFIG[quote?.status] || { label: quote?.status || "غير محدد", tone: "light" };

  const itemColumns = useMemo(
    () => [
      { header: "م", key: "index", render: (_, index) => <span className="font-mono text-slate-400">{index + 1}</span> },
      { header: "وصف الخدمة", key: "title", render: (item) => <span className="font-black text-[#123f59]">{item.title || "---"}</span> },
      { header: "الكمية", key: "quantity", render: (item) => <span className="font-mono">{item.quantity || 0} {item.unit || ""}</span> },
      { header: "سعر الوحدة", key: "unitPrice", render: (item) => <span className="font-mono">{formatCurrency(item.unitPrice)}</span> },
      { header: "الإجمالي", key: "subtotal", render: (item) => <span className="font-mono font-black text-[#123f59]">{formatCurrency(item.subtotal)}</span> },
    ],
    []
  );

  if (!isOpen) return null;

  const modalActions =
    !isLoading && quote && !isError ? (
      <>
        <WmsActionButton
          icon={Edit3}
          variant="light"
          onClick={() => {
            onClose();
            onEdit?.(quote);
          }}
        >
          تعديل
        </WmsActionButton>
        <WmsActionButton
          icon={Printer}
          variant="primary"
          onClick={() => {
            onClose();
            onPrint?.(quote.id);
          }}
        >
          طباعة / تصدير
        </WmsActionButton>
      </>
    ) : null;

  return (
    <WmsModal
      open={isOpen}
      onClose={onClose}
      title="تفاصيل عرض السعر"
      subtitle="استعراض سريع للبيانات والبنود"
      icon={FileText}
      className="wms-quotation-details-modal"
      footer={modalActions}
    >
      <div className="wms-quotation-details-page" dir="rtl">
        {isLoading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-[#123f59]" />
            <p className="font-bold text-slate-500">جاري جلب تفاصيل العرض...</p>
          </div>
        ) : isError || !quote ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 text-red-500">
            <AlertTriangle className="h-10 w-10" />
            <p className="font-bold">حدث خطأ أثناء جلب البيانات</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d8b46a]/25 bg-white px-3 py-2 shadow-sm">
              <div className="flex min-w-0 items-center gap-2">
                <WmsBadge tone="light" className="font-mono">{quote.number}</WmsBadge>
                <WmsBadge tone={status.tone}>{status.label}</WmsBadge>
              </div>
              <span className="text-[10px] font-black text-slate-400">كود العرض: {quote.id}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
              <WmsStatCard
                label="تاريخ الإصدار"
                value={format(new Date(quote.issueDate), "yyyy-MM-dd", { locale: arSA })}
                icon={Calendar}
                tone="teal"
              />
              <WmsStatCard label="الحالة الحالية" value={status.label} icon={ShieldCheck} tone="blue" />
              <WmsStatCard label="العميل" value={getClientName(quote.client)} icon={UserCheck} tone="gold" />
              <WmsStatCard label="الإجمالي النهائي" value={`${formatCurrency(quote.total)} ر.س`} icon={DollarSign} tone="green" />
            </div>

            <section className="wms-quotation-info-card">
              <header className="wms-quotation-info-card__header">
                <Building className="h-4 w-4 text-[#c5983c]" />
                <h3>بيانات المشروع والملكية</h3>
              </header>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <InfoItem label="نوع المعاملة / الخدمة" value={quote.transactionTypeId || "---"} />
                <InfoItem label="كود الأرشفة" value={quote.ownership?.code || "---"} mono />
                <InfoItem label="رقم الصك الرئيسي" value={quote.ownership?.deedNumber || "---"} mono />
                <InfoItem label="الصفة القانونية للتوقيع" value={quote.signatureMethod === "SELF" ? "المالك مباشرة" : "ممثل نظامي / مفوض"} />
              </div>
            </section>

            <section className="wms-quotation-info-card">
              <header className="wms-quotation-info-card__header force-dark-header">
                <ListChecks className="h-4 w-4 text-[#e2bf74]" />
                <h3>البنود ونطاق الأعمال</h3>
              </header>
              <WmsTable
                className="wms-quotation-details-table"
                columns={itemColumns}
                data={quote.items || []}
                rowKey={(item, index) => item.id || index}
                empty="لا توجد بنود مسجلة في هذا العرض"
              />
              {quote.items?.length > 0 ? (
                <div className="grid gap-1 border-t border-[#e8ddc8] bg-[#fbf8f1]/45 p-2 text-[11px] font-black text-[#123f59] sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                    <span>المجموع الفرعي</span>
                    <span className="font-mono">{formatCurrency(quote.subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                    <span>ضريبة القيمة المضافة ({quote.taxRate * 100}%)</span>
                    <span className="font-mono">{formatCurrency(quote.taxAmount)}</span>
                  </div>
                </div>
              ) : null}
            </section>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <section className="wms-quotation-info-card">
                <header className="wms-quotation-info-card__header">
                  <h3>جدول الدفعات المالية</h3>
                </header>
                <div className="space-y-2 p-3">
                  {quote.payments?.length > 0 ? (
                    quote.payments.map((payment, index) => (
                      <div key={payment.id || index} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-2 text-xs">
                        <div>
                          <div className="font-black text-[#123f59]">الدفعة {payment.installmentNumber} ({payment.percentage}%)</div>
                          <div className="mt-0.5 text-[10px] font-bold text-slate-500">{payment.dueCondition || "حسب الاتفاق"}</div>
                        </div>
                        <div className="font-mono font-black text-emerald-700">{formatCurrency(payment.amount)} ر.س</div>
                      </div>
                    ))
                  ) : (
                    <div className="py-5 text-center text-xs font-bold text-slate-400">لا توجد دفعات مسجلة</div>
                  )}
                </div>
              </section>

              <section className="wms-quotation-info-card">
                <header className="wms-quotation-info-card__header">
                  <h3>الشروط والأحكام</h3>
                </header>
                <div className="p-3">
                  <div className="max-h-[260px] overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-xs font-medium leading-loose text-slate-600 custom-scrollbar-slim whitespace-pre-wrap">
                    {quote.terms || "لا توجد شروط مرفقة بهذا العرض."}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </WmsModal>
  );
}

function InfoItem({ label, value, mono = false }) {
  return (
    <div>
      <div className="mb-1 text-[10px] font-bold text-slate-500">{label}</div>
      <div className={`text-xs font-black text-slate-800 ${mono ? "font-mono" : ""}`.trim()}>{value}</div>
    </div>
  );
}
