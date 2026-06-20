import React, { useState } from "react";
import { toast } from "sonner";
import api from "../../../api/axios";
import { AlertTriangle, Database, Download, FolderArchive, Server } from "lucide-react";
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

export default function SystemBackupTab() {
  const [isDbDownloading, setIsDbDownloading] = useState(false);
  const [isUploadsDownloading, setIsUploadsDownloading] = useState(false);

  const downloadBlob = (data, filename) => {
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const today = () => new Date().toISOString().split("T")[0];

  const handleDbBackup = async () => {
    setIsDbDownloading(true);
    toast.info("جاري تجهيز وتنزيل قاعدة البيانات، يرجى الانتظار...");

    try {
      const response = await api.get("/server/backup", { responseType: "blob" });
      downloadBlob(response.data, `database_backup_${today()}.sql`);
      toast.success("تم تحميل قاعدة البيانات بنجاح!");
    } catch (error) {
      toast.error("فشل في تحميل قاعدة البيانات. تأكد من صلاحياتك.");
    } finally {
      setIsDbDownloading(false);
    }
  };

  const handleUploadsBackup = async () => {
    setIsUploadsDownloading(true);
    toast.info("جاري ضغط وتنزيل المرفقات... قد يستغرق هذا عدة دقائق.");

    try {
      const response = await api.get("/server/backup-uploads", { responseType: "blob" });
      downloadBlob(response.data, `uploads_backup_${today()}.zip`);
      toast.success("تم تحميل مجلد المرفقات بنجاح!");
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error("مجلد المرفقات غير موجود على السيرفر!");
      } else {
        toast.error("فشل في تحميل المرفقات. حجم الملف قد يكون كبيراً جداً.");
      }
    } finally {
      setIsUploadsDownloading(false);
    }
  };

  return (
    <WmsPage className="wms-system-settings-compact wms-system-backup-page h-full overflow-y-auto custom-scrollbar" dir="rtl">
      <div className="wms-ds-stack wms-ds-page__inner">
        <WmsPageHero
          title="النسخ الاحتياطي"
          subtitle="حفظ نسخة آمنة من قاعدة البيانات والملفات المرفوعة على السيرفر."
          eyebrow="إعدادات النظام"
          screenCode="SET_BACKUP"
          icon={Database}
          actions={<WmsBadge tone="gold">نسخ يدوي آمن</WmsBadge>}
        />

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsStatCard
            label="قاعدة البيانات"
            value="SQL"
            icon={Database}
            tone="blue"
            trendLabel="تنزيل مباشر للبيانات"
          />
          <WmsStatCard
            label="المرفقات"
            value="ZIP"
            icon={FolderArchive}
            tone="teal"
            trendLabel="ضغط وتنزيل ملفات Uploads"
          />
          <WmsStatCard
            label="التوصية"
            value="أسبوعياً"
            icon={AlertTriangle}
            tone="gold"
            trendLabel="احتفظ بالنسخ خارج السيرفر"
          />
        </div>

        <WmsSection
          title="تنبيه مهم قبل النسخ"
          subtitle="النسخ الاحتياطي يحمي بيانات النظام في حال تعطل السيرفر أو تلف الملفات."
          icon={AlertTriangle}
          tone="gold"
          actions={<WmsBadge tone="gold">مهم</WmsBadge>}
        >
          <WmsCard tone="gold" icon={Server} title="حماية البيانات التشغيلية" subtitle="يُفضّل تنزيل النسخ في وقت هادئ والاحتفاظ بها في وسيط خارجي آمن.">
            <p className="text-[12px] font-bold leading-7 text-[#53687c]">
              يُرجى أخذ نسخة احتياطية بشكل دوري، أسبوعياً على الأقل، والاحتفاظ بها في مكان آمن مثل فلاش ميموري أو هارد خارجي، لضمان عدم ضياع أي بيانات مالية أو مرفقات في حال تعطل السيرفر.
            </p>
          </WmsCard>
        </WmsSection>

        <WmsSection
          title="خيارات النسخ الاحتياطي"
          subtitle="اختر نوع النسخة التي تريد تنزيلها من النظام."
          icon={Download}
          tone="teal"
          actions={<WmsBadge tone="light">2 خيارات</WmsBadge>}
        >
          <div className="wms-ds-grid wms-ds-grid--2">
            <WmsCard
              title="قاعدة البيانات (SQL)"
              subtitle="نسخة كاملة من الجداول والسجلات والحسابات والمعاملات."
              icon={Database}
              tone="blue"
              badge="ملف SQL"
            >
              <p className="text-[12px] font-semibold leading-6 text-[#71839a]">
                مناسبة للاسترجاع التقني الكامل لبيانات النظام عند الحاجة أو قبل أي تحديث حساس.
              </p>

              <AccessControl
                code="SYSTEMSETTINGS_SCREENS_SYSTEMBACKUPTAB_ACTION"
                permissionNumber={1265}
                name="تحميل قاعدة البيانات"
                moduleName="النسخ الاحتياطي"
                tabName="SystemBackup"
                type="action"
                rangeStart={1265}
                rangeEnd={1266}
              >
                <WmsActionButton
                  icon={Download}
                  variant="primary"
                  size="lg"
                  loading={isDbDownloading}
                  onClick={handleDbBackup}
                  className="w-full mt-2"
                >
                  تحميل قاعدة البيانات
                </WmsActionButton>
              </AccessControl>
            </WmsCard>

            <WmsCard
              title="مجلد المرفقات (Uploads)"
              subtitle="ملف مضغوط يحتوي على الصور، ملفات PDF، والمرفقات المرتبطة بالمعاملات."
              icon={FolderArchive}
              tone="green"
              badge="ملف ZIP"
            >
              <p className="text-[12px] font-semibold leading-6 text-[#71839a]">
                قد يستغرق تجهيز هذا الملف وقتاً أطول إذا كان حجم المرفقات كبيراً على السيرفر.
              </p>

              <AccessControl
                code="SYSTEMSETTINGS_SCREENS_SYSTEMBACKUPTAB_ACTION"
                permissionNumber={1266}
                name="تحميل مجلد المرفقات"
                moduleName="النسخ الاحتياطي"
                tabName="SystemBackup"
                type="action"
                rangeStart={1265}
                rangeEnd={1266}
              >
                <WmsActionButton
                  icon={Download}
                  variant="teal"
                  size="lg"
                  loading={isUploadsDownloading}
                  onClick={handleUploadsBackup}
                  className="w-full mt-2"
                >
                  تحميل مجلد المرفقات
                </WmsActionButton>
              </AccessControl>
            </WmsCard>
          </div>
        </WmsSection>
      </div>
    </WmsPage>
  );
}
