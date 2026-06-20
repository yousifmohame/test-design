import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../../../api/axios";
import { toast } from "sonner";
import { Search, Plus, Info, DollarSign, Users, Edit3, Trash2, Eye, Banknote, Calculator, AlertCircle, CheckCircle2, Upload, FileText, Paperclip, Loader2, Save, Printer, Undo2 } from "lucide-react";
import { COUNTRY_CODES } from "../../../../utils/countryCodes";
import AccessControl from "../../../../components/AccessControl";
import { WmsPage, WmsPageHero, WmsSection, WmsStatCard, WmsActionButton, WmsBadge, WmsTabs, WmsModal, WmsTable } from "../../../../components/design";
const OUTSOURCE_UI = {
  DISCLAIMER: "تنبيه: هذه الشاشة مخصصة لإدارة رواتب ومستحقات المتعاونين الخارجيين. يرجى التأكد من حساب الأيام والخصومات بدقة قبل تسجيل الدفعة.",
  REPORT_TITLE: "تقرير رواتب المتعاونين"
};
const MONTHS_OPTIONS = [{
  value: "2041-3",
  label: "مارس 2026"
}, {
  value: "2041-2",
  label: "فبراير 2026"
}, {
  value: "2041-1",
  label: "يناير 2026"
}, {
  value: "2040-12",
  label: "ديسمبر 2025"
}, {
  value: "2040-11",
  label: "نوفمبر 2025"
}];

const maskName = name => name;
const maskAmount = amount => amount;
const safeText = val => val === null || val === undefined ? "—" : String(val);
const safeNum = val => isNaN(Number(val)) ? 0 : Number(val);
function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}
function daysBetween(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diff = endDate.getTime() - startDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
}

