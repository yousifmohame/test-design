import React, { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import {
  Activity,
  AlertTriangle,
  Cpu,
  HardDrive,
  Loader2,
  MemoryStick,
  Server,
} from "lucide-react";
import {
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../../components/design";

const clampPercent = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(100, Math.max(0, numeric));
};

const displayValue = (value, fallback = "-") => {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
};

function ProgressBar({ value, warning = false, tone = "teal" }) {
  const percent = clampPercent(value);
  const barClass = warning
    ? "bg-red-500"
    : tone === "gold"
      ? "bg-[#d9b85b]"
      : "bg-[#0f6d7c]";

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#d8e6ee]">
      <div
        className={`h-full rounded-full transition-all duration-500 ${barClass}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function StatusPanel({ type = "loading" }) {
  const isLoading = type === "loading";

  return (
    <div className="wms-card-clean flex min-h-[260px] flex-col items-center justify-center rounded-[24px] border border-[#d8e6ee] bg-white p-8 text-center shadow-sm">
      <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-[20px] ${isLoading ? "bg-[#eef7f6] text-[#0f6d7c]" : "bg-red-50 text-red-500"}`}>
        {isLoading ? (
          <Loader2 className="h-7 w-7 animate-spin" />
        ) : (
          <AlertTriangle className="h-7 w-7" />
        )}
      </div>
      <h3 className="text-[15px] font-black text-[#123B5D]">
        {isLoading ? "جاري قراءة مستشعرات السيرفر..." : "فشل الاتصال بالسيرفر"}
      </h3>
      <p className="mt-2 max-w-md text-[12px] font-bold leading-relaxed text-[#71839a]">
        {isLoading
          ? "يتم تحديث مؤشرات المعالج والذاكرة والتخزين بشكل تلقائي كل خمس ثوانٍ."
          : "تعذر قراءة بيانات الموارد الحالية. تأكد من عمل السيرفر الداخلي ومن صلاحيات الاتصال."}
      </p>
    </div>
  );
}

function InfoPill({ label, value }) {
  return (
    <div className="rounded-[16px] border border-[#d8e6ee] bg-[#f8fbfd] px-3 py-2">
      <div className="text-[10px] font-black text-[#71839a]">{label}</div>
      <div className="mt-1 text-[13px] font-black text-[#123B5D]">{value}</div>
    </div>
  );
}

