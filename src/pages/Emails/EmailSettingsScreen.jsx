import React, { useState, useEffect } from "react";
import {
  Settings,
  Mail,
  Server,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit2,
  Loader2,
  Save,
  RefreshCw,
  HardDrive,
  User,
  Inbox,
  Send,
  LockKeyhole,
  X,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../api/axios";
import AccessControl from "../../components/AccessControl";
import {
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsCard,
  WmsStatCard,
  WmsActionButton,
  WmsBadge,
} from "../../components/design";

export default function EmailSettingsScreen() {
  const [accounts, setAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const defaultFormState = {
    accountName: "",
    email: "",
    password: "",
    imapServer: "imap.hostinger.com",
    imapPort: 993,
    smtpServer: "smtp.hostinger.com",
    smtpPort: 465,
    useSSL: true,
  };

  const [formData, setFormData] = useState(defaultFormState);

  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/email/accounts");
      setAccounts(res.data.data || []);
    } catch (error) {
      toast.error("فشل في جلب حسابات البريد الإلكتروني");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    if (!formData.accountName || !formData.email || !formData.password) {
      return toast.error("يرجى تعبئة جميع الحقول الأساسية");
    }

    setIsSaving(true);
    const toastId = toast.loading("جاري الاتصال بخوادم Hostinger وحفظ الحساب...");
    try {
      if (editingId) {
        await api.put(`/email/accounts/${editingId}`, formData);
        toast.success("تم تحديث الحساب بنجاح", { id: toastId });
      } else {
        await api.post("/email/accounts", formData);
        toast.success("تم ربط الحساب بنجاح!", { id: toastId });
      }

      fetchAccounts();
      setShowForm(false);
      setFormData(defaultFormState);
      setEditingId(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "فشل الاتصال بالخادم، تأكد من صحة البيانات.", {
        id: toastId,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async (id, accountName) => {
    if (!window.confirm(`هل أنت متأكد من حذف الحساب "${accountName}"؟`)) return;

    try {
      toast.loading("جاري الحذف...", { id: "delete" });
      await api.delete(`/email/accounts/${id}`);
      toast.success("تم الحذف بنجاح", { id: "delete" });
      setAccounts(accounts.filter((acc) => acc.id !== id));
    } catch (error) {
      toast.error("فشل الحذف", { id: "delete" });
    }
  };

  const openEditForm = (account) => {
    setFormData({
      accountName: account.accountName,
      email: account.email,
      password: account.password || "",
      imapServer: account.imapServer,
      imapPort: account.imapPort,
      smtpServer: account.smtpServer,
      smtpPort: account.smtpPort,
      useSSL: account.useSSL,
    });
    setEditingId(account.id);
    setShowForm(true);
  };

  const openCreateForm = () => {
    setFormData(defaultFormState);
    setEditingId(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(defaultFormState);
  };

  const activeAccounts = accounts.filter((account) => account.isActive).length;
  const sslAccounts = accounts.filter((account) => account.useSSL).length;
  const hostingerAccounts = accounts.filter((account) =>
    `${account.imapServer || ""} ${account.smtpServer || ""}`.toLowerCase().includes("hostinger")
  ).length;

  return (
    <WmsPage className="wms-emailsettings-compact" dir="rtl">
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={Settings}
          eyebrow="مركز البريد الإلكتروني"
          title="إعدادات خوادم البريد الإلكتروني"
          subtitle="إدارة حسابات البريد وربط IMAP / SMTP بطريقة موحدة وآمنة داخل النظام."
          screenCode="EMAIL SETTINGS"
          actions={
            !showForm ? (
              <AccessControl
                code="PAGES_EMAILS_EMAILSETTINGSSCREEN_ACTION"
                permissionNumber={552}
                name="إضافة حساب جديد"
                moduleName="إعدادات البريد الإلكتروني"
                tabName="إعدادات البريد الإلكتروني"
                type="action"
                rangeStart={552}
                rangeEnd={555}
              >
                <WmsActionButton icon={Plus} variant="gold" onClick={openCreateForm}>
                  إضافة حساب جديد
                </WmsActionButton>
              </AccessControl>
            ) : (
              <WmsActionButton icon={X} variant="light" onClick={closeForm}>
                الرجوع للقائمة
              </WmsActionButton>
            )
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي الحسابات" value={accounts.length} icon={Mail} tone="teal" trendLabel="حسابات مرتبطة بالنظام" />
          <WmsStatCard label="حسابات نشطة" value={activeAccounts} icon={CheckCircle2} tone="green" trendLabel="جاهزة للاستقبال والإرسال" />
          <WmsStatCard label="SSL/TLS" value={sslAccounts} icon={ShieldCheck} tone="gold" trendLabel="اتصال مشفر ومحمي" />
          <WmsStatCard label="Hostinger" value={hostingerAccounts} icon={Server} tone="blue" trendLabel="إعدادات مهيأة مسبقاً" />
        </div>

        {showForm ? (
          <WmsSection
            icon={Mail}
            title={editingId ? "تعديل حساب البريد" : "ربط حساب بريد جديد"}
            subtitle="أدخل بيانات الحساب ثم احفظ الاتصال لاستخدامه في مركز الوارد والصادر."
            tone="gold"
            actions={
              <div className="flex items-center gap-2">
                <WmsBadge tone="gold">Hostinger</WmsBadge>
                <WmsBadge tone="green">SSL/TLS</WmsBadge>
              </div>
            }
          >
            <form onSubmit={handleSaveAccount} className="wms-emailsettings-form">
              <WmsCard icon={User} title="البيانات الأساسية" subtitle="اسم الحساب والبريد وكلمة المرور" tone="teal">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <FormField label="اسم الحساب" required>
                    <input
                      type="text"
                      name="accountName"
                      value={formData.accountName}
                      onChange={handleInputChange}
                      required
                      placeholder="مثال: الدعم الفني"
                      className={INPUT_CLASS}
                    />
                  </FormField>

                  <FormField label="البريد الإلكتروني" required>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="info@yourdomain.com"
                      dir="ltr"
                      className={`${INPUT_CLASS} text-left font-mono`}
                    />
                  </FormField>

                  <FormField label="كلمة المرور" required>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      placeholder="••••••••"
                      dir="ltr"
                      className={`${INPUT_CLASS} text-left font-mono`}
                    />
                  </FormField>
                </div>
              </WmsCard>

              <div className="wms-ds-grid wms-ds-grid--2">
                <ServerCard icon={Inbox} title="خادم الاستقبال" subtitle="IMAP" tone="green">
                  <FormField label="الخادم / Server">
                    <input
                      type="text"
                      name="imapServer"
                      value={formData.imapServer}
                      onChange={handleInputChange}
                      dir="ltr"
                      className={`${INPUT_CLASS} text-left font-mono`}
                    />
                  </FormField>

                  <FormField label="المنفذ / Port">
                    <input
                      type="number"
                      name="imapPort"
                      value={formData.imapPort}
                      onChange={handleInputChange}
                      dir="ltr"
                      className={`${INPUT_CLASS} text-left font-mono`}
                    />
                  </FormField>
                </ServerCard>

                <ServerCard icon={Send} title="خادم الإرسال" subtitle="SMTP" tone="teal">
                  <FormField label="الخادم / Server">
                    <input
                      type="text"
                      name="smtpServer"
                      value={formData.smtpServer}
                      onChange={handleInputChange}
                      dir="ltr"
                      className={`${INPUT_CLASS} text-left font-mono`}
                    />
                  </FormField>

                  <FormField label="المنفذ / Port">
                    <input
                      type="number"
                      name="smtpPort"
                      value={formData.smtpPort}
                      onChange={handleInputChange}
                      dir="ltr"
                      className={`${INPUT_CLASS} text-left font-mono`}
                    />
                  </FormField>
                </ServerCard>
              </div>

              <WmsCard icon={LockKeyhole} title="تشفير الاتصال SSL/TLS" subtitle="مستحسن بشدة لحماية بيانات البريد المرسلة والمستقبلة." tone="blue">
                <label className="wms-emailsettings-toggle">
                  <span>{formData.useSSL ? "مفعل" : "غير مفعل"}</span>
                  <input type="checkbox" name="useSSL" checked={formData.useSSL} onChange={handleInputChange} />
                </label>
              </WmsCard>

              <div className="wms-emailsettings-form-actions">
                <WmsActionButton icon={X} variant="light" onClick={closeForm} disabled={isSaving}>
                  إلغاء
                </WmsActionButton>

                <AccessControl
                  code="PAGES_EMAILS_EMAILSETTINGSSCREEN_ACTION"
                  permissionNumber={553}
                  name="عنصر إجراء رقم 553"
                  moduleName="إعدادات البريد الإلكتروني"
                  tabName="إعدادات البريد الإلكتروني"
                  type="action"
                  rangeStart={552}
                  rangeEnd={555}
                >
                  <WmsActionButton type="submit" icon={isSaving ? Loader2 : Save} variant="primary" loading={isSaving} disabled={isSaving}>
                    {isSaving ? "جاري الحفظ والاتصال..." : "حفظ واختبار الاتصال"}
                  </WmsActionButton>
                </AccessControl>
              </div>
            </form>
          </WmsSection>
        ) : (
          <WmsSection
            icon={Inbox}
            title="الحسابات المرتبطة"
            subtitle="قائمة حسابات البريد المتصلة بالنظام وحالة كل حساب."
            actions={
              <WmsActionButton icon={RefreshCw} variant="light" onClick={fetchAccounts} loading={isLoading}>
                تحديث
              </WmsActionButton>
            }
          >
            {isLoading ? (
              <LoadingState />
            ) : accounts.length === 0 ? (
              <EmptyState onCreate={openCreateForm} />
            ) : (
              <div className="wms-ds-grid wms-ds-grid--2">
                {accounts.map((acc) => (
                  <AccountCard
                    key={acc.id}
                    account={acc}
                    onEdit={() => openEditForm(acc)}
                    onDelete={() => handleDeleteAccount(acc.id, acc.accountName)}
                  />
                ))}
              </div>
            )}
          </WmsSection>
        )}
      </div>
    </WmsPage>
  );
}

const FormField = ({ label, required, children }) => (
  <div className="wms-emailsettings-field">
    <label>
      {label}
      {required ? <span>*</span> : null}
    </label>
    {children}
  </div>
);

const ServerCard = ({ icon: Icon, title, subtitle, tone = "teal", children }) => (
  <WmsCard icon={Icon} title={title} subtitle={subtitle} tone={tone} className="wms-emailsettings-server-card">
    <div className="space-y-3">{children}</div>
  </WmsCard>
);

const AccountCard = ({ account, onEdit, onDelete }) => (
  <WmsCard className="wms-emailsettings-account-card" tone={account.isActive ? "green" : "gold"}>
    <div className="wms-emailsettings-account-head">
      <div className="wms-emailsettings-avatar">{account.accountName?.charAt(0) || "@"}</div>
      <div className="min-w-0 flex-1 text-right">
        <h3>{account.accountName}</h3>
        <p dir="ltr">{account.email}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <SmallActionButton label="تعديل" tone="green" onClick={onEdit}>
          <Edit2 className="h-4 w-4" />
        </SmallActionButton>
        <SmallActionButton label="حذف" tone="rose" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </SmallActionButton>
      </div>
    </div>

    <div className="wms-emailsettings-server-grid" dir="ltr">
      <ServerInfo title="IMAP" value={`${account.imapServer}:${account.imapPort}`} />
      <ServerInfo title="SMTP" value={`${account.smtpServer}:${account.smtpPort}`} />
    </div>

    <div className="wms-emailsettings-account-footer">
      <WmsBadge tone={account.isActive ? "green" : "gold"}>
        {account.isActive ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
        {account.isActive ? "متصل ونشط" : "غير نشط"}
      </WmsBadge>
      <WmsBadge tone="gold">
        <Wifi className="h-3.5 w-3.5" />
        تم الربط بـ Hostinger
      </WmsBadge>
    </div>
  </WmsCard>
);

const ServerInfo = ({ title, value }) => (
  <div className="wms-emailsettings-server-info">
    <span>{title}</span>
    <p>{value}</p>
  </div>
);

const SmallActionButton = ({ label, tone, onClick, children }) => {
  const tones = {
    green: "wms-emailsettings-small-action--teal",
    rose: "wms-emailsettings-small-action--rose",
  };

  return (
    <AccessControl
      code="PAGES_EMAILS_EMAILSETTINGSSCREEN_ACTION"
      permissionNumber={554}
      name="عنصر إجراء رقم 554"
      moduleName="إعدادات البريد الإلكتروني"
      tabName="إعدادات البريد الإلكتروني"
      type="action"
      rangeStart={552}
      rangeEnd={555}
    >
      <button onClick={onClick} className={`wms-emailsettings-small-action ${tones[tone] || tones.green}`} type="button">
        {children}
        <span>{label}</span>
      </button>
    </AccessControl>
  );
};

const LoadingState = () => (
  <div className="wms-emailsettings-state">
    <RefreshCw className="h-8 w-8 animate-spin" />
    <p>جاري تحميل الحسابات...</p>
  </div>
);

const EmptyState = ({ onCreate }) => (
  <div className="wms-emailsettings-state wms-emailsettings-state--empty">
    <div className="wms-emailsettings-empty-icon">
      <HardDrive className="h-9 w-9" />
    </div>
    <h3>لا توجد حسابات مربوطة</h3>
    <p>قم بإضافة حساب بريد إلكتروني جديد للبدء في استقبال وإرسال الرسائل.</p>
    <AccessControl
      code="PAGES_EMAILS_EMAILSETTINGSSCREEN_ACTION"
      permissionNumber={555}
      name="ربط حساب جديد"
      moduleName="إعدادات البريد الإلكتروني"
      tabName="إعدادات البريد الإلكتروني"
      type="action"
      rangeStart={552}
      rangeEnd={555}
    >
      <WmsActionButton icon={Plus} variant="primary" onClick={onCreate}>
        ربط حساب جديد
      </WmsActionButton>
    </AccessControl>
  </div>
);

const INPUT_CLASS = "wms-emailsettings-input";
