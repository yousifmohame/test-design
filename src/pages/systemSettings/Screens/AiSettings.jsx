import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle,
  Cpu,
  Eye,
  EyeOff,
  Globe,
  Key,
  Save,
  ShieldCheck,
} from "lucide-react";
import api from "../../../api/axios";
import { toast } from "react-hot-toast";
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

export default function AiSettings({ onNavigate }) {
  const [apiKey, setApiKey] = useState("");
  const [aiConcurrency, setAiConcurrency] = useState(1);
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isConnected, setIsConnected] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get("/settings");
      if (res.data.success) {
        setApiKey(res.data.data.geminiApiKey || "");
        setAiConcurrency(res.data.data.aiConcurrency || 1);
        if (res.data.data.geminiApiKey) setIsConnected("connected");
      }
    } catch (error) {
      toast.error("فشل في مزامنة الإعدادات مع السيرفر");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!apiKey) return toast.error("يرجى تزويد مفتاح API صالح");
    setSaving(true);
    try {
      await api.put("/settings", {
        geminiApiKey: apiKey,
        aiConcurrency: parseInt(aiConcurrency, 10),
      });
      toast.success(
        "تم تحديث " +
          (apiKey.includes("*") ? "إعدادات الأداء" : "المفتاح المشفر") +
          " بنجاح",
      );
      fetchSettings();
    } catch (error) {
      toast.error("حدث خطأ تقني أثناء التشفير");
    } finally {
      setSaving(false);
    }
  };

  const concurrencyLevel = useMemo(() => {
    const value = Number(aiConcurrency || 1);
    if (value <= 2) return { label: "مستقر", tone: "teal" };
    if (value <= 3) return { label: "متوازن", tone: "gold" };
    return { label: "مرتفع", tone: "red" };
  }, [aiConcurrency]);

  if (loading) {
    return (
      <WmsPage className="wms-aisettings-compact">
        <div className="aisettings-loading-card">
          <Activity className="h-7 w-7 animate-spin" />
          <span>جاري تأمين الاتصال...</span>
        </div>
      </WmsPage>
    );
  }

  return (
    <WmsPage className="wms-aisettings-compact">
      <div className="wms-ds-stack aisettings-shell">
        <WmsPageHero
          eyebrow="إعدادات النظام"
          title="محرك الذكاء الاصطناعي"
          subtitle="إدارة مفتاح Gemini، التشفير، وسعة المعالجة ضمن شاشة موحدة وخفيفة."
          screenCode="AI SETTINGS"
          icon={BrainCircuit}
          actions={
            <AccessControl
              code="SYSTEMSETTINGS_SCREENS_AISETTINGS_ACTION"
              permissionNumber={1225}
              name="شاشة المراقبة الحية"
              moduleName="إعدادات الذكاء الاصطناعي"
              tabName="إعدادات الذكاء الاصطناعي"
              type="action"
              rangeStart={1225}
              rangeEnd={1227}
            >
              <WmsActionButton
                icon={Activity}
                variant="light"
                size="sm"
                onClick={() => onNavigate?.("AI_MONITOR")}
              >
                شاشة المراقبة الحية
              </WmsActionButton>
            </AccessControl>
          }
        />

        <div className="aisettings-stats-grid">
          <WmsStatCard
            label="حالة الربط"
            value={isConnected === "connected" ? "مفعّل" : "غير مفعّل"}
            icon={ShieldCheck}
            tone={isConnected === "connected" ? "teal" : "gold"}
            trendLabel={isConnected === "connected" ? "تم التحقق من التشفير" : "بانتظار مفتاح صالح"}
          />
          <WmsStatCard
            label="سعة المعالجة"
            value={`${aiConcurrency} Job`}
            icon={Cpu}
            tone={concurrencyLevel.tone}
            trendLabel={concurrencyLevel.label}
          />
          <WmsStatCard
            label="مزود الخدمة"
            value="Gemini"
            icon={Globe}
            tone="teal"
            trendLabel="Google AI Studio"
          />
        </div>

        <WmsSection
          title="إعدادات المفتاح الأمني"
          subtitle="تخزين مشفر للمفتاح مع التحكم في إظهاره وحفظه من نفس الشاشة."
          icon={Key}
          actions={
            isConnected === "connected" ? (
              <WmsBadge tone="green">تم التحقق من التشفير</WmsBadge>
            ) : (
              <WmsBadge tone="gold">يتطلب إعداد</WmsBadge>
            )
          }
          bodyClassName="aisettings-section-body"
        >
          <div className="aisettings-grid">
            <WmsCard title="مفتاح Google API" subtitle="يرجى إدخال المفتاح أو ترك المفتاح المشفر الحالي." icon={Key} tone="teal">
              <div className="aisettings-field-group">
                <div className="aisettings-field-head">
                  <label>Google API Key</label>
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">
                    جلب مفتاح جديد من Google
                  </a>
                </div>

                <div className="aisettings-key-input-wrap">
                  <input
                    type={showKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    dir="ltr"
                    placeholder="AIzaSy..."
                    className="aisettings-input aisettings-key-input"
                  />
                  <AccessControl
                    code="SYSTEMSETTINGS_SCREENS_AISETTINGS_ACTION"
                    permissionNumber={1226}
                    name="إظهار أو إخفاء المفتاح"
                    moduleName="إعدادات الذكاء الاصطناعي"
                    tabName="إعدادات الذكاء الاصطناعي"
                    type="action"
                    rangeStart={1225}
                    rangeEnd={1227}
                  >
                    <button
                      type="button"
                      onClick={() => setShowKey((prev) => !prev)}
                      className="aisettings-eye-button"
                      aria-label={showKey ? "إخفاء المفتاح" : "إظهار المفتاح"}
                    >
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </AccessControl>
                </div>

                <div className="aisettings-security-line">
                  <ShieldCheck className="h-4 w-4" />
                  <span>ظهور النجوم (***) يعني أن النظام يحتفظ بنسخة مشفرة وآمنة بالفعل.</span>
                </div>
              </div>
            </WmsCard>

            <WmsCard title="تشفير وحماية البيانات" subtitle="المفتاح لا يُعرض كنص واضح بعد حفظه." icon={ShieldCheck} tone="gold">
              <div className="aisettings-security-card">
                <div className="aisettings-security-icon">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4>تشفير AES-256 Symmetric</h4>
                  <p>
                    يتم تخزين المفتاح كـ Ciphertext داخل قاعدة البيانات، ولا يمكن فكه إلا من خلال مفتاح السيرفر الرئيسي الموجود في ملفات البيئة المحمية.
                  </p>
                </div>
              </div>
            </WmsCard>
          </div>
        </WmsSection>

        <WmsSection
          title="إدارة الأداء"
          subtitle="تحديد عدد المشاريع التي يستطيع السيرفر تحليلها في نفس اللحظة."
          icon={Cpu}
          bodyClassName="aisettings-section-body"
        >
          <div className="aisettings-performance-grid">
            <WmsCard title="سعة المعالجة المتزامنة" subtitle="تقليل العدد يحسن الاستقرار، وزيادته ترفع الإنتاجية عند توفر اتصال قوي." icon={Cpu} tone="teal">
              <div className="aisettings-concurrency-card">
                <div className="aisettings-select-block">
                  <span>عدد المهام المتزامنة</span>
                  <select
                    value={aiConcurrency}
                    onChange={(e) => setAiConcurrency(e.target.value)}
                    className="aisettings-concurrency-select"
                    dir="ltr"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? "Job" : "Jobs"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="aisettings-progress-track">
                  <div
                    className="aisettings-progress-value"
                    style={{ width: `${(Number(aiConcurrency) / 5) * 100}%` }}
                  />
                </div>

                <WmsBadge tone={concurrencyLevel.tone}>{concurrencyLevel.label}</WmsBadge>
              </div>
            </WmsCard>

            {Number(aiConcurrency) > 3 ? (
              <div className="aisettings-warning-box">
                <AlertTriangle className="h-5 w-5" />
                <span>
                  الرفع المتزامن لـ {aiConcurrency} مشاريع قد يسبب بطء في استجابة الشبكة للمستخدمين الآخرين.
                </span>
              </div>
            ) : (
              <div className="aisettings-success-box">
                <CheckCircle className="h-5 w-5" />
                <span>الإعداد الحالي مناسب للاستقرار والاستخدام اليومي.</span>
              </div>
            )}
          </div>
        </WmsSection>

        <div className="aisettings-footer-actions">
          <AccessControl
            code="SYSTEMSETTINGS_SCREENS_AISETTINGS_ACTION"
            permissionNumber={1227}
            name="حفظ وتأمين الإعدادات"
            moduleName="إعدادات الذكاء الاصطناعي"
            tabName="إعدادات الذكاء الاصطناعي"
            type="action"
            rangeStart={1225}
            rangeEnd={1227}
          >
            <WmsActionButton icon={saving ? Activity : Save} variant="primary" size="sm" loading={saving} onClick={handleSave}>
              {saving ? "جاري التشفير والحفظ..." : "حفظ وتأمين الإعدادات"}
            </WmsActionButton>
          </AccessControl>
        </div>
      </div>
    </WmsPage>
  );
}
