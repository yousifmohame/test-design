import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Globe,
  Key,
  Loader2,
  Monitor,
  MonitorSmartphone,
  Network,
  RefreshCw,
  Save,
  Server,
  ShieldCheck,
  Smartphone,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../../../api/axios";
import AccessControl from "../../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../../../../components/design";

export default function TailscaleIntegrationScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [formData, setFormData] = useState({
    tailnet: "-",
    apiKey: "",
    authKey: "",
    isActive: false,
  });
  const [hasExistingKey, setHasExistingKey] = useState(false);
  const [hasExistingAuthKey, setHasExistingAuthKey] = useState(false);
  const [devices, setDevices] = useState([]);
  const [isLoadingDevices, setIsLoadingDevices] = useState(false);
  const [selectedExitNode, setSelectedExitNode] = useState("");
  const [isSettingExitNode, setIsSettingExitNode] = useState(false);

  const fetchDevices = async () => {
    setIsLoadingDevices(true);
    try {
      const res = await api.get("/settings/tailscale/devices");
      if (res.data.success) setDevices(res.data.devices || []);
    } catch (error) {
      toast.error("لم نتمكن من جلب قائمة الأجهزة. تأكد من صحة مفتاح API.");
    } finally {
      setIsLoadingDevices(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await api.get("/settings/tailscale");
      if (res.data?.data) {
        setFormData({
          tailnet: res.data.data.tailnet || "-",
          apiKey: "",
          authKey: "",
          isActive: res.data.data.isActive || false,
        });
        setHasExistingKey(res.data.data.hasKey);
        setHasExistingAuthKey(res.data.data.hasAuthKey);
        if (res.data.data.hasKey) fetchDevices();
      }
    } catch (error) {
      toast.error("فشل في جلب إعدادات Tailscale");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async () => {
    if (!formData.tailnet) return toast.error("يرجى إدخال اسم شبكة Tailnet");
    if (!hasExistingKey && !formData.apiKey) return toast.error("يرجى إدخال مفتاح API");

    setIsSaving(true);
    try {
      await api.post("/settings/tailscale", formData);
      toast.success("تم حفظ إعدادات Tailscale بنجاح");
      setHasExistingKey(true);
      if (formData.authKey) setHasExistingAuthKey(true);
      setFormData((prev) => ({ ...prev, apiKey: "", authKey: "" }));
      fetchDevices();
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ أثناء الحفظ");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setConnectionStatus(null);
    try {
      const res = await api.get("/settings/tailscale/test");
      toast.success(res.data.message);
      setConnectionStatus({ success: true, count: res.data.devicesCount });
      fetchDevices();
    } catch (error) {
      toast.error(error.response?.data?.message || "فشل الاتصال بخوادم Tailscale");
      setConnectionStatus({ success: false });
    } finally {
      setIsTesting(false);
    }
  };

  const handleApplyExitNode = async () => {
    setIsSettingExitNode(true);
    try {
      const res = await api.post("/settings/tailscale/exit-node", {
        exitNodeIp: selectedExitNode,
      });
      if (res.data.success) toast.success(res.data.message);
    } catch (error) {
      toast.error("فشل في توجيه الإنترنت. تأكد من إعدادات السيرفر وصلاحياته.");
    } finally {
      setIsSettingExitNode(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("تم نسخ الأمر بنجاح");
  };

  const getOsIcon = (os) => {
    if (!os) return <Server className="h-4 w-4 text-[#8aa0b4]" />;
    const value = os.toLowerCase();
    if (value.includes("linux") || value.includes("ubuntu")) return <Terminal className="h-4 w-4 text-orange-500" />;
    if (value.includes("windows")) return <Monitor className="h-4 w-4 text-blue-500" />;
    if (value.includes("android") || value.includes("ios") || value.includes("mac")) return <Smartphone className="h-4 w-4 text-[#52677e]" />;
    return <Server className="h-4 w-4 text-[#8aa0b4]" />;
  };

  const provisionCommand = useMemo(
    () => `curl -s "${window.location.origin}/api/provision-tailscale?token=YOUR_SECRET" | bash`,
    [],
  );

  const activeDevicesCount = devices.filter((device) => device.status === "Active").length;
  const connectionTone = connectionStatus?.success ? "green" : connectionStatus ? "rose" : "light";

  const deviceColumns = [
    {
      header: "اسم الجهاز",
      key: "name",
      render: (device) => (
        <div className="flex items-center gap-2 font-black text-[#123B5D]">
          <span className="grid h-8 w-8 place-items-center rounded-[12px] border border-[#d8e6ee] bg-[#f7fbfd]">
            {getOsIcon(device.os)}
          </span>
          <span>{device.name}</span>
        </div>
      ),
    },
    {
      header: "النظام",
      key: "os",
      render: (device) => <span className="font-bold capitalize text-[#52677e]">{device.os || "غير معروف"}</span>,
    },
    {
      header: "IP الشبكة",
      key: "ip",
      render: (device) => (
        <span className="inline-flex rounded-lg border border-[#d8e6ee] bg-[#f7fbfd] px-2 py-1 font-mono text-[11px] font-black text-[#123B5D]" dir="ltr">
          {device.ip}
        </span>
      ),
    },
    {
      header: "الحالة",
      key: "status",
      render: (device) => (
        <WmsBadge tone={device.status === "Active" ? "green" : "light"}>
          {device.status === "Active" ? "نشط الآن" : "غير نشط"}
        </WmsBadge>
      ),
    },
  ];

  if (isLoading) {
    return (
      <WmsPage className="wms-direct-page wms-page-systemsettings-screens-tailscale-tailscalepage wms-system-settings-compact flex h-full min-h-[360px] items-center justify-center">
        <WmsCard tone="blue" className="min-w-[260px] items-center justify-center text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#0f6d7c]" />
          <span className="text-[12px] font-black text-[#123B5D]">جاري تحميل إعدادات Tailscale...</span>
        </WmsCard>
      </WmsPage>
    );
  }

  return (
    <WmsPage
      className="wms-direct-page wms-page-systemsettings-screens-tailscale-tailscalepage wms-system-settings-compact h-full overflow-y-auto custom-scrollbar"
      dir="rtl"
    >
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={Network}
          eyebrow="إعدادات النظام"
          title="إدارة شبكة Tailscale"
          subtitle="إدارة مفاتيح الربط، اختبار الاتصال، توجيه الإنترنت، ومتابعة الأجهزة المتصلة من شاشة مدمجة."
          screenCode="TAILSCALE"
          actions={
            <WmsBadge tone={hasExistingKey ? "green" : "gold"}>
              {hasExistingKey ? "مفتاح محفوظ" : "يتطلب مفتاح API"}
            </WmsBadge>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard
            icon={ShieldCheck}
            tone={hasExistingKey ? "green" : "gold"}
            label="مفتاح API"
            value={hasExistingKey ? "محفوظ" : "ناقص"}
            trendLabel={hasExistingKey ? "جاهز للاختبار" : "أدخل المفتاح للحفظ"}
          />
          <WmsStatCard
            icon={Key}
            tone={hasExistingAuthKey ? "teal" : "gold"}
            label="Auth Key"
            value={hasExistingAuthKey ? "محفوظ" : "اختياري"}
            trendLabel="للربط التلقائي للسيرفرات"
          />
          <WmsStatCard
            icon={MonitorSmartphone}
            tone="blue"
            label="الأجهزة"
            value={devices.length}
            trendLabel={`${activeDevicesCount} نشط حالياً`}
          />
          <WmsStatCard
            icon={Activity}
            tone={connectionStatus?.success ? "green" : connectionStatus ? "rose" : "teal"}
            label="الاتصال"
            value={connectionStatus?.success ? "نشط" : connectionStatus ? "فشل" : "غير مختبر"}
            trendLabel={connectionStatus?.success ? `${connectionStatus.count || 0} جهاز معروف` : "اختبار يدوي"}
          />
        </div>

        {connectionStatus ? (
          <WmsCard tone={connectionStatus.success ? "green" : "rose"} className="py-3">
            <div className="flex items-start gap-3 text-right">
              {connectionStatus.success ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#047857]" />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 text-[#be123c]" />
              )}
              <div>
                <div className="text-[13px] font-black text-[#123B5D]">
                  {connectionStatus.success ? "الاتصال نشط ومستقر" : "فشل في الاتصال"}
                </div>
                <div className="mt-1 text-[11px] font-bold leading-relaxed text-[#71839a]">
                  {connectionStatus.success
                    ? `تم التعرف على ${connectionStatus.count || 0} أجهزة متصلة بالشبكة حالياً.`
                    : "يرجى مراجعة مفتاح API واسم الشبكة ثم إعادة المحاولة."}
                </div>
              </div>
            </div>
          </WmsCard>
        ) : null}

        <WmsSection
          icon={Key}
          tone="blue"
          title="مفاتيح الربط والاختبار"
          subtitle="حقول مضغوطة لحفظ المفاتيح مع أمر الأتمتة واختبار الاتصال."
          actions={<WmsBadge tone={connectionTone}>{connectionStatus?.success ? "متصل" : connectionStatus ? "فشل" : "جاهز"}</WmsBadge>}
        >
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_360px]">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              <label className="block text-right">
                <span className="mb-1.5 flex items-center gap-2 text-[11px] font-black text-[#123B5D]">
                  <Server className="h-4 w-4 text-[#8aa0b4]" /> اسم Tailnet
                </span>
                <input
                  type="text"
                  name="tailnet"
                  value={formData.tailnet}
                  onChange={handleInputChange}
                  placeholder="يفضل تركها (-)"
                  dir="ltr"
                  className="w-full rounded-[14px] border border-[#d8e6ee] bg-[#f7fbfd] px-3 py-2 text-left font-mono text-[12px] font-bold text-[#123B5D] outline-none transition focus:border-[#0e7490] focus:bg-white"
                />
              </label>

              <label className="block text-right">
                <span className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-black text-[#123B5D]">
                  <span className="flex items-center gap-2"><Key className="h-4 w-4 text-[#8aa0b4]" /> مفتاح API</span>
                  {hasExistingKey ? <span className="text-[9px] text-[#047857]">محفوظ</span> : null}
                </span>
                <input
                  type="password"
                  name="apiKey"
                  value={formData.apiKey}
                  onChange={handleInputChange}
                  placeholder={hasExistingKey ? "•••••••••••• (اكتب للتحديث)" : "tskey-api-..."}
                  dir="ltr"
                  className="w-full rounded-[14px] border border-[#d8e6ee] bg-[#f7fbfd] px-3 py-2 text-left text-[12px] font-bold text-[#123B5D] outline-none transition focus:border-[#0e7490] focus:bg-white"
                />
              </label>

              <label className="block text-right">
                <span className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-black text-[#123B5D]">
                  <span className="flex items-center gap-2"><Key className="h-4 w-4 text-[#8aa0b4]" /> Auth Key</span>
                  {hasExistingAuthKey ? <span className="text-[9px] text-[#047857]">محفوظ</span> : null}
                </span>
                <input
                  type="password"
                  name="authKey"
                  value={formData.authKey}
                  onChange={handleInputChange}
                  placeholder={hasExistingAuthKey ? "•••••••••••• (اكتب للتحديث)" : "tskey-auth-..."}
                  dir="ltr"
                  className="w-full rounded-[14px] border border-[#d8e6ee] bg-[#f7fbfd] px-3 py-2 text-left text-[12px] font-bold text-[#123B5D] outline-none transition focus:border-[#0e7490] focus:bg-white"
                />
              </label>
            </div>

            <WmsCard tone="teal" className="gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-black text-[#123B5D]">
                  <Terminal className="h-4 w-4 text-[#0f6d7c]" /> أمر الأتمتة
                </div>
                <AccessControl
                  code="SCREENS_TAILSCALE_TAILSCALEPAGE_ACTION"
                  permissionNumber={1267}
                  name="نسخ الأمر"
                  moduleName="Tailscale"
                  tabName="Tailscale"
                  type="action"
                  rangeStart={1267}
                  rangeEnd={1271}
                >
                  <WmsActionButton icon={Copy} variant="light" size="sm" onClick={() => copyToClipboard(provisionCommand)}>
                    نسخ
                  </WmsActionButton>
                </AccessControl>
              </div>
              <code className="block overflow-x-auto rounded-[13px] border border-[#d8e6ee] bg-white px-3 py-2 text-left font-mono text-[10px] font-black text-[#0f6d7c]" dir="ltr">
                {provisionCommand}
              </code>
              <p className="text-[10px] font-bold leading-relaxed text-[#71839a]">
                استبدل YOUR_SECRET بالرمز الموجود في ملف .env قبل تشغيل الأمر على أي سيرفر جديد.
              </p>
            </WmsCard>
          </div>

          <div className="mt-3 flex flex-col gap-2 md:flex-row md:justify-end">
            <AccessControl
              code="SCREENS_TAILSCALE_TAILSCALEPAGE_ACTION"
              permissionNumber={1268}
              name="اختبار الاتصال"
              moduleName="Tailscale"
              tabName="Tailscale"
              type="action"
              rangeStart={1267}
              rangeEnd={1271}
            >
              <WmsActionButton
                icon={Activity}
                variant="light"
                size="md"
                loading={isTesting}
                onClick={handleTestConnection}
                disabled={isTesting || (!hasExistingKey && !formData.apiKey)}
              >
                اختبار الاتصال
              </WmsActionButton>
            </AccessControl>

            <AccessControl
              code="SCREENS_TAILSCALE_TAILSCALEPAGE_ACTION"
              permissionNumber={1269}
              name="حفظ الإعدادات"
              moduleName="Tailscale"
              tabName="Tailscale"
              type="action"
              rangeStart={1267}
              rangeEnd={1271}
            >
              <WmsActionButton icon={Save} variant="primary" size="md" loading={isSaving} onClick={handleSave} disabled={isSaving}>
                حفظ الإعدادات
              </WmsActionButton>
            </AccessControl>
          </div>
        </WmsSection>

        <WmsSection
          icon={Globe}
          tone="teal"
          title="توجيه إنترنت السيرفر"
          subtitle="اختيار Exit Node متاح أو إيقاف التوجيه للعودة إلى اتصال السيرفر الافتراضي."
          actions={<WmsBadge tone="light">Exit Node</WmsBadge>}
        >
          <div className="grid grid-cols-1 items-end gap-3 lg:grid-cols-[1fr_auto]">
            <label className="block text-right">
              <span className="mb-1.5 block text-[11px] font-black text-[#123B5D]">اختر جهاز التوجيه المتاح</span>
              <div className="relative">
                <select
                  value={selectedExitNode}
                  onChange={(e) => setSelectedExitNode(e.target.value)}
                  disabled={isLoadingDevices || devices.length === 0}
                  className="w-full appearance-none rounded-[14px] border border-[#d8e6ee] bg-white px-3 py-2 text-[12px] font-bold text-[#123B5D] outline-none transition focus:border-[#0e7490]"
                >
                  <option value="">إيقاف التوجيه والعودة لإنترنت السيرفر الافتراضي</option>
                  {devices.map((dev) => (
                    <option key={dev.id} value={dev.ip}>
                      {dev.name} - ({dev.ip})
                    </option>
                  ))}
                </select>
                {isLoadingDevices ? <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#0f6d7c]" /> : null}
              </div>
            </label>

            <AccessControl
              code="SCREENS_TAILSCALE_TAILSCALEPAGE_ACTION"
              permissionNumber={1270}
              name="تطبيق التوجيه"
              moduleName="Tailscale"
              tabName="Tailscale"
              type="action"
              rangeStart={1267}
              rangeEnd={1271}
            >
              <WmsActionButton
                icon={MonitorSmartphone}
                variant="teal"
                size="md"
                loading={isSettingExitNode}
                onClick={handleApplyExitNode}
                disabled={isSettingExitNode || isLoadingDevices}
                className="w-full lg:w-auto"
              >
                تطبيق التوجيه
              </WmsActionButton>
            </AccessControl>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-[14px] border border-[#ecd8a6] bg-[#fbf7ef] px-3 py-2 text-[10.5px] font-bold leading-relaxed text-[#7a5a1f]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>يجب تفعيل خيار Run as exit node من إعدادات Tailscale في الجهاز المراد استخدامه كمسار إنترنت.</span>
          </div>
        </WmsSection>

        <WmsSection
          icon={Monitor}
          tone="blue"
          title="الأجهزة المتصلة بالشبكة الافتراضية"
          subtitle="قائمة مدمجة لحالة أجهزة الموظفين والسيرفرات المرتبطة بالشبكة."
          actions={
            <AccessControl
              code="SCREENS_TAILSCALE_TAILSCALEPAGE_ACTION"
              permissionNumber={1271}
              name="تحديث القائمة"
              moduleName="Tailscale"
              tabName="Tailscale"
              type="action"
              rangeStart={1267}
              rangeEnd={1271}
            >
              <WmsActionButton icon={RefreshCw} variant="light" size="sm" loading={isLoadingDevices} onClick={fetchDevices} disabled={isLoadingDevices}>
                تحديث القائمة
              </WmsActionButton>
            </AccessControl>
          }
        >
          {isLoadingDevices && devices.length === 0 ? (
            <WmsCard tone="blue" className="items-center justify-center py-8 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#0f6d7c]" />
              <span className="text-[12px] font-black text-[#123B5D]">جاري تحميل الأجهزة...</span>
            </WmsCard>
          ) : (
            <WmsTable
              columns={deviceColumns}
              data={devices}
              rowKey="id"
              empty="لا توجد أجهزة متصلة، أو يرجى التأكد من صحة مفتاح API وإجراء اختبار الاتصال."
            />
          )}
        </WmsSection>
      </div>
    </WmsPage>
  );
}