export default function ScreenOutsourceSalaries() {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("employees");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");

  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showCreateSalaryModal, setShowCreateSalaryModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);
  const [selectedSalaryRecord, setSelectedSalaryRecord] = useState(null);
  const [detailsRecord, setDetailsRecord] = useState(null);

  const initialEmpForm = {
    id: null,
    name: "",
    phoneCode: "+966",
    phoneWithoutCode: "",
    email: "",
    nationalId: "",
    monthlySalary: "",
    joinDate: "",
    status: "active",
    address: "",
    bankAccount: "",
    emergencyContact: "",
    jobTitle: ""
  };
  const [empForm, setEmpForm] = useState(initialEmpForm);
  const [salEmpId, setSalEmpId] = useState("");
  const [salDateMode, setSalDateMode] = useState("month");
  const [salMonth, setSalMonth] = useState("");
  const [salStartDate, setSalStartDate] = useState("");
  const [salEndDate, setSalEndDate] = useState("");
  const [salDeductions, setSalDeductions] = useState("");
  const [salAdjustment, setSalAdjustment] = useState("");
  const [salType, setSalType] = useState("regular");
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("bank");
  const [payDate, setPayDate] = useState("");
  const [payTime, setPayTime] = useState("");
  const [payCurrency, setPayCurrency] = useState("SAR");
  const [payNotes, setPayNotes] = useState("");
  const [payIsPartial, setPayIsPartial] = useState(false);
  const [payCustomPercentage, setPayCustomPercentage] = useState("");
  const [payAttachment, setPayAttachment] = useState(null);

  const {
    data: rawPersons = [],
    isLoading: isPersonsLoading
  } = useQuery({
    queryKey: ["persons-directory"],
    queryFn: async () => (await api.get("/persons")).data?.data || []
  });
  const employees = useMemo(() => {
    return rawPersons.filter(p => p.role === "خارجي").map(p => ({
      id: p.id,
      personCode: p.personCode,
      name: p.name,
      phone: p.phone || "",
      email: p.email || "",
      nationalId: p.idNumber || "",
      monthlySalary: safeNum(p.monthlySalary),
      jobTitle: p.jobTitle || "متعاون خارجي",
      joinDate: p.createdAt ? p.createdAt.split("T")[0] : "",
      status: p.isActive ? "active" : "inactive"
    }));
  }, [rawPersons]);
  const {
    data: salaryRecords = [],
    isLoading: isSalariesLoading
  } = useQuery({
    queryKey: ["outsource-salaries", filterMonth],
    queryFn: async () => {
      const res = await api.get("/finance/outsource-salaries", {
        params: {
          month: filterMonth === "all" ? undefined : filterMonth
        }
      });
      return res.data?.data || [];
    }
  });
  const {
    data: paymentTransactions = [],
    isLoading: isPaymentsLoading
  } = useQuery({
    queryKey: ["outsource-payments", filterMonth],
    queryFn: async () => {
      const res = await api.get("/finance/outsource-payments", {
        params: {
          month: filterMonth === "all" ? undefined : filterMonth
        }
      });
      return res.data?.data || [];
    }
  });

  const saveEmployeeMutation = useMutation({
    mutationFn: async payload => {
      const fd = new FormData();
      fd.append("name", payload.name);
      fd.append("role", "خارجي");
      fd.append("phone", payload.phone);
      fd.append("email", payload.email || "");
      fd.append("isActive", payload.status === "active");
      fd.append("notes", payload.notes || "");
      fd.append("idNumber", payload.nationalId || "");
      fd.append("monthlySalary", payload.monthlySalary || 0);
      fd.append("jobTitle", payload.jobTitle || "");
      if (editEmployee) return await api.put(`/persons/${editEmployee.id}`, fd);
      return await api.post("/persons", fd);
    },
    onSuccess: () => {
      toast.success(editEmployee ? "تم تعديل الموظف بنجاح" : "تمت إضافة الموظف بنجاح");
      queryClient.invalidateQueries(["persons-directory"]);
      closeAddEmployeeModal();
    },
    onError: () => toast.error("حدث خطأ أثناء حفظ الموظف")
  });
  const deleteEmployeeMutation = useMutation({
    mutationFn: async id => await api.delete(`/persons/${id}`),
    onSuccess: () => {
      toast.success("تم حذف الموظف");
      queryClient.invalidateQueries(["persons-directory"]);
    }
  });
  const createSalaryMutation = useMutation({
    mutationFn: async payload => await api.post("/finance/outsource-salaries", payload),
    onSuccess: () => {
      toast.success("تم تسجيل الراتب بنجاح");
      queryClient.invalidateQueries(["outsource-salaries"]);
      closeCreateSalaryModal();
    },
    onError: () => toast.error("تأكد من إعدادات الباك إند")
  });
  const deleteSalaryMutation = useMutation({
    mutationFn: async id => await api.delete(`/finance/outsource-salaries/${id}`),
    onSuccess: () => {
      toast.success("تم التراجع عن سجل الراتب بنجاح");
      queryClient.invalidateQueries(["outsource-salaries"]);
    },
    onError: () => toast.error("لا يمكن الحذف لتواجد دفعات مرتبطة به")
  });
  const paySalaryMutation = useMutation({
    mutationFn: async payload => {
      const fd = new FormData();
      Object.keys(payload).forEach(key => {
        if (key === "file" && payload[key]) {
          fd.append("file", payload[key]);
        } else {
          fd.append(key, payload[key]);
        }
      });
      return await api.post("/finance/outsource-payments", fd, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
    },
    onSuccess: () => {
      toast.success("تم تسجيل الدفعة بنجاح");
      queryClient.invalidateQueries(["outsource-salaries"]);
      queryClient.invalidateQueries(["outsource-payments"]);
      closePaymentModal();
    },
    onError: () => toast.error("حدث خطأ أثناء الدفع")
  });
  const deletePaymentMutation = useMutation({
    mutationFn: async id => await api.delete(`/finance/outsource-payments/${id}`),
    onSuccess: () => {
      toast.success("تم إلغاء الدفعة والتراجع بنجاح");
      queryClient.invalidateQueries(["outsource-salaries"]);
      queryClient.invalidateQueries(["outsource-payments"]);
    },
    onError: () => toast.error("حدث خطأ أثناء التراجع عن الدفعة")
  });

  const activeEmployees = employees.filter(e => e.status === "active");
  const currentMonthStr = "2041-3";
  const totalSalariesThisMonth = salaryRecords.filter(s => s.period === currentMonthStr).reduce((sum, s) => sum + s.roundedAmount, 0);
  const totalPaidThisMonth = salaryRecords.filter(s => s.period === currentMonthStr).reduce((sum, s) => sum + s.paidAmount, 0);
  const totalRemainingThisMonth = salaryRecords.filter(s => s.period === currentMonthStr).reduce((sum, s) => sum + s.remainingAmount, 0);
  const filteredEmployees = employees.filter(emp => {
    const matchSearch = !searchTerm || emp.name.includes(searchTerm) || emp.phone.includes(searchTerm);
    const matchStatus = filterStatus === "all" || emp.status === filterStatus;
    return matchSearch && matchStatus;
  });
  const filteredSalaries = salaryRecords.filter(sal => {
    return !searchTerm || sal.employeeName?.includes(searchTerm) || sal.period.includes(searchTerm);
  });
  const filteredPayments = paymentTransactions.filter(txn => {
    return !searchTerm || txn.notes?.includes(searchTerm) || txn.salaryRecordId?.includes(searchTerm);
  });
  const salaryCalculation = useMemo(() => {
    const emp = employees.find(e => e.id === salEmpId);
    if (!emp || !emp.monthlySalary) return null;
    let daysCount = 0;
    let daysInMonth = 30;
    if (salDateMode === "month" && salMonth) {
      const [year, month] = salMonth.split("-").map(Number);
      daysInMonth = getDaysInMonth(year, month);
      daysCount = daysInMonth;
    } else if (salDateMode === "custom" && salStartDate && salEndDate) {
      daysCount = daysBetween(salStartDate, salEndDate);
      const startMonth = new Date(salStartDate).getMonth() + 1;
      const startYear = new Date(salStartDate).getFullYear();
      daysInMonth = getDaysInMonth(startYear, startMonth);
    }
    if (daysCount <= 0) return null;
    const dailyRate = emp.monthlySalary / daysInMonth;
    const grossAmount = dailyRate * daysCount;
    const deductions = parseFloat(salDeductions) || 0;
    const netAmount = grossAmount - deductions;
    const adjustment = parseFloat(salAdjustment) || 0;
    const roundedAmount = netAmount + adjustment;
    return {
      daysCount,
      daysInMonth,
      dailyRate,
      grossAmount,
      deductions,
      adjustment,
      netAmount,
      roundedAmount
    };
  }, [salEmpId, salDateMode, salMonth, salStartDate, salEndDate, salDeductions, salAdjustment, employees]);

  const handleAddEmployee = () => {
    if (!empForm.name || !empForm.phoneWithoutCode || !empForm.monthlySalary) {
      return toast.error("يرجى تعبئة الحقول الأساسية (الاسم، الجوال، الراتب)");
    }
    const finalPhone = `${empForm.phoneCode}${empForm.phoneWithoutCode}`;
    saveEmployeeMutation.mutate({
      ...empForm,
      phone: finalPhone
    });
  };
  const handleCreateSalary = () => {
    if (!salEmpId || !salaryCalculation) return toast.error("يرجى إكمال بيانات الراتب");
    const emp = employees.find(e => e.id === salEmpId);
    let period = salDateMode === "month" ? salMonth : salStartDate.substring(0, 7);
    const payload = {
      employeeId: emp.id,
      employeeName: emp.name,
      period,
      startDate: salDateMode === "month" ? `${salMonth}-01` : salStartDate,
      endDate: salDateMode === "month" ? `${salMonth}-${salaryCalculation.daysInMonth}` : salEndDate,
      daysCount: salaryCalculation.daysCount,
      dailyRate: salaryCalculation.dailyRate,
      grossAmount: salaryCalculation.grossAmount,
      deductions: salaryCalculation.deductions,
      netAmount: salaryCalculation.netAmount,
      roundedAmount: salaryCalculation.roundedAmount,
      paymentType: salType
    };
    createSalaryMutation.mutate(payload);
  };
  const handlePayment = () => {
    if (!selectedSalaryRecord) return toast.error("يرجى تحديد الراتب المستحق للدفع");
    const amount = parseFloat(payAmount);
    if (!amount || !payDate || !payTime) return toast.error("يرجى تعبئة بيانات الدفع");
    if (amount > selectedSalaryRecord.remainingAmount) return toast.error("المبلغ أكبر من المتبقي");
    const payload = {
      salaryRecordId: selectedSalaryRecord.id,
      amount,
      paymentMethod: payMethod,
      paymentDate: payDate,
      paymentTime: payTime,
      currency: payCurrency,
      notes: payNotes,
      isPartial: payIsPartial || amount < selectedSalaryRecord.remainingAmount,
      file: payAttachment
    };
    paySalaryMutation.mutate(payload);
  };
  const openEditEmployee = emp => {
    setEditEmployee(emp);
    let pCode = "+966",
      pNum = emp.phone || "";
    if (emp.phone?.startsWith("+")) {
      const matched = COUNTRY_CODES.find(c => emp.phone.startsWith(c.code));
      if (matched) {
        pCode = matched.code;
        pNum = emp.phone.slice(matched.code.length);
      }
    }
    setEmpForm({
      ...empForm,
      name: emp.name,
      phoneCode: pCode,
      phoneWithoutCode: pNum,
      email: emp.email,
      nationalId: emp.nationalId,
      monthlySalary: emp.monthlySalary,
      status: emp.status,
      jobTitle: emp.jobTitle
    });
    setShowAddEmployeeModal(true);
  };
  const closeAddEmployeeModal = () => {
    setShowAddEmployeeModal(false);
    setEditEmployee(null);
    setEmpForm(initialEmpForm);
  };
  const closeCreateSalaryModal = () => {
    setShowCreateSalaryModal(false);
    setSalEmpId("");
    setSalMonth("");
    setSalStartDate("");
    setSalEndDate("");
    setSalDeductions("");
    setSalAdjustment("");
  };
  const openPaymentModal = (record = null) => {
    setSelectedSalaryRecord(record);
    if (record) {
      setPayAmount(String(record.remainingAmount));
    } else {
      setPayAmount("");
    }
    setPayDate(new Date().toISOString().split("T")[0]);
    setPayTime(new Date().toTimeString().substring(0, 5));
    setPayIsPartial(false);
    setPayCustomPercentage("");
    setPayAttachment(null);
    setShowPaymentModal(true);
  };
  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedSalaryRecord(null);
    setPayAmount("");
    setPayNotes("");
    setPayAttachment(null);
  };

  const handlePrintReport = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html dir="rtl">
        <head>
          <title>تقرير الدفعات</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; font-size: 12px; }
            th { background-color: #f3f4f6; }
            .header { text-align: center; margin-bottom: 30px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>تقرير دفعات المتعاونين الخارجيين</h2>
            <p>الفترة: ${filterMonth === "all" ? "الكل" : filterMonth}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>المرجع</th>
                <th>رقم الراتب</th>
                <th>المبلغ (ر.س)</th>
                <th>طريقة الدفع</th>
                <th>التاريخ</th>
                <th>ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              ${filteredPayments.map(txn => `
                <tr>
                  <td>${txn.id.slice(-6)}</td>
                  <td>${txn.salaryRecordId?.slice(-6) || "—"}</td>
                  <td>${txn.amount.toLocaleString()}</td>
                  <td>${txn.paymentMethod === "cash" ? "نقدي" : txn.paymentMethod === "bank" ? "بنكي" : "تحويل"}</td>
                  <td>${txn.paymentDate}</td>
                  <td>${txn.notes || "—"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
          <script>
            window.print();
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintCashReceipt = () => {
    if (!selectedSalaryRecord || !payAmount) return;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html dir="rtl">
        <head>
          <title>سند صرف نقدي</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
            .receipt-box { border: 2px solid #333; padding: 20px; border-radius: 10px; max-width: 600px; margin: auto; }
            .header { text-align: center; border-bottom: 2px solid #ccc; padding-bottom: 10px; margin-bottom: 20px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 14px; }
            .label { font-weight: bold; color: #555; }
            .value { font-weight: bold; font-size: 16px; border-bottom: 1px border-dotted #999; flex: 1; margin-right: 10px; }
            .signatures { display: flex; justify-content: space-between; margin-top: 50px; text-align: center; }
            .sig-line { border-top: 1px solid #333; width: 150px; margin-top: 40px; }
          </style>
        </head>
        <body>
          <div class="receipt-box">
            <div class="header">
              <h2>سند صرف نقدي / مستحقات متعاون</h2>
              <p>تاريخ السند: ${payDate}</p>
            </div>
            <div class="row">
              <span class="label">اصرفوا للأستاذ/ة:</span>
              <span class="value">${selectedSalaryRecord.employeeName}</span>
            </div>
            <div class="row">
              <span class="label">مبلغ وقدره:</span>
              <span class="value">${parseFloat(payAmount).toLocaleString()} ريال سعودي</span>
            </div>
            <div class="row">
              <span class="label">وذلك عبارة عن:</span>
              <span class="value">مستحقات الفترة (${selectedSalaryRecord.period}) ${payNotes ? `- ${payNotes}` : ""}</span>
            </div>
            <div class="signatures">
              <div>
                <span>المحاسب/المدير</span>
                <div class="sig-line"></div>
              </div>
              <div>
                <span>توقيع المستلم (المقر بما فيه)</span>
                <div class="sig-line"></div>
              </div>
            </div>
          </div>
          <script>
            window.print();
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const employeeColumns = [
    { header: "الكود", key: "personCode", render: (emp) => <span className="font-mono text-slate-500">{emp.personCode || emp.id.slice(-5)}</span> },
    { header: "الاسم", key: "name", render: (emp) => <span className="font-black text-slate-800 whitespace-nowrap">{maskName(emp.name)}</span> },
    { header: "الوظيفة", key: "jobTitle", render: (emp) => <span className="text-slate-600">{emp.jobTitle}</span> },
    { header: "الجوال", key: "phone", render: (emp) => <span className="font-mono text-slate-600 whitespace-nowrap">{emp.phone}</span> },
    { header: "الراتب الشهري", key: "monthlySalary", render: (emp) => <span className="font-mono font-black text-blue-700 whitespace-nowrap">{maskAmount(emp.monthlySalary.toLocaleString())} ر.س</span> },
    { header: "تاريخ الانضمام", key: "joinDate", render: (emp) => <span className="font-mono text-slate-500 whitespace-nowrap">{emp.joinDate}</span> },
    { header: "الحالة", key: "status", render: (emp) => <WmsBadge tone={emp.status === "active" ? "green" : "light"}>{emp.status === "active" ? "نشط" : "غير نشط"}</WmsBadge> },
    { header: "إجراءات", key: "actions", render: (emp) => (
      <div className="outsource-wms-actions">
        <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={164} name={"تعديل"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
          <WmsActionButton onClick={() => openEditEmployee(emp)} icon={Edit3} variant="gold" size="sm">تعديل</WmsActionButton>
        </AccessControl>
        <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={165} name={"حذف"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
          <WmsActionButton onClick={() => {
            if (window.confirm("حذف الموظف؟")) deleteEmployeeMutation.mutate(emp.id);
          }} icon={Trash2} variant="danger" size="sm">حذف</WmsActionButton>
        </AccessControl>
      </div>
    )},
  ];

  const salaryColumns = [
    { header: "الرقم", key: "id", render: (sal) => <span className="font-mono text-slate-500">{sal.id.slice(-6)}</span> },
    { header: "الموظف", key: "employeeName", render: (sal) => <span className="font-black text-slate-800 whitespace-nowrap">{maskName(sal.employeeName)}</span> },
    { header: "الفترة", key: "period", render: (sal) => <span className="font-mono font-bold text-slate-600 whitespace-nowrap">{sal.period}</span> },
    { header: "الأيام", key: "daysCount", render: (sal) => <span className="font-bold text-center block">{sal.daysCount}</span> },
    { header: "الراتب الأساسي", key: "grossAmount", render: (sal) => <span className="font-mono font-bold whitespace-nowrap">{maskAmount(sal.grossAmount.toLocaleString())}</span> },
    { header: "تسوية/تقريب", key: "adjustment", render: (sal) => (
      <div className="font-mono text-[10px] text-slate-600 whitespace-nowrap">
        {sal.deductions > 0 ? <span className="block text-red-500">خصم: {sal.deductions}</span> : null}
        {sal.roundedAmount - (sal.grossAmount - sal.deductions) !== 0 ? <span className="block text-blue-500">تسوية: {(sal.roundedAmount - (sal.grossAmount - sal.deductions)).toFixed(2)}</span> : null}
      </div>
    )},
    { header: "الصافي", key: "roundedAmount", render: (sal) => <span className="font-mono font-black text-blue-800 whitespace-nowrap">{maskAmount(sal.roundedAmount.toLocaleString())}</span> },
    { header: "المدفوع", key: "paidAmount", render: (sal) => <span className="font-mono font-bold text-emerald-700 whitespace-nowrap">{maskAmount(sal.paidAmount.toLocaleString())}</span> },
    { header: "المتبقي", key: "remainingAmount", render: (sal) => <span className="font-mono font-bold text-orange-600 whitespace-nowrap">{sal.remainingAmount > 0 ? maskAmount(sal.remainingAmount.toLocaleString()) : "—"}</span> },
    { header: "الحالة", key: "status", render: (sal) => <WmsBadge tone={sal.status === "paid" ? "green" : sal.status === "partial" ? "gold" : "rose"}>{sal.status === "paid" ? "مدفوع" : sal.status === "partial" ? "جزئي" : "لم يُدفع"}</WmsBadge> },
    { header: "إجراء", key: "actions", render: (sal) => (
      <div className="outsource-wms-actions">
        {sal.status !== "paid" && <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={166} name={"دفع"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
          <WmsActionButton onClick={() => openPaymentModal(sal)} icon={Banknote} variant="teal" size="sm">دفع</WmsActionButton>
        </AccessControl>}
        <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={167} name={"عرض التفاصيل"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
          <WmsActionButton onClick={() => {
            setDetailsRecord({ type: "salary", data: sal });
            setShowDetailsModal(true);
          }} icon={Eye} variant="light" size="sm">تفاصيل</WmsActionButton>
        </AccessControl>
        <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={168} name={"عنصر إجراء رقم 168"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
          <WmsActionButton onClick={() => {
            if (window.confirm("تأكيد حذف/تراجع عن سجل الراتب؟")) deleteSalaryMutation.mutate(sal.id);
          }} disabled={sal.paidAmount > 0} icon={Trash2} variant="danger" size="sm">حذف</WmsActionButton>
        </AccessControl>
      </div>
    )},
  ];

  const paymentColumns = [
    { header: "المرجع", key: "id", render: (txn) => <span className="font-mono text-slate-500">{txn.id.slice(-6)}</span> },
    { header: "رقم الراتب", key: "salaryRecordId", render: (txn) => <span className="font-mono font-bold text-blue-700 whitespace-nowrap">{txn.salaryRecordId?.slice(-6) || "—"}</span> },
    { header: "المبلغ", key: "amount", render: (txn) => <span className="font-mono font-black text-emerald-700 whitespace-nowrap">{maskAmount(txn.amount.toLocaleString())}</span> },
    { header: "طريقة الدفع", key: "paymentMethod", render: (txn) => <span className="font-bold text-slate-700 whitespace-nowrap">{txn.paymentMethod === "cash" ? "نقدي" : txn.paymentMethod === "bank" ? "بنكي" : "تحويل"}</span> },
    { header: "التاريخ", key: "paymentDate", render: (txn) => <span className="font-mono text-slate-600 whitespace-nowrap">{txn.paymentDate}</span> },
    { header: "ملاحظات", key: "notes", render: (txn) => <span className="block max-w-[150px] truncate text-slate-500" title={txn.notes || ""}>{txn.notes || "—"}</span> },
    { header: "مرفق", key: "receiptUrl", render: (txn) => txn.receiptUrl ? (
      <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={169} name={"عرض المرفق"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
        <WmsActionButton icon={Paperclip} variant="light" size="sm">عرض</WmsActionButton>
      </AccessControl>
    ) : <span className="text-[10px] text-slate-400">لا يوجد</span> },
    { header: "إجراءات", key: "actions", render: (txn) => (
      <div className="outsource-wms-actions">
        <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={170} name={"عرض التفاصيل"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
          <WmsActionButton onClick={() => {
            setDetailsRecord({ type: "payment", data: txn });
            setShowDetailsModal(true);
          }} icon={Eye} variant="light" size="sm">تفاصيل</WmsActionButton>
        </AccessControl>
        <WmsActionButton onClick={() => {
          if (window.confirm("تأكيد التراجع عن هذه الدفعة؟ (سيعود الراتب لحالته السابقة)")) deletePaymentMutation.mutate(txn.id);
        }} icon={Undo2} variant="danger" size="sm">تراجع</WmsActionButton>
      </div>
    )},
  ];

  if (isPersonsLoading) {
    return <WmsPage className="wms-outsource-compact">
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" />
        </div>
      </WmsPage>;
  }
  return <WmsPage className="wms-outsource-compact">
      <div className="wms-ds-stack outsource-page-stack">
        <WmsPageHero
          eyebrow="مركز الحسابات"
          title="رواتب المتعاونين الخارجيين"
          subtitle="إدارة المتعاونين الخارجيين، احتساب المستحقات، وتسجيل الدفعات المالية من شاشة واحدة."
          screenCode="Accounts / Outsource"
          icon={Users}
          className="outsource-hero"
          actions={<>
            {activeTab === "employees" && <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={160} name={"إضافة متعاون"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><WmsActionButton onClick={() => setShowAddEmployeeModal(true)} icon={Plus} variant="primary" size="sm">إضافة متعاون</WmsActionButton></AccessControl>}
            {activeTab === "salaries" && <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={161} name={"تسجيل راتب/مستحق"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><WmsActionButton onClick={() => setShowCreateSalaryModal(true)} icon={DollarSign} variant="primary" size="sm">تسجيل مستحق</WmsActionButton></AccessControl>}
            {activeTab === "payments" && <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={162} name={"إضافة دفعة جديدة"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><WmsActionButton onClick={() => openPaymentModal(null)} icon={Plus} variant="primary" size="sm">إضافة دفعة</WmsActionButton></AccessControl>}
            {activeTab === "payments" && <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={163} name={"طباعة تقرير الدفعات"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><WmsActionButton onClick={handlePrintReport} icon={Printer} variant="light" size="sm">طباعة تقرير</WmsActionButton></AccessControl>}
          </>}
        />

        <div className="outsource-alert">
          <Info className="w-4 h-4" />
          <p>{OUTSOURCE_UI.DISCLAIMER}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 outsource-kpi-grid">
          <WmsStatCard label="إجمالي المتعاونين" value={employees.length} icon={Users} tone="blue" />
          <WmsStatCard label="النشطون" value={activeEmployees.length} icon={CheckCircle2} tone="teal" />
          <WmsStatCard label="رواتب الشهر الحالي" value={`${maskAmount(totalSalariesThisMonth.toLocaleString())} ر.س`} icon={Calculator} tone="gold" />
          <WmsStatCard label="المدفوع" value={`${maskAmount(totalPaidThisMonth.toLocaleString())} ر.س`} icon={Banknote} tone="teal" />
          <WmsStatCard label="المتبقي" value={`${maskAmount(totalRemainingThisMonth.toLocaleString())} ر.س`} icon={AlertCircle} tone="rose" />
        </div>

        <WmsSection
          title="إدارة السجلات"
          subtitle="تنقّل سريع بين المتعاونين، الرواتب المستحقة، وسجل الدفعات مع بحث وفلاتر مدمجة."
          className="outsource-records-section"
          bodyClassName="outsource-records-body"
          actions={<WmsBadge tone="light">{activeTab === "employees" ? `${filteredEmployees.length} متعاون` : activeTab === "salaries" ? `${filteredSalaries.length} مستحق` : `${filteredPayments.length} دفعة`}</WmsBadge>}
        >
          <div className="outsource-controls-panel">
            <div className="outsource-tabs-line">
            <WmsTabs
              value={activeTab}
              onChange={setActiveTab}
              tabs={[
                { id: "employees", label: "المتعاونين", icon: Users },
                { id: "salaries", label: "الرواتب والمستحقات", icon: Calculator },
                { id: "payments", label: "سجل الدفعات", icon: Banknote }
              ]}
            />
          </div>

          <div className="outsource-toolbar">
            <label className="outsource-search-box">
              <Search className="w-4 h-4" />
              <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="بحث سريع بالاسم، الجوال، الفترة أو الملاحظة..." />
            </label>

            {activeTab === "employees" && <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="outsource-select">
              <option value="all">جميع الحالات</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
            </select>}

            {(activeTab === "salaries" || activeTab === "payments") && <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)} className="outsource-select">
              <option value="all">جميع الفترات</option>
              {MONTHS_OPTIONS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>}
            </div>
          </div>
        </WmsSection>
      {activeTab === "employees" && (
        <WmsTable
          columns={employeeColumns}
          data={filteredEmployees}
          empty="لا توجد بيانات"
          rowKey="id"
          className="outsource-table-card outsource-wms-table"
        />
      )}
      {activeTab === "salaries" && (
        <WmsTable
          columns={salaryColumns}
          data={isSalariesLoading ? [] : filteredSalaries}
          empty={isSalariesLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin text-blue-500" /> : "لا توجد رواتب مسجلة"}
          rowKey="id"
          className="outsource-table-card outsource-wms-table"
        />
      )}
      {activeTab === "payments" && (
        <WmsTable
          columns={paymentColumns}
          data={isPaymentsLoading ? [] : filteredPayments}
          empty={isPaymentsLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin text-blue-500" /> : "لا توجد دفعات مسجلة"}
          rowKey="id"
          className="outsource-table-card outsource-wms-table"
        />
      )}


      </div>
      {showDetailsModal && detailsRecord && (
        <WmsModal
          open={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setDetailsRecord(null);
          }}
          title={detailsRecord.type === "salary" ? "تفاصيل الراتب المستحق" : "تفاصيل الدفعة المالية"}
          icon={FileText}
          className="outsource-modal-shell outsource-modal-shell--details"
          footer={(
            <div className="flex justify-end">
              <WmsActionButton
                variant="light"
                size="sm"
                onClick={() => {
                  setShowDetailsModal(false);
                  setDetailsRecord(null);
                }}
              >
                إغلاق
              </WmsActionButton>
            </div>
          )}
        >
        <div className="space-y-3">
              {detailsRecord.type === "salary" ? <>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      رقم المرجع
                    </span>{" "}
                    <span className="font-mono text-sm">
                      {detailsRecord.data.id.slice(-6)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      الموظف
                    </span>{" "}
                    <span className="font-bold text-sm">
                      {detailsRecord.data.employeeName}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      الفترة
                    </span>{" "}
                    <span className="font-mono text-sm">
                      {detailsRecord.data.period}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      الإجمالي (قبل الخصم)
                    </span>{" "}
                    <span className="font-mono text-sm">
                      {detailsRecord.data.grossAmount} ر.س
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      خصومات
                    </span>{" "}
                    <span className="font-mono text-sm text-red-500">
                      {detailsRecord.data.deductions} ر.س
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      الصافي المعتمد
                    </span>{" "}
                    <span className="font-mono text-sm font-bold text-blue-600">
                      {detailsRecord.data.roundedAmount} ر.س
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      إجمالي المدفوع
                    </span>{" "}
                    <span className="font-mono text-sm text-green-600">
                      {detailsRecord.data.paidAmount} ر.س
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold text-xs">
                      المتبقي
                    </span>{" "}
                    <span className="font-mono text-sm text-orange-600">
                      {detailsRecord.data.remainingAmount} ر.س
                    </span>
                  </div>
                </> : <>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      رقم الدفعة
                    </span>{" "}
                    <span className="font-mono text-sm">
                      {detailsRecord.data.id.slice(-6)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      مرتبطة براتب رقم
                    </span>{" "}
                    <span className="font-mono text-sm text-blue-600">
                      {detailsRecord.data.salaryRecordId?.slice(-6)}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      المبلغ
                    </span>{" "}
                    <span className="font-mono text-sm font-bold text-green-600">
                      {detailsRecord.data.amount} ر.س
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      الطريقة
                    </span>{" "}
                    <span className="font-bold text-sm">
                      {detailsRecord.data.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500 font-bold text-xs">
                      التاريخ والوقت
                    </span>{" "}
                    <span className="font-mono text-sm">
                      {detailsRecord.data.paymentDate} -{" "}
                      {detailsRecord.data.paymentTime}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold text-xs">
                      ملاحظات
                    </span>{" "}
                    <span className="text-sm">
                      {detailsRecord.data.notes || "—"}
                    </span>
                  </div>
                </>}
            </div>
        </WmsModal>
      )}
      {showPaymentModal && (
        <WmsModal
          open={showPaymentModal}
          onClose={closePaymentModal}
          title="صرف وتسديد راتب"
          subtitle={selectedSalaryRecord ? `لصالح: ${selectedSalaryRecord.employeeName} | فترة: ${selectedSalaryRecord.period}` : "اختر الراتب المستحق ثم سجّل الدفعة"}
          icon={Banknote}
          className="outsource-modal-shell outsource-modal-shell--payment"
          footer={(
            <div className="flex justify-end gap-2">
              <WmsActionButton onClick={closePaymentModal} variant="light" size="sm">إلغاء</WmsActionButton>
              <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={173} name={"تأكيد الدفع"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
                <WmsActionButton onClick={handlePayment} loading={paySalaryMutation.isPending} disabled={!selectedSalaryRecord} icon={Save} variant="primary" size="sm">تأكيد الدفع</WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="space-y-3 outsource-modal-form-body">
              {!selectedSalaryRecord ? <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl">
                  <label className="block text-xs font-bold text-blue-900 mb-2">
                    اختر الراتب المستحق للدفع *
                  </label>
                  <select onChange={e => {
              const sal = salaryRecords.find(s => s.id === e.target.value);
              setSelectedSalaryRecord(sal);
              if (sal) setPayAmount(String(sal.remainingAmount));
            }} className="wms-modal-clean w-full border border-blue-300 p-2.5 rounded-lg text-sm font-bold bg-white outline-none focus:border-blue-600">
                    <option value="">-- اختر من الرواتب المعلقة --</option>
                    {salaryRecords.filter(s => s.status !== "paid").map(s => <option key={s.id} value={s.id}>
                          {s.employeeName} - {s.period} (متبقي:{" "}
                          {s.remainingAmount} ر.س)
                        </option>)}
                  </select>
                </div> : <div className="bg-orange-50 border border-orange-200 p-3 rounded-xl flex items-center justify-between">
                  <span className="text-orange-800 text-xs font-bold">
                    المتبقي من الراتب (المستحق):
                  </span>
                  <span className="font-mono text-xl font-black text-orange-600">
                    {selectedSalaryRecord.remainingAmount.toLocaleString()} ر.س
                  </span>
                </div>}
              {selectedSalaryRecord && <>
                  <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl space-y-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="accent-blue-600 w-4 h-4" checked={payIsPartial} onChange={e => {
                  setPayIsPartial(e.target.checked);
                  if (!e.target.checked) setPayAmount(String(selectedSalaryRecord.remainingAmount));else setPayAmount(String(Math.round(selectedSalaryRecord.remainingAmount * 0.5)));
                }} />
                      <span className="text-sm font-bold text-gray-800">
                        صرف دفعة جزئية (سلفة أو مقطوع)
                      </span>
                    </label>

                    {payIsPartial && <div className="space-y-3 pt-2 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          <input type="number" value={payCustomPercentage} placeholder="نسبة..." onChange={e => {
                    setPayCustomPercentage(e.target.value);
                    const p = parseFloat(e.target.value) || 0;
                    if (p > 0 && p <= 100) setPayAmount(String(Math.round(selectedSalaryRecord.remainingAmount * (p / 100))));
                  }} className="w-20 border p-2 rounded-lg text-sm font-mono outline-none focus:border-blue-500 text-center" />
                          <span className="font-bold text-gray-500">
                            % من المتبقي
                          </span>
                        </div>
                      </div>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2">
                      المبلغ الفعلي للصرف (ر.س) *
                    </label>
                    <input type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} disabled={!payIsPartial} className="w-full border border-gray-300 p-3 rounded-xl text-lg font-mono font-bold text-blue-700 focus:border-blue-500 outline-none disabled:bg-gray-100" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2">
                        طريقة الدفع
                      </label>
                      <select value={payMethod} onChange={e => setPayMethod(e.target.value)} className="wms-modal-clean w-full border border-gray-300 p-2.5 rounded-lg text-sm font-bold outline-none focus:border-blue-500 bg-white">
                        <option value="bank">تحويل بنكي</option>
                        <option value="cash">نقدي (كاش)</option>
                        <option value="transfer">ويسترن يونيون / حوالة</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-2">
                        تاريخ الصرف
                      </label>
                      <input type="date" value={payDate} onChange={e => setPayDate(e.target.value)} className="wms-modal-clean w-full border border-gray-300 p-2.5 rounded-lg text-sm font-bold outline-none focus:border-blue-500 bg-white" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2">
                      المرجع / ملاحظات
                    </label>
                    <input type="text" value={payNotes} onChange={e => setPayNotes(e.target.value)} className="w-full border border-gray-300 p-2.5 rounded-lg text-sm outline-none focus:border-blue-500" placeholder="رقم الحوالة، اسم المستلم..." />
                  </div>
                  <div className="pt-2">
                    <label className="flex items-center justify-center gap-2 w-full p-2.5 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 text-xs font-bold text-gray-600 transition-colors">
                      <Upload className="w-4 h-4" />
                      {payAttachment ? payAttachment.name : "إرفاق صورة الحوالة أو سند الدفع (اختياري)"}
                      <input type="file" className="hidden" onChange={e => setPayAttachment(e.target.files[0])} accept="image/*,application/pdf" />
                    </label>
                  </div>
                  {payMethod === "cash" && payAmount > 0 && <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={172} name={"طباعة سند صرف نقدي لتوقيع الموظف"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><button onClick={handlePrintCashReceipt} className="w-full flex items-center justify-center gap-2 p-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-200 border border-gray-300 transition-colors">
                      <Printer className="w-4 h-4" /> طباعة سند صرف نقدي لتوقيع
                      الموظف
                    </button></AccessControl>}
                </>}
            </div>

        </WmsModal>
      )}
      {showAddEmployeeModal && (
        <WmsModal
          open={showAddEmployeeModal}
          onClose={closeAddEmployeeModal}
          title={editEmployee ? "تعديل بيانات الموظف" : "إضافة موظف أوتسورس جديد"}
          icon={Users}
          className="outsource-modal-shell outsource-modal-shell--employee"
          footer={(
            <div className="flex justify-end gap-2">
              <WmsActionButton onClick={closeAddEmployeeModal} variant="light" size="sm">إلغاء</WmsActionButton>
              <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={175} name={"حفظ بيانات الموظف"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
                <WmsActionButton onClick={handleAddEmployee} loading={saveEmployeeMutation.isPending} icon={Save} variant="primary" size="sm">حفظ بيانات الموظف</WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="space-y-3 outsource-modal-form-body">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  الاسم الكامل *
                </label>
                <input type="text" value={empForm.name} onChange={e => setEmpForm({
              ...empForm,
              name: e.target.value
            })} className="w-full border p-2.5 rounded-lg text-sm outline-none focus:border-blue-500" placeholder="الاسم الرباعي" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    المسمى الوظيفي
                  </label>
                  <input type="text" value={empForm.jobTitle} onChange={e => setEmpForm({
                ...empForm,
                jobTitle: e.target.value
              })} className="w-full border p-2.5 rounded-lg text-sm outline-none focus:border-blue-500" placeholder="مثال: مبرمج واجهات" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    الراتب الشهري المتفق عليه (ر.س) *
                  </label>
                  <input type="number" value={empForm.monthlySalary} onChange={e => setEmpForm({
                ...empForm,
                monthlySalary: e.target.value
              })} className="w-full border p-2.5 rounded-lg text-sm font-mono font-bold outline-none focus:border-blue-500" placeholder="0" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    رقم الجوال *
                  </label>
                  <div className="flex" dir="ltr">
                    <select value={empForm.phoneCode} onChange={e => setEmpForm({
                  ...empForm,
                  phoneCode: e.target.value
                })} className="bg-gray-100 border rounded-l-lg px-2 text-xs font-mono outline-none w-20">
                      {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>
                          {c.code}
                        </option>)}
                    </select>
                    <input type="text" value={empForm.phoneWithoutCode} onChange={e => setEmpForm({
                  ...empForm,
                  phoneWithoutCode: e.target.value
                })} className="flex-1 border rounded-r-lg px-3 py-2 text-sm font-mono outline-none focus:border-blue-500" placeholder="5XXXXXXXX" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    البريد الإلكتروني
                  </label>
                  <input type="email" value={empForm.email} onChange={e => setEmpForm({
                ...empForm,
                email: e.target.value
              })} className="w-full border p-2.5 rounded-lg text-sm outline-none focus:border-blue-500 text-left" dir="ltr" placeholder="email@domain.com" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    رقم الهوية / الجواز
                  </label>
                  <input type="text" value={empForm.nationalId} onChange={e => setEmpForm({
                ...empForm,
                nationalId: e.target.value
              })} className="w-full border p-2.5 rounded-lg text-sm font-mono outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    حالة الموظف
                  </label>
                  <select value={empForm.status} onChange={e => setEmpForm({
                ...empForm,
                status: e.target.value
              })} className="wms-modal-clean w-full border p-2.5 rounded-lg text-sm font-bold outline-none focus:border-blue-500 bg-white">
                    <option value="active">نشط (يعمل حالياً)</option>
                    <option value="inactive">غير نشط (متوقف)</option>
                  </select>
                </div>
              </div>
            </div>

        </WmsModal>
      )}
      {showCreateSalaryModal && (
        <WmsModal
          open={showCreateSalaryModal}
          onClose={closeCreateSalaryModal}
          title="حساب وتسجيل راتب"
          icon={DollarSign}
          className="outsource-modal-shell outsource-modal-shell--salary"
          footer={(
            <div className="flex justify-end gap-2">
              <WmsActionButton onClick={closeCreateSalaryModal} variant="light" size="sm">إلغاء</WmsActionButton>
              <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={179} name={"اعتماد الراتب كمديونية"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}>
                <WmsActionButton onClick={handleCreateSalary} loading={createSalaryMutation.isPending} disabled={!salaryCalculation} icon={CheckCircle2} variant="teal" size="sm">اعتماد الراتب كمديونية</WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="space-y-3 outsource-modal-form-body">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  اختر الموظف *
                </label>
                <select value={salEmpId} onChange={e => setSalEmpId(e.target.value)} className="w-full border p-2.5 rounded-lg text-sm font-bold bg-gray-50 outline-none focus:border-emerald-500">
                  <option value="">-- اختر من القائمة --</option>
                  {activeEmployees.map(e => <option key={e.id} value={e.id}>
                      {e.name} (راتب: {e.monthlySalary} ر.س)
                    </option>)}
                </select>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  طريقة حساب الفترة
                </label>
                <div className="flex gap-2 mb-4">
                  <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={177} name={"شهر ميلادي كامل"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><button onClick={() => setSalDateMode("month")} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${salDateMode === "month" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"}`}>
                    شهر ميلادي كامل
                  </button></AccessControl>
                  <AccessControl code={"SCREENS_OUTSOURCESALARIES_OUTSOURCESALARIESPAGE_ACTION"} permissionNumber={178} name={"فترة مخصصة باليوم"} moduleName={"شاشة OutsourceSalariesPage"} tabName={"شاشة OutsourceSalariesPage"} type={"action"} rangeStart={159} rangeEnd={179}><button onClick={() => setSalDateMode("custom")} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${salDateMode === "custom" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"}`}>
                    فترة مخصصة باليوم
                  </button></AccessControl>
                </div>

                {salDateMode === "month" ? <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">
                      اختر الشهر
                    </label>
                    <select value={salMonth} onChange={e => setSalMonth(e.target.value)} className="wms-modal-clean w-full border p-2 rounded-lg text-sm outline-none focus:border-emerald-500 bg-white">
                      <option value="">-- الشهر --</option>
                      {MONTHS_OPTIONS.map(m => <option key={m.value} value={m.value}>
                          {m.label}
                        </option>)}
                    </select>
                  </div> : <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">
                        من تاريخ
                      </label>
                      <input type="date" value={salStartDate} onChange={e => setSalStartDate(e.target.value)} className="wms-modal-clean w-full border p-2 rounded-lg text-sm outline-none focus:border-emerald-500 bg-white" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">
                        إلى تاريخ
                      </label>
                      <input type="date" value={salEndDate} onChange={e => setSalEndDate(e.target.value)} className="wms-modal-clean w-full border p-2 rounded-lg text-sm outline-none focus:border-emerald-500 bg-white" />
                    </div>
                  </div>}
              </div>

              {salaryCalculation && <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-blue-800 font-bold text-sm border-b border-blue-200 pb-2">
                    <Calculator className="w-4 h-4" /> الحاسبة التلقائية
                    (معاينة)
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">راتب الشهر الكامل:</span>
                      <span className="font-mono font-bold">
                        {employees.find(e => e.id === salEmpId)?.monthlySalary}{" "}
                        ر.س
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        عدد أيام الشهر المرجعي:
                      </span>
                      <span className="font-mono font-bold">
                        {salaryCalculation.daysInMonth} يوم
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">راتب اليوم الواحد:</span>
                      <span className="font-mono font-bold">
                        {salaryCalculation.dailyRate.toFixed(2)} ر.س
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700 font-bold">
                        أيام العمل المحسوبة:
                      </span>
                      <span className="font-mono font-bold text-blue-700">
                        {salaryCalculation.daysCount} يوم
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-blue-200">
                    <span className="font-bold text-gray-800 text-sm">
                      الإجمالي المستحق (قبل الخصم):
                    </span>
                    <span className="font-mono font-black text-blue-800 text-lg">
                      {salaryCalculation.grossAmount.toFixed(2)} ر.س
                    </span>
                  </div>
                </div>}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    خصومات (ر.س)
                  </label>
                  <input type="number" value={salDeductions} onChange={e => setSalDeductions(e.target.value)} className="w-full border p-2.5 rounded-lg text-sm font-mono outline-none focus:border-red-500" placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    تسوية إضافية (موجب للزيادة، سالب للخصم)
                  </label>
                  <input type="number" value={salAdjustment} onChange={e => setSalAdjustment(e.target.value)} className="wms-modal-clean w-full border p-2.5 rounded-lg text-sm font-mono outline-none focus:border-emerald-500 bg-white" placeholder="مثال: +50 أو -20" />
                </div>
              </div>

              {salaryCalculation && <div className="bg-emerald-50 border-2 border-emerald-500 p-3 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-emerald-900 font-black text-sm">
                      صافي الراتب المستحق (النهائي)
                    </div>
                    {salDeductions > 0 && <div className="text-[10px] text-red-600 mt-0.5">
                        تم خصم {salDeductions} ر.س
                      </div>}
                    {salaryCalculation.adjustment !== 0 && <div className="text-[10px] text-blue-600 mt-0.5">
                        تسوية: {salaryCalculation.adjustment > 0 ? "+" : ""}
                        {salaryCalculation.adjustment} ر.س
                      </div>}
                  </div>
                  <div className="font-mono font-black text-2xl text-emerald-700">
                    {salaryCalculation.roundedAmount.toLocaleString()}{" "}
                    <span className="text-xs">ر.س</span>
                  </div>
                </div>}
            </div>

        </WmsModal>
      )}
    </WmsPage>;
}
