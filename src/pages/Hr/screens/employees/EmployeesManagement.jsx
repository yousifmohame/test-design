import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ShieldCheck, Users, KeyRound, Plus } from "lucide-react";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getRoles,
  createRole,
  updateRole,
  deleteRole,
  removePermissionFromRole,
} from "../../../../api/employeeApi";

// المكونات الفرعية والثوابت
import { initialEmpData } from "./constants";
import EmployeeModal from "./components/EmployeeModal";
import RoleModal from "./components/RoleModal";
import EmployeesListTab from "./components/EmployeesListTab";
import RolesPermissionsTab from "./components/RolesPermissionsTab";
import AccessControl from "../../../../components/AccessControl";
import WmsPage from "../../../../components/design/WmsPage";
import WmsPageHero from "../../../../components/design/WmsPageHero";
import WmsActionButton from "../../../../components/design/WmsActionButton";
import WmsBadge from "../../../../components/design/WmsBadge";

const IconWithText = ({
  icon: Icon,
  text,
  className = "",
  iconClassName = "",
  textClassName = "",
  vertical = false,
}) => {
  return (
    <span
      className={`inline-flex min-w-0 items-center justify-center ${
        vertical ? "flex-col gap-0.5" : "gap-1.5"
      } ${className}`}
    >
      {Icon && <Icon className={iconClassName || "h-3.5 w-3.5 shrink-0"} />}
      {text && (
        <span
          className={
            textClassName ||
            "min-w-0 whitespace-nowrap text-[10px] font-black leading-none"
          }
        >
          {text}
        </span>
      )}
    </span>
  );
};

