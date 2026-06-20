import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllClients } from "../../../api/clientApi";
import { ExternalLink, FileCheck, FolderCheck, Loader2, Search, ShieldCheck, Zap } from "lucide-react";
import AccessControl from "../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../../../components/design";

const ClientsDocsPanel = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["clients_docs"],
    queryFn: () => getAllClients({ includeAttachments: "true" }),
  });

  const allDocs = useMemo(() => {
    const docs = [];
    clients.forEach((client) => {
      if (client.attachments?.length) {
        client.attachments.forEach((att) => {
          docs.push({
            ...att,
            clientName: client.name?.ar || client.name?.firstName || "غير محدد",
            clientCode: client.clientCode,
          });
        });
      }
    });
    return docs;
  }, [clients]);

  const filteredDocs = useMemo(() => {
    const term = searchTerm.trim();
    if (!term) return allDocs;
    return allDocs.filter(
      (doc) =>
        doc.fileName?.includes(term) ||
        doc.clientCode?.includes(term) ||
        doc.clientName?.includes(term) ||
        doc.fileType?.includes(term)
    );
  }, [allDocs, searchTerm]);

  const stats = useMemo(
    () => ({
      total: allDocs.length,
      active: allDocs.length,
      expiring: 0,
      expired: 0,
    }),
    [allDocs]
  );

  const columns = useMemo(
    () => [
      {
        key: "fileName",
        header: "الوثيقة",
        render: (doc) => (
          <div className="flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-[#0e7490]" />
            <span className="text-xs font-black text-[#123f59]">{doc.fileName || "بدون اسم"}</span>
          </div>
        ),
      },
      {
        key: "client",
        header: "العميل",
        render: (doc) => (
          <div>
            <div className="text-xs font-black text-[#123f59]">{doc.clientName}</div>
            <div className="mt-0.5 font-mono text-[10px] font-bold text-[#60738f]">{doc.clientCode}</div>
          </div>
        ),
      },
      { key: "fileType", header: "النوع", render: (doc) => <WmsBadge tone="light">{doc.fileType || "عام"}</WmsBadge> },
      {
        key: "createdAt",
        header: "تاريخ الرفع",
        render: (doc) => (
          <span className="font-mono text-[11px] font-bold text-[#60738f]">
            {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString("ar-SA") : "-"}
          </span>
        ),
      },
      { key: "status", header: "الحالة", render: () => <WmsBadge tone="green">سارية</WmsBadge> },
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
          title="وثائق العملاء المركزية"
          subtitle="عرض الوثائق المرتبطة بالعملاء مع بحث سريع، مؤشرات مختصرة وجدول موحد بنفس نظام التصميم."
          icon={FolderCheck}
          screenCode="CLT-DOCS"
          actions={
            <AccessControl
              code="CLIENTS_SCREENS_CLIENTSDOCSPANEL_ACTION"
              permissionNumber={377}
              name="إدارة الأنواع"
              moduleName="مستندات العملاء"
              tabName="مستندات العملاء"
              type="action"
              rangeStart={377}
              rangeEnd={377}
            >
              <WmsActionButton icon={ExternalLink} variant="gold">
                إدارة الأنواع
              </WmsActionButton>
            </AccessControl>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي الوثائق" value={stats.total} icon={FileCheck} tone="blue" trendLabel="كل الملفات المرفقة" />
          <WmsStatCard label="سارية" value={stats.active} icon={ShieldCheck} tone="green" trendLabel="صالحة حالياً" />
          <WmsStatCard label="تنتهي قريباً" value={stats.expiring} icon={Zap} tone="gold" trendLabel="خلال 30 يوم" />
          <WmsStatCard label="منتهية" value={stats.expired} icon={ShieldCheck} tone="rose" trendLabel="تحتاج متابعة" />
        </div>

        <WmsSection
          title="سجل الوثائق"
          subtitle="بحث وجدول مدمج بدون مساحات زائدة ليتناسب مع شاشات 15 إلى 18 بوصة."
          icon={FileCheck}
          tone="teal"
          actions={<WmsBadge tone="gold">{filteredDocs.length} وثيقة</WmsBadge>}
        >
          <div className="mb-3 flex items-center gap-2 rounded-[16px] border border-[#d8e6ee] bg-[#f7fbfd] px-3 py-2">
            <Search className="h-4 w-4 text-[#60738f]" />
            <input
              type="text"
              placeholder="بحث بالوثيقة أو كود العميل أو النوع..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8 flex-1 bg-transparent text-xs font-bold outline-none"
            />
          </div>

          <div className="mb-3 flex items-center gap-3 rounded-[16px] border border-[#d8e6ee] bg-[#f4fbfb] px-3 py-2">
            <Zap className="h-5 w-5 text-[#0e7490]" />
            <div>
              <div className="text-xs font-black text-[#123f59]">استخراج ذكي OCR / GPT</div>
              <div className="text-[10px] font-bold text-[#60738f]">ربط الوثائق بالعميل تلقائياً عند تفعيل الخدمة.</div>
            </div>
          </div>

          <WmsTable columns={columns} data={filteredDocs} rowKey="id" empty="لا توجد وثائق مطابقة" />
        </WmsSection>
      </div>
    </WmsPage>
  );
};

export default ClientsDocsPanel;