export default function HardwareMonitorTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchStats = async () => {
      try {
        const response = await api.get("/server/stats");
        if (isMounted) setStats(response.data);
      } catch (error) {
        console.error("Error fetching stats", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const disks = useMemo(() => {
    if (Array.isArray(stats?.disks) && stats.disks.length > 0) return stats.disks;
    if (stats?.disk) return [stats.disk];
    return [];
  }, [stats]);

  const cpuLoad = stats?.cpu?.load ?? stats?.cpuLoad ?? 0;
  const ramPercent = stats?.ram?.percent ?? 0;
  const ramTotal = stats?.ram?.total ?? 0;
  const ramUsed = stats?.ram?.used ?? 0;
  const cpuWarning = clampPercent(cpuLoad) >= 85;
  const ramWarning = clampPercent(ramPercent) >= 85;

  return (
    <WmsPage
      className="wms-direct-page wms-page-systemsettings-screens-hardwaremonitortab wms-system-settings-compact h-full overflow-y-auto custom-scrollbar bg-[#eef5f7] font-[Tajawal]"
      dir="rtl"
    >
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={Server}
          eyebrow="مراقبة النظام"
          title="مراقبة الموارد"
          subtitle="متابعة حالة السيرفر، المعالج، الذاكرة، ووحدات التخزين بشكل لحظي ومنظم."
          screenCode="LIVE / 5s"
        />

        {loading ? (
          <StatusPanel />
        ) : !stats ? (
          <StatusPanel type="error" />
        ) : (
          <>
            <div className="wms-ds-grid wms-ds-grid--4">
              <WmsStatCard
                icon={Cpu}
                tone={cpuWarning ? "rose" : "blue"}
                label="استهلاك المعالج"
                value={`${displayValue(cpuLoad, 0)}%`}
                trendLabel={cpuWarning ? "مرتفع ويحتاج متابعة" : "ضمن النطاق الطبيعي"}
                trend={cpuWarning ? "down" : "up"}
              />
              <WmsStatCard
                icon={Activity}
                tone={ramWarning ? "rose" : "teal"}
                label="استهلاك الذاكرة"
                value={`${displayValue(ramPercent, 0)}%`}
                trendLabel={`${displayValue(ramUsed, 0)} GB مستخدم`}
                trend={ramWarning ? "down" : "up"}
              />
              <WmsStatCard
                icon={MemoryStick}
                tone="gold"
                label="إجمالي الذاكرة"
                value={`${displayValue(ramTotal, 0)} GB`}
                trendLabel={`${stats?.ram?.sticks?.length || 0} شريحة مكتشفة`}
              />
              <WmsStatCard
                icon={HardDrive}
                tone="green"
                label="وحدات التخزين"
                value={disks.length}
                trendLabel="الأقراص المتصلة حالياً"
              />
            </div>

            <WmsSection
              icon={Cpu}
              tone={cpuWarning ? "rose" : "blue"}
              title="المعالج (CPU)"
              subtitle="معلومات المعالج ونسبة الاستهلاك الحالية."
              actions={
                <WmsBadge tone={cpuWarning ? "rose" : "light"}>
                  {cpuWarning ? "استهلاك مرتفع" : "مستقر"}
                </WmsBadge>
              }
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_220px]">
                <div className="rounded-[20px] border border-[#d8e6ee] bg-[#f8fbfd] p-4">
                  <div className="text-[11px] font-black text-[#71839a]">موديل المعالج</div>
                  <div className="mt-2 text-[15px] font-black leading-relaxed text-[#123B5D]">
                    {displayValue(stats?.cpu?.model, "غير متوفر")}
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoPill label="عدد الأنوية" value={`${displayValue(stats?.cpu?.cores)} Cores`} />
                    <InfoPill label="التحديث التلقائي" value="كل 5 ثوانٍ" />
                  </div>
                </div>

                <WmsCard tone={cpuWarning ? "rose" : "blue"} className="justify-center text-center">
                  <div className="text-[34px] font-black leading-none text-[#123B5D]">
                    {displayValue(cpuLoad, 0)}%
                  </div>
                  <div className="mt-2 text-[11px] font-black text-[#71839a]">الاستهلاك الحالي</div>
                  <div className="mt-4">
                    <ProgressBar value={cpuLoad} warning={cpuWarning} />
                  </div>
                </WmsCard>
              </div>
            </WmsSection>

            <WmsSection
              icon={Activity}
              tone={ramWarning ? "rose" : "teal"}
              title="الذاكرة العشوائية (RAM)"
              subtitle="نسبة استخدام الذاكرة وتفاصيل الشرائح المتوفرة في الجهاز."
              actions={<WmsBadge tone="light">الإجمالي: {displayValue(ramTotal, 0)} GB</WmsBadge>}
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
                <WmsCard tone={ramWarning ? "rose" : "teal"} className="justify-center text-center">
                  <div className="text-[34px] font-black leading-none text-[#123B5D]">
                    {displayValue(ramPercent, 0)}%
                  </div>
                  <div className="mt-2 text-[11px] font-black text-[#71839a]">نسبة الاستهلاك</div>
                  <div className="mt-4">
                    <ProgressBar value={ramPercent} warning={ramWarning} />
                  </div>
                  <div className="mt-3 text-[11px] font-black text-[#0f6d7c]">
                    مستخدم: {displayValue(ramUsed, 0)} GB
                  </div>
                </WmsCard>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {stats?.ram?.sticks?.length > 0 ? (
                    stats.ram.sticks.map((stick, index) => (
                      <WmsCard key={`${stick?.bank || "slot"}-${index}`} tone="teal">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[10px] font-black uppercase tracking-wide text-[#71839a]">
                              شريحة الذاكرة
                            </div>
                            <div className="mt-2 text-[18px] font-black text-[#123B5D]">
                              {displayValue(stick?.size, 0)} GB
                            </div>
                          </div>
                          <WmsBadge tone="light">Slot {displayValue(stick?.bank)}</WmsBadge>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <WmsBadge tone="light">{displayValue(stick?.type, "Unknown")}</WmsBadge>
                          <WmsBadge tone="light">{displayValue(stick?.clockSpeed)} MHz</WmsBadge>
                        </div>
                      </WmsCard>
                    ))
                  ) : (
                    <div className="col-span-full rounded-[20px] border border-dashed border-[#d8e6ee] bg-[#f8fbfd] p-6 text-center text-[12px] font-black text-[#71839a]">
                      بيانات شرائح الذاكرة غير متوفرة في هذا النظام
                    </div>
                  )}
                </div>
              </div>
            </WmsSection>

            <WmsSection
              icon={HardDrive}
              tone="gold"
              title="وحدات التخزين (Storage)"
              subtitle="نسبة امتلاء الأقراص المتصلة ومسارات التحميل الخاصة بها."
              actions={<WmsBadge tone="light">{disks.length} قرص</WmsBadge>}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {disks.length > 0 ? (
                  disks.map((disk, index) => {
                    const diskPercent = disk?.percent ?? 0;
                    const isWarning = clampPercent(diskPercent) > 85;

                    return (
                      <WmsCard key={`${disk?.mount || "disk"}-${index}`} tone={isWarning ? "rose" : "gold"}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] font-black text-[#123B5D]">
                              قرص مسار ({displayValue(disk?.mount, "/")})
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <WmsBadge tone={isWarning ? "rose" : "gold"}>{displayValue(disk?.type, "Drive")}</WmsBadge>
                              {isWarning ? <WmsBadge tone="rose">مساحة حرجة</WmsBadge> : null}
                            </div>
                          </div>
                          <div className={`text-[24px] font-black leading-none ${isWarning ? "text-red-600" : "text-[#123B5D]"}`}>
                            {displayValue(diskPercent, 0)}%
                          </div>
                        </div>

                        <div className="mt-4">
                          <ProgressBar value={diskPercent} warning={isWarning} tone="gold" />
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3 text-[10px] font-black">
                          <span className={isWarning ? "text-red-600" : "text-[#b8872f]"}>
                            {displayValue(disk?.used, 0)} GB مستخدم
                          </span>
                          <span className="text-[#71839a]">
                            {displayValue(disk?.total, 0)} GB كلي
                          </span>
                        </div>
                      </WmsCard>
                    );
                  })
                ) : (
                  <div className="col-span-full rounded-[20px] border border-dashed border-[#d8e6ee] bg-[#f8fbfd] p-6 text-center text-[12px] font-black text-[#71839a]">
                    لا توجد بيانات تخزين متاحة حالياً
                  </div>
                )}
              </div>
            </WmsSection>
          </>
        )}
      </div>
    </WmsPage>
  );
}