export default function EmployeesManagement({ initialAction = null }) {
  const queryClient = useQueryClient();

  // ── States ──
  const [activeTab, setActiveTab] = useState("employees");
  const [empSearchTerm, setEmpSearchTerm] = useState("");
  const [roleSearchTerm, setRoleSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [empModal, setEmpModal] = useState({
    isOpen: false,
    mode: "create",
    data: { ...initialEmpData },
  });
  const [roleModal, setRoleModal] = useState({
    isOpen: false,
    mode: "create",
    data: {
      nameAr: "",
      description: "",
    },
  });

  useEffect(() => {
    if (initialAction === "create") {
      setActiveTab("employees");
      setEmpModal({
        isOpen: true,
        mode: "create",
        data: { ...initialEmpData },
      });
    }
  }, [initialAction]);

  // ── Queries ──
  const { data: employees = [], isLoading: isLoadingEmployees } = useQuery({
    queryKey: ["employees"],
    queryFn: getEmployees,
  });
  const { data: roles = [], isLoading: isLoadingRoles } = useQuery({
    queryKey: ["roles"],
    queryFn: getRoles,
  });

  const usedEmployeeCodes = useMemo(
    () =>
      Array.isArray(employees)
        ? employees.map((emp) => emp.employeeCode?.toString()).filter(Boolean)
        : [],
    [employees],
  );

  // ── Mutations ──
  const empMutation = useMutation({
    mutationFn: (payload) =>
      empModal.mode === "create"
        ? createEmployee(payload)
        : updateEmployee({
            id: empModal.data.id,
            data: payload,
          }),
    onSuccess: () => {
      toast.success(
        empModal.mode === "create" ? "تم الإضافة بنجاح" : "تم التعديل بنجاح",
      );
      queryClient.invalidateQueries(["employees"]);
      setEmpModal({
        isOpen: false,
        mode: "create",
        data: { ...initialEmpData },
      });
    },
    onError: (err) =>
      toast.error(
        err.response?.data?.message || "خطأ. تأكد من عدم تكرار الإيميل أو الجوال.",
      ),
  });

  const deleteEmpMutation = useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      toast.success("تم إيقاف الموظف");
      queryClient.invalidateQueries(["employees"]);
    },
  });

  const roleMutation = useMutation({
    mutationFn: (payload) =>
      roleModal.mode === "create"
        ? createRole(payload)
        : updateRole({
            id: roleModal.data.id,
            data: payload,
          }),
    onSuccess: () => {
      toast.success("تم الحفظ بنجاح");
      queryClient.invalidateQueries(["roles"]);
      setRoleModal({
        isOpen: false,
        mode: "create",
        data: {
          nameAr: "",
          description: "",
        },
      });
    },
    onError: (err) => toast.error(err.response?.data?.message || "حدث خطأ"),
  });

  const deleteRoleMutation = useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      toast.success("تم حذف الدور");
      setSelectedRole(null);
      queryClient.invalidateQueries(["roles"]);
    },
    onError: () => toast.error("لا يمكن الحذف (مرتبط بموظفين)"),
  });

  const removePermissionMutation = useMutation({
    mutationFn: removePermissionFromRole,
    onSuccess: () => {
      toast.success("تم إزالة الصلاحية");
      queryClient.invalidateQueries(["roles"]);
      if (selectedRole) queryClient.refetchQueries(["roles"]); // لتحديث الشاشة اليمنى
    },
  });

  // ── Handlers & Computations ──
  const filteredEmployees = useMemo(() => {
    if (!Array.isArray(employees)) return [];
    return employees.filter(
      (emp) =>
        emp.name?.includes(empSearchTerm) ||
        emp.employeeCode?.toString().includes(empSearchTerm) ||
        emp.nationalId?.includes(empSearchTerm) ||
        emp.phone?.includes(empSearchTerm),
    );
  }, [employees, empSearchTerm]);

  const stats = useMemo(
    () => ({
      total: Array.isArray(employees) ? employees.length : 0,
      active: Array.isArray(employees)
        ? employees.filter((e) => e.status === "active").length
        : 0,
      inactive: Array.isArray(employees)
        ? employees.filter((e) => e.status !== "active").length
        : 0,
      remaining: 50 - (Array.isArray(employees) ? employees.length : 0),
    }),
    [employees],
  );

  useMemo(() => {
    if (selectedRole) {
      const updated = roles.find((r) => r.id === selectedRole.id);
      if (updated) setSelectedRole(updated);
    }
  }, [roles]);

  const handleEmpSubmit = (e) => {
    e.preventDefault();
    if (empModal.data.roleIds.length === 0) return toast.error("حدد دور واحد على الأقل");
    if (!empModal.data.employeeCode) return toast.error("حدد الرقم الوظيفي");
    empMutation.mutate(empModal.data);
  };

  const handleRoleSubmit = (e) => {
    e.preventDefault();
    if (!roleModal.data.nameAr) return toast.error("اسم الدور مطلوب");
    roleMutation.mutate(roleModal.data);
  };

  const openCreateEmployee = () =>
    setEmpModal({
      isOpen: true,
      mode: "create",
      data: { ...initialEmpData },
    });

  return (
    <WmsPage
      className="wms-employees-management-compact absolute inset-0 flex min-w-0 flex-col overflow-hidden"
      dir="rtl"
    >
      <div className="employees-management-shell wms-ds-stack">
        <WmsPageHero
          eyebrow="الموارد البشرية"
          title="إدارة الموظفين والصلاحيات"
          subtitle="سجل الموظفين، الحسابات، الأدوار والصلاحيات ضمن واجهة موحدة ومضغوطة."
          icon={ShieldCheck}
          screenCode="HR-EMP"
          actions={
            <>
              <WmsBadge tone="teal">{stats.total} موظف</WmsBadge>
              <WmsBadge tone="gold">
                {Array.isArray(roles) ? roles.length : 0} دور
              </WmsBadge>
              {activeTab === "employees" && (
                <AccessControl
                  code={"SCREENS_EMPLOYEES_EMPLOYEESMANAGEMENT_ACTION"}
                  permissionNumber={722}
                  name={"عنصر إجراء رقم 722"}
                  moduleName={"شاشة EmployeesManagement"}
                  tabName={"شاشة EmployeesManagement"}
                  type={"action"}
                  rangeStart={722}
                  rangeEnd={724}
                >
                  <WmsActionButton
                    icon={Plus}
                    variant="gold"
                    size="sm"
                    onClick={openCreateEmployee}
                  >
                    إضافة موظف
                  </WmsActionButton>
                </AccessControl>
              )}
            </>
          }
        />

        <div className="employees-management-tabs-row">
          <div className="employees-management-tabs" role="tablist">
            <AccessControl
              code={"SCREENS_EMPLOYEES_EMPLOYEESMANAGEMENT_ACTION"}
              permissionNumber={723}
              name={"عنصر إجراء رقم 723"}
              moduleName={"شاشة EmployeesManagement"}
              tabName={"شاشة EmployeesManagement"}
              type={"action"}
              rangeStart={722}
              rangeEnd={724}
            >
              <button
                type="button"
                onClick={() => setActiveTab("employees")}
                className={`employees-management-tab ${
                  activeTab === "employees" ? "employees-management-tab--active" : ""
                }`}
              >
                <IconWithText icon={Users} text="سجل الموظفين" />
              </button>
            </AccessControl>

            <AccessControl
              code={"SCREENS_EMPLOYEES_EMPLOYEESMANAGEMENT_ACTION"}
              permissionNumber={724}
              name={"عنصر إجراء رقم 724"}
              moduleName={"شاشة EmployeesManagement"}
              tabName={"شاشة EmployeesManagement"}
              type={"action"}
              rangeStart={722}
              rangeEnd={724}
            >
              <button
                type="button"
                onClick={() => setActiveTab("roles")}
                className={`employees-management-tab ${
                  activeTab === "roles" ? "employees-management-tab--active" : ""
                }`}
              >
                <IconWithText icon={KeyRound} text="الأدوار والصلاحيات" />
              </button>
            </AccessControl>
          </div>

          <div className="employees-management-metrics-strip">
            <span>نشط: {stats.active}</span>
            <span>موقوف: {stats.inactive}</span>
            <span>مقاعد متبقية: {stats.remaining}</span>
          </div>
        </div>

        <div className="employees-management-content">
          {activeTab === "employees" ? (
            <EmployeesListTab
              employees={filteredEmployees}
              stats={stats}
              searchTerm={empSearchTerm}
              onSearch={setEmpSearchTerm}
              isLoading={isLoadingEmployees}
              onDelete={(id) => {
                if (window.confirm("إيقاف الموظف؟")) deleteEmpMutation.mutate(id);
              }}
              onEdit={(emp) =>
                setEmpModal({
                  isOpen: true,
                  mode: "edit",
                  data: {
                    ...emp,
                    password: "",
                    qiwaPosition: emp.qiwaPosition || "",
                    roleIds: emp.roles?.map((r) => r.id) || [],
                    hireDate: emp.hireDate
                      ? new Date(emp.hireDate).toISOString().split("T")[0]
                      : "",
                  },
                })
              }
            />
          ) : (
            <RolesPermissionsTab
              roles={roles}
              selectedRole={selectedRole}
              onSelectRole={setSelectedRole}
              searchTerm={roleSearchTerm}
              onSearch={setRoleSearchTerm}
              isLoading={isLoadingRoles}
              onAddRole={() =>
                setRoleModal({
                  isOpen: true,
                  mode: "create",
                  data: {
                    nameAr: "",
                    description: "",
                  },
                })
              }
              onEditRole={(role) =>
                setRoleModal({
                  isOpen: true,
                  mode: "edit",
                  data: role,
                })
              }
              onDeleteRole={(id) => {
                if (window.confirm("حذف الدور بالكامل؟")) deleteRoleMutation.mutate(id);
              }}
              onRemovePermission={(roleId, permissionId, name) => {
                if (window.confirm(`إزالة صلاحية ${name}؟`)) {
                  removePermissionMutation.mutate({ roleId, permissionId });
                }
              }}
            />
          )}
        </div>
      </div>

      <EmployeeModal
        modal={empModal}
        setModal={setEmpModal}
        roles={roles}
        usedEmployeeCodes={usedEmployeeCodes}
        onSubmit={handleEmpSubmit}
        isPending={empMutation.isPending}
      />
      <RoleModal
        modal={roleModal}
        setModal={setRoleModal}
        onSubmit={handleRoleSubmit}
        isPending={roleMutation.isPending}
      />
    </WmsPage>
  );
}
