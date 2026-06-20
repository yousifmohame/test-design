import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import HRDashboard from "./HRDashboard";
import InternalFormsTab from "./screens/InternalForms/InternalFormsTab";
import EmployeesManagement from "./screens/employees/EmployeesManagement";
import AttendanceCenter from "./screens/Attendance/AttendanceCenter";
import PermissionTreeBuilder from "./screens/permissionTree/PermissionTreeBuilder";
import PermissionTreeBuilderEmploye from "./screens/permissionTree/PermissionTreeBuilderEmploye";
import EmployeePortal from "./screens/EmployeePortal/EmployeePortal";
import LeavesAbsenceManagement from "./screens/LeavesAbsence/LeavesAbsenceManagement";
import PayrollManagement from "./screens/payroll/PayrollManagement";
import DevelopmentPlaceholder from "../../components/common/DevelopmentPlaceholder";
import { WmsModal } from "../../components/design";

const TAB_TITLES = {
  HR_EMPLOYEES: "إدارة الموظفين",
  ATTENDANCE_AI: "الحضور والانصراف (AI)",
  CONTRACTS_QIWA: "العقود والاتفاقيات",
  ROLES_PERMISSIONS: "باني الأدوار والصلاحيات",
  ROLES_PERMISSIONSـEMPLOYE: "الأدوار والصلاحيات للموظف",
  HR_REQUESTS: "مركز الطلبات والنماذج",
  MY_PORTAL: "بوابة الموظف",
  HR_PAYROLL: "الرواتب والمسيرات",
  LEAVES_ABSENCE: "ادارة الإجازات والغياب",
  HR_SETTINGS: "إعدادات الحالات والبدلات",
  PROF_PLATFORMS: "المنصات المهنية والهيئات",
  RESIDENCY_INSURANCE: "شؤون المقيمين والتأمين",
  HR_INTERNAL_FORMS: "النماذج الذكية",
  ASSETS_CUSTODY: "العهد والأصول",
  SMART_UPDATE: "التحديث الذكي",
};

const HRScreenWrapper = () => {
  const [activeModal, setActiveModal] = useState(null);
  const [modalAction, setModalAction] = useState(null);

  const handleNavigate = (targetId, action = null) => {
    if (targetId === "DASHBOARD") {
      setActiveModal(null);
      setModalAction(null);
      return;
    }

    setActiveModal(targetId);
    setModalAction(action);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalAction(null);
  };

  const renderPlaceholder = (title) => (
    <div className="h-full bg-[#fbf8f1]">
      <DevelopmentPlaceholder
        title={title}
        subtitle="هذه الصفحة قيد التجهيز حالياً داخل قسم الموارد البشرية، وسيتم إكمالها بنفس الهوية الهادئة والواضحة."
        screenCode={activeModal || "HR"}
        compact
      />
    </div>
  );

  const renderModalContent = () => {
    if (activeModal === "HR_INTERNAL_FORMS") {
      return (
        <div className="h-full overflow-y-auto bg-[#fbf8f1] p-3 custom-scrollbar custom-scrollbar-slim">
          <InternalFormsTab />
        </div>
      );
    }

    if (activeModal === "ROLES_PERMISSIONS") {
      return (
        <div className="h-full overflow-y-auto bg-[#fbf8f1] p-3 custom-scrollbar custom-scrollbar-slim">
          <PermissionTreeBuilder />
        </div>
      );
    }

    if (activeModal === "ROLES_PERMISSIONSـEMPLOYE") {
      return (
        <div className="h-full overflow-y-auto bg-[#fbf8f1] p-3 custom-scrollbar custom-scrollbar-slim">
          <PermissionTreeBuilderEmploye />
        </div>
      );
    }

    if (activeModal === "HR_EMPLOYEES") {
      return (
        <div className="h-full min-h-0 overflow-hidden bg-[#fbf8f1]">
          <EmployeesManagement initialAction={modalAction?.action || null} />
        </div>
      );
    }

    if (activeModal === "MY_PORTAL") {
      return (
        <div className="h-full overflow-hidden bg-[#fbf8f1]">
          <EmployeePortal />
        </div>
      );
    }

    if (activeModal === "LEAVES_ABSENCE") {
      return (
        <div className="h-full overflow-hidden bg-[#fbf8f1]">
          <LeavesAbsenceManagement />
        </div>
      );
    }

    if (activeModal === "HR_PAYROLL") {
      return (
        <div className="h-full overflow-hidden bg-[#fbf8f1]">
          <PayrollManagement />
        </div>
      );
    }

    if (activeModal === "ATTENDANCE_AI") {
      return (
        <div className="h-full overflow-hidden bg-[#fbf8f1]">
          <AttendanceCenter onClose={closeModal} />
        </div>
      );
    }

    if (TAB_TITLES[activeModal]) {
      return renderPlaceholder(TAB_TITLES[activeModal]);
    }

    return null;
  };

  return (
    <div className="h-full w-full overflow-hidden bg-transparent" dir="rtl">
      <div className="h-full min-w-0 overflow-hidden rounded-[22px] border border-[#e8ddc8] bg-white shadow-[0_10px_24px_rgba(18,63,89,0.08)]">
        <HRDashboard onNavigate={handleNavigate} />
      </div>

      <WmsModal
        open={Boolean(activeModal)}
        onClose={closeModal}
        title={TAB_TITLES[activeModal] || "الموارد البشرية"}
        subtitle="نافذة عمل مدمجة لإدارة بيانات الموارد البشرية بنفس الهوية الموحدة."
        icon={ShieldCheck}
        className="wms-hr-root-modal"
      >
        <div className="wms-hr-root-modal-content">
          {renderModalContent()}
        </div>
      </WmsModal>
    </div>
  );
};

export default HRScreenWrapper;
