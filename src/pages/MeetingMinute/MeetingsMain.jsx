import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios"; // 💡 تأكد من مسار الـ axios الصحيح لمشروعك
import { toast } from "sonner";
import { Plus, Search, Filter, CalendarDays, Users, FileText, ChevronLeft, Briefcase, Link as LinkIcon, Trash2, Copy, CheckCircle, ClipboardList, Sparkles, AlertTriangle, Zap, Gauge, Bot, Loader2 } from "lucide-react";
import MeetingMinuteGenerator from "./MeetingGenerator/MeetingMinuteGenerator";
import AccessControl from "../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsCard, WmsPage, WmsPageHero, WmsSection, WmsStatCard, WmsTable } from "../../components/design";
export default function MeetingsMain({
  onCreateQuote,
  onCreateTransaction,
  onCreateContract,
  onNavigate
}) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredStatus, setFilteredStatus] = useState("all");
  const [selectedMinute, setSelectedMinute] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // =========================================
  // 🚀 1. جلب البيانات من الباك إند
  // =========================================
  const {
    data: minutes = [],
    isLoading
  } = useQuery({
    queryKey: ["meeting-minutes"],
    queryFn: async () => {
      const res = await api.get("/meeting-minutes");
      return res.data?.data || [];
    }
  });

  // =========================================
  // 🚀 2. عمليات الحفظ (إنشاء وتحديث)
  // =========================================
  const saveMutation = useMutation({
    mutationFn: async minuteData => {
      if (minuteData.isNewRecord) {
        return await api.post("/meeting-minutes", minuteData);
      } else {
        return await api.put(`/meeting-minutes/${minuteData.id}`, minuteData);
      }
    },
    onSuccess: res => {
      queryClient.invalidateQueries(["meeting-minutes"]);
      // إذا كان سجلاً جديداً، نحدث الحالة بالـ ID القادم من السيرفر لكي يعمل الحفظ التلقائي لاحقاً كتحديث
      if (selectedMinute && selectedMinute.isNewRecord) {
        setSelectedMinute({
          ...res.data,
          isNewRecord: false
        });
      }
    },
    onError: error => {
      toast.error("حدث خطأ أثناء حفظ المحضر");
    }
  });

  // 🚀 دالة الحفظ المحدثة (ترجع الـ Promise للمكون الفرعي)
  const handleSave = async (savedMinute, closeAfter = true) => {
    try {
      // نستخدم mutateAsync لكي ننتظر الرد من السيرفر
      const res = await saveMutation.mutateAsync(savedMinute);
      if (closeAfter) {
        setIsGenerating(false);
        setSelectedMinute(null);
        toast.success("تم حفظ المحضر بنجاح");
      } else {
        // تحديث العنصر المحدد لكي لا يتم إنشاؤه مرة أخرى
        if (selectedMinute && selectedMinute.isNewRecord) {
          setSelectedMinute({
            ...res.data,
            isNewRecord: false
          });
        }
      }
      return res.data; // 💡 إرجاع بيانات السيرفر (تحتوي على الـ ID الحقيقي)
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // =========================================
  // 🚀 3. عملية الحذف
  // =========================================
  const deleteMutation = useMutation({
    mutationFn: async id => await api.delete(`/meeting-minutes/${id}`),
    onSuccess: () => {
      toast.success("تم حذف المحضر بنجاح");
      queryClient.invalidateQueries(["meeting-minutes"]);
    }
  });
  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (window.confirm("هل أنت متأكد من حذف هذا المحضر نهائياً؟")) {
      deleteMutation.mutate(id);
    }
  };

  // =========================================
  // 🚀 4. عملية النسخ (Duplication)
  // =========================================
  const handleDuplicate = (id, e) => {
    e.stopPropagation();
    const original = minutes.find(m => m.id === id);
    if (original) {
      const {
        id: oldId,
        ...rest
      } = original; // إزالة الـ ID القديم
      const duplicate = {
        ...rest,
        isNewRecord: true,
        referenceNumber: `MM-${new Date().getFullYear()}-${String(minutes.length + 1).padStart(3, "0")}`,
        title: `${original.title} (نسخة)`,
        status: "مسودة"
      };
      const duplicateToast = toast.loading("جاري نسخ المحضر...");
      saveMutation.mutate(duplicate, {
        onSuccess: () => {
          toast.success("تم نسخ المحضر بنجاح", {
            id: duplicateToast
          });
        }
      });
    }
  };

  // =========================================
  // 💡 دوال مساعدة وتحضير البيانات
  // =========================================
  const handleCreateNew = () => {
    const newMinute = {
      isNewRecord: true,
      // 💡 علامة للميوتيشن أنه جديد
      referenceNumber: `MM-${new Date().getFullYear()}-${String(minutes.length + 1).padStart(3, "0")}`,
      title: "",
      status: "مسودة",
      meetingType: "إداري",
      meetingCapacity: "استعراض",
      isFollowUp: false,
      meetingDate: new Date().toISOString().split("T")[0],
      startTime: "10:00",
      endTime: "11:00",
      preparationDate: new Date().toISOString().split("T")[0],
      location: "مقر الشركة",
      channel: "اجتماع حضوري",
      requester: "",
      clientName: "",
      attendees: [],
      axes: [],
      steps: [],
      attachments: []
    };
    setSelectedMinute(newMinute);
    setIsGenerating(true);
  };
  const handleViewMinute = (minute, e) => {
    e?.stopPropagation?.();
    if (!minute) return;
    setSelectedMinute({
      ...minute,
      isNewRecord: false
    });
    setIsGenerating(true);
  };
  const goToModule = (route, payload = {}) => {
    const detail = {
      route,
      payload,
      source: "meeting-minutes",
      minuteId: payload?.minute?.id || payload?.minuteId || null,
      minuteReference: payload?.minute?.referenceNumber || payload?.referenceNumber || null
    };
    if (typeof onNavigate === "function") {
      onNavigate(route, detail);
      return true;
    }
    window.dispatchEvent(new CustomEvent("wms:navigate", {
      detail
    }));
    window.dispatchEvent(new CustomEvent("wms:open-module", {
      detail
    }));
    try {
      window.location.hash = route.startsWith("#") ? route : `#/${route}`;
    } catch (_) {}
    toast.success("تم إرسال أمر الانتقال للصفحة المطلوبة.");
    return true;
  };
  const handleCreateQuoteFromMinute = (minute, e) => {
    e?.stopPropagation?.();
    if (typeof onCreateQuote === "function") {
      onCreateQuote(minute);
      return;
    }
    goToModule("quotes", {
      action: "create",
      source: "meeting-minute",
      minute,
      minuteId: minute?.id,
      referenceNumber: minute?.referenceNumber
    });
  };
  const handleCreateTransactionFromMinute = (minute, e) => {
    e?.stopPropagation?.();
    if (typeof onCreateTransaction === "function") {
      onCreateTransaction(minute);
      return;
    }
    goToModule("transactions", {
      action: "create",
      source: "meeting-minute",
      minute,
      minuteId: minute?.id,
      referenceNumber: minute?.referenceNumber
    });
  };
  const handleOpenTransactionFromMinute = (minute, e) => {
    e?.stopPropagation?.();
    goToModule("transactions", {
      action: "open",
      transactionId: minute?.transactionId,
      transactionRef: minute?.transactionRef,
      source: "meeting-minute",
      minute,
      minuteId: minute?.id
    });
  };
  const handleCreateContractFromMinute = (minute, e) => {
    e?.stopPropagation?.();
    if (typeof onCreateContract === "function") {
      onCreateContract(minute);
      return;
    }
    goToModule("contracts", {
      action: "create",
      source: "meeting-minute",
      minute,
      minuteId: minute?.id,
      referenceNumber: minute?.referenceNumber
    });
  };
  const filteredMinutes = minutes.filter(m => {
    const matchesSearch = (m.title || "").includes(searchTerm) || (m.clientName || "").includes(searchTerm) || (m.referenceNumber || "").includes(searchTerm);
    const matchesStatus = filteredStatus === "all" || m.status === filteredStatus;
    return matchesSearch && matchesStatus;
  });
  const getStatusColor = status => {
    switch (status) {
      case "مسودة":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "مؤرشف":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default:
        return "bg-[#fbf8f1] text-[#334155] border-[#e8ddc8]";
    }
  };
  const getStatusTone = status => {
    switch (status) {
      case "مؤرشف":
        return "green";
      case "مسودة":
        return "gold";
      default:
        return "light";
    }
  };

  const archivedCount = minutes.filter(m => m.status === "مؤرشف").length;
  const draftCount = minutes.filter(m => m.status === "مسودة").length;

  const minuteColumns = [{
    key: "reference",
    header: "المرجع والتفاصيل",
    render: minute => <button type="button" onClick={() => handleViewMinute(minute)} className="w-full text-right">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <WmsBadge tone="light">{minute.referenceNumber || "بدون مرجع"}</WmsBadge>
            {minute.linkedQuoteId ? <WmsBadge tone="green">عرض سعر</WmsBadge> : null}
            {minute.linkedContractId ? <WmsBadge tone="blue">عقد</WmsBadge> : null}
            {minute.transactionId ? <WmsBadge tone="gold">معاملة</WmsBadge> : null}
          </div>
          <span className="text-[12px] font-black leading-relaxed text-[#123f59]">
            {minute.title || "محضر بدون عنوان"}
          </span>
        </div>
      </button>
  }, {
    key: "client",
    header: "العميل / المعني",
    render: minute => <div className="flex items-start gap-2">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#e8ddc8] bg-[#fbf8f1] text-[#8da0bb]">
          <Users className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[12px] font-black text-[#334155]">{minute.clientName || "غير محدد"}</div>
          {minute.attendees?.length > 0 ? <div className="mt-1 text-[10px] font-bold text-[#0e7490]">{minute.attendees.length} حاضر</div> : null}
        </div>
      </div>
  }, {
    key: "date",
    header: "التاريخ والمكان",
    render: minute => <div>
        <div className="text-[11px] font-black text-[#334155]">{minute.meetingDate || "غير محدد"}</div>
        <div className="mt-1 max-w-[190px] text-[10px] font-bold leading-relaxed text-[#60738f]">
          {minute.location || minute.channel || "بدون موقع"}
        </div>
      </div>
  }, {
    key: "ai",
    header: "التحليل الذكي",
    render: minute => <WmsBadge tone={minute.finalOutcomes ? "green" : "gold"}>
        {minute.finalOutcomes ? "موجز ذكي" : "قيد المعالجة"}
      </WmsBadge>
  }, {
    key: "status",
    header: "الحالة",
    render: minute => <WmsBadge tone={getStatusTone(minute.status)}>{minute.status || "غير محدد"}</WmsBadge>
  }, {
    key: "actions",
    header: "إجراءات",
    render: minute => <div className="wms-meeting-actions-grid grid min-w-[170px] grid-cols-2 gap-1.5" onClick={event => event.stopPropagation()}>
        <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={800} name={"عرض / معاينة المحضر"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
          <WmsActionButton icon={FileText} variant="teal" size="sm" onClick={e => handleViewMinute(minute, e)}>
            عرض
          </WmsActionButton>
        </AccessControl>

        {minute.transactionId ? <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={801} name={"عرض المعاملة"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
            <WmsActionButton icon={LinkIcon} variant="teal" size="sm" onClick={e => handleOpenTransactionFromMinute(minute, e)}>
              فتح
            </WmsActionButton>
          </AccessControl> : <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={802} name={"إنشاء معاملة"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
            <WmsActionButton icon={Briefcase} variant="gold" size="sm" onClick={e => handleCreateTransactionFromMinute(minute, e)}>
              معاملة
            </WmsActionButton>
          </AccessControl>}

        <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={803} name={"نسخ المحضر"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
          <WmsActionButton icon={Copy} variant="light" size="sm" onClick={e => handleDuplicate(minute.id, e)}>
            نسخ
          </WmsActionButton>
        </AccessControl>

        <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={804} name={"حذف المحضر"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
          <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={e => handleDelete(minute.id, e)}>
            حذف
          </WmsActionButton>
        </AccessControl>
      </div>
  }];

  return (
    <WmsPage className="wms-meetings-compact">
      <div className="wms-ds-stack wms-ds-page__inner">
        <WmsPageHero
          eyebrow="التوثيق والاجتماعات"
          title="إدارة محاضر الاجتماعات"
          subtitle="لوحة موحدة لتوثيق الاجتماعات، متابعة المسودات، وربط المحاضر بالمعاملات والعقود وعروض الأسعار."
          icon={ClipboardList}
          screenCode="MEETINGS"
          actions={
            <>
              <div className="relative min-w-[230px] flex-1 sm:w-80">
                <Search className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8da0bb]" />
                <input
                  type="text"
                  placeholder="بحث باسم المحضر، العميل أو المرجع..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="h-9 w-full rounded-xl border border-[#e8ddc8] bg-white pr-8 pl-3 text-[11px] font-bold text-[#123f59] outline-none transition focus:border-[#e2bf74] focus:ring-2 focus:ring-[#e2bf74]/25"
                />
              </div>

              <select
                value={filteredStatus}
                onChange={e => setFilteredStatus(e.target.value)}
                className="h-9 min-w-[140px] rounded-xl border border-[#e8ddc8] bg-white px-3 text-[11px] font-black text-[#123f59] outline-none transition focus:border-[#e2bf74] focus:ring-2 focus:ring-[#e2bf74]/25"
              >
                <option value="all">كل الحالات</option>
                <option value="مسودة">مسودة</option>
                <option value="مؤرشف">مؤرشف</option>
              </select>

              <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={799} name={"محضر جديد"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
                <WmsActionButton icon={Plus} variant="gold" onClick={handleCreateNew}>
                  محضر جديد
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي المحاضر" value={isLoading ? "-" : minutes.length} icon={FileText} tone="blue" />
          <WmsStatCard label="نتائج البحث" value={isLoading ? "-" : filteredMinutes.length} icon={Search} tone="teal" />
          <WmsStatCard label="مسودات قيد العمل" value={isLoading ? "-" : draftCount} icon={CalendarDays} tone="gold" />
          <WmsStatCard label="محاضر مؤرشفة" value={isLoading ? "-" : archivedCount} icon={CheckCircle} tone="green" />
        </div>

        <WmsSection
          title="سجل محاضر الاجتماعات"
          subtitle="جدول مختصر يعرض المرجع، العميل، التاريخ، حالة التحليل الذكي والإجراءات الرئيسية."
          icon={ClipboardList}
          tone="teal"
          actions={
            <WmsBadge tone="light">
              {filteredMinutes.length} ظاهر من أصل {minutes.length}
            </WmsBadge>
          }
        >
          {isLoading ? (
            <WmsCard className="items-center justify-center py-10 text-center" tone="teal">
              <Loader2 className="mx-auto mb-2 h-7 w-7 animate-spin text-[#0e7490]" />
              <p className="text-sm font-black text-[#123f59]">جاري جلب المحاضر...</p>
              <p className="mt-1 text-[11px] font-bold text-[#60738f]">يرجى الانتظار أثناء تحميل البيانات.</p>
            </WmsCard>
          ) : (
            <WmsTable
              columns={minuteColumns}
              data={filteredMinutes}
              rowKey="id"
              empty={
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <ClipboardList className="mb-3 h-10 w-10 text-[#8da0bb]" />
                  <p className="text-sm font-black text-[#123f59]">لا توجد محاضر مطابقة</p>
                  <p className="mt-1 text-[11px] font-bold text-[#60738f]">غيّر البحث أو أنشئ محضراً جديداً.</p>
                  <AccessControl code={"PAGES_MEETINGMINUTE_MEETINGSMAIN_ACTION"} permissionNumber={805} name={"إنشاء محضر جديد"} moduleName={"محاضر الاجتماعات"} tabName={"محاضر الاجتماعات"} type={"action"} rangeStart={799} rangeEnd={805}>
                    <WmsActionButton icon={Plus} variant="light" size="sm" className="mt-3" onClick={handleCreateNew}>
                      إنشاء محضر جديد
                    </WmsActionButton>
                  </AccessControl>
                </div>
              }
            />
          )}
        </WmsSection>

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsCard title="ربط ذكي بالمعاملات" subtitle="يمكن إنشاء معاملة أو فتح معاملة مرتبطة مباشرة من المحضر." icon={LinkIcon} tone="blue" />
          <WmsCard title="توليد محضر كامل" subtitle="فتح المحضر في مولد التوثيق مع إمكانية الحفظ والتحديث." icon={Bot} tone="purple" />
          <WmsCard title="إجراءات مختصرة" subtitle="عرض، نسخ، إنشاء معاملة أو حذف، دون مغادرة الصفحة." icon={Zap} tone="gold" />
        </div>
      </div>

      {isGenerating && selectedMinute && <MeetingMinuteGenerator minute={selectedMinute} onClose={() => {
        setIsGenerating(false);
        setSelectedMinute(null);
      }} onSave={handleSave} onGoToTransaction={onNavigate ? () => onNavigate("transactions") : undefined} onCreateQuote={handleCreateQuoteFromMinute} onCreateTransaction={handleCreateTransactionFromMinute} onCreateContract={handleCreateContractFromMinute} onNavigate={goToModule} isNew={selectedMinute.isNewRecord} />}
    </WmsPage>
  );
}