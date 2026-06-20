import React, { useState } from "react";
import {
  AlertOctagon,
  Power,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import api from "../../../api/axios";
import { toast } from "sonner";
import AccessControl from "../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../../components/design";

export default function ServerManagementTab() {
  const [isRestarting, setIsRestarting] = useState(false);

  const handleRestart = async () => {
    if (
      !window.confirm(
        "تحذير: سيتم إيقاف النظام مؤقتاً لجميع المستخدمين، هل أنت متأكد؟",
      )
    ) {
      return;
    }

    setIsRestarting(true);
    toast.info("تم إرسال أمر إعادة التشغيل...");

    try {
      await api.post("/server/restart");
      setTimeout(() => window.location.reload(), 5000);
    } catch (error) {
      toast.error("فشل إرسال أمر إعادة التشغيل");
      setIsRestarting(false);
    }
  };

  return (
    <WmsPage
      className="wms-direct-page wms-page-systemsettings-screens-servermanagementtab wms-system-settings-compact h-full overflow-y-auto custom-scrollbar"
      dir="rtl"
    >
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={Server}
          eyebrow="إعدادات النظام"
          title="إدارة المحرك والسيرفر"
          subtitle="منطقة تحكم حساسة لإعادة تشغيل السيرفر عند الحاجة مع تنبيه واضح قبل تنفيذ العملية."
          screenCode="SERVER_CTRL"
          actions={<WmsBadge tone="rose">صلاحية عالية</WmsBadge>}
        />

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsStatCard
            icon={ShieldAlert}
            tone="rose"
            label="مستوى الحساسية"
            value="حرج"
            trend="down"
            trendLabel="يتطلب تأكيد يدوي"
          />
          <WmsStatCard
            icon={Users}
            tone="gold"
            label="الأثر على المستخدمين"
            value="عام"
            trend="down"
            trendLabel="فصل مؤقت للجلسات"
          />
          <WmsStatCard
            icon={RefreshCw}
            tone="blue"
            label="حالة الأمر"
            value={isRestarting ? "جارٍ" : "جاهز"}
            trendLabel={isRestarting ? "إعادة التشغيل قيد التنفيذ" : "لا يوجد أمر نشط"}
          />
        </div>

        <WmsSection
          icon={ShieldAlert}
          tone="rose"
          title="منطقة حساسة"
          subtitle="استخدم هذا الإجراء فقط عند الحاجة الفعلية، لأن إعادة التشغيل ستوقف النظام مؤقتاً لجميع المستخدمين."
          actions={<WmsBadge tone={isRestarting ? "gold" : "light"}>{isRestarting ? "قيد التنفيذ" : "جاهز للتنفيذ"}</WmsBadge>}
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px]">
            <WmsCard tone="rose" icon={AlertOctagon} title="تنبيه قبل التنفيذ" subtitle="الإجراء يؤثر مباشرة على توفر الخدمة.">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                <div className="rounded-[16px] border border-red-100 bg-red-50 px-3 py-2 text-right">
                  <div className="text-[10px] font-black text-red-500">الأثر</div>
                  <div className="mt-1 text-[12px] font-black text-[#123B5D]">توقف مؤقت للنظام</div>
                </div>
                <div className="rounded-[16px] border border-[#ecd8a6] bg-[#fbf7ef] px-3 py-2 text-right">
                  <div className="text-[10px] font-black text-[#b8872f]">التأكيد</div>
                  <div className="mt-1 text-[12px] font-black text-[#123B5D]">نافذة تأكيد إلزامية</div>
                </div>
                <div className="rounded-[16px] border border-[#d8e6ee] bg-[#f8fbfd] px-3 py-2 text-right">
                  <div className="text-[10px] font-black text-[#71839a]">الصلاحية</div>
                  <div className="mt-1 text-[12px] font-black text-[#123B5D]">إدارة الخادم فقط</div>
                </div>
              </div>

              <p className="mt-3 text-[11px] font-bold leading-relaxed text-[#71839a]">
                بعد إرسال الأمر، يحاول النظام إعادة تحميل الصفحة تلقائياً بعد خمس ثوانٍ. في حالة فشل الطلب، يتم إيقاف حالة الانتظار وإظهار رسالة خطأ.
              </p>
            </WmsCard>

            <WmsCard tone="blue" className="flex flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[17px] border border-[#ecd8a6] bg-[#fbf7ef] text-[#b8872f]">
                {isRestarting ? <RefreshCw className="h-6 w-6 animate-spin" /> : <Power className="h-6 w-6" />}
              </div>
              <div className="text-[14px] font-black text-[#123B5D]">
                {isRestarting ? "جاري إعادة تشغيل النظام" : "إعادة تشغيل النظام"}
              </div>
              <div className="mt-1 text-[10px] font-bold text-[#71839a]">
                أمر حساس ومقيد بالصلاحيات
              </div>

              <AccessControl
                code="SYSTEMSETTINGS_SCREENS_SERVERMANAGEMENTTAB_ACTION"
                permissionNumber={1258}
                name="عنصر إجراء رقم 1260"
                moduleName="إدارة الخادم"
                tabName="ServerManagement"
                type="action"
                rangeStart={1258}
                rangeEnd={1258}
              >
                <WmsActionButton
                  icon={isRestarting ? RefreshCw : ShieldCheck}
                  variant="danger"
                  size="lg"
                  loading={isRestarting}
                  onClick={handleRestart}
                  disabled={isRestarting}
                  className="mt-4 w-full justify-center"
                >
                  {isRestarting ? "جاري إعادة التشغيل..." : "تأكيد إعادة التشغيل"}
                </WmsActionButton>
              </AccessControl>
            </WmsCard>
          </div>
        </WmsSection>
      </div>
    </WmsPage>
  );
}
