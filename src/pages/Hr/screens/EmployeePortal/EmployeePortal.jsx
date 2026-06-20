import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  Building,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  Edit2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Palmtree,
  Phone,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  User,
} from "lucide-react";
import api from "../../../../api/axios";
import { useAuth } from "../../../../context/AuthContext";
import AccessControl from "../../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsModal,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
  WmsTabs,
} from "../../../../components/design";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB");
};

const getLeaveDays = (leave) => {
  const start = new Date(leave.startDate);
  const end = new Date(leave.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—";
  return Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;
};

const getLeaveStatus = (status) => {
  if (status === "APPROVED") return { label: "معتمدة", tone: "green" };
  if (status === "REJECTED") return { label: "مرفوضة", tone: "rose" };
  return { label: "قيد المراجعة", tone: "gold" };
};

const InfoTile = ({ icon: Icon, label, value }) => (
  <div className="employee-portal-info-tile">
    <span className="employee-portal-info-tile__icon" aria-hidden="true">
      <Icon className="h-4 w-4" />
    </span>
    <span className="min-w-0 flex-1 text-right">
      <span className="employee-portal-info-tile__label">{label}</span>
      <span className="employee-portal-info-tile__value">{value || "غير محدد"}</span>
    </span>
  </div>
);

const Field = ({ label, children }) => (
  <label className="employee-portal-field">
    <span>{label}</span>
    {children}
  </label>
);

const EmployeePortal = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [employee, setEmployee] = useState(user || null);
  const [leaves, setLeaves] = useState([]);
  const [attendanceAnalysis, setAttendanceAnalysis] = useState(null);
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split("T")[0]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    phone: "",
    email: "",
    cityAr: "",
    districtAr: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [leaveForm, setLeaveForm] = useState({
    type: "إجازة سنوية",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const loadPortalData = useCallback(async () => {
    if (!user?.id) return;
    setIsLoading(true);
    setErrorMessage("");

    try {
      const meRes = await api.get("/employees/me");
      const empData = meRes.data;
      setEmployee(empData);
      setEditForm({
        phone: empData.phone || "",
        email: empData.email || "",
        cityAr: empData.cityAr || "",
        districtAr: empData.districtAr || "",
      });

      const leavesRes = await api.get(`/employees/${user.id}/leave-requests`);
      setLeaves(leavesRes.data || []);

      const attendanceRes = await api.get(`/employees/${user.id}/attendance-analysis`, {
        params: { targetDate },
      });
      setAttendanceAnalysis(attendanceRes.data);
    } catch (error) {
      console.error("Portal Data Load Error:", error);
      setErrorMessage("حدث خطأ أثناء جلب بيانات بوابة الموظف من الخادم. يرجى التحقق من الصلاحيات أو المحاولة لاحقاً.");
    } finally {
      setIsLoading(false);
    }
  }, [targetDate, user]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const handleRefreshAttendance = async () => {
    if (!user?.id) return;
    setIsActionLoading(true);
    try {
      const res = await api.get(`/employees/${user.id}/attendance-analysis`, {
        params: { targetDate },
      });
      setAttendanceAnalysis(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsActionLoading(true);
    try {
      const res = await api.put(`/employees/${user.id}`, editForm);
      setEmployee(res.data);
      setIsEditModalOpen(false);
      alert("تم تحديث بيانات التواصل بنجاح.");
    } catch (error) {
      alert(error.response?.data?.message || "فشل تحديث البيانات");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("كلمة المرور الجديدة غير متطابقة مع تأكيد كلمة المرور!");
      return;
    }

    setIsActionLoading(true);
    try {
      await api.put(`/employees/${user.id}`, { password: passwordForm.newPassword });
      setIsPasswordModalOpen(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      alert("تم تغيير كلمة المرور بنجاح.");
    } catch (error) {
      alert("حدث خطأ أثناء الاتصال بالخادم.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setIsActionLoading(true);
    try {
      await api.post(`/employees/${user.id}/leave-requests`, leaveForm);
      const leavesRes = await api.get(`/employees/${user.id}/leave-requests`);
      setLeaves(leavesRes.data || []);
      setIsLeaveModalOpen(false);
      setLeaveForm({ type: "إجازة سنوية", startDate: "", endDate: "", reason: "" });
      alert("تم إرسال طلب الإجازة بنجاح، وهو الآن قيد المراجعة الإدارية.");
    } catch (error) {
      alert(error.response?.data?.message || "فشل إرسال طلب الإجازة");
    } finally {
      setIsActionLoading(false);
    }
  };

  const tabs = useMemo(() => [
    { value: "overview", label: "الملف الوظيفي", icon: Shield },
    { value: "leaves", label: "الإجازات", icon: Palmtree },
    { value: "attendance", label: "الحضور", icon: Clock },
  ], []);

  const leaveColumns = useMemo(() => [
    { header: "نوع الإجازة", key: "type", render: (row) => row.type || "إجازة سنوية" },
    { header: "تاريخ البدء", key: "startDate", render: (row) => formatDate(row.startDate) },
    { header: "تاريخ الانتهاء", key: "endDate", render: (row) => formatDate(row.endDate) },
    { header: "المدة", key: "days", render: (row) => {
      const days = getLeaveDays(row);
      return days === "—" ? "—" : `${days} أيام`;
    } },
    { header: "الحالة", key: "status", render: (row) => {
      const status = getLeaveStatus(row.status);
      return <WmsBadge tone={status.tone}>{status.label}</WmsBadge>;
    } },
  ], []);

  const attendanceStatus = attendanceAnalysis?.status;
  const attendanceLabel = attendanceStatus === "PRESENT" || attendanceStatus === "ON_TIME"
    ? "حضور مسجل"
    : attendanceStatus === "ABSENT"
      ? "غياب"
      : attendanceStatus === "LATE"
        ? "تأخير"
        : "غير محدد";

  if (isLoading && !employee) {
    return (
      <div className="employee-portal-loading">
        <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
        <span>جاري تحميل بوابة الموظف...</span>
      </div>
    );
  }

  return (
    <WmsPage className="wms-employeeportal-compact">
      <div className="wms-ds-stack">
        <WmsPageHero
          icon={User}
          eyebrow="بوابة الموظف"
          title={employee?.name || "ملف الموظف"}
          subtitle={`${employee?.position || "الوظيفة غير محددة"} • ${employee?.department || "الإدارة غير محددة"}`}
          screenCode="HR-PORTAL"
          actions={(
            <>
              <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={651} name="تعديل بياناتي" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
                <WmsActionButton icon={Edit2} variant="light" size="sm" onClick={() => setIsEditModalOpen(true)}>
                  تعديل بياناتي
                </WmsActionButton>
              </AccessControl>
              <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={652} name="كلمة المرور" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
                <WmsActionButton icon={Lock} variant="gold" size="sm" onClick={() => setIsPasswordModalOpen(true)}>
                  كلمة المرور
                </WmsActionButton>
              </AccessControl>
              <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={653} name="طلب إجازة" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
                <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={() => setIsLeaveModalOpen(true)}>
                  طلب إجازة
                </WmsActionButton>
              </AccessControl>
            </>
          )}
        />

        {errorMessage ? (
          <div className="employee-portal-alert">
            <AlertCircle className="h-4 w-4" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="employee-portal-stats-grid">
          <WmsStatCard icon={Palmtree} label="رصيد الإجازات" value={`${employee?.leaveBalance ?? 21} يوم`} tone="green" />
          <WmsStatCard icon={Clock} label="نظام الدوام" value={employee?.shiftType === "FIXED" ? "ثابت" : "مرن"} tone="teal" />
          <WmsStatCard icon={FileIcon} label="طلبات الإجازة" value={leaves.length} tone="gold" />
          <WmsStatCard icon={ShieldCheck} label="حالة الحساب" value={employee?.status === "active" ? "نشط" : "مجمّد"} tone={employee?.status === "active" ? "green" : "rose"} />
        </div>

        <div className="employee-portal-layout">
          <aside className="employee-portal-side">
            <WmsCard title="بيانات التواصل" subtitle="معلومات الاتصال والعنوان" icon={Mail} tone="teal">
              <div className="employee-portal-info-list">
                <InfoTile icon={Mail} label="البريد الوظيفي" value={employee?.email} />
                <InfoTile icon={Phone} label="رقم الجوال" value={employee?.phone} />
                <InfoTile icon={MapPin} label="المدينة / الحي" value={employee?.cityAr ? `${employee.cityAr}، ${employee.districtAr || ""}` : "غير مدخل"} />
              </div>
            </WmsCard>
          </aside>

          <main className="employee-portal-main">
            <WmsTabs tabs={tabs} value={activeTab} onChange={setActiveTab} />

            {activeTab === "overview" ? (
              <WmsSection title="الملف الإداري" subtitle="البيانات الأساسية المرتبطة بعقد الموظف والدوام" icon={Briefcase} tone="blue" bodyClassName="employee-portal-section-body">
                <div className="employee-portal-info-grid">
                  <InfoTile icon={User} label="كود الموظف" value={employee?.employeeCode} />
                  <InfoTile icon={Building} label="الإدارة" value={employee?.department} />
                  <InfoTile icon={Briefcase} label="المسمى الوظيفي" value={employee?.position} />
                  <InfoTile icon={Calendar} label="تاريخ المباشرة" value={formatDate(employee?.hireDate)} />
                  <InfoTile icon={CreditCard} label="الهوية / الإقامة" value={employee?.nationalId || employee?.iqamaNumber} />
                  <InfoTile icon={Clock} label="معرف البصمة" value={employee?.fingerprintId || "غير مرتبط"} />
                </div>
              </WmsSection>
            ) : null}

            {activeTab === "leaves" ? (
              <WmsSection title="أرشيف الإجازات" subtitle="طلبات الإجازة ومراحل الاعتماد" icon={Palmtree} tone="green" bodyClassName="employee-portal-table-body">
                <WmsTable columns={leaveColumns} data={leaves} empty="لا توجد طلبات إجازة مسجلة في ملفك حتى الآن." />
              </WmsSection>
            ) : null}

            {activeTab === "attendance" ? (
              <WmsSection
                title="تحليل الحضور والانصراف"
                subtitle="استعلام مباشر عن حركة البصمة والتايم شيت حسب التاريخ"
                icon={Clock}
                tone="gold"
                actions={(
                  <div className="employee-portal-attendance-actions">
                    <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                    <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={655} name="تحديث واستعلام" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
                      <WmsActionButton icon={RefreshCw} variant="light" size="sm" onClick={handleRefreshAttendance} loading={isActionLoading}>
                        تحديث
                      </WmsActionButton>
                    </AccessControl>
                  </div>
                )}
              >
                {attendanceAnalysis ? (
                  <div className="employee-portal-attendance-grid">
                    <WmsCard title="حالة اليوم" subtitle="النتيجة المسجلة في النظام" icon={CheckCircle} tone={attendanceStatus === "ABSENT" ? "rose" : "green"}>
                      <strong className="employee-portal-large-value">{attendanceLabel}</strong>
                    </WmsCard>
                    <WmsCard title="وقت الحضور" subtitle="أول بصمة مسجلة" icon={Clock} tone="teal">
                      <strong className="employee-portal-large-value">{attendanceAnalysis.checkIn || attendanceAnalysis.firstPunch || "—"}</strong>
                    </WmsCard>
                    <WmsCard title="وقت الانصراف" subtitle="آخر بصمة مسجلة" icon={Clock} tone="gold">
                      <strong className="employee-portal-large-value">{attendanceAnalysis.checkOut || attendanceAnalysis.lastPunch || "—"}</strong>
                    </WmsCard>
                    <WmsCard title="ساعات العمل" subtitle="المدة المحتسبة" icon={Briefcase} tone="blue">
                      <strong className="employee-portal-large-value">{attendanceAnalysis.workHours || attendanceAnalysis.totalHours || "—"}</strong>
                    </WmsCard>
                  </div>
                ) : (
                  <div className="employee-portal-empty-state">لا توجد بيانات حضور متاحة لهذا التاريخ.</div>
                )}
              </WmsSection>
            ) : null}
          </main>
        </div>
      </div>

      <WmsModal
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="تعديل بيانات التواصل"
        subtitle="تحديث معلومات الاتصال الخاصة بالموظف"
        icon={Edit2}
        className="employee-portal-modal"
      >
        <form className="employee-portal-form" onSubmit={handleUpdateProfile}>
          <Field label="البريد الإلكتروني">
            <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
          </Field>
          <Field label="رقم الجوال">
            <input type="text" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
          </Field>
          <Field label="المدينة الحالية">
            <input type="text" value={editForm.cityAr} onChange={(e) => setEditForm({ ...editForm, cityAr: e.target.value })} />
          </Field>
          <Field label="الحي السكني">
            <input type="text" value={editForm.districtAr} onChange={(e) => setEditForm({ ...editForm, districtAr: e.target.value })} />
          </Field>
          <div className="employee-portal-form-actions">
            <WmsActionButton variant="light" onClick={() => setIsEditModalOpen(false)}>إلغاء</WmsActionButton>
            <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={656} name="حفظ في ملف الموظف" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
              <WmsActionButton type="submit" variant="primary" loading={isActionLoading}>حفظ البيانات</WmsActionButton>
            </AccessControl>
          </div>
        </form>
      </WmsModal>

      <WmsModal
        open={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="تحديث كلمة المرور"
        subtitle="إدخال كلمة مرور جديدة للحساب الرسمي"
        icon={KeyRound}
        className="employee-portal-modal"
      >
        <form className="employee-portal-form" onSubmit={handleChangePassword}>
          <Field label="كلمة المرور الجديدة">
            <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
          </Field>
          <Field label="تأكيد كلمة المرور الجديدة">
            <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required />
          </Field>
          <div className="employee-portal-form-actions">
            <WmsActionButton variant="light" onClick={() => setIsPasswordModalOpen(false)}>إلغاء</WmsActionButton>
            <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={657} name="تشفير وحفظ الباسورد" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
              <WmsActionButton type="submit" variant="primary" loading={isActionLoading}>حفظ كلمة المرور</WmsActionButton>
            </AccessControl>
          </div>
        </form>
      </WmsModal>

      <WmsModal
        open={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title="طلب إجازة جديد"
        subtitle="رفع طلب الإجازة إلى إدارة الموارد البشرية"
        icon={Palmtree}
        className="employee-portal-modal"
      >
        <form className="employee-portal-form" onSubmit={handleApplyLeave}>
          <Field label="تصنيف الإجازة">
            <select value={leaveForm.type} onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}>
              <option value="إجازة سنوية">إجازة سنوية</option>
              <option value="إجازة مرضية">إجازة مرضية</option>
              <option value="إجازة بدون راتب">إجازة بدون راتب</option>
              <option value="إجازة طارئة">إجازة طارئة</option>
            </select>
          </Field>
          <div className="employee-portal-form-grid">
            <Field label="تاريخ البدء">
              <input type="date" value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} required />
            </Field>
            <Field label="تاريخ الانتهاء">
              <input type="date" value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} required />
            </Field>
          </div>
          <Field label="الأسباب والملاحظات">
            <textarea rows="3" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} placeholder="اكتب تفاصيل إضافية للإدارة..." />
          </Field>
          <div className="employee-portal-form-actions">
            <WmsActionButton variant="light" onClick={() => setIsLeaveModalOpen(false)}>إلغاء</WmsActionButton>
            <AccessControl code="SCREENS_EMPLOYEEPORTAL_EMPLOYEEPORTAL_ACTION" permissionNumber={658} name="إرسال إلى المراجعة" moduleName="شاشة EmployeePortal" tabName="شاشة EmployeePortal" type="action" rangeStart={651} rangeEnd={658}>
              <WmsActionButton type="submit" variant="primary" loading={isActionLoading}>إرسال الطلب</WmsActionButton>
            </AccessControl>
          </div>
        </form>
      </WmsModal>
    </WmsPage>
  );
};

function FileIcon(props) {
  return <Calendar {...props} />;
}

export default EmployeePortal;
